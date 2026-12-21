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

test('El formulario de solicitud guarda el pedido con el precio de datos.js y se ve en la bandeja', async () => {
  await conServidor({ EDITOR_PASSWORD: 'clave-de-prueba-123' }, async (base) => {
    const foto = 'data:image/jpeg;base64,' + Buffer.from('foto de prueba').toString('base64');
    const pdf = 'data:application/pdf;base64,' + Buffer.from('%PDF-1.4 prueba').toString('base64');
    const pedido = {
      servicio: 'web', plan: 'landing', adicional: 'esencial', nombre: 'Ana Prueba', negocio: 'Panadería Ana', whatsapp: '264 555-1234',
      quiere: 'Una landing para mi panadería con el menú.', referencias: ['ejemplo.com', 'javascript:alert(1)'], instagram: '@panaderia.ana',
      acepta: true, fotos: [foto, pdf], total: 1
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
    assert.equal(ok.total, 288000); // 210.000 + 78.000, calculado en el servidor
    const sinPlan = await (await fetch(`${base}/api/pedido`, { method: 'POST', body: JSON.stringify({ ...pedido, servicio: 'otros', plan: '', adicional: 'esencial', fotos: [] }) })).json();
    assert.equal(sinPlan.total, 0);
    const consulta = await (await fetch(`${base}/api/pedido`, { method: 'POST', body: JSON.stringify({ ...pedido, servicio: 'redes', plan: 'personalizado', adicional: 'esencial', fotos: [] }) })).json();
    assert.equal(consulta.total, 0); // el Pack Personalizado no tiene precio y no suma adicional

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
    assert.equal(p.planNombre, 'Landing page');
    assert.equal(p.adicionalNombre, 'Pack Esencial');
    assert.deepEqual(p.referencias, ['https://ejemplo.com/']);
    assert.equal(p.instagram, 'https://www.instagram.com/panaderia.ana/');
    assert.equal(p.fotos, 2);
    const img = await fetch(`${base}/api/editor/pedido-foto?id=${p.id}&n=1`, { headers: { cookie } });
    assert.equal(img.headers.get('content-type'), 'application/pdf');
    assert.equal(Buffer.from(await img.arrayBuffer()).toString(), '%PDF-1.4 prueba');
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

test('El embudo cuenta eventos anónimos y se ven en /editar', async () => {
  await conServidor({ EDITOR_PASSWORD: 'clave-de-prueba-123' }, async (base) => {
    for (const d of ['web:landing', 'web:landing', 'tienda:diseno']) {
      const r = await fetch(`${base}/api/evento`, { method: 'POST', body: JSON.stringify({ e: 'plan_elegido', d }) });
      assert.equal(r.status, 200);
      await r.arrayBuffer();
    }
    const malo = await fetch(`${base}/api/evento`, { method: 'POST', body: JSON.stringify({ e: 'cualquier_cosa' }) });
    assert.equal(malo.status, 400);
    await malo.arrayBuffer();
    const ingreso = await fetch(`${base}/api/editor/ingresar`, { method: 'POST', body: JSON.stringify({ password: 'clave-de-prueba-123' }) });
    const cookie = ingreso.headers.get('set-cookie').split(';')[0];
    await ingreso.arrayBuffer();
    const { eventos } = await (await fetch(`${base}/api/editor/embudo`, { headers: { cookie } })).json();
    assert.equal(eventos.plan_elegido['web:landing'], 2);
    assert.equal(eventos.plan_elegido['tienda:diseno'], 1);
  });
});

test('Los precios salen de un solo lugar: datos.js y el servidor coinciden', async () => {
  const { cargarDatos } = await import('../scripts/prerender.mjs');
  const { OFERTAS } = await import('../src/ofertas.generado.mjs');
  const D = cargarDatos(new URL('../public/estudio/js/datos.js', import.meta.url).pathname);
  for (const [id, O] of Object.entries(D.ofertas).filter(([k]) => OFERTAS[k])) {
    assert.equal(JSON.stringify(O.planes.map((p) => [p.id, p.precio])), JSON.stringify(OFERTAS[id].planes.map((p) => [p.id, p.precio])), id);
  }
  assert.equal(OFERTAS.web.planes[0].precio, 210000);
  assert.equal(OFERTAS.redes.planes[1].precio, 135000);
});

test('Las páginas de servicio traen sus planes y precios en el HTML', async () => {
  await conServidor({}, async (base) => {
    const casos = {
      '/sitios-web.html': [/Landing page: \$210\.000/, /Sitio web institucional: \$350\.000/],
      '/contenido.html': [/Pack Esencial: \$78\.000/, /Pack Integral: \$135\.000/],
      '/tiendas.html': [/Diseño visual de tienda existente: \$150\.000/, /Diseño \+ configuración inicial: \$340\.000/],
      '/branding.html': [/Identidad visual: \$150\.000/],
      '/index.html': [/Desde \$210\.000/, /Desde \$78\.000/]
    };
    for (const [ruta, patrones] of Object.entries(casos)) {
      const html = await (await fetch(`${base}${ruta}`)).text();
      for (const p of patrones) assert.match(html, p, `${ruta} ${p}`);
      assert.match(html, /js\/embudo\.js/, ruta);
    }
  });
});

test('diagnóstico gratis: revisa la web y recomienda un plan que existe', async () => {
  const { responderDiagnostico, limpiarWeb } = await import('../src/diagnostico.mjs');
  assert.equal(limpiarWeb('http://10.0.0.1/'), '');
  assert.equal(limpiarWeb('localhost'), '');
  const html = '<html><head><title>Pan Lu</title><meta name="viewport" content="width=device-width"></head><body><a href="https://wa.me/549">wa</a></body></html>';
  const env = { __fetch: async (u) => { const r = new Response(html, { status: 200 }); Object.defineProperty(r, 'url', { value: 'https://panlu.com.ar/' }); return r; } };
  const pedir = (b) => responderDiagnostico(new Request('https://nodenda.shop/api/diagnostico', { method: 'POST', body: JSON.stringify(b), headers: { 'CF-Connecting-IP': 'test-' + Math.random() } }), env);
  const mal = await pedir({ rubro: '', dolor: 'vender' });
  assert.equal(mal.status, 400);
  const r = await pedir({ instagram: '@pan.lu', web: 'panlu.com.ar', rubro: 'panadería', dolor: 'encontrar' });
  assert.equal(r.status, 200);
  const d = await r.json();
  assert.equal(d.instagram, 'pan.lu');
  assert.ok(d.chequeo.some((c) => c.ok && /celular/.test(c.t)));
  assert.ok(d.chequeo.some((c) => !c.ok && /descripción/.test(c.t)));
  assert.equal(d.recomendacion.servicio, 'web');
  assert.ok(d.recomendacion.total > 0);
});

test('imagen del post de regalo: tope diario, prompt sin texto y respuesta con la foto', async () => {
  const { responderImagen, sumarCupo, armarPrompt, TOPE_DIARIO } = await import('../src/creativo.mjs');
  const mapa = new Map(); const storage = { get: async (k) => mapa.get(k), put: async (k, v) => { mapa.set(k, v); } };
  assert.equal(await sumarCupo(storage), true);
  for (let i = 1; i < TOPE_DIARIO; i++) await sumarCupo(storage);
  assert.equal(await sumarCupo(storage), false);
  const pr = armarPrompt('skincare bottles <b>on</b> travertine', ['#c98ca3', 'rojo']);
  assert.match(pr, /no text/); assert.match(pr, /#c98ca3/); assert.doesNotMatch(pr, /<|rojo/);
  const pedido = (cuerpo) => new Request('https://nodenda.shop/api/creativo-imagen', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.' + Math.random() }, body: JSON.stringify(cuerpo) });
  assert.equal((await responderImagen(pedido({ escena: 'skincare bottles' }), {})).status, 503);
  const env = { AI: { run: async (m, o) => { assert.match(m, /flux/); assert.match(o.prompt, /skincare/); return { image: 'QUJD' }; } } };
  const r = await responderImagen(pedido({ escena: 'skincare bottles on travertine', colores: ['#c98ca3'] }), env);
  assert.equal(r.status, 200); assert.equal((await r.json()).imagen, 'data:image/jpeg;base64,QUJD');
  assert.equal((await responderImagen(pedido({ escena: 'x' }), env)).status, 400);
  // Pexels primero cuando hay clave, con crédito; si Pexels falla, la IA de respaldo
  const llamadas = [];
  const fx = async (u, o) => { llamadas.push(u); if (/api\.pexels/.test(u)) { assert.equal(o.headers.Authorization, 'clave'); assert.match(u, /artisan%20bread/); return new Response(JSON.stringify({ photos: [{ photographer: 'Ana', url: 'https://www.pexels.com/photo/1', src: { portrait: 'https://images.pexels.com/1.jpg' } }] })); } return new Response(new Uint8Array([65, 66, 67])); };
  const rp = await responderImagen(pedido({ escena: 'artisan bread on a table', busqueda: 'artisan bread' }), { ...env, PEXELS_API_KEY: 'clave', __fetch: fx });
  const jp = await rp.json();
  assert.equal(jp.fuente, 'pexels'); assert.equal(jp.imagen, 'data:image/jpeg;base64,QUJD'); assert.equal(jp.credito.autor, 'Ana'); assert.equal(llamadas.length, 2);
  const rf = await responderImagen(pedido({ escena: 'skincare bottles on travertine', busqueda: 'skincare products' }), { ...env, PEXELS_API_KEY: 'clave', __fetch: async () => new Response('', { status: 500 }) });
  assert.equal((await rf.json()).imagen, 'data:image/jpeg;base64,QUJD');
  const { hastaCincoHashtags } = await import('../src/diagnostico.mjs');
  const h = hastaCincoHashtags('Hola ✨\n\n#a #b #c #A #d #e #f');
  assert.equal((h.match(/#/g) || []).length, 5); assert.doesNotMatch(h, /#f/);
});

test('diagnóstico: lee el Instagram por la API de Meta (Business Discovery)', async () => {
  const { responderDiagnostico, leerInstagram, puntosInstagramPorReglas } = await import('../src/diagnostico.mjs');
  const hoy = Date.now(), dia = 86400000;
  const medios = Array.from({ length: 6 }, (_, i) => ({ media_type: i % 2 ? 'VIDEO' : 'IMAGE', like_count: 40, comments_count: 4, timestamp: new Date(hoy - (3 + i * 7) * dia).toISOString() }));
  const llamadas = [];
  const meta = async (u, o) => {
    llamadas.push({ u, o });
    if (/graph\.facebook\.com/.test(u)) {
      if (/username\(personal\.x\)/.test(decodeURIComponent(u))) return new Response(JSON.stringify({ error: { code: 110, error_subcode: 2207013, message: 'Cannot find User' } }), { status: 400 });
      if (/username\(caido\)/.test(decodeURIComponent(u))) return new Response(JSON.stringify({ error: { code: 190, message: 'expired' } }), { status: 400 });
      return new Response(JSON.stringify({ business_discovery: { username: 'pan.lu', name: 'Pan Lu', biography: 'Panadería de masa madre', followers_count: 2000, follows_count: 300, media_count: 120, media: { data: medios } } }));
    }
    return new Response('<html></html>', { status: 200 });
  };
  const env = { IG_ACCES_TOKEN: 'tok', IG_USER_ID: '178414', __fetch: meta };
  // sin credenciales no llama a Meta
  assert.equal(await leerInstagram('pan.lu', {}, meta), null);
  assert.equal(llamadas.length, 0);
  const d = await leerInstagram('pan.lu', env, meta);
  assert.equal(d.encontrado, true); assert.equal(d.seguidores, 2000); assert.equal(d.publicaciones, 120);
  assert.equal(d.revisadas, 6); assert.equal(d.interaccion, 2.2); assert.equal(d.diasDesdeUltima, 3); assert.equal(d.formatos.reels, 3);
  assert.equal(llamadas[0].o.headers.Authorization, 'Bearer tok');
  assert.doesNotMatch(llamadas[0].u, /tok/);
  assert.match(decodeURIComponent(llamadas[0].u), /\/178414\?fields=business_discovery\.username\(pan\.lu\)/);
  assert.deepEqual(await leerInstagram('personal.x', env, meta), { encontrado: false });
  assert.equal(await leerInstagram('caido', env, meta), null);
  assert.ok(puntosInstagramPorReglas({ ...d, web: '' }).some((p) => /link en la bio/.test(p)));
  // el diagnóstico devuelve los números reales sin captura
  const pedir = (b) => responderDiagnostico(new Request('https://nodenda.shop/api/diagnostico', { method: 'POST', body: JSON.stringify(b), headers: { 'CF-Connecting-IP': 'test-' + Math.random() } }), env);
  const r = await (await pedir({ instagram: '@pan.lu', rubro: 'panadería', dolor: 'vender' })).json();
  assert.equal(r.instagramEncontrado, true);
  assert.equal(r.instagramAnalisis.fuente, 'meta');
  assert.equal(r.instagramAnalisis.seguidores, (2000).toLocaleString('es-AR'));
  assert.ok(r.instagramAnalisis.puntos.length > 0);
  const r2 = await (await pedir({ instagram: 'personal.x', rubro: 'panadería', dolor: 'vender' })).json();
  assert.equal(r2.instagramEncontrado, false); assert.equal(r2.instagramAnalisis, null);
});

test('diagnóstico: encuentra WhatsApp dentro de los scripts de la web o en contacto', async () => {
  const { revisarWeb } = await import('../src/diagnostico.mjs');
  const paginas = {
    'https://ejemplo.com/': '<html><head><meta name="viewport" content="width=device-width"><script src="/app.js"></script></head><body><div id="root"></div></body></html>',
    'https://ejemplo.com/app.js': 'const link="https://wa.me/5491100000000";',
    'https://otro.com/': '<html><body><a href="/contacto">Contacto</a></body></html>',
    'https://otro.com/contacto': '<a href="https://api.whatsapp.com/send?phone=1">Escribinos</a>',
    'https://nada.com/': '<html><body><p>Hola</p></body></html>'
  };
  const f = async (u) => { const t = paginas[String(u)]; return { ok: t != null, status: t != null ? 200 : 404, url: String(u), text: async () => t || '', arrayBuffer: async () => new ArrayBuffer(0) }; };
  assert.equal((await revisarWeb('https://ejemplo.com/', f)).whatsapp, true);
  assert.equal((await revisarWeb('https://otro.com/', f)).whatsapp, true);
  assert.equal((await revisarWeb('https://nada.com/', f)).whatsapp, false);
});

test('el diagnóstico usa OpenRouter (modelos gratis) cuando Gemini no responde', async () => {
  const { responderDiagnostico } = await import('../src/diagnostico.mjs');
  const llamadas = [];
  const fetchFalso = async (url, op) => {
    llamadas.push(String(url));
    const cuerpo = JSON.parse(op.body);
    assert.match(cuerpo.model, /:free$|^openrouter\/free$/);
    assert.equal(op.headers.Authorization, 'Bearer clave-de-prueba');
    if (llamadas.length === 1) return new Response(JSON.stringify({ error: { message: 'rate limited' } }), { status: 429 });
    const ia = { resumen: 'ok', puntaje: 50, mejoras: ['a', 'b', 'c'], creativo: { eslogan: 'e', colores: ['#d92323', '#f2f2f2', '#111111'], posts: [{ titulo: '1', texto: 't' }, { titulo: '2', texto: 't' }, { titulo: '3', texto: 't' }], publicacion: { titulo: 'Fade nuevo', bajada: 'b', etiqueta: 'ESTILO', cta: 'Pasá', copy: 'c', busqueda: 'barber', escena: 's' } } };
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(ia) } }] }), { status: 200 });
  };
  const req = new Request('https://nodenda.shop/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '9.9.9.9' }, body: JSON.stringify({ rubro: 'Barbería', dolor: 'vender' }) });
  const d = await (await responderDiagnostico(req, { OPENROUTER_API_KEY: 'clave-de-prueba', __fetch: fetchFalso })).json();
  assert.equal(d.conIA, true);
  assert.equal(d.creativo.publicacion.titulo, 'Fade nuevo');
  assert.ok(llamadas.every((u) => u === 'https://openrouter.ai/api/v1/chat/completions'));
  assert.equal(llamadas.length, 2);
});
