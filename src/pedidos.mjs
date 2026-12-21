// Solicitudes del formulario de contacto (POST /api/pedido) y medición del embudo (POST /api/evento).
// Se guardan en el mismo Durable Object del editor y se ven en /editar (con la contraseña del editor).
// Los precios salen de datos.js a través de ofertas.generado.mjs: acá no se escribe ningún precio.
import { OFERTAS } from './ofertas.generado.mjs';

export const ESTADOS = ['nuevo', 'contactado', 'pagado', 'descartado'];

const MAX_CUERPO = 6 * 1024 * 1024;
const MAX_FOTOS = 3;
const MAX_FOTO = 1950 * 1024; // en caracteres de la data URL (un PDF de 1,4 MB)
const LIMITE_POR_HORA = 6;

function json(datos, status = 200) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  });
}

function texto(v, max) {
  return String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}

// Solo direcciones web normales. Si alguien escribe "@mimarca" o "mimarca.com", se completa.
export function limpiarEnlace(v) {
  let t = texto(v, 300).replace(/\s+/g, '');
  if (!t) return '';
  if (/^@[\w.]{1,30}$/.test(t)) t = 'https://www.instagram.com/' + t.slice(1) + '/';
  if (!/^https?:\/\//i.test(t)) t = 'https://' + t;
  try {
    const u = new URL(t);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return '';
    return u.toString();
  } catch {
    return '';
  }
}

// Deja el WhatsApp listo para wa.me: si escriben "264 555 1234" o "0264 15 555 1234" queda 5492645551234.
export function normalizarWhatsapp(v) {
  const crudo = String(v ?? '').trim();
  let d = crudo.replace(/\D/g, '').slice(0, 20);
  if (crudo.startsWith('+') && !d.startsWith('54')) return d; // número de otro país
  if (d.startsWith('54')) d = d.slice(2);
  if (d.startsWith('9') && d.length === 11) d = d.slice(1);
  if (d.startsWith('0')) d = d.slice(1);
  if (d.length === 12) { // código de área + 15 + número
    const m = d.match(/^(\d{2,4})15(\d{6,8})$/);
    if (m && (m[1] + m[2]).length === 10) d = m[1] + m[2];
  }
  return d.length === 10 ? '549' + d : crudo.replace(/\D/g, '').slice(0, 20);
}

function nuevoId() {
  const r = crypto.getRandomValues(new Uint8Array(4));
  return Date.now().toString(36) + '-' + Array.from(r, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Valida lo que llega del formulario. Devuelve { error } o { pedido, fotos }.
export function validarPedido(body) {
  if (!body || typeof body !== 'object') return { error: 'No llegaron los datos del formulario.' };
  if (texto(body.sitio, 100)) return { error: 'No se pudo enviar.' }; // campo trampa para robots
  const servicio = OFERTAS[body.servicio] || body.servicio === 'otros' ? body.servicio : '';
  const planes = (OFERTAS[servicio] && OFERTAS[servicio].planes) || [];
  const consulta = OFERTAS[servicio] && OFERTAS[servicio].consulta && OFERTAS[servicio].consulta.id === body.plan ? OFERTAS[servicio].consulta : null; // plan sin precio
  const plan = planes.find((p) => p.id === body.plan) || null;
  const adicional = plan && body.adicional ? (OFERTAS.redes.planes.find((p) => p.id === body.adicional) || null) : null;
  const nombre = texto(body.nombre, 80);
  const whatsapp = normalizarWhatsapp(body.whatsapp);
  const quiere = texto(body.quiere, 3000);
  if (!nombre) return { error: 'Completá tu nombre.' };
  if (!servicio) return { error: 'Elegí qué servicio necesitás.' };
  if (whatsapp.length < 8) return { error: 'Dejanos un WhatsApp válido para escribirte.' };
  if (quiere.length < 10) return { error: 'Contanos un poco más de lo que necesitás.' };
  if (body.acepta !== true) return { error: 'Para enviar tenés que aceptar la política de privacidad.' };

  const referencias = (Array.isArray(body.referencias) ? body.referencias : String(body.referencias || '').split(/[\s,]+/))
    .map(limpiarEnlace).filter(Boolean).slice(0, 8);
  const fotos = (Array.isArray(body.fotos) ? body.fotos : []).slice(0, MAX_FOTOS);
  for (const f of fotos) {
    if (typeof f !== 'string' || f.length > MAX_FOTO || !/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/.test(f)) {
      return { error: 'Algún archivo no se pudo leer o pesa más de 1,4 MB. Probá con JPG, PNG o PDF.' };
    }
  }
  const total = plan ? plan.precio + (adicional ? adicional.precio : 0) : 0;
  const pedido = {
    id: nuevoId(),
    fecha: new Date().toISOString(),
    estado: 'nuevo',
    servicio,
    servicioNombre: servicio === 'otros' ? 'Otro proyecto' : OFERTAS[servicio].nombre,
    plan: plan ? plan.id : (consulta ? consulta.id : ''),
    planNombre: plan ? plan.nombre : (consulta ? consulta.nombre + ' (a consultar)' : ''),
    precioPlan: plan ? plan.precio : 0,
    adicional: adicional ? adicional.id : '',
    adicionalNombre: adicional ? adicional.nombre : '',
    precioAdicional: adicional ? adicional.precio : 0,
    total,
    nombre,
    negocio: texto(body.negocio, 100),
    whatsapp,
    email: texto(body.email, 120),
    quiere,
    especial: texto(body.especial, 2000),
    referencias,
    instagram: limpiarEnlace(body.instagram),
    fotos: fotos.length
  };
  return { pedido, fotos };
}

export async function recibirPedido(request, storage) {
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const url = new URL(request.url);
  const origen = request.headers.get('origin');
  if (origen && origen !== url.origin) return json({ error: 'Origen no permitido.' }, 403);
  const largo = Number(request.headers.get('content-length') || 0);
  if (largo > MAX_CUERPO) return json({ error: 'Las fotos pesan demasiado. Probá con menos o más livianas.' }, 413);

  const clave = `limite-pedido:${request.headers.get('cf-connecting-ip') || 'local'}`;
  let r = (await storage.get(clave)) || { n: 0, desde: Date.now() };
  if (Date.now() - r.desde > 60 * 60 * 1000) r = { n: 0, desde: Date.now() };
  if (r.n >= LIMITE_POR_HORA) return json({ error: 'Ya recibimos varios pedidos desde tu conexión. Escribinos por WhatsApp.' }, 429);

  const crudo = await request.text().catch(() => '');
  if (crudo.length > MAX_CUERPO) return json({ error: 'Las fotos pesan demasiado. Probá con menos o más livianas.' }, 413);
  let body = null;
  try { body = JSON.parse(crudo); } catch { body = null; }
  const v = validarPedido(body);
  if (v.error) return json({ error: v.error }, 400);

  await storage.put(clave, { n: r.n + 1, desde: r.desde });
  for (let i = 0; i < v.fotos.length; i++) await storage.put(`pedido-foto:${v.pedido.id}:${i}`, v.fotos[i]);
  await storage.put(`pedido:${v.pedido.id}`, v.pedido);
  await sumarEvento(storage, 'formulario_enviado', v.pedido.servicio + (v.pedido.plan ? ':' + v.pedido.plan : ''));
  return json({ ok: true, id: v.pedido.id, total: v.pedido.total });
}

// Rutas de la bandeja, ya con la sesión del editor comprobada.
export async function manejarPedidosAdmin(request, storage) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if (url.pathname === '/api/editor/pedidos' && method === 'GET') {
    const lista = await storage.list({ prefix: 'pedido:' });
    const pedidos = Array.from(lista.values()).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    return json({ pedidos });
  }

  if (url.pathname === '/api/editor/pedido-foto' && method === 'GET') {
    const id = String(url.searchParams.get('id') || '');
    const n = Number(url.searchParams.get('n'));
    if (!/^[a-z0-9-]{6,40}$/.test(id) || !(n >= 0 && n < MAX_FOTOS)) return json({ error: 'Foto inválida.' }, 400);
    const dato = await storage.get(`pedido-foto:${id}:${n}`);
    const m = typeof dato === 'string' && dato.match(/^data:(image\/(?:jpeg|png|webp)|application\/pdf);base64,(.+)$/);
    if (!m) return json({ error: 'No existe esa foto.' }, 404);
    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: { 'Content-Type': m[1], 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `inline; filename="${id}-${n + 1}.${m[1].split('/')[1]}"` } });
  }

  if (url.pathname === '/api/editor/embudo' && method === 'GET') {
    const lista = await storage.list({ prefix: 'met:' });
    const eventos = {};
    for (const [k, v] of lista) eventos[k.slice(4)] = v;
    return json({ eventos, desde: (await storage.get('met-desde')) || null });
  }

  if (url.pathname === '/api/editor/pedido-estado' && method === 'POST') {
    const body = await request.json().catch(() => null);
    const p = body && (await storage.get(`pedido:${String(body.id || '')}`));
    if (!p) return json({ error: 'No existe ese pedido.' }, 404);
    if (!ESTADOS.includes(body.estado)) return json({ error: 'Estado inválido.' }, 400);
    p.estado = body.estado;
    await storage.put(`pedido:${p.id}`, p);
    return json({ ok: true });
  }

  if (url.pathname === '/api/editor/pedido-borrar' && method === 'POST') {
    const body = await request.json().catch(() => null);
    const p = body && (await storage.get(`pedido:${String(body.id || '')}`));
    if (!p) return json({ error: 'No existe ese pedido.' }, 404);
    for (let i = 0; i < MAX_FOTOS; i++) await storage.delete(`pedido-foto:${p.id}:${i}`);
    await storage.delete(`pedido:${p.id}`);
    return json({ ok: true });
  }

  return null;
}

