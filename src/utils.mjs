// Utilidades puras compatibles con Cloudflare Workers y Node.js 22

// Los planes se llaman igual en todos los servicios: Básico, Completo y Premium.
export const PLANES = {
  'Catálogo Básico': { servicio: 'Catálogo digital', limite_productos: 30, limite_fotos: 3 },
  'Catálogo Completo': { servicio: 'Catálogo digital', limite_productos: 100, limite_fotos: 5 },
  'Catálogo Premium': { servicio: 'Catálogo digital', limite_productos: 150, limite_fotos: 10 },
  'Sitio web Básico': { servicio: 'Sitio web', limite_productos: 30, limite_fotos: 3 },
  'Sitio web Completo': { servicio: 'Sitio web', limite_productos: 100, limite_fotos: 5 },
  'Sitio web Premium': { servicio: 'Sitio web', limite_productos: 150, limite_fotos: 10 }
};

// Nombres viejos que pueden estar guardados en proyectos existentes.
export const NOMBRES_VIEJOS_PLAN = {
  'Catálogo Pro': 'Catálogo Premium',
  'Landing': 'Sitio web Básico',
  'Profesional': 'Sitio web Completo',
  'Premium': 'Sitio web Premium'
};

export function nombrePlan(plan) {
  return NOMBRES_VIEJOS_PLAN[plan] || plan;
}

export function obtenerServicioDePlan(plan) {
  plan = nombrePlan(plan);
  if (PLANES[plan]?.servicio) return PLANES[plan].servicio;
  const txt = String(plan || '').toLowerCase();
  if (txt.includes('catálogo') || txt.includes('catalogo')) return 'Catálogo digital';
  return 'Sitio web';
}

export const PROPORCIONES_VALIDAS = ['4:5', '1:1', '16:9'];
export const MAX_BYTES_FOTO = 8 * 1024 * 1024; // 8 MB
export const WHATSAPP_ESTUDIO_DEFAULT = '5492644635321';

const encoder = new TextEncoder();

export function ahoraISO() {
  return new Date().toISOString();
}

export function sumarMsISO(ms) {
  return new Date(Date.now() + ms).toISOString();
}

export function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function generarId(prefijo = 'id') {
  return `${prefijo}_${randomHex(10)}`;
}

export function generarCodigoOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(arr[0] % 1000000).padStart(6, '0');
}

