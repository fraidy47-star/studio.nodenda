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

test('Las páginas viejas que Google tiene guardadas redirigen a los servicios vigentes', async () => {
  await conServidor({}, async (base) => {
    const casos = {
      '/catalogos': '/servicios', '/catalogos/': '/servicios', '/catalogos.html': '/servicios',
      '/Catalogo': '/servicios', '/servicios/catalogos': '/servicios', '/mantenimiento': '/servicios',
      '/web': '/sitios-web', '/tienda': '/tiendas', '/redes': '/contenido'
    };
    for (const [ruta, destino] of Object.entries(casos)) {
      const r = await fetch(`${base}${ruta}`, { redirect: 'manual' });
      assert.equal(r.status, 301, ruta);
      assert.equal(r.headers.get('location'), destino, ruta);
      await r.arrayBuffer();
    }
  });
});

test('Una dirección que no existe muestra la página 404 del sitio con estado 404', async () => {
  await conServidor({}, async (base) => {
    const r = await fetch(`${base}/no-existe/para-nada`);
    assert.equal(r.status, 404);
    assert.match(r.headers.get('content-type'), /text\/html/);
    const html = await r.text();
    assert.match(html, /Página no encontrada/);
    assert.match(html, /<base href="\/">/);
  });
});

test('El sitio ya no ofrece catálogos en sus textos públicos', async () => {
  const fs = await import('node:fs');
  const datos = fs.readFileSync(new URL('../public/estudio/js/datos.js', import.meta.url), 'utf8');
  assert.doesNotMatch(datos, /cat[aá]logo/i);
});

test('Las páginas traen su texto en el HTML para buscadores que no ejecutan JavaScript', async () => {
  await conServidor({}, async (base) => {
    const casos = {
      '/servicios.html': [/<h1>Servicios de diseño digital/, /Branding/, /Sitios web/, /Tiendas online/, /Contenido para redes/, /Qué no incluye/],
      '/tiendas.html': [/<h1>Tiendas online<\/h1>/, /Tiendanube/, /Cómo lo hacemos/],
      '/index.html': [/<h1>Studio Nodenda/, /href="\/contenido"/],
      '/preguntas.html': [/¿Cómo se paga\?/]
    };
    for (const [ruta, patrones] of Object.entries(casos)) {
      const html = await (await fetch(`${base}${ruta}`)).text();
      assert.match(html, /<main id="contenido"><div class="pre" data-prerender>/, ruta);
      assert.match(html, /\.js \.pre\{display:none\}/, ruta);
      for (const p of patrones) assert.match(html, p, `${ruta} ${p}`);
      assert.doesNotMatch(html, /cat[aá]logo/i, ruta);
    }
  });
});

test('El formulario de packs guarda el pedido y se ve en la bandeja del editor', async () => {
  await conServidor({ EDITOR_PASSWORD: 'clave-de-prueba-123' }, async (base) => {
    const foto = 'data:image/jpeg;base64,' + Buffer.from('foto de prueba').toString('base64');
    const pedido = {
      pack: 'landing', nombre: 'Ana Prueba', whatsapp: '+54 9 264 555-1234', quiere: 'Una landing para mi panadería con el menú.',
      referencias: ['ejemplo.com', 'javascript:alert(1)'], instagram: '@panaderia.ana', webActual: '', acepta: true, creativos: true, fotos: [foto]
    };
    const mal = await fetch(`${base}/api/pedido`, { method: 'POST', body: JSON.stringify({ ...pedido, acepta: false }) });
    assert.equal(mal.status, 400);
    await mal.arrayBuffer();
    const robot = await fetch(`${base}/api/pedido`, { method: 'POST', body: JSON.stringify({ ...pedido, sitio: 'spam' }) });
    assert.equal(robot.status, 400);
    await robot.arrayBuffer();
    const r = await fetch(`${base}/api/pedido`, { method: 'POST', body: JSON.stringify(pedido) });
    assert.equal(r.status, 200);
    const ok = await r.json();
    assert.equal(ok.total, 215000);

    const sinSesion = await fetch(`${base}/api/editor/pedidos`);
    assert.equal(sinSesion.status, 401);
    await sinSesion.arrayBuffer();
    const ingreso = await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'clave-de-prueba-123' }) });
    const cookie = ingreso.headers.get('set-cookie').split(';')[0];
    await ingreso.arrayBuffer();
    const { pedidos } = await (await fetch(`${base}/api/editor/pedidos`, { headers: { cookie } })).json();
    const p = pedidos.find((x) => x.id === ok.id);
    assert.ok(p);
    assert.equal(p.whatsapp, '5492645551234');
    assert.deepEqual(p.referencias, ['https://ejemplo.com/']);
    assert.equal(p.instagram, 'https://www.instagram.com/panaderia.ana/');
    assert.equal(p.estado, 'nuevo');
    const img = await fetch(`${base}/api/editor/pedido-foto?id=${p.id}&n=0`, { headers: { cookie } });
    assert.equal(img.headers.get('content-type'), 'image/jpeg');
    assert.equal(Buffer.from(await img.arrayBuffer()).toString(), 'foto de prueba');
    const est = await fetch(`${base}/api/editor/pedido-estado`, { method: 'POST', headers: { cookie }, body: JSON.stringify({ id: p.id, estado: 'contactado' }) });
    assert.equal(est.status, 200);
    await est.arrayBuffer();
    const borrar = await fetch(`${base}/api/editor/pedido-borrar`, { method: 'POST', headers: { cookie }, body: JSON.stringify({ id: p.id }) });
    assert.equal(borrar.status, 200);
    await borrar.arrayBuffer();
    const despues = await (await fetch(`${base}/api/editor/pedidos`, { headers: { cookie } })).json();
    assert.ok(!despues.pedidos.some((x) => x.id === p.id));
  });
});

test('La página de packs trae precios y formulario en el HTML', async () => {
  await conServidor({}, async (base) => {
    const html = await (await fetch(`${base}/packs.html`)).text();
    assert.match(html, /Landing page: \$190\.000/);
    assert.match(html, /Web institucional: \$330\.000/);
    assert.match(html, /js\/packs\.js/);
  });
});
