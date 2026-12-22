// Pedidos a la IA: primero Gemini; si tarda o falla, OpenRouter. Las claves viven solo como secretos del Worker
// (GEMINI_API_KEY y OPENROUTER_API_KEY). Sin claves devuelve null y el diagnóstico sale igual, con las reglas del estudio.
const MODELOS_GEMINI = ['gemini-flash-latest', 'gemini-flash-lite-latest'];
const MODELOS_OPENROUTER = ['google/gemma-4-31b-it:free', 'nvidia/nemotron-3.5-super-vl:free', 'openrouter/free'];

const aviso = (...a) => console.warn('IA:', ...a.map((x) => String(x ?? '').slice(0, 160)));

/** Las IA a veces envuelven el JSON en ``` o le agregan texto alrededor. */
export function leerJSON(t) {
  const s = String(t || ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) return null;
  try { const o = JSON.parse(s.slice(a, b + 1)); return o && typeof o === 'object' && !Array.isArray(o) ? o : null; } catch { return null; }
}

async function gemini(env, sistema, datos, imagenes, sirve, hasta, pedir) {
  const clave = String(env.GEMINI_API_KEY || '').trim();
  if (!clave) return null;
  for (const modelo of env.GEMINI_MODELO ? [env.GEMINI_MODELO, ...MODELOS_GEMINI] : MODELOS_GEMINI) {
    const queda = hasta - Date.now();
    if (queda < 2500) break;
    try {
      const r = await pedir(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sistema }] },
          contents: [{ role: 'user', parts: [{ text: datos }, ...imagenes.map((i) => ({ inline_data: { mime_type: i.tipo, data: i.datos } }))] }],
          generationConfig: { temperature: 0.6, maxOutputTokens: 6000, responseMimeType: 'application/json' }
        }),
        signal: AbortSignal.timeout(Math.min(queda, 22000))
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) { aviso(modelo, r.status, j?.error?.message); continue; }
      const o = leerJSON((j?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || '').join(''));
      if (o && sirve(o)) return { o, fuente: 'gemini' };
      aviso(modelo, 'respuesta incompleta', j?.candidates?.[0]?.finishReason);
    } catch (e) { aviso(modelo, e?.message || e); }
  }
  return null;
}

async function openrouter(env, sistema, datos, imagenes, sirve, hasta, pedir) {
  const clave = String(env.OPENROUTER_API_KEY || '').trim();
  if (!clave) return null;
  const propios = String(env.OPENROUTER_MODELOS || '').split(',').map((x) => x.trim()).filter(Boolean);
  for (const modelo of propios.length ? propios : MODELOS_OPENROUTER) {
    const queda = hasta - Date.now();
    if (queda < 2500) break;
    try {
      const r = await pedir('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: modelo, temperature: 0.6, max_tokens: 6000, reasoning: { effort: 'low', exclude: true }, response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: sistema }, { role: 'user', content: [{ type: 'text', text: datos }, ...imagenes.map((i) => ({ type: 'image_url', image_url: { url: `data:${i.tipo};base64,${i.datos}` } }))] }]
        }),
        signal: AbortSignal.timeout(Math.min(queda, 22000))
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) { aviso(modelo, r.status, j?.error?.message); continue; }
      const o = leerJSON(j?.choices?.[0]?.message?.content);
      if (o && sirve(o)) return { o, fuente: 'openrouter' };
      aviso(modelo, 'respuesta incompleta', j?.choices?.[0]?.finish_reason);
    } catch (e) { aviso(modelo, e?.message || e); }
  }
  return null;
}

/** Devuelve { o, fuente } o null. OpenRouter arranca solo si Gemini falla o pasa de `espera` ms: así no se gastan dos cupos por consulta. */
export async function pedirIA(env, { sistema, datos, imagenes = [], sirve = () => true, tope = 38000, espera = 9000 }, pedir = fetch) {
  const hasta = Date.now() + tope;
  let reloj;
  const g = gemini(env, sistema, datos, imagenes, sirve, hasta, pedir);
  const turno = Promise.race([g, new Promise((r) => { reloj = setTimeout(() => r(null), env.GEMINI_API_KEY ? espera : 0); })]);
  const o = turno.then((x) => { clearTimeout(reloj); return x || openrouter(env, sistema, datos, imagenes, sirve, hasta, pedir); });
  const gana = await Promise.any([g, o].map((p) => p.then((x) => x || Promise.reject(new Error('sin respuesta'))))).catch(() => null);
  return gana;
}
