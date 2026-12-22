import { test } from 'node:test';
import assert from 'node:assert/strict';
import { responderDiagnostico, limpiarUsuario, limpiarWeb, tipoDeEnlace, nombreDiceAlgo, ajustarBio, resumir, calificar, prioridades } from '../src/diagnostico.mjs';

const hace = (d) => new Date(Date.now() - d * 86400000).toISOString();
const cuenta = (o = {}) => ({ username: 'loza', name: 'Loza', biography: 'Cerámica', website: 'https://linktr.ee/loza', followers_count: 1000, media_count: 40, media: { data: Array.from({ length: 12 }, (_, i) => ({ media_type: i % 4 ? 'IMAGE' : 'VIDEO', like_count: 12, comments_count: i % 3 ? 0 : 1, timestamp: hace(3 + i * 4), caption: 'Taza nueva', media_url: `https://cdn/${i}.jpg` })) }, ...o });
let ip = 0;
async function pedir(cuerpo, env, cabeza = {}) {
  const r = await responderDiagnostico(new Request('https://nodenda.shop/api/diagnostico', { method: 'POST', body: JSON.stringify(cuerpo), headers: { 'CF-Connecting-IP': `10.0.0.${++ip}`, ...cabeza } }), env);
  const t = await r.text(); return { estado: r.status, l: t.trim().split('\n').map((x) => JSON.parse(x)) };
}
const meta = (b, estado = 200) => async (u) => (String(u).includes('graph.facebook.com') ? Response.json(b, { status: estado }) : new Response('<meta name="viewport" content="width=device-width">', { headers: { 'content-type': 'text/html' } }));
const claves = { IG_ACCES_TOKEN: 't', IG_USER_ID: '123' };

test('El usuario se entiende como lo peguen y las direcciones internas no se visitan', () => {
  for (const x of ['@Loza.ok', 'https://www.instagram.com/loza.ok/?hl=es', 'instagram.com/loza.ok', ' loza.ok ']) assert.equal(limpiarUsuario(x), 'loza.ok', x);
  for (const x of ['', 'a b)', 'x){id}', 'ñandú', 'a'.repeat(31)]) assert.equal(limpiarUsuario(x) === '' || limpiarUsuario(x) === 'a', true, x);
  for (const x of ['http://127.0.0.1/', 'http://localhost', 'http://10.0.0.1:8080', 'http://a.internal', 'http://u:p@a.com', 'https://a.com:8443', 'file:///etc']) assert.equal(limpiarWeb(x), '', x);
  assert.equal(limpiarWeb('nodenda.shop'), 'https://nodenda.shop/');
  assert.deepEqual(['https://wa.me/54', 'https://linktr.ee/a', 'https://www.facebook.com/a', 'https://a.com.ar'].map(tipoDeEnlace), ['whatsapp', 'lista', 'red', 'web']);
});

test('La nota sale siempre de las mismas reglas y queda entre 0 y 100', () => {
  const vacio = calificar(resumir({ username: 'x', media_count: 0, followers_count: 3 }), null); assert.equal(vacio.total, 0);
  const lleno = resumir(cuenta({ name: 'Loza · Cerámica en Mendoza', biography: 'Cerámica de gres hecha a mano en Mendoza. Envíos a todo el país. Pedí por WhatsApp', website: 'https://loza.com.ar', media: { data: cuenta().media.data.map((m, i) => ({ ...m, timestamp: hace(i * 2), comments_count: 3, caption: 'Escribinos para reservar la tuya' })) } }));
  const n = calificar(lleno, { tipo: 'web', abre: true, celular: true, whatsapp: true }); assert.equal(n.total, 100); assert.equal(prioridades(n).length, 0); assert.equal(n.corta, false);
  const medio = calificar(resumir(cuenta()), { tipo: 'lista', abre: true, celular: true, whatsapp: false }); assert.ok(medio.total > 20 && medio.total < 80, String(medio.total));
  for (const t of medio.tramos) { assert.ok(t.nota >= 0 && t.nota <= 100); for (const s of t.senales) assert.ok(s.pts <= s.de && s.t); }
  assert.equal(prioridades(medio).length, 3); assert.equal(prioridades(medio)[0].tramo, medio.corte); assert.ok(['branding', 'sitios-web', 'tiendas-online', 'contenido'].includes(medio.servicio));
  assert.equal(nombreDiceAlgo('Loza', 'loza.ok'), false); assert.equal(nombreDiceAlgo('Loza | Cerámica', 'loza.ok'), true);
});

