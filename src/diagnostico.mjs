// Diagnóstico gratis de la marca: el visitante deja su Instagram, su web (opcional), su rubro y qué le cuesta.
// La web se revisa de verdad (se abre desde el Worker). El Instagram se lee con la API oficial de Meta
// (Business Discovery, app "Nodenda Diagnos"): solo cuentas de empresa o creador, sin que la persona inicie sesión.
// Secretos del Worker: IG_ACCESS_TOKEN (también se acepta IG_ACCES_TOKEN) e IG_USER_ID. El token vence cada ~60 días.
// Gemini arma mejoras, un creativo de regalo y elige un plan que exista.
import { OFERTAS } from './ofertas.generado.mjs';
import { pedirGemini } from './nodo-ia.mjs';

export const DOLORES = {
  vender: 'Vender más',
  encontrar: 'Que me encuentren',
  profesional: 'Verme más profesional',
  publicar: 'Publicar seguido en redes'
};
const LIMITE_POR_MINUTO = 4;
const visitas = new Map();

function json(datos, status = 200) {
  return new Response(JSON.stringify(datos), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
function texto(v, max) { return String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max); }
function pasaElLimite(ip) {
  const ahora = Date.now();
  const lista = (visitas.get(ip) || []).filter((t) => ahora - t < 60000);
  if (lista.length >= LIMITE_POR_MINUTO) { visitas.set(ip, lista); return false; }
  lista.push(ahora); visitas.set(ip, lista);
  if (visitas.size > 5000) visitas.clear();
  return true;
}

export function limpiarInstagram(v) {
  let t = texto(v, 120).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#\s]/)[0];
  return /^[A-Za-z0-9._]{1,30}$/.test(t) ? t : '';
}

// Solo direcciones públicas con nombre de dominio (sin IP, sin puertos raros, sin localhost).
export function limpiarWeb(v) {
  let t = texto(v, 300);
  if (!t) return '';
  if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
  let u;
  try { u = new URL(t); } catch { return ''; }
  const h = u.hostname.toLowerCase();
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) || /^\d+\.\d+\.\d+\.\d+$/.test(h) || h.endsWith('.local') || h.endsWith('.internal')) return '';
  if (u.port && u.port !== '80' && u.port !== '443') return '';
  if (/(^|\.)instagram\.com$/.test(h)) return '';
  u.hash = '';
  return u.toString();
}

const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const RE_WA = /wa\.me|api\.whatsapp|web\.whatsapp|whatsapp:\/\/|wa\.link|walink|whatsapp|getbutton\.io|joinchat|wa-chat|click-to-chat|clicktochat/i;

