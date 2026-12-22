// Pedidos a la IA: primero Gemini; si tarda o falla, OpenRouter. Las claves viven solo como secretos del Worker
// (GEMINI_API_KEY y OPENROUTER_API_KEY). Sin claves devuelve null y el diagnóstico sale igual, con las reglas del estudio.
const MODELOS_GEMINI = ['gemini-flash-latest', 'gemini-flash-lite-latest'];
const CON_FOTOS = ['google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];
const SOLO_TEXTO = ['z-ai/glm-5.3:free', 'google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free', 'openrouter/free'];

const aviso = (...a) => console.warn('IA:', ...a.map((x) => String(x ?? '').slice(0, 160)));

/** Las IA a veces envuelven el JSON en ``` o le agregan texto alrededor. */
export function leerJSON(t) {
  const s = String(t || ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) return null;
  try { const o = JSON.parse(s.slice(a, b + 1)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
}

const letras = (t) => t.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();

/** Cuántas letras hay que tocar para ir de un texto al otro. */
function distancia(a, b) {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let k = 1; k <= b.length; k++) g[k] = Math.min(f[k] + 1, g[k - 1] + 1, f[k - 1] + (a[i - 1] === b[k - 1] ? 0 : 1)); f = g; }
  return f[b.length];
}

/** Toma la corrección solo si es ortográfica: si cambió más de un 8 % de las letras o los renglones, queda el original. */
export function soloOrtografia(o, n) {
  if (typeof o === 'string') {
    if (typeof n !== 'string' || !n.trim() || o.split('\n').length !== n.split('\n').length || n.length > 1200) return o;
    const a = letras(o), b = letras(n);
    return distancia(a, b) <= Math.max(3, Math.round(a.length * 0.08)) ? n : o;
  }
  if (Array.isArray(o)) return o;
  if (o && typeof o === 'object') return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, n && typeof n === 'object' && Object.hasOwn(n, k) ? soloOrtografia(v, n[k]) : v]));
  return o;
}

/** El modelo liviano escribe rápido y con faltas: un segundo paso corto le corrige la ortografía. Si falla, sigue lo que había. */
async function repasar(o, clave, modelo, hasta, pedir, otra = true) {
  const queda = hasta - Date.now();
  if (queda < 3000) return o;
  try {
    const r = await pedir(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Sos corrector de español rioplatense. Te paso un JSON. Leé palabra por palabra y corregí solo la ortografía de los textos: tildes que faltan, letras cambiadas, repetidas o de más, y concordancia. Conservá el voseo (pedí, escribí, tenés, querés), los renglones, los emojis, los corchetes y todas las ideas. No agregues ni saques palabras. Devolvé el mismo JSON, con las mismas claves.' }] },
        contents: [{ role: 'user', parts: [{ text: JSON.stringify(o) }] }],
        generationConfig: { temperature: 0, maxOutputTokens: 4000, responseMimeType: 'application/json' }
      }),
      signal: AbortSignal.timeout(Math.min(queda, 4500))
    });
    if (!r.ok) { aviso(modelo, 'repaso', r.status); return otra && r.status >= 500 ? repasar(o, clave, modelo, hasta, pedir, false) : o; }
    const j = await r.json();
    return soloOrtografia(o, leerJSON((j?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join('')) || {});
  } catch (e) { aviso(modelo, 'repaso', e?.message || e); return o; }
}

async function gemini(env, sistema, datos, imagenes, sirve, hasta, pedir, repaso) {
  const clave = String(env.GEMINI_API_KEY || '').trim();
  if (!clave) return null;
  const [liviano, ...resto] = [...MODELOS_GEMINI].reverse(), buenos = [env.GEMINI_MODELO, ...resto.reverse()].filter(Boolean);
  const uno = (m) => geminiUno(m, clave, sistema, datos, imagenes, sirve, hasta, pedir, repaso);
  // El principal a veces queda colgado o saturado: el liviano arranca cuando falla o a los `cubre` ms, y gana el primero que conteste bien.
  const cubre = Number(env.IA_CUBRE_MS) || (imagenes.length ? 6500 : 4000);
  const a = (async () => { for (const m of buenos) { const r = await uno(m); if (r) return r; } return null; })();
  let reloj;
  const b = Promise.race([a, new Promise((r) => { reloj = setTimeout(() => r(null), cubre); })]).then((x) => { clearTimeout(reloj); return x || uno(liviano); })
    .then(async (x) => { if (x || hasta - Date.now() < 6000) return x; await new Promise((r) => setTimeout(r, Number(env.IA_CUBRE_MS) || 1500)); return uno(liviano); }); // la saturación suele durar segundos
  return Promise.any([a, b].map((q) => q.then((x) => x || Promise.reject(new Error('sin respuesta'))))).catch(() => null);
}