test('Responde perfil, nota y texto, y sin IA el resultado sale igual', async () => {
  const { estado, l } = await pedir({ usuario: '@loza' }, { ...claves, __fetch: meta({ business_discovery: cuenta() }) });
  assert.equal(estado, 200); assert.deepEqual(l.map((x) => x.paso), ['perfil', 'nota', 'texto', 'fin']); assert.equal(l[0].seguidores, 1000); assert.equal(l[0].grilla.length, 9); assert.equal(l[2].conIA, false); assert.equal(l[1].falta.length, 3); assert.ok(l[1].falta.every((f) => f.arreglo));
});

test('Con IA usa lo que escribe, y si Gemini falla sigue con OpenRouter', async () => {
  const o = { resumen: 'Bien.', bio: `${'Cerámica de gres hecha a mano '.repeat(3)}\nEnvíos a todo el país\nPedí por WhatsApp`, arreglos: {}, publicacion: { gancho: 'Hola', texto: 'Texto' }, mirada: { texto: 'Cálidas', colores: ['#aabbcc', 'javascript:1', '#112233'] } };
  const base = meta({ business_discovery: cuenta() }), vistos = [];
  const f = async (u, x) => { u = String(u); if (u.includes('generativelanguage')) { vistos.push('g'); assert.equal(x.headers['x-goog-api-key'], 'g'); return new Response('{}', { status: 503 }); } if (u.includes('openrouter')) { vistos.push('o'); return Response.json({ choices: [{ message: { content: '```json\n' + JSON.stringify(o) + '\n```' } }] }); } return base(u, x); };
  const { l } = await pedir({ usuario: 'loza' }, { ...claves, GEMINI_API_KEY: 'g', OPENROUTER_API_KEY: 'o', __fetch: f });
  assert.ok(vistos.includes('g') && vistos.includes('o')); const t = l.find((x) => x.paso === 'texto'); assert.equal(t.conIA, true); assert.ok([...t.bio].length <= 150 && t.bio.length > 20); assert.deepEqual(t.mirada.colores, []); assert.equal(t.falta.length, 3);
  assert.equal([...ajustarBio('a'.repeat(400))].length, 150);
});

test('Cuenta personal, token vencido y pedidos de más se avisan con claridad', async () => {
  assert.equal((await pedir({ usuario: 'persona' }, { ...claves, __fetch: meta({ error: { code: 110, error_subcode: 2207013 } }, 400) })).l[0].paso, 'no-encontrado');
  assert.equal((await pedir({ usuario: 'loza' }, { ...claves, __fetch: meta({ error: { code: 190 } }, 400) })).l[0].paso, 'sin-meta');
  assert.equal((await pedir({ usuario: 'loza' }, {})).l[0].paso, 'sin-meta');
  assert.equal((await pedir({ usuario: '!!' }, claves)).estado, 400); assert.equal((await pedir({ usuario: 'loza' }, claves, { Origin: 'https://otro.com' })).estado, 403);
  let e; for (let i = 0; i < 7; i++) e = (await pedir({ usuario: 'loza' }, {}, { 'CF-Connecting-IP': '9.9.9.9' })).estado; assert.equal(e, 429);
});

test('Con las respuestas, la IA escribe la bio aunque Meta no esté', async () => {
  let visto = ''; const f = async (u, x) => { visto = x.body; return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ bio: 'Tortas por encargo\nMendoza', arreglos: { zona: 'Poné Mendoza.' } }) }] } }] }); };
  const { estado, l } = await pedir({ hace: 'Hago tortas por encargo en Mendoza', falta: ['zona', 'inventada'] }, { GEMINI_API_KEY: 'g', __fetch: f });
  assert.equal(estado, 200); assert.equal(l[0].bio, 'Tortas por encargo\nMendoza'); assert.deepEqual(l[0].falta, [{ k: 'zona', arreglo: 'Poné Mendoza.' }]); assert.match(visto, /tortas por encargo/); assert.doesNotMatch(visto, /inventada/);
  assert.equal((await pedir({ hace: 'a' }, {})).estado, 400); const base = (await pedir({ hace: 'hago tortas en Salta.' }, {})).l[0]; assert.equal(base.conIA, false); assert.equal(base.bio, 'Hago tortas en Salta\n[Para quién o qué te distingue]\n📍 [Tu ciudad o envíos]\n👇 Escribinos y pedí precio'); assert.match(base.publicacion.texto, /^✨ Hago tortas en Salta\.\n\n/);
});

