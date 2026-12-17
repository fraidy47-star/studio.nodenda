import { responderNodo } from './nodo-ia.mjs';
import { esRutaEditor, manejarEditor } from './ediciones.mjs';

// Guardado del editor en memoria, solo para desarrollo local (en Cloudflare usa el Durable Object).
const datosEditor = new Map();
const memoriaEditor = {
  get: async (k) => datosEditor.get(k),
  put: async (k, v) => { datosEditor.set(k, v); },
  delete: async (k) => datosEditor.delete(k)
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

export async function manejarPeticion(request, { env = {}, serveAsset = null } = {}) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // 1. Editor del sitio (contraseña propia, guardado en un Durable Object)
  if (esRutaEditor(pathname)) {
    if (env?.EDICIONES) return env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch(request);
    if (env?.ENTORNO === 'desarrollo') return manejarEditor(request, env, memoriaEditor);
    return new Response('window.EDICIONES={};', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
  }

  // 2. Salud
  if (pathname === '/api/salud' && method === 'GET') {
    return respuestaJson({ ok: true, servicio: 'studio-nodenda' });
  }

  // 3. Nodo con IA (Gemini). La clave es un secreto del Worker, nunca va al navegador.
  if (pathname === '/api/nodo') return responderNodo(request, env);

  if (pathname.startsWith('/api/')) {
    return respuestaJson({ error: 'Endpoint no encontrado.' }, 404);
  }

  // 4. Enlaces viejos: el panel de clientes se dio de baja y /estudio/... pasó a la raíz
  if (esRutaPanelViejo(pathname)) {
    return new Response(null, { status: 301, headers: { Location: '/' } });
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

  return new Response('Página no encontrada', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