async function geminiUno(modelo, clave, sistema, datos, imagenes, sirve, hasta, pedir, repaso) {
  const queda = hasta - Date.now();
  if (queda < 2500) return null;
  try {
    const r = await pedir(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sistema }] },
        contents: [{ role: 'user', parts: [{ text: datos }, ...imagenes.map((i) => ({ inline_data: { mime_type: i.tipo, data: i.datos } }))] }],
        generationConfig: { temperature: repaso ? 0.35 : 0, maxOutputTokens: 6000, responseMimeType: 'application/json' }
      }),
      signal: AbortSignal.timeout(Math.min(queda, 14000))
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) { aviso(modelo, r.status, j?.error?.message); return null; }
    const o = leerJSON((j?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join(''));
    if (o && sirve(o)) return { o: repaso && modelo === MODELOS_GEMINI.at(-1) ? await repasar(o, clave, modelo, hasta, pedir) : o, fuente: 'gemini' };
    aviso(modelo, 'respuesta incompleta', j?.candidates?.[0]?.finishReason);
  } catch (e) { aviso(modelo, e?.message || e); }
  return null;
}

async function openrouter(env, sistema, datos, imagenes, sirve, hasta, pedir) {
  const clave = String(env.OPENROUTER_API_KEY || '').trim();
  if (!clave) return null;
  const propios = String(env.OPENROUTER_MODELOS || '').split(',').map((x) => x.trim()).filter(Boolean);
  const lista = propios.length ? propios : imagenes.length ? CON_FOTOS : SOLO_TEXTO;
  // De a dos a la vez: los gratuitos se saturan seguido y así no se suman las esperas.
  for (let i = 0; i < lista.length && hasta - Date.now() > 2500; i += 2) {
    const r = await Promise.any(lista.slice(i, i + 2).map((m) => openrouterUno(m, clave, sistema, datos, imagenes, sirve, hasta, pedir).then((x) => x || Promise.reject(new Error('sin respuesta'))))).catch(() => null);
    if (r) return r;
  }
  return null;
}

async function openrouterUno(modelo, clave, sistema, datos, imagenes, sirve, hasta, pedir) {
  try {
    const r = await pedir('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: modelo, temperature: 0.35, max_tokens: 6000, reasoning: { effort: 'low', exclude: true }, response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: sistema }, { role: 'user', content: imagenes.length ? [{ type: 'text', text: datos }, ...imagenes.map((i) => ({ type: 'image_url', image_url: { url: `data:${i.tipo};base64,${i.datos}` } }))] : datos }]
      }),
      signal: AbortSignal.timeout(Math.max(1, hasta - Date.now()))
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || j?.error) { aviso(modelo, r.status, j?.error?.message); return null; }
    const o = leerJSON(j?.choices?.[0]?.message?.content);
    if (o && sirve(o)) return { o, fuente: 'openrouter' };
    aviso(modelo, 'respuesta incompleta', j?.choices?.[0]?.finish_reason, j?.choices?.[0]?.message?.content);
  } catch (e) { aviso(modelo, e?.message || e); }
  return null;
}

/** Devuelve { o, fuente } o null. OpenRouter arranca solo si Gemini pasa de `espera` ms o falla: así no se gastan dos cupos por consulta. */
export async function pedirIA(env, { sistema, datos, imagenes = [], sirve = () => true, tope = 24000, espera = 6000, repaso = true }, pedir = fetch) {
  const hasta = Date.now() + tope;
  let reloj;
  const g = gemini(env, sistema, datos, imagenes, sirve, hasta, pedir, repaso);
  const turno = Promise.race([g, new Promise((r) => { reloj = setTimeout(() => r(null), env.GEMINI_API_KEY ? espera : 0); })]);
  const o = turno.then((x) => { clearTimeout(reloj); return x || openrouter(env, sistema, datos, imagenes, sirve, hasta, pedir); });
  const gana = await Promise.any([g, o].map((p) => p.then((x) => x || Promise.reject(new Error('sin respuesta'))))).catch(() => null);
  return gana;
}