test('Si contesta el modelo liviano, se corrige la ortografía y nada más', async () => {
  const usados = []; const f = async (u) => {
    const m = String(u).match(/models\/([^:]+)/)[1]; usados.push(m);
    if (m === 'gemini-flash-latest') return Response.json({ error: { message: 'saturado' } }, { status: 503 });
    const o = usados.length === 2 ? { bio: 'Peluqueria canina\nRosario y alredeedores\nPedinos turno', arreglos: { zona: 'Poné Rosario en la bio.' } } : { bio: 'Peluquería canina\nRosario y alrededores\nPedinos turno', arreglos: { zona: 'Vendé en todo el país con 50 % de descuento.' } };
    return Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] });
  };
  const { l } = await pedir({ hace: 'peluqueria canina en rosario', falta: ['zona'] }, { GEMINI_API_KEY: 'g', __fetch: f });
  assert.deepEqual(usados, ['gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-flash-lite-latest']);
  assert.equal(l[0].bio, 'Peluquería canina\nRosario y alrededores\nPedinos turno'); assert.equal(l[0].falta[0].arreglo, 'Poné Rosario en la bio.');
});

test('Si el modelo principal queda colgado, el liviano contesta sin esperarlo', async () => {
  const f = (u, x) => String(u).includes('flash-latest') ? new Promise((_, no) => x.signal.addEventListener('abort', () => no(new Error('corte')))) : Promise.resolve(Response.json({ candidates: [{ content: { parts: [{ text: '{"bio":"Tortas"}' }] } }] }));
  const t = Date.now(), { l } = await pedir({ hace: 'Hago tortas', falta: [] }, { GEMINI_API_KEY: 'g', IA_CUBRE_MS: '60', __fetch: f });
  assert.equal(l[0].bio, 'Tortas'); assert.ok(Date.now() - t < 2000);
});

test('Si nadie habló de envíos, la IA no los promete', async () => {
  const o = { bio: 'Ropa de bebé\nEnvíos a todo el país\nEscribinos', publicacion: { gancho: 'Ropa nueva', texto: 'Tenemos ropa de bebé. Hacemos envíos a todo el país. Escribinos.' } };
  const f = async () => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] });
  const sin = (await pedir({ hace: 'Vendo ropa de bebé', falta: [] }, { GEMINI_API_KEY: 'g', __fetch: f })).l[0], con = (await pedir({ hace: 'Vendo ropa y hago envíos', falta: [] }, { GEMINI_API_KEY: 'g', __fetch: f })).l[0];
  assert.equal(sin.bio, 'Ropa de bebé\n📍 [tu ciudad]\nEscribinos'); assert.equal(sin.publicacion.texto, 'Tenemos ropa de bebé. Escribinos. 📩'); assert.match(con.bio, /Envíos/); o.bio = 'Velas en [tu ciudad]\nEnvíos'; assert.equal((await pedir({ hace: 'Vendo velas', falta: [] }, { GEMINI_API_KEY: 'g', __fetch: f })).l[0].bio, 'Velas en [tu ciudad]'); assert.match(con.publicacion.texto, /envíos/);
});

test('Si Gemini está saturado, contesta el respaldo o el reintento', async () => {
  let g = 0; const f = async (u, x) => String(u).includes('googleapis') ? (g++, Response.json({}, { status: 503 })) : JSON.parse(x.body).model.startsWith('z-ai') ? Response.json({ error: { message: 'lleno' } }, { status: 429 }) : Response.json({ choices: [{ message: { content: '{"bio":"Tortas de respaldo"}' } }] });
  const env = { GEMINI_API_KEY: 'g', OPENROUTER_API_KEY: 'o', IA_CUBRE_MS: '20', __fetch: f }, { l } = await pedir({ hace: 'Hago tortas', falta: [] }, env);
  assert.equal(l[0].bio, 'Tortas de respaldo'); assert.equal(l[0].conIA, true); assert.equal(g, 3);
});

const FOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==', VISTO = { es_perfil: true, usuario: '@Loza.Taller', nombre: 'Loza Taller', bio: 'Cerámica hecha a mano\\nPiezas únicas', enlace: 'linktr.ee/lozata… y 1 más', publicaciones: 96, seguidores: 1840, destacadas: 0, whatsapp: false, vistas: 9, videos: 1, mirada: { texto: 'Se ven cálidas.', colores: ['#c9ad8c', '#6b4a35', '#efe6da'] } };
const conIA = (o) => async (u) => String(u).includes('googleapis') ? Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] }) : new Response('<title>x</title>', { status: 200 });

