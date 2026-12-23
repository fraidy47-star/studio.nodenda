import { esRutaEditor, manejarEditor } from './ediciones.mjs';
import { esRutaCobros, manejarCobrosPublico } from './cobros.mjs';
import { responderDiagnostico } from './diagnostico.mjs';

// Guardado en memoria, solo para desarrollo local (en Cloudflare usa el Durable Object).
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

// Direcciones anteriores que Google todavía puede tener guardadas: van a la página que hoy cumple esa función.
// Todo lo demás del sitio anterior (/v2, /panel, /demo, /js, /css) no existe y responde 404.
const RUTAS_VIEJAS = {
  '/catalogos': '/servicios', '/catalogo': '/servicios', '/catalogo-digital': '/servicios', '/catalogos-digitales': '/servicios',
  '/servicios/catalogos': '/servicios', '/servicios/catalogo': '/servicios', '/mantenimiento': '/servicios',
  '/web': '/sitios-web', '/sitio-web': '/sitios-web', '/servicios/sitios-web': '/sitios-web',
  '/tienda': '/tiendas', '/tienda-online': '/tiendas', '/tiendas-online': '/tiendas', '/servicios/tiendas': '/tiendas',
  '/redes': '/contenido', '/contenido-redes': '/contenido', '/servicios/contenido': '/contenido', '/servicios/branding': '/branding',
  '/preguntas': '/contacto', '/auditoria': '/diagnostico', '/analisis': '/diagnostico'
};

// Webs prototipo del estudio, cada una en su subdominio (en desarrollo: loza.localhost:8787).
const PROTOTIPO = /^(loza|talud|sobremesa)\.(?:nodenda\.shop|localhost)$/;

async function servirPrototipo(marca, request, url, serveAsset) {
  const method = request.method.toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') return new Response('Método no permitido', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const { pathname } = url;
  if (pathname === '/favicon.ico') return new Response(null, { status: 302, headers: { Location: `/marcas/${marca}/icono.svg` } });
  const propio = pathname.startsWith(`/marcas/${marca}/`);
  if (pathname !== '/' && !propio) return new Response(null, { status: 302, headers: { Location: '/' } });
  const ruta = propio ? pathname : `/_sitios/${marca}`;
  const destino = new URL(ruta, url);
  const r = serveAsset && await serveAsset(new Request(destino, { method, headers: request.headers }), destino);
  if (!r) return new Response('No encontrado', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const headers = new Headers(r.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Robots-Tag', 'noindex'); // son muestras del estudio, no negocios: no tienen que salir en Google
  return new Response(r.body, { status: r.status, headers });
}

function destinoRutaVieja(pathname) {
  const limpia = pathname.toLowerCase().replace(/\/+$/, '').replace(/\.html$/, '');
  return Object.hasOwn(RUTAS_VIEJAS, limpia) ? RUTAS_VIEJAS[limpia] : null;
}

export async function manejarPeticion(request, { env = {}, serveAsset = null } = {}) {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method.toUpperCase();

  // 0. Subdominios de las webs prototipo
  const prototipo = PROTOTIPO.exec(url.hostname);
  if (prototipo) return servirPrototipo(prototipo[1], request, url, serveAsset);

  // 1. Bandeja de pedidos (/editar), con contraseña. Los datos viven en un Durable Object.
  if (esRutaEditor(pathname)) {
    if (env?.EDICIONES) return env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch(request);
    if (env?.ENTORNO === 'desarrollo') return manejarEditor(request, env, memoriaEditor);
    return respuestaJson({ error: 'No disponible.' }, 503);
  }
  // 1b. Links de pago (/pagar/<id>) y avisos de Stripe. Mismo almacenamiento que la bandeja.
  if (esRutaCobros(pathname)) {
    if (env?.EDICIONES) return env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch(request);
    if (env?.ENTORNO === 'desarrollo') return manejarCobrosPublico(request, env, memoriaEditor);
    return respuestaJson({ error: 'No disponible.' }, 503);
  }
  if (pathname === '/api/salud' && method === 'GET') return respuestaJson({ ok: true, servicio: 'studio-nodenda' });
  if (pathname === '/api/diagnostico') return responderDiagnostico(request, env);
  if (pathname.startsWith('/api/')) return respuestaJson({ error: 'No encontrado.' }, 404);

  // 2. Direcciones anteriores
  const destino = destinoRutaVieja(pathname);
  if (destino) return new Response(null, { status: 301, headers: { Location: destino } });

  // 3. La web
  if (serveAsset) {
    const r = pathname.startsWith('/_sitios') ? null : await serveAsset(request, url);
    if (r) {
      const headers = new Headers(r.headers);
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      if (url.hostname.endsWith('.workers.dev')) headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(r.body, { status: r.status, headers });
    }
    if (method === 'GET' || method === 'HEAD') {
      for (const ruta of ['/404', '/404.html']) {
        const p = await serveAsset(new Request(new URL(ruta, url), { method: 'GET' }), new URL(ruta, url));
        if (p && p.status === 200) return new Response(method === 'HEAD' ? null : p.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' } });
      }
    }
  }
  return new Response('Página no encontrada', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
