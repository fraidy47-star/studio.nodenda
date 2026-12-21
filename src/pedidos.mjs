// Pedidos de los packs de lanzamiento (landing y web institucional).
// El formulario público de /packs manda POST /api/pedido. Se guarda en el mismo
// Durable Object del editor y se ve en /editar, pestaña Pedidos (con la contraseña del editor).

export const PACKS = { landing: { nombre: 'Landing page', precio: 190000 }, web: { nombre: 'Web institucional', precio: 330000 } };
export const EXTRA_CREATIVOS = { nombre: '5 creativos para Instagram', precio: 25000 };
export const ESTADOS = ['nuevo', 'contactado', 'pagado', 'descartado'];

const MAX_CUERPO = 6 * 1024 * 1024;
const MAX_FOTOS = 3;
const MAX_FOTO = 1500 * 1024; // en caracteres de la data URL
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
  const pack = PACKS[body.pack] ? body.pack : '';
  const nombre = texto(body.nombre, 80);
  const whatsapp = normalizarWhatsapp(body.whatsapp);
  const quiere = texto(body.quiere, 3000);
  if (!nombre) return { error: 'Completá tu nombre.' };
  if (!pack) return { error: 'Elegí si querés una landing o una web institucional.' };
  if (whatsapp.length < 8) return { error: 'Dejanos un WhatsApp válido para escribirte.' };
  if (quiere.length < 10) return { error: 'Contanos un poco más de lo que querés en tu página.' };
  if (body.acepta !== true) return { error: 'Para enviar tenés que aceptar la política de privacidad.' };

  const referencias = (Array.isArray(body.referencias) ? body.referencias : String(body.referencias || '').split(/[\s,]+/))
    .map(limpiarEnlace).filter(Boolean).slice(0, 8);
  const fotos = (Array.isArray(body.fotos) ? body.fotos : []).slice(0, MAX_FOTOS);
  for (const f of fotos) {
    if (typeof f !== 'string' || f.length > MAX_FOTO || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f)) {
      return { error: 'Alguna foto no se pudo leer. Probá con otra en JPG o PNG.' };
    }
  }
  const creativos = body.creativos === true;
  const total = PACKS[pack].precio + (creativos ? EXTRA_CREATIVOS.precio : 0);
  const pedido = {
    id: nuevoId(),
    fecha: new Date().toISOString(),
    estado: 'nuevo',
    pack,
    packNombre: PACKS[pack].nombre,
    creativos,
    total,
    nombre,
    whatsapp,
    email: texto(body.email, 120),
    quiere,
    especial: texto(body.especial, 2000),
    referencias,
    instagram: limpiarEnlace(body.instagram),
    webActual: limpiarEnlace(body.webActual),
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
  return json({ ok: true, id: v.pedido.id, total: v.pedido.total, pack: v.pedido.packNombre, creativos: v.pedido.creativos });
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
    const m = typeof dato === 'string' && dato.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) return json({ error: 'No existe esa foto.' }, 404);
    const bin = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
    return new Response(bin, { headers: { 'Content-Type': m[1], 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `inline; filename="${id}-${n + 1}.${m[1].split('/')[1]}"` } });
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
