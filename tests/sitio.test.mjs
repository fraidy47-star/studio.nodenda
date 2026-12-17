import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearServidorLocal } from '../scripts/server.mjs';

async function conServidor(env, fn) {
  const { server } = crearServidorLocal({ env });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await fn(base);
  } finally {
    server.closeAllConnections?.();
    await new Promise((r) => server.close(r));
  }
}

test('La raíz abre la web del estudio', async () => {
  await conServidor({}, async (base) => {
    const r = await fetch(`${base}/`);
    assert.equal(r.status, 200);
    assert.match(await r.text(), /<title>Studio Nodenda/);
  });
});

test('El panel de clientes ya no existe: sus direcciones redirigen a la portada', async () => {
  await conServidor({}, async (base) => {
    for (const ruta of ['/panel', '/panel/', '/panel/index.html', '/demo/', '/panel-productos.js', '/panel.js']) {
      const r = await fetch(`${base}${ruta}`, { redirect: 'manual' });
      assert.equal(r.status, 301, ruta);
      assert.equal(r.headers.get('location'), '/', ruta);
      await r.arrayBuffer();
    }
    for (const ruta of ['/api/auth/login-password', '/api/auth/solicitar-codigo', '/api/admin/proyectos', '/interno/derivar']) {
      const r = await fetch(`${base}${ruta}`, { method: 'POST', body: '{}' });
      assert.equal(r.status, 404, ruta);
      await r.arrayBuffer();
    }
  });
});

test('Los enlaces viejos /estudio/ van a la raíz', async () => {
  await conServidor({}, async (base) => {
    const r = await fetch(`${base}/estudio/servicios.html?x=1`, { redirect: 'manual' });
    assert.equal(r.status, 301);
    assert.equal(r.headers.get('location'), '/servicios.html?x=1');
  });
});

test('El editor /editar sigue funcionando con su contraseña', async () => {
  await conServidor({ EDITOR_PASSWORD: 'clave-de-prueba-123' }, async (base) => {
    const pagina = await fetch(`${base}/editar/`);
    assert.equal(pagina.status, 200);
    await pagina.arrayBuffer();
    const mal = await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'otra-cosa-xx' }) });
    assert.equal(mal.status, 401);
    await mal.arrayBuffer();
    const bien = await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'clave-de-prueba-123' }) });
    assert.equal(bien.status, 200);
    await bien.arrayBuffer();
    const cookie = bien.headers.get('set-cookie').split(';')[0];
    const guardar = await fetch(`${base}/api/editor/guardar`, {
      method: 'POST',
      headers: { cookie },
      body: JSON.stringify({ pagina: 'inicio', clave: '1:hero', html: '<p>hola</p>' })
    });
    assert.equal(guardar.status, 200);
    await guardar.arrayBuffer();
    const js = await (await fetch(`${base}/js/ediciones.js`)).text();
    assert.match(js, /hola/);
  });
});

test('Salud y Nodo responden', async () => {
  await conServidor({}, async (base) => {
    const salud = await fetch(`${base}/api/salud`);
    assert.equal(salud.status, 200);
    await salud.arrayBuffer();
    const nodo = await fetch(`${base}/api/nodo`, { method: 'POST', body: '{}' });
    assert.ok([400, 503].includes(nodo.status), String(nodo.status));
    await nodo.arrayBuffer();
  });
});