// Busca WhatsApp fuera del HTML inicial: en los scripts propios (webs armadas con JavaScript) y en la página de contacto.
export async function buscarWhatsApp(base, html, fetchFn = fetch) {
  const origen = new URL(base).origin;
  const leer = async (u, max) => { try { const r = await fetchFn(u, { redirect: 'follow', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(5000) }); if (!r.ok) { await r.arrayBuffer().catch(() => {}); return ''; } return (await r.text()).slice(0, max); } catch { return ''; } };
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => { try { return new URL(m[1], base); } catch { return null; } })
    .filter((u) => u && u.origin === origen).slice(0, 4);
  for (const u of scripts) if (RE_WA.test(await leer(u.toString(), 2000000))) return true;
  const contacto = [...html.matchAll(/href=["']([^"'#]*contact[^"'#]*)["']/gi)].map((m) => { try { return new URL(m[1], base); } catch { return null; } }).find((u) => u && u.origin === origen);
  if (contacto && RE_WA.test(await leer(contacto.toString(), 400000))) return true;
  return false;
}

// Revisa la web: responde, es segura, se adapta al celular, tiene WhatsApp, título y descripción para Google.
export async function revisarWeb(url, fetchFn = fetch) {
  const c = { url, abre: false };
  let r;
  try {
    r = await fetchFn(url, { redirect: 'follow', headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml', 'Accept-Language': 'es-AR,es;q=0.9' }, signal: AbortSignal.timeout(7000) });
  } catch { return c; }
  c.estado = r.status;
  c.abre = r.ok;
  c.segura = String(r.url || url).startsWith('https://');
  if (!r.ok) { await r.arrayBuffer().catch(() => {}); return c; }
  const html = (await r.text().catch(() => '')).slice(0, 400000);
  const meta = (n) => (html.match(new RegExp('<meta[^>]+(?:name|property)=["\']' + n + '["\'][^>]*>', 'i')) || [''])[0];
  const contenido = (tag) => ((tag.match(/content=["']([^"']*)["']/i) || [])[1] || '').trim();
  c.titulo = texto(((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').replace(/&amp;/g, '&'), 120);
  c.descripcion = texto(contenido(meta('description')), 200);
  c.celular = /width=device-width/i.test(meta('viewport'));
  // WhatsApp: enlaces directos, widgets que se cargan con un script (Tiendanube, Wix, WordPress) o la palabra en botones
  c.whatsapp = RE_WA.test(html);
  if (!c.whatsapp) c.whatsapp = await buscarWhatsApp(r.url || url, html, fetchFn).catch(() => false);
  c.dinamica = false;
  c.instagram = /instagram\.com\//i.test(html);
  c.formulario = /<form[\s>]/i.test(html);
  c.imagenRedes = !!contenido(meta('og:image'));
  { // colores de la web: theme-color y los hex que más se repiten en sus estilos
    const cuenta = {}, tema = contenido(meta('theme-color'));
    for (const m of html.matchAll(/#([0-9a-f]{6})\b/gi)) { const h = '#' + m[1].toLowerCase(); if (!/^#(ffffff|000000)$/.test(h)) cuenta[h] = (cuenta[h] || 0) + 1; }
    c.colores = [...new Set([tema && /^#[0-9a-f]{6}$/i.test(tema) ? tema.toLowerCase() : '', ...Object.entries(cuenta).sort((a, b) => b[1] - a[1]).map((x) => x[0])].filter(Boolean))].slice(0, 5);
  }
  c.plataforma = /cdn\.shopify\.com/i.test(html) ? 'Shopify' : /tiendanube|nuvemshop/i.test(html) ? 'Tiendanube' : /wp-content/i.test(html) ? 'WordPress' : /wix\.com|wixstatic/i.test(html) ? 'Wix' : '';
  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  c.palabras = visible ? visible.split(' ').length : 0;
  c.dinamica = c.palabras < 60; // páginas armadas con JavaScript: lo que no está en el HTML puede no verse
  c.extracto = visible.slice(0, 1200);
  return c;
}

function plan(sv, id) { return ((OFERTAS[sv] || {}).planes || []).find((p) => p.id === id) || null; }

// Recomendación por reglas: se usa si Gemini no responde o elige algo que no existe.
// ------------------------------------------------------------------------------
// Instagram por la API de Meta (Business Discovery)
// ------------------------------------------------------------------------------
const GRAPH = 'https://graph.facebook.com/v23.0';
const numero = (n) => (Number.isFinite(n) ? Math.round(n).toLocaleString('es-AR') : '');

// Devuelve null si no hay credenciales o Meta falla por su lado (token vencido, caída);
// { encontrado: false } si la cuenta no existe o es personal; y los datos si la encuentra.
export async function leerInstagram(usuario, env = {}, fetchFn = fetch) {
  const token = String(env.IG_ACCESS_TOKEN || env.IG_ACCES_TOKEN || '').trim();
  const id = String(env.IG_USER_ID || '').trim();
  if (!usuario || !token || !/^\d+$/.test(id) || !/^[A-Za-z0-9._]{1,30}$/.test(usuario)) return null;
  const campos = `business_discovery.username(${usuario}){username,name,biography,website,followers_count,follows_count,media_count,media.limit(12){media_type,like_count,comments_count,timestamp}}`;
  let r, j;
  try {
    r = await fetchFn(`${GRAPH}/${id}?fields=${encodeURIComponent(campos)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(6000) });
    j = await r.json().catch(() => null);
  } catch { return null; }
  const bd = j?.business_discovery;
  if (!r.ok || !bd) {
    const e = j?.error || {};
    // 110 / 2207013: la cuenta no existe o no es de empresa ni creador. Otros errores (190 = token vencido) son nuestros.
    if (e.code === 110 || e.error_subcode === 2207013 || /cannot find user|not.*business/i.test(e.message || '')) return { encontrado: false };
    console.warn('Instagram (Meta) no respondió bien:', r.status, e.code, e.error_subcode, String(e.message || '').slice(0, 160));
    return null;
  }
  const medios = (bd.media?.data || []).filter((m) => m && m.timestamp);
  const prom = (k) => { const l = medios.map((m) => Number(m[k])).filter(Number.isFinite); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null; };
  const megusta = prom('like_count'), comentarios = prom('comments_count');
  const fechas = medios.map((m) => Date.parse(m.timestamp)).filter(Number.isFinite).sort((a, b) => b - a);
  const diasDesdeUltima = fechas.length ? Math.max(0, Math.floor((Date.now() - fechas[0]) / 86400000)) : null;
  const semanas = fechas.length > 1 ? (fechas[0] - fechas[fechas.length - 1]) / (7 * 86400000) : 0;
  const porSemana = semanas > 0 ? Math.round(((fechas.length - 1) / semanas) * 10) / 10 : null;
  const formatos = { reels: 0, fotos: 0, carruseles: 0 };
  for (const m of medios) { if (m.media_type === 'VIDEO') formatos.reels++; else if (m.media_type === 'CAROUSEL_ALBUM') formatos.carruseles++; else formatos.fotos++; }
  const seguidores = Number(bd.followers_count);
  const interaccion = seguidores > 0 && megusta !== null ? Math.round(((megusta + (comentarios || 0)) / seguidores) * 1000) / 10 : null;
  return {
    encontrado: true,
    usuario: texto(bd.username, 30), nombre: texto(bd.name, 80), bio: texto(bd.biography, 300), web: texto(bd.website, 200),
    seguidores: Number.isFinite(seguidores) ? seguidores : null,
    siguiendo: Number.isFinite(Number(bd.follows_count)) ? Number(bd.follows_count) : null,
    publicaciones: Number.isFinite(Number(bd.media_count)) ? Number(bd.media_count) : null,
    revisadas: medios.length, megusta, comentarios, interaccion, diasDesdeUltima, porSemana, formatos,
    // imágenes reales del perfil (foto de perfil y últimas publicaciones) para leer la paleta de la marca; no se muestran ni se reutilizan
    imagenes: await fotosDelPerfil(usuario, id, token, fetchFn)
  };
}

// Baja hasta 4 imágenes del perfil (chicas) para que la IA lea los colores reales de la marca.
export async function imagenesParaIA(urls, fetchFn = fetch) {
  const out = [];
  for (const u of (urls || []).slice(0, 5)) {
    if (out.length >= 4) break;
    try {
      const r = await fetchFn(u, { signal: AbortSignal.timeout(5000) });
      const tipo = (r.headers?.get?.('content-type') || 'image/jpeg').split(';')[0];
      if (!r.ok || !/^image\/(jpeg|png|webp)$/.test(tipo)) { await r.arrayBuffer?.().catch(() => {}); continue; }
      const buf = await r.arrayBuffer();
      if (buf.byteLength > 900000) continue;
      let bin = ''; const b8 = new Uint8Array(buf);
      for (let i = 0; i < b8.length; i += 0x8000) bin += String.fromCharCode.apply(null, b8.subarray(i, i + 0x8000));
      out.push({ inline_data: { mime_type: tipo, data: btoa(bin) } });
    } catch { /* si una imagen falla seguimos con las otras */ }
  }
  return out;
}

// OpenRouter con modelos gratis (sufijo :free). La clave OPENROUTER_API_KEY es un secreto del Worker.
// OPENROUTER_MODELOS (opcional) cambia la lista sin tocar código: slugs separados por coma.
// Modelos gratis que leen imágenes (lista de openrouter.ai/api/v1/models, 21-dic-2026); openrouter/free elige uno gratis disponible.
const MODELOS_OR = ['nvidia/nemotron-3.5-super-vl:free', 'google/gemma-4-31b-it:free', 'openrouter/free'];
export async function pedirOpenRouter(env, sistema, datos, imagenes = [], fetchFn = fetch) {
  const clave = String(env.OPENROUTER_API_KEY || '').trim();
  if (!clave) return null;
  const lista = String(env.OPENROUTER_MODELOS || '').split(',').map((x) => x.trim()).filter(Boolean);
  const contenido = [{ type: 'text', text: datos },
    ...imagenes.slice(0, 4).map((i) => ({ type: 'image_url', image_url: { url: `data:${i.inline_data.mime_type};base64,${i.inline_data.data}` } }))];
  const hasta = Date.now() + 42000;
  for (const modelo of lista.length ? lista : MODELOS_OR) {
    if (Date.now() > hasta - 3000) break;
    try {
      const r = await fetchFn('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'https://nodenda.shop', 'X-OpenRouter-Title': 'Studio Nodenda' },
        body: JSON.stringify({ model: modelo, messages: [{ role: 'system', content: sistema }, { role: 'user', content: contenido }], temperature: 0.7, max_tokens: 8000, reasoning: { effort: 'low', exclude: true }, response_format: { type: 'json_object' } }),
        signal: AbortSignal.timeout(Math.max(3000, hasta - Date.now()))
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) { console.warn('OpenRouter', modelo, 'respondió', r.status, j?.error?.message?.slice?.(0, 160)); continue; }
      const t = String(j?.choices?.[0]?.message?.content || '').trim();
      if (t && leerJSONIA(t)?.creativo) return t;
      console.warn('OpenRouter', modelo, 'respuesta vacía o incompleta', j?.choices?.[0]?.finish_reason, t.slice(0, 200));
    } catch (e) { console.warn('OpenRouter', modelo, 'falló:', String(e?.message || e).slice(0, 160)); }
  }
  return null;
}

// Las IAs a veces devuelven el JSON dentro de ```, dentro de una lista o con texto alrededor.
export function leerJSONIA(t) {
  const crudo = String(t || '');
  const a = crudo.search(/[[{]/), b = Math.max(crudo.lastIndexOf('}'), crudo.lastIndexOf(']'));
  if (a < 0 || b < a) return null;
  let o; try { o = JSON.parse(crudo.slice(a, b + 1)); } catch { return null; }
  if (Array.isArray(o)) o = o.find((x) => x && typeof x === 'object' && x.creativo) || o[0];
  if (o && !o.creativo && o.diagnostico?.creativo) o = o.diagnostico;
  return o && typeof o === 'object' ? o : null;
}

const MODELO_CF = '@cf/meta/llama-4-scout-17b-16e-instruct';
export async function pedirIACloudflare(env, sistema, datos, imagenes = []) {
  const ai = env.__ai || env.AI;
  const contenido = [{ type: 'text', text: datos + '\nRespondé solo con el JSON, sin texto antes ni después.' },
    ...imagenes.slice(0, 4).map((i) => ({ type: 'image_url', image_url: { url: `data:${i.inline_data.mime_type};base64,${i.inline_data.data}` } }))];
  try {
    const r = await Promise.race([new Promise((_, no) => setTimeout(() => no(new Error('tardó demasiado')), 40000)), ai.run(MODELO_CF, { messages: [{ role: 'system', content: sistema }, { role: 'user', content: contenido }], max_tokens: 3000, temperature: 0.6 })]);
    const t = typeof r?.response === 'string' ? r.response : (r?.response ? JSON.stringify(r.response) : '');
    if (!t) console.warn('IA de Cloudflare: respuesta vacía');
    return t || null;
  } catch (e) { console.warn('IA de Cloudflare falló:', String(e?.message || e).slice(0, 200)); return null; }
}

// Pedido aparte y opcional: si Meta no da las fotos, el resto del análisis sigue igual.
async function fotosDelPerfil(usuario, id, token, fetchFn) {
  const campos = `business_discovery.username(${usuario}){profile_picture_url,media.limit(8){media_type,media_url,thumbnail_url}}`;
  try {
    const r = await fetchFn(`${GRAPH}/${id}?fields=${encodeURIComponent(campos)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000) });
    const j = await r.json().catch(() => null);
    const bd = j?.business_discovery;
    if (!r.ok || !bd) { console.warn('Instagram: Meta no dio las fotos', r.status, j?.error?.code); return []; }
    return [bd.profile_picture_url, ...(bd.media?.data || []).map((m) => m.thumbnail_url || m.media_url)].filter((u) => /^https:\/\//.test(String(u || ''))).slice(0, 5);
  } catch { return []; }
}

export function textoInstagramParaIA(u, d) {
  if (!d) return '';
  if (!d.encontrado) return `Instagram: @${u} (no lo encontramos como cuenta pública de empresa o creador: puede ser personal o estar mal escrita; no inventes datos de la cuenta)`;
  return [
    `Instagram @${d.usuario} (datos reales de la API de Meta):`,
    `seguidores ${numero(d.seguidores)}, siguiendo ${numero(d.siguiendo)}, publicaciones ${numero(d.publicaciones)}`,
    d.nombre ? `nombre "${d.nombre}"` : '', d.bio ? `bio "${d.bio}"` : 'sin bio', d.web ? `link en la bio ${d.web}` : 'sin link en la bio',
    d.revisadas ? `últimas ${d.revisadas} publicaciones: promedio ${numero(d.megusta)} me gusta y ${numero(d.comentarios)} comentarios` + (d.interaccion !== null ? ` (interacción ${d.interaccion}% sobre seguidores)` : '') : 'sin publicaciones visibles',
    d.diasDesdeUltima !== null ? `última publicación hace ${d.diasDesdeUltima} días` : '',
    d.porSemana !== null ? `ritmo ~${d.porSemana} por semana` : '',
    d.revisadas ? `formatos: ${d.formatos.reels} reels, ${d.formatos.fotos} fotos, ${d.formatos.carruseles} carruseles` : ''
  ].filter(Boolean).join('; ');
}

// Observaciones por reglas cuando la IA no da puntos sobre la cuenta.
export function puntosInstagramPorReglas(d) {
  if (!d?.encontrado) return [];
  const l = [];
  if (!d.bio) l.push('Tu perfil no tiene bio: contá en una línea qué vendés y para quién.');
  if (!d.web) l.push('No tenés un link en la bio: sumá tu web o tu WhatsApp para que te escriban.');
  if (d.diasDesdeUltima !== null && d.diasDesdeUltima > 14) l.push(`Tu última publicación fue hace ${d.diasDesdeUltima} días: publicar seguido te mantiene visible.`);
  if (d.revisadas && d.formatos.reels === 0) l.push('En tus últimas publicaciones no hay reels, que son los que más alcance consiguen.');
  if (d.interaccion !== null && d.interaccion < 1) l.push(`Tu interacción ronda el ${d.interaccion}%: pocas personas comentan o dan me gusta.`);
  return l.slice(0, 3);
}

export function recomendarPorReglas({ dolor, web, chequeo }) {
  if (dolor === 'profesional') return { servicio: 'branding', plan: 'identidad', adicional: 'esencial' };
  if (dolor === 'publicar') return { servicio: 'redes', plan: 'esencial', adicional: '' };
  if (dolor === 'vender' && chequeo && chequeo.plataforma && /Shopify|Tiendanube/.test(chequeo.plataforma)) return { servicio: 'tienda', plan: 'diseno', adicional: 'esencial' };
  if (dolor === 'vender' && !web) return { servicio: 'tienda', plan: 'configurada', adicional: '' };
  if (!web || !chequeo || !chequeo.abre) return { servicio: 'web', plan: 'landing', adicional: 'esencial' };
  return { servicio: 'web', plan: 'institucional', adicional: '' };
}

export function validarRecomendacion(r) {
  if (!r || !plan(r.servicio, r.plan)) return null;
  const adicional = r.adicional && r.servicio !== 'redes' && plan('redes', r.adicional) ? r.adicional : '';
  return { servicio: r.servicio, plan: r.plan, adicional };
}

// Mejoras de base si Gemini no responde (según lo que le cuesta y lo que vimos en la web).
export function mejorasPorReglas(dolor, c) {
  const m = [];
  if (c && c.abre && !c.whatsapp) m.push('Sumá un botón de WhatsApp visible en tu web para que te escriban en un toque.');
  if (c && c.abre && !c.celular) m.push('Adaptá tu web al celular: la mayoría de tus clientes la va a abrir desde ahí.');
  if (c && c.abre && !c.descripcion) m.push('Agregá una descripción para Google, así aparecés mejor cuando te buscan.');
  if (!c) m.push('Tené un lugar propio con tus servicios, precios y WhatsApp, para no depender solo de Instagram.');
  const base = {
    vender: ['Mostrá precios y cómo comprar en un solo lugar: cada pregunta de más es una venta que se enfría.', 'Fijá historias destacadas con productos, precios y formas de pago.'],
    encontrar: ['Usá en tu perfil y tu web las palabras con las que te buscan (rubro + ciudad).', 'Publicá con constancia: el algoritmo muestra más a las cuentas que suben seguido.'],
    profesional: ['Unificá logo, colores y tipografía en tu perfil, tu web y tus publicaciones.', 'Cuidá la foto de perfil y la portada: es lo primero que ve un cliente nuevo.'],
    publicar: ['Armá una grilla con anticipación: es más fácil publicar seguido si ya está todo listo.', 'Alterná historias, publicaciones, carruseles y videos cortos para llegar a más gente.']
  }[dolor] || [];
  return m.concat(base).slice(0, 3);
}

// Creativo de base si Gemini no responde: paleta y 3 ideas de publicación según el rubro.
export function creativoPorReglas(rubro, dolor) {
  const r = rubro.toLowerCase();
  const paletas = [
    [/pan|pasteler|caf|comida|resto|cocina|torta|dulce/, ['#7a4a2b', '#e8b872', '#f6efe2']],
    [/barber/, ['#1c1a19', '#c49a5a', '#efe8df']],
    [/est[eé]tica|belleza|u[ñn]as|spa|maquill|peluquer/, ['#c98ca3', '#f3dde3', '#3d2b33']],
    [/ropa|indumentaria|moda|tienda|boutique|calzado/, ['#1f1f24', '#e9e4dc', '#d14d5b']],
    [/gim|fitness|deporte|entren|yoga/, ['#14342b', '#c8e64a', '#f4f3ee']],
    [/salud|odont|m[eé]dic|psico|nutri|kine|veterin/, ['#1f4e79', '#a9d6e5', '#f5fbff']]
  ];
  const colores = (paletas.find(([re]) => re.test(r)) || [null, ['#0f3d2e', '#ff2e7e', '#f4f3ee']])[1];
  const nombre = rubro.charAt(0).toUpperCase() + rubro.slice(1);
  // Tipo de negocio: no es lo mismo un local que da turnos que una tienda que vende productos.
  const tipo = /barber|peluquer|est[eé]tica|belleza|u[ñn]as|spa|maquill|tatu|masaj|depil|lash|pesta|ce[jñ]as/.test(r) ? 'turnos'
    : /gim|fitness|deporte|entren|yoga|pilates|crossfit|danza|baile/.test(r) ? 'clases'
    : /odont|m[eé]dic|salud|kine|nutri|psico|veterin|abogad|contad|consult|arquitect|inmobil|seguro|profesor|clases|escuela|academia/.test(r) ? 'profesional'
    : /pan|pasteler|caf|comida|resto|cocina|torta|dulce|pizza|burger|hamburg|helad|gastr|vino|cerve/.test(r) ? 'comida' : 'productos';
  const T = {
    turnos: { cta: 'Consultá por DM', etiqueta: 'ESTILO', accion: 'Escribinos por DM o WhatsApp y coordinamos',
      vender: [['Tu próximo cambio de look', 'Mostrá un corte o trabajo terminado y cómo sacar turno.'], ['Así sacás turno', 'Explicá en 3 pasos cómo reservar y los horarios.'], ['Los servicios más pedidos', 'Un carrusel con cada servicio y qué incluye.']],
      encontrar: [['¿Dónde estamos?', 'Contá tu zona, cómo llegar y tus horarios.'], ['Conocé al equipo', 'Las caras detrás de ' + nombre + ' generan confianza.'], ['Antes y después', 'El resultado habla solo: mostralo con buena luz.']],
      profesional: [['Antes y después', 'El resultado habla solo: mostralo con buena luz.'], ['Nuestra forma de trabajar', 'El cuidado y el detalle de cada servicio.'], ['Por qué elegirnos', 'Tres razones claras, sin vueltas.']],
      publicar: [['Detrás de escena', 'Un día normal en ' + nombre + ', contado en historias.'], ['¿Cuál elegís?', 'Dos estilos y una encuesta para que tu público vote.'], ['Tip rápido', 'Un consejo de cuidado entre visita y visita.']] },
    clases: { cta: 'Reservá tu clase', etiqueta: 'CLASES', accion: 'Escribinos por DM o WhatsApp para reservar tu clase',
      vender: [['Tu primera clase', 'Contá cómo es la primera clase y cómo anotarse.'], ['Horarios y planes', 'Los días, horarios y cómo anotarse, en una sola imagen.'], ['Lo que vas a lograr', 'Qué cambia después de un mes de entrenar.']],
      encontrar: [['¿Dónde estamos?', 'Tu zona, cómo llegar y horarios.'], ['Conocé a los profes', 'Quién te acompaña en cada clase.'], ['Un día en ' + nombre, 'Mostrá el ambiente de una clase real.']],
      profesional: [['Cómo trabajamos', 'El método y el seguimiento de cada alumno.'], ['Por qué elegirnos', 'Tres razones claras, sin vueltas.'], ['Preguntas frecuentes', 'Respondé las dudas de quien nunca vino.']],
      publicar: [['Ejercicio del día', 'Un movimiento simple explicado en un video corto.'], ['Mito o verdad', 'Una creencia común de tu rubro, aclarada.'], ['Detrás de escena', 'Cómo se prepara una clase.']] },
    profesional: { cta: 'Pedí tu consulta', etiqueta: 'CONSULTAS', accion: 'Escribinos por DM o WhatsApp para coordinar tu consulta',
      vender: [['¿Cuándo consultar?', 'Las señales de que es momento de pedir ayuda.'], ['Así es tu primera consulta', 'Qué pasa paso a paso, sin sorpresas.'], ['Lo que resolvemos', 'Los casos en los que más podemos ayudarte.']],
      encontrar: [['Dónde atendemos', 'Zona, modalidad y horarios.'], ['Quién te atiende', 'La experiencia y la forma de trabajar.'], ['3 cosas que no sabías', 'Datos útiles de tu especialidad.']],
      profesional: [['Cómo trabajamos', 'El proceso, claro y en orden.'], ['Por qué elegirnos', 'Tres razones claras, sin vueltas.'], ['Preguntas frecuentes', 'Respondé las dudas más comunes.']],
      publicar: [['Mito o verdad', 'Una creencia común, aclarada por un profesional.'], ['Tip rápido', 'Un consejo útil en un carrusel de 3 láminas.'], ['Pregunta del día', 'Una encuesta para conocer a tu público.']] },
    comida: { cta: 'Pedí por DM', etiqueta: 'HOY', accion: 'Hacé tu pedido por DM o WhatsApp',
      vender: [['Lo más pedido de la semana', 'Tu plato o producto estrella y cómo pedirlo.'], ['Así hacés tu pedido', 'En 3 pasos: elegís, escribís y retirás o te llega.'], ['Recién salido', 'El producto del día, con buena luz.']],
      encontrar: [['¿Dónde estamos?', 'Tu zona, horarios y si hacés envíos.'], ['Detrás de la cocina', 'Quién prepara todo en ' + nombre + '.'], ['3 cosas que no sabías', 'Curiosidades de lo que hacés.']],
      profesional: [['Hecho a mano', 'El proceso y los ingredientes, paso a paso.'], ['Por qué elegirnos', 'Tres razones claras, sin vueltas.'], ['Nuestra historia', 'Cómo empezó ' + nombre + '.']],
      publicar: [['Detrás de escena', 'Un día en la cocina, contado en historias.'], ['¿Cuál elegís?', 'Dos productos y una encuesta.'], ['Receta o tip', 'Un consejo para disfrutarlo mejor.']] },
    productos: { cta: 'Escribinos por DM', etiqueta: 'NUEVO', accion: 'Escribinos por DM o WhatsApp y te respondemos',
      vender: [['Lo más elegido', 'Tu producto estrella, con precio y cómo comprarlo.'], ['Así comprás', 'Explicá en 3 pasos cómo te compran y cómo pagan.'], ['Llegó lo nuevo', 'Mostrá la novedad con buena luz.']],
      encontrar: [['¿Dónde estamos?', 'Contá tu zona y si hacés envíos.'], ['3 cosas que no sabías', 'Datos curiosos de tu rubro que la gente guarda.'], ['Conocé al equipo', 'Las caras detrás de ' + nombre + ' generan confianza.']],
      profesional: [['Nuestra forma de trabajar', 'El proceso, el cuidado y el detalle.'], ['Por qué elegirnos', 'Tres razones claras, sin vueltas.'], ['Cómo elegir el tuyo', 'Una guía corta para decidir.']],
      publicar: [['Detrás de escena', 'Un día normal en ' + nombre + ', contado en historias.'], ['Pregunta del día', 'Una encuesta simple para que tu público participe.'], ['Tip rápido', 'Un consejo útil en un carrusel de 3 láminas.']] }
  }[tipo];
  const ideas = T[dolor] || T.vender;
  // Lo que va escrito sobre el post le habla al cliente final, no al dueño.
  const POST = {
    turnos: ['Renová tu estilo', 'Atención personalizada y un resultado que se nota.', 'Te esperamos para dejarte como querés: con tiempo, detalle y buena onda. ✂️', ['estilo', 'cuidadopersonal', 'look']],
    clases: ['Tu primera clase te espera', 'Entrená acompañado, a tu ritmo y sin vueltas.', 'No importa si nunca entrenaste: arrancás con alguien que te guía. 💪', ['entrenamiento', 'vidasana', 'motivacion']],
    profesional: ['Resolvelo con un profesional', 'Te escuchamos y te explicamos cada paso, claro.', 'Atención cercana y con experiencia, para que tomes la mejor decisión. 🤝', ['profesional', 'consulta', 'confianza']],
    comida: ['Recién hecho para vos', 'Sabor casero, preparado en el día.', 'Ingredientes frescos y mucho cariño en cada preparación. 😋', ['comidacasera', 'antojo', 'hechoamano']],
    productos: ['Lo que estabas buscando', 'Elegido con cuidado, listo para vos.', 'Cada producto está pensado para que lo disfrutes de verdad. ✨', ['tiendaonline', 'comprasonline', 'novedades']]
  }[tipo];
  const etiquetaRubro = r.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '') || 'emprendimiento';
  const escenas = [
    [/pan|pasteler|torta|dulce/, 'fresh artisan pastries and bread on a rustic wooden table, warm morning light, shallow depth of field', 'artisan bakery pastries'],
    [/caf/, 'latte art coffee cup on a marble counter in a cozy cafe, soft window light, warm tones', 'latte art coffee'],
    [/comida|resto|cocina|gastr/, 'beautifully plated dish on a dark table, restaurant ambience, moody warm light', 'plated food restaurant'],
    [/est[eé]tica|belleza|spa|skin|facial/, 'minimalist skincare bottles on a pale pink travertine pedestal, soft daylight with leaf shadows', 'skincare products'],
    [/u[ñn]as/, 'elegant manicure tools and nail polish bottles on a soft pastel surface, clean studio light', 'manicure nails'],
    [/peluquer|barber/, 'modern barber shop chair and tools, warm light, clean composition', 'barber shop'],
    [/ropa|indumentaria|moda|boutique/, 'folded clothing and a garment on a hanger in a minimalist boutique, soft natural light', 'fashion boutique clothes'],
    [/calzado|zapat/, 'pair of shoes on a clean concrete plinth, editorial studio light', 'shoes product'],
    [/gim|fitness|deporte|entren/, 'gym equipment, dumbbells and a towel in a bright modern gym, energetic light', 'gym workout'],
    [/yoga|pilates/, 'yoga mat and plants in a calm bright studio, morning sun', 'yoga studio'],
    [/odont|m[eé]dic|salud|kine|nutri|psico/, 'calm modern clinic interior with plants, bright clean light, trustworthy mood', 'modern clinic'],
    [/veterin|mascota/, 'happy dog sitting in a bright modern room, soft light', 'happy dog'],
    [/deco|mueble|hogar|dise[ñn]o/, 'styled interior corner with ceramic vases and a linen chair, soft daylight', 'interior decor'],
    [/flor|planta|vivero/, 'bouquet of fresh flowers on a table, soft natural light', 'flower bouquet'],
    [/joy|accesorio/, 'delicate gold jewelry on silk fabric, macro, soft light', 'gold jewelry']
  ];
  const elegida = escenas.find(([re]) => re.test(r)) || [null, 'stylish flat lay of products for a small local business, soft natural light, clean background', 'small business products'];
  const escena = elegida[1], busqueda = elegida[2] || escena.split(/[ ,]+/).slice(0, 4).join(' ');
  const publicacion = {
    titulo: POST[0], bajada: POST[1],
    copy: '✨ ' + POST[0] + '\n\n' + POST[2] + '\n\n📩 ' + T.accion + '.\n\n' + [etiquetaRubro, ...POST[3], 'argentina'].map((h) => '#' + h).join(' '),
    escena, busqueda, etiqueta: T.etiqueta, cta: T.cta
  };
  return { eslogan: nombre + ', hecho con identidad', colores, posts: ideas.map(([titulo, t]) => ({ titulo, texto: t })), publicacion };
}

export function puntajePorReglas(web, c, instagram, cuenta = null) {
  let n = 25;
  if (instagram) n += 10;
  if (cuenta?.encontrado) { if (cuenta.bio) n += 3; if (cuenta.web) n += 3; if (cuenta.diasDesdeUltima !== null && cuenta.diasDesdeUltima <= 14) n += 4; }
  if (web && c && c.abre) { n += 15; ['segura', 'celular', 'whatsapp', 'descripcion', 'imagenRedes'].forEach((k) => { if (c[k]) n += 8; }); }
  return Math.min(n, 90);
}

function puntosDeLaWeb(c) {
  if (!c) return [];
  if (!c.abre) return [{ ok: false, t: 'Tu web no abrió cuando la revisamos' + (c.estado ? ' (error ' + c.estado + ')' : '') + '.' }];
  return [
    { ok: c.segura, t: c.segura ? 'Es segura (https)' : 'No es segura: el navegador puede mostrar "No seguro"' },
    { ok: c.celular, t: c.celular ? 'Se adapta al celular' : 'No está preparada para celular' },
    { ok: c.whatsapp, t: c.whatsapp ? 'Tiene WhatsApp para que te escriban' : 'No vimos un botón de WhatsApp a simple vista en tu web' },
    { ok: !!c.descripcion, t: c.descripcion ? 'Tiene descripción para Google' : 'No tiene descripción para Google' },
    { ok: c.imagenRedes, t: c.imagenRedes ? 'Se ve bien al compartirla en redes' : 'Al compartirla en redes no muestra imagen' }
  ];
}

function catalogo() {
  return Object.entries(OFERTAS).map(([sv, o]) => o.planes.map((p) => `${sv}:${p.id} = ${o.nombre}, ${p.nombre}, $${p.precio}`).join('\n')).join('\n');
}

/** Deja como mucho 5 hashtags (el máximo que pidió Ori) y sin repetir. */
export function hastaCincoHashtags(copy) {
  const vistos = new Set(); let n = 0;
  return String(copy || '').replace(/#[\p{L}\p{N}_]+/gu, (h) => { const k = h.toLowerCase(); if (vistos.has(k) || n >= 5) return ''; vistos.add(k); n++; return h; }).replace(/[ \t]+\n/g, '\n').replace(/[ \t]{2,}/g, ' ').trim();
}

// Lo que se muestra en "Tu Instagram": números reales de Meta si los hay; si no, lo que la IA leyó de una captura.
function analisisInstagram(cuenta, capturas, iaIg) {
  const ig = iaIg && typeof iaIg === 'object' ? iaIg : null;
  const puntosIA = (Array.isArray(ig?.puntos) ? ig.puntos : []).map((x) => texto(x, 200)).filter(Boolean).slice(0, 3);
  if (cuenta?.encontrado) {
    return {
      seguidores: numero(cuenta.seguidores), publicaciones: numero(cuenta.publicaciones),
      bio: texto(ig?.bio, 240) || texto(cuenta.bio, 240), estilo: texto(ig?.estilo, 240),
      puntos: puntosIA.length ? puntosIA : puntosInstagramPorReglas(cuenta),
      interaccion: cuenta.interaccion, diasDesdeUltima: cuenta.diasDesdeUltima, fuente: 'meta'
    };
  }
  if (capturas && ig) {
    return { seguidores: texto(ig.seguidores, 30), publicaciones: texto(ig.publicaciones, 30), bio: texto(ig.bio, 240), estilo: texto(ig.estilo, 240), puntos: puntosIA, fuente: 'captura' };
  }
  return null;
}

export async function responderDiagnostico(request, env = {}) {
  if (request.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const origen = request.headers.get('Origin');
  if (origen && new URL(origen).host !== new URL(request.url).host) return json({ error: 'Origen no permitido.' }, 403);
  const ip = request.headers.get('CF-Connecting-IP') || 'sin-ip';
  if (!pasaElLimite(ip)) return json({ error: 'Pediste varios diagnósticos seguidos. Probá en un minuto.' }, 429);
  let b;
  try { b = await request.json(); } catch { return json({ error: 'Pedido inválido.' }, 400); }
  const instagram = limpiarInstagram(b?.instagram);
  const web = limpiarWeb(b?.web);
  const rubro = texto(b?.rubro, 80);
  const dolor = DOLORES[b?.dolor] ? b.dolor : '';
  const detalle = texto(b?.detalle, 300);
  // Capturas del perfil de Instagram (opcionales): hasta 2 imágenes JPEG/PNG/WEBP en base64, ya achicadas en el navegador.
  const capturas = (Array.isArray(b?.capturas) ? b.capturas : []).slice(0, 3)
    .map((c) => String(c || '').match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/))
    .filter((m) => m && m[2].length < 1600000).map((m) => ({ inline_data: { mime_type: m[1], data: m[2] } }));
  if (!rubro) return json({ error: 'Contanos a qué se dedica tu negocio.' }, 400);
  if (!dolor) return json({ error: 'Elegí qué te cuesta más hoy.' }, 400);
  if (b?.web && !web) return json({ error: 'La dirección de tu web no parece válida. Probá con algo como tunegocio.com.ar.' }, 400);

  const [chequeo, cuenta] = await Promise.all([
    web ? revisarWeb(web, env.__fetch || fetch) : null,
    instagram ? leerInstagram(instagram, env, env.__fetch || fetch) : null
  ]);
  let reco = recomendarPorReglas({ dolor, web, chequeo });
  let ia = null, fuente = '';
  const delPerfil = (env.GEMINI_API_KEY || env.OPENROUTER_API_KEY || env.AI || env.__ai) && cuenta?.imagenes?.length ? await imagenesParaIA(cuenta.imagenes, env.__fetch || fetch) : [];

  if (env.GEMINI_API_KEY || env.OPENROUTER_API_KEY || env.AI || env.__ai) {
    let datos = [
      `Rubro: ${rubro}`, `Qué le cuesta: ${DOLORES[dolor]}`, detalle ? `Lo que cuenta: ${detalle}` : '',
      cuenta ? textoInstagramParaIA(instagram, cuenta) + (capturas.length ? ` (además adjunta ${capturas.length} imagen(es))` : '') :
      instagram ? `Instagram: @${instagram}` + (capturas.length ? ` (adjunta ${capturas.length} imagen(es): pueden ser capturas de su perfil o fotos de referencia como productos, logo o local)` : ' (sin capturas: no lo podemos ver por dentro, no inventes seguidores ni datos de la cuenta)') : 'No pasó Instagram.' + (capturas.length ? ` Adjunta ${capturas.length} foto(s) de referencia.` : ''),
      chequeo ? `Web ${web}: ${chequeo.abre ? 'abre' : 'no abre'}; segura ${!!chequeo.segura}; celular ${!!chequeo.celular}; WhatsApp ${!!chequeo.whatsapp}; descripción "${chequeo.descripcion || ''}"; título "${chequeo.titulo || ''}"; plataforma ${chequeo.plataforma || 'desconocida'}; texto: ${chequeo.extracto || ''}` : 'No tiene web.'
    ].filter(Boolean).join('\n');
    const sistema = [
        'Sos el consultor de Studio Nodenda, un estudio argentino de branding, sitios web, tiendas online y contenido para redes. Escribís en español rioplatense (vos), cálido y concreto.',
        'Con los datos del negocio, devolvé SOLO un JSON con: resumen (1 oración), puntaje (0 a 100: qué tan lista está su presencia digital para vender, sé realista), mejoras (3 mejoras concretas y accionables, de 1 oración cada una), instagram (si hay datos reales de su cuenta o alguna imagen es una captura de su perfil de Instagram: {seguidores (texto tal cual se ve o ""), publicaciones (texto o ""), bio (1 oración sobre su bio), estilo (1 oración sobre su grilla y colores), puntos (2 o 3 observaciones concretas de lo que se ve)}; si no hay datos reales ni captura de perfil, null), recomendacion {servicio, plan, adicional, porque}, creativo {eslogan (máx 8 palabras), colores (3 colores hex; si hay imágenes, basados en los colores de su marca), posts (3 objetos {titulo, texto}: ideas de publicación para su Instagram, título máx 6 palabras, texto máx 20), publicacion {titulo (máx 6 palabras, gancho potente que frene el scroll, va escrito grande sobre la imagen del post), bajada (máx 12 palabras, el beneficio concreto para el cliente, también va sobre la imagen), etiqueta (máx 2 palabras en mayúsculas para un sticker del post, por ejemplo NUEVO, TIP, ¿SABÍAS?, HECHO A MANO; sin promociones ni descuentos inventados), cta (máx 4 palabras, la acción que tiene que hacer quien lo ve, por ejemplo Escribinos por DM o Reservá tu turno), copy (el texto para la descripción del post, pensado para convertir: primera línea gancho con un emoji, después 2 o 3 frases cortas con el beneficio y algún emoji (entre 3 y 6 emojis en total, sin exagerar), un llamado a la acción claro con emoji como escribir por DM o WhatsApp; en español rioplatense, cálido; sin inventar precios, promociones ni datos; separá en párrafos cortos con saltos de línea; al final EXACTAMENTE 5 hashtags en minúscula del rubro, el producto y la zona si se conoce), busqueda (EN INGLÉS: 2 a 4 palabras clave para buscar una foto de stock que represente al rubro y al producto, por ejemplo artisan bread bakery; si adjuntó fotos, NO las vamos a usar: buscá una foto nueva con la misma idea, el mismo tipo de producto y la misma estética), escena (EN INGLÉS: descripción de una foto realista y nueva para el fondo del post, propia del rubro y del estilo de la marca (si adjuntó fotos, inspirada en su estética, colores y tipo de producto, sin copiarlas), con luz y encuadre; sin personas de frente, sin texto, sin letras, sin logos)}}.',
        'Si hay imágenes, usalas: describí solo lo que se ve en ellas, y tomá de ahí los colores y el estilo para el creativo y las mejoras. Si no se ve algo, dejalo vacío.',
        'recomendacion.servicio y recomendacion.plan tienen que ser uno de estos (formato servicio:plan). adicional es "" o un plan de redes (esencial o integral) si suma valor y el servicio no es redes:',
        catalogo(),
        'El post le habla al cliente final del negocio, no al dueño. Adaptalo al tipo de negocio: una barbería, peluquería o centro de estética ofrece servicios (corte, estilo, turnos o atención), no pedidos ni envíos; un profesional ofrece consultas; una tienda vende productos. Nunca uses una idea que no corresponda al rubro.',
        'No inventes datos de su cuenta de Instagram ni resultados. No prometas ventas.'
      ].join('\n');
    datos = datos + (delPerfil.length ? `\nTambién van ${delPerfil.length} imagen(es) reales de su Instagram (foto de perfil y últimas publicaciones): sacá de ahí los 3 colores de su marca (el que más identifica su logo o su estética, uno claro y uno oscuro), tal como se ven, sin inventar.` : '') + (chequeo?.colores?.length ? `\nColores que usa su web: ${chequeo.colores.join(', ')}.` : '');
    const imagenes = [...capturas, ...delPerfil];
    const sirve = (t) => !!leerJSONIA(t)?.creativo;
    // Las tres IAs gratis corren a la vez y gana la primera respuesta completa: así un cupo agotado o un modelo lento no frena el diagnóstico.
    const intentos = [];
    if (env.GEMINI_API_KEY) intentos.push(pedirGemini(env, {
      systemInstruction: { parts: [{ text: sistema }] },
      contents: [{ role: 'user', parts: [{ text: datos }, ...imagenes] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 8192, responseMimeType: 'application/json' }
    }, sirve, 40000).then((r) => (r.texto ? { t: r.texto, f: 'ia1' } : null)));
    if (env.OPENROUTER_API_KEY) intentos.push(pedirOpenRouter(env, sistema, datos, imagenes, env.__fetch || fetch).then((t) => (t ? { t, f: 'ia2' } : null)));
    if (env.__ai || env.AI) intentos.push(pedirIACloudflare(env, sistema, datos, imagenes).then((t) => (t && sirve(t) ? { t, f: 'ia3' } : null)));
    const gana = await Promise.any(intentos.map((p) => p.then((x) => x || Promise.reject(new Error('sin respuesta'))))).catch(() => null);
    let salida = gana?.t || null; fuente = gana?.f || '';
    if (salida) {
      ia = leerJSONIA(salida);
    }
    const v = ia && validarRecomendacion(ia.recomendacion);
    if (v) reco = v;
  }

  const p = plan(reco.servicio, reco.plan), a = reco.adicional ? plan('redes', reco.adicional) : null;
  let colores = (ia?.creativo?.colores || []).filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 3);
  let posts = (ia?.creativo?.posts || []).map((x) => ({ titulo: texto(x?.titulo, 60), texto: texto(x?.texto, 160) })).filter((x) => x.titulo).slice(0, 3);
  let eslogan = texto(ia?.creativo?.eslogan, 80);
  const reglas = creativoPorReglas(rubro, dolor);
  const pi = ia?.creativo?.publicacion || {};
  const publicacion = {
    titulo: texto(pi.titulo, 60) || reglas.publicacion.titulo,
    bajada: texto(pi.bajada, 110) || reglas.publicacion.bajada,
    // si la IA armó el post pero no el texto, el texto sale de lo que ella escribió (no de las reglas), para que no se contradigan
    copy: String(pi.copy || pi.descripcion || pi.caption || pi.texto || '').trim().slice(0, 900) ||
      (texto(pi.titulo, 60) ? '✨ ' + texto(pi.titulo, 60) + '\n\n' + (texto(pi.bajada, 110) || '') + '\n\n📩 ' + (texto(pi.cta, 32) || 'Escribinos') + ' por DM o WhatsApp.\n\n' + (reglas.publicacion.copy.match(/#\S+/g) || []).join(' ') : reglas.publicacion.copy),
    escena: texto(pi.escena, 300) || reglas.publicacion.escena,
    etiqueta: texto(pi.etiqueta, 20).toUpperCase() || reglas.publicacion.etiqueta,
    cta: texto(pi.cta, 32) || reglas.publicacion.cta,
    busqueda: texto(pi.busqueda, 60).replace(/[^a-z0-9 ]/gi, ' ').replace(/\s+/g, ' ').trim() || reglas.publicacion.busqueda
  };
  publicacion.copy = hastaCincoHashtags(publicacion.copy);
  if (colores.length < 3 || posts.length < 3) { const f = creativoPorReglas(rubro, dolor); colores = colores.length === 3 ? colores : f.colores; posts = posts.length === 3 ? posts : f.posts; eslogan = eslogan || f.eslogan; }
  return json({
    ok: true,
    instagram, web,
    conIA: !!ia, fuente: ia ? fuente : 'reglas', fotosLeidas: delPerfil.length, fotosPerfil: cuenta?.imagenes?.length || 0,
    puntaje: (() => { const n = Math.round(Number(ia?.puntaje)); if (n >= 0 && n <= 100) return n; return puntajePorReglas(web, chequeo, instagram, cuenta); })(),
    instagramAnalisis: analisisInstagram(cuenta, capturas.length, ia?.instagram),
    instagramEncontrado: cuenta ? cuenta.encontrado : null,
    capturas: capturas.length,
    resumen: texto(ia?.resumen, 300),
    mejoras: (() => { const l = (Array.isArray(ia?.mejoras) ? ia.mejoras : []).map((m) => texto(m, 240)).filter(Boolean).slice(0, 3); return l.length ? l : mejorasPorReglas(dolor, chequeo); })(),
    chequeo: puntosDeLaWeb(chequeo),
    recomendacion: {
      servicio: reco.servicio, servicioNombre: OFERTAS[reco.servicio].nombre,
      plan: reco.plan, planNombre: p.nombre, precio: p.precio,
      adicional: a ? a.id : '', adicionalNombre: a ? a.nombre : '', precioAdicional: a ? a.precio : 0,
      total: p.precio + (a ? a.precio : 0),
      porque: texto(ia?.recomendacion?.porque, 300)
    },
    creativo: { eslogan, colores, posts, publicacion }
  });
}
