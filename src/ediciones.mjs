import { sumarCupo } from './creativo.mjs';
// Editor del sitio institucional: guarda el HTML editado de cada sección.
// Acceso con la contraseña del secreto EDITOR_PASSWORD (mínimo 10 caracteres).
// También guarda los pedidos de los packs (ver pedidos.mjs).
import { recibirPedido, recibirEvento, manejarPedidosAdmin } from './pedidos.mjs';

export const PAGINAS_EDITABLES = [
  'inicio', 'servicios', 'web', 'catalogo', 'tienda', 'redes', 'branding', 'mantenimiento',
  'proceso', 'preguntas', 'contacto', 'privacidad', 'terminos', '404'
];

const MAX_HTML = 100000;
const DURACION_MS = 8 * 60 * 60 * 1000;
const COOKIE = 'nodenda_editor';
const enc = new TextEncoder();

export function esRutaEditor(pathname) {
  return pathname === '/js/ediciones.js' || pathname === '/api/pedido' || pathname === '/api/evento' || pathname.startsWith('/api/editor/');
}

function json(datos, status = 200, extra = {}) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra }
  });
}

async function firmar(texto, clave) {
  const k = await crypto.subtle.importKey('raw', enc.encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const f = await crypto.subtle.sign('HMAC', k, enc.encode(texto));
  return Array.from(new Uint8Array(f), (b) => b.toString(16).padStart(2, '0')).join('');
}

function iguales(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

async function haySesion(request, secreto) {
  const m = (request.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})`));
  if (!m || Number(m[1]) < Date.now()) return false;
  return iguales(m[2], await firmar(m[1], secreto));
}

export async function manejarEditor(request, env, storage) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (url.pathname === '/js/ediciones.js') {
    const todas = {};
    for (const pagina of PAGINAS_EDITABLES) {
      const v = await storage.get(`pagina:${pagina}`);
      if (v) todas[pagina] = v;
    }
    return new Response(`window.EDICIONES=${JSON.stringify(todas).replace(/</g, '\\u003c')};`, {
      headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }

  // El formulario público de los packs funciona aunque el editor esté apagado.
  if (url.pathname === '/api/pedido') return recibirPedido(request, storage);
  if (url.pathname === '/api/evento') return recibirEvento(request, storage);

  const secreto = String(env?.EDITOR_PASSWORD || '');
  if (secreto.length < 10) {
    return json({ error: 'El editor está apagado: falta el secreto EDITOR_PASSWORD (10 caracteres o más) en Cloudflare.' }, 503);
  }
  const origen = request.headers.get('origin');
  if (method === 'POST' && origen && origen !== url.origin) return json({ error: 'Origen no permitido.' }, 403);
  const seguro = url.protocol === 'https:' ? ' Secure;' : '';
  const cookie = (valor, segundos) => `${COOKIE}=${valor}; HttpOnly;${seguro} SameSite=Strict; Path=/api/editor; Max-Age=${segundos}`;

  if (url.pathname === '/api/editor/ingresar' && method === 'POST') {
    const clave = `intentos:${request.headers.get('cf-connecting-ip') || 'local'}`;
    let r = (await storage.get(clave)) || { n: 0, desde: Date.now() };
    if (Date.now() - r.desde > 15 * 60 * 1000) r = { n: 0, desde: Date.now() };
    if (r.n >= 8) return json({ error: 'Demasiados intentos. Probá de nuevo en 15 minutos.' }, 429);
    await storage.put(clave, { n: r.n + 1, desde: r.desde });
    const body = await request.json().catch(() => null);
    const dada = await firmar('ingreso', String(body?.password || ''));
    if (!iguales(dada, await firmar('ingreso', secreto))) return json({ error: 'Contraseña incorrecta.' }, 401);
    await storage.delete(clave);
    const vence = String(Date.now() + DURACION_MS);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(`${vence}.${await firmar(vence, secreto)}`, DURACION_MS / 1000) });
  }

  if (!(await haySesion(request, secreto))) return json({ error: 'Iniciá sesión.' }, 401);

  if (url.pathname === '/api/editor/sesion' && method === 'GET') return json({ ok: true });
  if (url.pathname === '/api/editor/salir' && method === 'POST') return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0) });

  if (url.pathname.startsWith('/api/editor/pedido') || url.pathname === '/api/editor/embudo') {
    const r = await manejarPedidosAdmin(request, storage);
    if (r) return r;
  }

  if (url.pathname === '/api/editor/guardar' && method === 'POST') {
    const body = await request.json().catch(() => null);
    const { pagina, clave, html } = body || {};
    if (!PAGINAS_EDITABLES.includes(pagina) || !/^\d{1,3}:[\w-]{1,60}$/.test(String(clave))) {
      return json({ error: 'Página o sección inválida.' }, 400);
    }
    if (html !== null && (typeof html !== 'string' || html.length > MAX_HTML)) {
      return json({ error: 'El HTML es demasiado largo.' }, 400);
    }
    const actuales = (await storage.get(`pagina:${pagina}`)) || {};
    if (html === null) delete actuales[clave];
    else actuales[clave] = html;
    await storage.put(`pagina:${pagina}`, actuales);
    return json({ ok: true });
  }

  return json({ error: 'No encontrado.' }, 404);
}

/** Durable Object que Cloudflare crea solo al desplegar. */
export class Ediciones {
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  async fetch(request) {
    if (new URL(request.url).pathname === '/interno/cupo-imagen') return new Response(JSON.stringify({ ok: await sumarCupo(this.state.storage) }), { headers: { 'Content-Type': 'application/json' } });
    return manejarEditor(request, this.env, this.state.storage);
  }
}