test('La captura se lee, se ordena y no inventa lo que no se ve', async () => {
  const { estado, l } = await pedir({ captura: FOTO }, { GEMINI_API_KEY: 'g', __fetch: conIA(VISTO) }), p = l[0].perfil;
  assert.equal(estado, 200); assert.equal(p.usuario, 'loza.taller'); assert.equal(p.bio, 'Cerámica hecha a mano\nPiezas únicas'); assert.equal(p.web, 'https://linktr.ee/'); assert.equal(p.destacadas, 0);
  assert.equal((await pedir({ captura: FOTO }, { GEMINI_API_KEY: 'g', __fetch: conIA({ es_perfil: false }) })).estado, 422);
  const pr = await pedir({ captura: FOTO }, { GEMINI_API_KEY: 'g', __fetch: conIA({ ...VISTO, privada: true }) }); assert.equal(pr.estado, 422); assert.match(pr.l[0].error, /privada/); assert.equal(pr.l[0].perfil, undefined);
  assert.equal((await pedir({ captura: 'data:text/html;base64,AAAA' }, { GEMINI_API_KEY: 'g', __fetch: conIA(VISTO) })).estado, 400);
  const sin = await pedir({ captura: FOTO }, {}); assert.equal(sin.estado, 503); assert.equal(sin.l[0].saturada, true);
});

test('Con la captura y tres respuestas sale el diagnóstico completo', async () => {
  const f = conIA({ resumen: 'Bien.', bio: 'Cerámica', publicacion: { gancho: 'Hola', texto: 'Uno.\n\nHacemos envíos. Dos.\n\nEscribinos.' } });
  const { l } = await pedir({ perfil: { ...VISTO, web: 'http://127.0.0.1/x', enlace: undefined }, respuestas: { ultima: 2, comentarios: 1, invitacion: 0 } }, { GEMINI_API_KEY: 'g', __fetch: f });
  assert.deepEqual(l.map((x) => x.paso), ['nota', 'texto', 'fin']); assert.equal(l[0].enlace, null); assert.equal(l[0].tramos[0].senales[0].t, 'Hace más de un mes que no publicás');
  assert.ok(l[0].tramos[2].senales.some((x) => x.k === 'destacadas' && x.n === 0)); assert.equal(l[1].publicacion.texto, 'Uno.\n\nDos.\n\nEscribinos. 📩'); assert.equal(l[1].mirada.colores.length, 3);
});

test('La página sabe si Meta contesta', async () => {
  const get = (ok) => responderDiagnostico(new Request('https://nodenda.shop/api/diagnostico'), { IG_ACCESS_TOKEN: 'x', IG_USER_ID: '1', __fetch: async () => new Response('{}', { status: ok ? 200 : 400 }) }).then((r) => r.json());
  assert.deepEqual(await get(true), { lectura: true }); assert.deepEqual(await get(false), { lectura: false });
});

test('Con la captura leída, si después ninguna IA contesta sale una base propia', async () => {
  const f = async () => Response.json({}, { status: 503 }), v = { ...VISTO, enlace: '' };
  const { l } = await pedir({ perfil: v, respuestas: {} }, { GEMINI_API_KEY: 'g', IA_CUBRE_MS: '10', __fetch: f });
  assert.equal(l[1].conIA, false); assert.match(l[1].bio, /^Cerámica hecha a mano\n\[/); assert.match(l[1].publicacion.texto, /📩/); assert.equal(l[1].mirada.texto, 'Se ven cálidas.');
  assert.match((await pedir({ perfil: { ...v, bio: '', nombre: 'Loza' }, respuestas: {} }, { GEMINI_API_KEY: 'g', IA_CUBRE_MS: '10', __fetch: f })).l[1].bio, /^\[Qué hacés/);
});

test('Con solo el link de la página, la lee y la puntúa en los cuatro pasos', async () => {
  const html = '<html><head><title>Loza · Cerámica artesanal en Córdoba</title><meta name="viewport" content="width=device-width"><meta name="description" content="Piezas de cerámica hechas a mano en Córdoba, con envíos a todo el país."></head><body><h1>Cerámica hecha a mano</h1><p>' + 'Tazas y platos con envíos desde Córdoba. Desde $12.000. Escribinos para pedir. '.repeat(5) + '</p><a href="https://wa.me/549351">WhatsApp</a></body></html>';
  const { estado, l } = await pedir({ web: 'loza.com' }, { __fetch: async () => new Response(html, { headers: { 'Content-Type': 'text/html' } }) });
  assert.equal(estado, 200); const nota = l.find((x) => x.paso === 'nota'), t = l.find((x) => x.paso === 'texto');
  assert.equal(nota.fuente, 'web'); assert.equal(nota.tramos.length, 4); assert.ok(nota.total >= 60, String(nota.total)); assert.equal(t.bio.split('\n').length, 4);
  assert.equal((await pedir({ web: 'no es un link' }, {})).estado, 400);
  const caida = await pedir({ web: 'caida.com' }, { __fetch: async () => new Response('', { status: 500 }) }); assert.equal(caida.l[0].paso, 'no-abre');
});