export async function sha256Hex(texto) {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(String(texto)));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function firmarHmac(mensaje, secreto) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(String(secreto)),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(String(mensaje)));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function comparacionConstante(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

const PBKDF2_ITERACIONES = 100000;

function bytesAHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexABytes(hex) {
  const limpio = String(hex || '').trim();
  if (!limpio || limpio.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(limpio)) return null;
  const out = new Uint8Array(limpio.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(limpio.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function validarPassword(password) {
  const s = String(password == null ? '' : password);
  if (s.length < 6) {
    return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }
  if (s.length > 128) {
    return { ok: false, error: 'La contraseña no puede superar los 128 caracteres.' };
  }
  if (!s.trim()) {
    return { ok: false, error: 'La contraseña no puede ser solo espacios.' };
  }
  return { ok: true, valor: s };
}

/** Cálculo PBKDF2. En Cloudflare se ejecuta dentro del Durable Object, que tiene más tiempo de procesador. */
export async function derivarPBKDF2(password, saltHex, iteraciones) {
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(password), { name: 'PBKDF2' }, false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: hexABytes(saltHex), iterations: iteraciones, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return bytesAHex(new Uint8Array(bits));
}

export async function hashPassword(password, derivar = derivarPBKDF2) {
  const val = validarPassword(password);
  if (!val.ok) throw new Error(val.error);
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const hash = await derivar(val.valor, bytesAHex(salt), PBKDF2_ITERACIONES);
  return `pbkdf2_sha256$${PBKDF2_ITERACIONES}$${bytesAHex(salt)}$${hash}`;
}

export async function verificarPassword(password, storedHash, derivar = derivarPBKDF2) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;
  const partes = storedHash.split('$');
  if (partes.length !== 4 || partes[0] !== 'pbkdf2_sha256') return false;
  const iteraciones = Number(partes[1]);
  if (!Number.isInteger(iteraciones) || iteraciones < 10000 || iteraciones > 500000) return false;
  const salt = hexABytes(partes[2]);
  const esperadoHex = partes[3];
  if (!salt || !esperadoHex) return false;

  const actualHex = await derivar(String(password), bytesAHex(salt), iteraciones);
  return comparacionConstante(actualHex, esperadoHex);
}

export function normalizarEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function esEmailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizarEmail(email));
}

export function crearSlug(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'proyecto';
}

// Detecta etiquetas HTML, comentarios HTML, esquemas peligrosos o manejadores inline.
const RE_HTML_TAG = /<\/?[a-zA-Z!][a-zA-Z0-9:-]*(\s[^>]*)?>|<!--|-->/;
const RE_SCRIPT_URI = /\b(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i;
const RE_EVENT_HANDLER = /\bon[a-z]{2,20}\s*=/i;

export function contieneHtmlOScript(valor) {
  const s = String(valor || '');
  return RE_HTML_TAG.test(s) || RE_SCRIPT_URI.test(s) || RE_EVENT_HANDLER.test(s);
}

export function validarTextoPlano(valor, { campo = 'texto', requerido = false, max = 200 } = {}) {
  const limpio = String(valor == null ? '' : valor).replace(/\r\n/g, '\n').trim();
  if (requerido && !limpio) {
    return { ok: false, error: `Completá el campo "${campo}".` };
  }
  if (limpio.length > max) {
    return { ok: false, error: `El campo "${campo}" no puede superar los ${max} caracteres.` };
  }
  if (contieneHtmlOScript(limpio)) {
    return {
      ok: false,
      error: `No podés guardar código ni etiquetas HTML en "${campo}". Escribí solo texto plano.`
    };
  }
  return { ok: true, valor: limpio };
}

export function validarListaVariantes(lista, campo = 'variantes') {
  const arr = Array.isArray(lista)
    ? lista
    : typeof lista === 'string'
      ? lista.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
  const salida = [];
  for (const item of arr) {
    const r = validarTextoPlano(item, { campo, requerido: false, max: 40 });
    if (!r.ok) return r;
    if (r.valor && !salida.includes(r.valor)) {
      salida.push(r.valor);
    }
    if (salida.length >= 25) break;
  }
  return { ok: true, valor: salida };
}

export function validarPrecio(valor, { requerido = true, campo = 'precio' } = {}) {
  if (valor === null || valor === undefined || valor === '') {
    if (requerido) return { ok: false, error: `Ingresá un ${campo} válido.` };
    return { ok: true, valor: null };
  }
  const num = Number(valor);
  if (!Number.isFinite(num) || num < 0 || num > 999999999) {
    return { ok: false, error: `El ${campo} debe ser un número mayor o igual a 0.` };
  }
  return { ok: true, valor: Math.round(num) };
}

// Validación por magic bytes reales de la imagen (nunca confía solo en la extensión o Content-Type)
export function detectarTipoImagen(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 12) return null;

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  // GIF: GIF87a o GIF89a
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  return null;
}

export function extraerOrigen(urlTexto) {
  const s = String(urlTexto || '').trim();
  if (!s) return null;
  if (s === 'same-origin') return 'same-origin';
  try {
    const u = new URL(s.includes('://') ? s : `https://${s}`);
    return u.origin.toLowerCase();
  } catch {
    return null;
  }
}

export function normalizarUrlSitio(urlTexto) {
  const s = String(urlTexto || '').trim();
  if (!s) return null;
  if (s.startsWith('/')) return s;
  try {
    const u = new URL(s.includes('://') ? s : `https://${s}`);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u.origin + (u.pathname !== '/' ? u.pathname.replace(/\/+$/, '') : '');
  } catch {
    return null;
  }
}

export function obtenerOrigenesPermitidos(proyecto, requestOrigin = null) {
  const set = new Set();
  const raw = [proyecto.direccion_sitio, ...(String(proyecto.direcciones_extra || '').split(/[\n,]+/))];
  for (const item of raw) {
    const trimmed = String(item || '').trim();
    if (!trimmed) continue;
    if (trimmed === 'same-origin' && requestOrigin) {
      set.add(requestOrigin.toLowerCase());
      continue;
    }
    const orig = extraerOrigen(trimmed);
    if (orig && orig !== 'same-origin') {
      set.add(orig);
    }
  }
  return Array.from(set);
}

export function parsearCookies(headerCookie) {
  const out = {};
  if (!headerCookie) return out;
  for (const parte of String(headerCookie).split(';')) {
    const idx = parte.indexOf('=');
    if (idx <= 0) continue;
    const k = parte.slice(0, idx).trim();
    const v = parte.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function construirJsonPublico(proyecto, categorias, productosActivos, fotosPorProducto, version) {
  const catMap = new Map(categorias.map((c) => [c.id, c.nombre]));
  return {
    version,
    generado_en: ahoraISO(),
    proyecto: {
      id: proyecto.id,
      nombre: proyecto.nombre,
      slug: proyecto.slug,
      plan: proyecto.plan,
      proporcion_fotos: proyecto.proporcion_fotos
    },
    categorias: categorias
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((c) => ({
        id: c.id,
        nombre: c.nombre,
        orden: c.orden
      })),
    productos: productosActivos
      .slice()
      .sort((a, b) => a.orden - b.orden)
      .map((p) => {
        const fotos = (fotosPorProducto.get(p.id) || [])
          .filter((f) => !f.pendiente_borrar)
          .sort((a, b) => a.orden - b.orden)
          .map((f) => ({
            id: f.id,
            url: `/api/publico/${proyecto.clave_publica}/fotos/${f.id}`,
            ancho: f.ancho,
            alto: f.alto
          }));
        return {
          id: p.id,
          categoria_id: p.categoria_id,
          categoria_nombre: catMap.get(p.categoria_id) || '',
          nombre: p.nombre,
          descripcion: p.descripcion,
          precio: p.precio,
          precio_anterior: p.precio_anterior ?? null,
          talles: safeJsonArray(p.talles_json),
          colores: safeJsonArray(p.colores_json),
          disponible: Boolean(p.disponible),
          visible: Boolean(p.visible),
          destacado: Boolean(p.destacado),
          orden: p.orden,
          fotos
        };
      })
  };
}

export function safeJsonArray(str) {
  if (Array.isArray(str)) return str;
  try {
    const parsed = JSON.parse(str || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function calcularResumenCambios(publicadoSnapshot, borradorSnapshot) {
  const pubCats = new Map((publicadoSnapshot?.categorias || []).map((c) => [c.id, c]));
  const borCats = new Map((borradorSnapshot?.categorias || []).map((c) => [c.id, c]));
  let categorias_cambiadas = 0;
  for (const [id, c] of borCats) {
    const prev = pubCats.get(id);
    if (!prev || prev.nombre !== c.nombre || prev.orden !== c.orden) categorias_cambiadas++;
  }
  for (const id of pubCats.keys()) {
    if (!borCats.has(id)) categorias_cambiadas++;
  }

  const pubProds = new Map((publicadoSnapshot?.productos || []).map((p) => [p.id, p]));
  const borProds = new Map((borradorSnapshot?.productos || []).map((p) => [p.id, p]));

  const agregados = [];
  const editados = [];
  const eliminados = [];
  let fotos_cambiadas = 0;

  for (const [id, p] of borProds) {
    const prev = pubProds.get(id);
    if (!prev) {
      agregados.push(p.nombre);
      fotos_cambiadas += (p.fotos || []).length;
      continue;
    }
    const fotosPrev = JSON.stringify((prev.fotos || []).map((f) => f.id));
    const fotosNow = JSON.stringify((p.fotos || []).map((f) => f.id));
    if (fotosPrev !== fotosNow) fotos_cambiadas++;

    const campoCambio =
      prev.nombre !== p.nombre ||
      prev.descripcion !== p.descripcion ||
      prev.precio !== p.precio ||
      prev.precio_anterior !== p.precio_anterior ||
      prev.categoria_id !== p.categoria_id ||
      prev.disponible !== p.disponible ||
      prev.visible !== p.visible ||
      prev.destacado !== p.destacado ||
      prev.orden !== p.orden ||
      JSON.stringify(prev.talles || []) !== JSON.stringify(p.talles || []) ||
      JSON.stringify(prev.colores || []) !== JSON.stringify(p.colores || []) ||
      fotosPrev !== fotosNow;

    if (campoCambio) {
      editados.push(p.nombre);
    }
  }

  for (const [id, p] of pubProds) {
    if (!borProds.has(id)) {
      eliminados.push(p.nombre);
    }
  }

  const total_cambios = agregados.length + editados.length + eliminados.length + categorias_cambiadas;
  const partes = [];
  if (agregados.length) partes.push(`${agregados.length} ${agregados.length === 1 ? 'producto nuevo' : 'productos nuevos'}`);
  if (editados.length) partes.push(`${editados.length} ${editados.length === 1 ? 'producto editado' : 'productos editados'}`);
  if (eliminados.length) partes.push(`${eliminados.length} ${eliminados.length === 1 ? 'producto quitado' : 'productos quitados'}`);
  if (categorias_cambiadas) partes.push(`${categorias_cambiadas} cambio(s) en categorías`);
  if (fotos_cambiadas) partes.push(`${fotos_cambiadas} cambio(s) de fotos`);

  return {
    hay_cambios: total_cambios > 0 || !publicadoSnapshot,
    total_cambios,
    agregados,
    editados,
    eliminados,
    categorias_cambiadas,
    fotos_cambiadas,
    resumen_texto: partes.length ? partes.join(' · ') : 'Sin cambios pendientes'
  };
}

// Exportación / importación CSV segura (RFC 4180 + protección contra formula injection en Excel)
export function escaparCeldaCsv(val) {
  let s = String(val == null ? '' : val);
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generarCsvProductos(productos, categorias) {
  const catMap = new Map(categorias.map((c) => [c.id, c.nombre]));
  const encabezado = [
    'nombre',
    'descripcion',
    'precio',
    'precio_anterior',
    'categoria',
    'talles',
    'colores',
    'disponible',
    'visible',
    'destacado',
    'orden'
  ];
  const filas = [encabezado.join(',')];
  for (const p of productos.slice().sort((a, b) => a.orden - b.orden)) {
    const talles = safeJsonArray(p.talles_json || p.talles).join('|');
    const colores = safeJsonArray(p.colores_json || p.colores).join('|');
    filas.push([
      escaparCeldaCsv(p.nombre),
      escaparCeldaCsv(p.descripcion),
      p.precio,
      p.precio_anterior ?? '',
      escaparCeldaCsv(catMap.get(p.categoria_id) || ''),
      escaparCeldaCsv(talles),
      escaparCeldaCsv(colores),
      p.disponible ? 'si' : 'no',
      p.visible ? 'si' : 'no',
      p.destacado ? 'si' : 'no',
      p.orden
    ].join(','));
  }
  return '\uFEFF' + filas.join('\r\n');
}

export function parsearCsv(texto) {
  const limpio = String(texto || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < limpio.length; i++) {
    const ch = limpio[i];
    if (inQuotes) {
      if (ch === '"' && limpio[i + 1] === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && limpio[i + 1] === '\n') i++;
      row.push(cur);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  if (rows.length < 2) return [];

  const headers = rows[0].map((h) => h.trim().toLowerCase());
  return rows.slice(1).map((cols) => {
    const obj = {};
    headers.forEach((h, idx) => {
      let val = (cols[idx] ?? '').trim();
      if (val.startsWith("'") && /^[=+\-@\t\r]/.test(val.slice(1))) {
        val = val.slice(1);
      }
      obj[h] = val;
    });
    return obj;
  });
}

export function linkWhatsApp(whatsapp, texto) {
  const num = String(whatsapp || WHATSAPP_ESTUDIO_DEFAULT).replace(/\D/g, '');
  return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
}