// ---- Medición del embudo: contadores anónimos, sin cookies ni datos personales ----
export const EVENTOS = ['visita_servicio', 'ver_planes', 'plan_elegido', 'recomendacion_mostrada', 'adicional_aceptado', 'adicional_rechazado',
  'resumen_mostrado', 'abandono', 'whatsapp', 'formulario_enviado', 'salida_mostrada', 'salida_aceptada', 'combo_elegido', 'consulta_whatsapp', 'diagnostico_pedido', 'diagnostico_listo', 'diagnostico_plan', 'diagnostico_whatsapp', 'diagnostico_post', 'diagnostico_post_bajar', 'diagnostico_post_copiar', 'nodo_diagnostico'];
const LIMITE_EVENTOS_HORA = 150;

async function sumarEvento(storage, evento, etiqueta) {
  const clave = `met:${evento}`;
  const actual = (await storage.get(clave)) || {};
  const e = String(etiqueta || '-').slice(0, 60);
  actual[e] = (actual[e] || 0) + 1;
  await storage.put(clave, actual);
  if (!(await storage.get('met-desde'))) await storage.put('met-desde', new Date().toISOString());
}

export async function recibirEvento(request, storage) {
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const url = new URL(request.url);
  const origen = request.headers.get('origin');
  if (origen && origen !== url.origin) return json({ error: 'Origen no permitido.' }, 403);
  const crudo = (await request.text().catch(() => '')).slice(0, 500);
  let body = null;
  try { body = JSON.parse(crudo); } catch { body = null; }
  const evento = body && EVENTOS.includes(body.e) ? body.e : '';
  const etiqueta = String((body && body.d) || '-').replace(/[^\w:+.-]/g, '').slice(0, 60) || '-';
  if (!evento) return json({ error: 'Evento inválido.' }, 400);
  const clave = `limite-evento:${request.headers.get('cf-connecting-ip') || 'local'}`;
  let r = (await storage.get(clave)) || { n: 0, desde: Date.now() };
  if (Date.now() - r.desde > 60 * 60 * 1000) r = { n: 0, desde: Date.now() };
  if (r.n >= LIMITE_EVENTOS_HORA) return json({ ok: true, ignorado: true });
  await storage.put(clave, { n: r.n + 1, desde: r.desde });
  await sumarEvento(storage, evento, etiqueta);
  return json({ ok: true });
}
