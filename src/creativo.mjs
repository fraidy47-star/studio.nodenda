// Imagen del post de regalo del diagnóstico gratis.
// Usa Workers AI (FLUX.1 schnell) con el cupo gratis diario de Cloudflare. El texto del post
// no lo dibuja la IA (lo escribe mal): la foto va sin letras y el navegador compone encima
// el título, la bajada y la marca con la paleta del diagnóstico.
// Si está cargado el secreto PEXELS_API_KEY, primero busca una foto real gratis en Pexels
// (con crédito al fotógrafo) y la IA queda de respaldo.
// Tope propio por día para no salir nunca del cupo gratis (cada imagen gasta unas 60 neuronas de 10.000).

const MODELO = '@cf/black-forest-labs/flux-1-schnell';
export const TOPE_DIARIO = 120;
const ESTILO = 'photorealistic editorial photo for an Instagram post, vertical composition with calm empty space in the upper third, professional lighting, high detail, natural colors, no text, no letters, no words, no logos, no watermark';

const json = (cuerpo, estado = 200) => new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const limpiar = (v, max) => String(v ?? '').replace(/[\u0000-\u001f<>{}]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

const porIp = new Map();
function pasaElLimite(ip, max = 3, ventana = 60000) {
  const ahora = Date.now(), l = (porIp.get(ip) || []).filter((t) => ahora - t < ventana);
  if (l.length >= max) { porIp.set(ip, l); return false; }
  l.push(ahora); porIp.set(ip, l);
  if (porIp.size > 5000) porIp.clear();
  return true;
}

/** Cuenta una imagen del día en el Durable Object (persistente) y dice si todavía hay cupo. */
async function hayCupo(env) {
  if (!env?.EDICIONES) return true; // en desarrollo no hay Durable Object
  const r = await env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch('https://interno/interno/cupo-imagen', { method: 'POST' });
  const d = await r.json().catch(() => ({}));
  return !!d.ok;
}

export function armarPrompt(escena, colores) {
  const tonos = (Array.isArray(colores) ? colores : []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 3);
  return limpiar(escena, 300) + (tonos.length ? ', color palette inspired by ' + tonos.join(', ') : '') + ', ' + ESTILO;
}

function aBase64(buf) {
  const u = new Uint8Array(buf); let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Busca una foto vertical en Pexels y la devuelve embebida (así el navegador la puede dibujar en el lienzo). */
export async function fotoDePexels(busqueda, env, f = fetch) {
  const clave = env?.PEXELS_API_KEY, q = limpiar(busqueda, 60).replace(/[^a-z0-9 ]/gi, ' ').trim();
  if (!clave || q.length < 3) return null;
  try {
    const r = await f('https://api.pexels.com/v1/search?per_page=12&orientation=portrait&query=' + encodeURIComponent(q), { headers: { Authorization: clave } });
    if (!r.ok) return null;
    const fotos = ((await r.json())?.photos || []).filter((x) => x?.src?.portrait);
    if (!fotos.length) return null;
    const x = fotos[Math.floor(Math.random() * Math.min(fotos.length, 8))];
    const img = await f(x.src.portrait);
    if (!img.ok) return null;
    return { imagen: 'data:image/jpeg;base64,' + aBase64(await img.arrayBuffer()), credito: { autor: limpiar(x.photographer, 60), url: String(x.url || 'https://www.pexels.com').slice(0, 200) } };
  } catch { return null; }
}

export async function responderImagen(request, env) {
  if (request.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const origen = request.headers.get('origin');
  if (origen && new URL(origen).host !== new URL(request.url).host) return json({ error: 'Origen no permitido.' }, 403);
  if (!env?.AI && !env?.PEXELS_API_KEY) return json({ error: 'La imagen no está disponible en este momento.' }, 503);
  const ip = request.headers.get('CF-Connecting-IP') || 'sin-ip';
  if (!pasaElLimite(ip)) return json({ error: 'Pediste varias imágenes seguidas. Probá en un minuto.' }, 429);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Pedido inválido.' }, 400); }
  const escena = limpiar(b?.escena, 300);
  if (escena.length < 8) return json({ error: 'Falta la descripción de la imagen.' }, 400);
  const px = await fotoDePexels(b?.busqueda, env, env.__fetch || fetch);
  if (px) return json({ ok: true, ...px, fuente: 'pexels' });
  if (!env?.AI) return json({ error: 'La imagen no está disponible en este momento.' }, 503);
  if (!(await hayCupo(env))) return json({ error: 'Por hoy se terminaron las imágenes gratis. Volvé mañana.' }, 429);
  try {
    const r = await (env.__ai || env.AI).run(MODELO, { prompt: armarPrompt(escena, b?.colores), steps: 6 });
    const img = r?.image;
    if (!img) return json({ error: 'La IA no devolvió la imagen.' }, 502);
    return json({ ok: true, imagen: 'data:image/jpeg;base64,' + img });
  } catch (e) {
    return json({ error: 'No pudimos crear la imagen ahora.' }, 502);
  }
}

/** Lo usa el Durable Object: suma 1 al contador del día (UTC) y responde si sigue dentro del tope. */
export async function sumarCupo(storage) {
  const clave = 'cupo-imagen:' + new Date().toISOString().slice(0, 10);
  const n = ((await storage.get(clave)) || 0) + 1;
  await storage.put(clave, n);
  return n <= TOPE_DIARIO;
}
