import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServidorLocal } from '../scripts/server.mjs';
import { recibirPedido, manejarPedidosAdmin } from '../src/pedidos.mjs';

async function conServidor(env, fn) {
  const { server } = crearServidorLocal({ env });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { server.closeAllConnections?.(); await new Promise((r) => server.close(r)); }
}
const PAGINAS = { '/': 'inicio', '/servicios.html': 'servicios', '/branding.html': 'branding', '/sitios-web.html': 'sitios-web', '/tiendas.html': 'tiendas-online', '/contenido.html': 'contenido', '/trabajos.html': 'trabajos', '/nosotros.html': 'nosotros', '/contacto.html': 'contacto', '/privacidad.html': 'privacidad', '/terminos.html': 'terminos' };

test('Cada dirección trae su página, su título y su dirección canónica', async () => {
  await conServidor({}, async (base) => {
    const titulos = new Set();
    for (const [ruta, id] of Object.entries(PAGINAS)) {
      const r = await fetch(base + ruta); assert.equal(r.status, 200, ruta);
      const h = await r.text(), visible = h.slice(0, h.indexOf('<template data-paginas>'));
      assert.match(visible, new RegExp(`<div class="pagina activa" id="${id}"`), ruta); assert.equal((visible.match(/<h1/g) || []).length, 1, ruta);
      const canon = 'https://nodenda.shop' + (ruta === '/' ? '/' : ruta.replace('.html', '')); assert.ok(h.includes(`<link rel="canonical" href="${canon}">`), ruta); titulos.add(h.match(/<title>(.*?)<\/title>/)[1]);
      assert.doesNotMatch(h, /href="#(?!principal)/, ruta);
    }
    assert.equal(titulos.size, Object.keys(PAGINAS).length);
  });
});

test('Todos los archivos que nombran las páginas existen', async () => {
  await conServidor({}, async (base) => {
    const vistos = new Set();
    for (const ruta of Object.keys(PAGINAS)) { const h = await (await fetch(base + ruta)).text(); for (const m of h.matchAll(/(?:src|href|poster|data-vertical|data-tapa)="(\/[^"#]+\.\w+)"/g)) vistos.add(m[1]); }
    assert.ok(vistos.size > 30);
    for (const f of vistos) { const r = await fetch(base + f, { method: 'GET' }); assert.equal(r.status, 200, f); await r.arrayBuffer(); }
  });
});

test('El sitio anterior ya no está: sus rutas y archivos responden 404', async () => {
  await conServidor({}, async (base) => {
    for (const ruta of ['/v2', '/v2/', '/v2/index.html', '/v2/v2.css', '/estudio/', '/estudio/v2/', '/panel', '/panel/', '/demo/', '/js/datos.js', '/js/diagnostico.js', '/css/estilos.css', '/js/ediciones.js', '/no-existe/para-nada']) {
      const r = await fetch(base + ruta, { redirect: 'manual' }); assert.equal(r.status, 404, ruta); assert.match(await r.text(), /Página no encontrada/, ruta);
    }
    for (const ruta of ['/api/diagnostico', '/api/creativo-imagen', '/api/nodo', '/api/pedido', '/api/evento']) { const r = await fetch(base + ruta, { method: 'POST', body: '{}' }); assert.equal(r.status, 404, ruta); await r.arrayBuffer(); }
  });
});

test('Las direcciones que Google tiene guardadas llevan a la página vigente', async () => {
  await conServidor({}, async (base) => {
    for (const [ruta, destino] of Object.entries({ '/catalogos/': '/servicios', '/Catalogo': '/servicios', '/web': '/sitios-web', '/tiendas-online': '/tiendas', '/redes': '/contenido', '/como-trabajamos': '/nosotros', '/preguntas.html': '/contacto', '/diagnostico': '/contacto' })) {
      const r = await fetch(base + ruta, { redirect: 'manual' }); assert.equal(r.status, 301, ruta); assert.equal(r.headers.get('location'), destino, ruta);
    }
  });
});

test('Ningún plan promete dominio incluido', async () => {
  await conServidor({}, async (base) => {
    const h = await (await fetch(`${base}/sitios-web.html`)).text();
    assert.doesNotMatch(h, /Dominio y hosting/i); assert.match(h, /tunegocio<\/b>\.nodenda\.shop/); assert.match(h, /\$210\.000/); assert.match(h, /\$350\.000/);
  });
});

test('La bandeja /editar pide contraseña y sigue mostrando los pedidos guardados', async () => {
  await conServidor({ EDITOR_PASSWORD: 'clave-de-prueba-123' }, async (base) => {
    const pagina = await fetch(`${base}/editar/`); assert.equal(pagina.status, 200); assert.doesNotMatch(await pagina.text(), /Editar el sitio/);
    assert.equal((await fetch(`${base}/api/editor/pedidos`)).status, 401);
    assert.equal((await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'otra-cosa-xx' }) })).status, 401);
    const bien = await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'clave-de-prueba-123' }) }); assert.equal(bien.status, 200);
    const cookie = bien.headers.get('set-cookie').split(';')[0], r = await fetch(`${base}/api/editor/pedidos`, { headers: { cookie } }); assert.equal(r.status, 200); assert.ok(Array.isArray((await r.json()).pedidos));
  });
  const m = new Map(), st = { get: async (k) => m.get(k), put: async (k, v) => { m.set(k, v); }, delete: async (k) => m.delete(k), list: async ({ prefix = '' } = {}) => new Map([...m].filter(([k]) => k.startsWith(prefix))) };
  const alta = await recibirPedido(new Request('https://nodenda.shop/api/pedido', { method: 'POST', body: JSON.stringify({ servicio: 'web', plan: 'landing', nombre: 'Ana Prueba', negocio: 'Panadería Ana', whatsapp: '264 555-1234', quiere: 'Una landing para mi panadería con el menú.', acepta: true }) }), st);
  assert.equal(alta.status, 200, await alta.clone().text());
  const lista = await manejarPedidosAdmin(new Request('https://nodenda.shop/api/editor/pedidos'), st); assert.equal((await lista.json()).pedidos[0].nombre, 'Ana Prueba');
});

test('Salud responde', async () => { await conServidor({}, async (base) => { assert.equal((await fetch(`${base}/api/salud`)).status, 200); }); });
