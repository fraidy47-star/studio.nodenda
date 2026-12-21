import { responderNodo } from './nodo-ia.mjs';
import { responderDiagnostico } from './diagnostico.mjs';
import { responderImagen } from './creativo.mjs';
import { esRutaEditor, manejarEditor } from './ediciones.mjs';

// Guardado del editor en memoria, solo para desarrollo local (en Cloudflare usa el Durable Object).
const datosEditor = new Map();
const memoriaEditor = {
  get: async (k) => datosEditor.get(k),
  put: async (k, v) => { datosEditor.set(k, v); },
  delete: async (k) => datosEditor.delete(k),
  list: async ({ prefix = '' } = {}) => new Map([...datosEditor].filter(([k]) => k.startsWith(prefix)))
};

function respuestaJson(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store'
    }
  });
}

// Direcciones del panel de clientes que ya no existe: se mandan a la portada.
function esRutaPanelViejo(pathname) {
  return (
    pathname === '/panel' || pathname.startsWith('/panel/') ||
    pathname === '/demo' || pathname.startsWith('/demo/') ||
    pathname === '/panel-productos.js' || pathname === '/panel.js' || pathname === '/panel.css'
  );
}

// Páginas de servicios que el estudio ya no ofrece (o que cambiaron de dirección) y que
// Google todavía puede tener guardadas. Se mandan con 301 a la página vigente para que
// Google reemplace el resultado viejo y quien entre desde la búsqueda vea los servicios actuales.
const RUTAS_VIEJAS = {
  '/catalogos': '/servicios',
  '/catalogo': '/servicios',
  '/catalogo-digital': '/servicios',
  '/catalogos-digitales': '/servicios',
  '/servicios/catalogos': '/servicios',
  '/servicios/catalogo': '/servicios',
  '/mantenimiento': '/servicios',
  '/web': '/sitios-web',
  '/sitio-web': '/sitios-web',
  '/servicios/sitios-web': '/sitios-web',
  '/tienda': '/tiendas',
  '/tienda-online': '/tiendas',
  '/tiendas-online': '/tiendas',
  '/servicios/tiendas': '/tiendas',
  '/redes': '/contenido',
  '/contenido-redes': '/contenido',
  '/servicios/contenido': '/contenido',
  '/servicios/branding': '/branding'
};

function destinoRutaVieja(pathname) {
  const limpia = pathname.toLowerCase().replace(/\/+$/, '').replace(/\.html$/, '');
  return RUTAS_VIEJAS[limpia] || null;
}

export async function manejarPeticion(request, { env = {}, serveAsset = null } = {}) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // 1. Editor del sitio (contraseña propia, guardado en un Durable Object)
  if (esRutaEditor(pathname)) {
    if (env?.EDICIONES) return env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch(request);
    if (env?.ENTORNO === 'desarrollo') return manejarEditor(request, env, memoriaEditor);
    if (pathname === '/api/evento') return respuestaJson({ ok: true, ignorado: true });
    if (pathname === '/api/pedido') return respuestaJson({ error: 'El formulario no está disponible en este momento. Escribinos por WhatsApp.' }, 503);
    return new Response('window.EDICIONES={};', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
  }

  // 2. Salud
  if (pathname === '/api/salud' && method === 'GET') {
    return respuestaJson({ ok: true, servicio: 'studio-nodenda' });
  }

  // 3. Nodo con IA (Gemini). La clave es un secreto del Worker, nunca va al navegador.
  if (pathname === '/api/nodo') return responderNodo(request, env);
  if (pathname === '/api/diagnostico') return responderDiagnostico(request, env);
  if (pathname === '/api/creativo-imagen') return responderImagen(request, env);

  if (pathname.startsWith('/api/')) {
    return respuestaJson({ error: 'Endpoint no encontrado.' }, 404);
  }

  // 4. Enlaces viejos: el panel de clientes se dio de baja y /estudio/... pasó a la raíz
  if (esRutaPanelViejo(pathname)) {
    return new Response(null, { status: 301, headers: { Location: '/' } });
  }
  const destino = destinoRutaVieja(pathname);
  if (destino) {
    return new Response(null, { status: 301, headers: { Location: destino } });
  }
  if (pathname === '/estudio' || pathname.startsWith('/estudio/')) {
    const resto = pathname.slice('/estudio'.length).replace(/^[\/\\]+/, '').replace(/^index\.html$/, '');
    return new Response(null, { status: 301, headers: { Location: `/${resto}${url.search}` } });
  }

  // 5. Archivos estáticos (web del estudio en / y editor en /editar)
  if (serveAsset) {
    const assetResponse = await serveAsset(request, url);
    if (assetResponse) {
      const headers = new Headers(assetResponse.headers);
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      // Las copias en *.workers.dev no deben competir en Google con nodenda.shop.
      if (url.hostname.endsWith('.workers.dev')) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }
      return new Response(assetResponse.body, { status: assetResponse.status, headers });
    }
  }

  // 6. Página no encontrada: se muestra la página 404 del sitio (con enlaces a los servicios),
  // siempre con estado 404 para que Google saque la dirección de sus resultados.
  if (serveAsset && (method === 'GET' || method === 'HEAD')) {
    for (const ruta of ['/404', '/404.html']) {
      const pagina = await serveAsset(new Request(new URL(ruta, url), { method: 'GET' }), new URL(ruta, url));
      if (pagina && pagina.status === 200) {
        return new Response(method === 'HEAD' ? null : pagina.body, {
          status: 404,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Content-Type-Options': 'nosniff',
            'X-Robots-Tag': 'noindex',
            'Cache-Control': 'no-store'
          }
        });
      }
    }
  }
  return new Response('Página no encontrada', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
