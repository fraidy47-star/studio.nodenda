import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { crearServidorLocal } from '../scripts/server.mjs';
import { detectarTipoImagen, contieneHtmlOScript, generarCsvProductos, parsearCsv } from '../src/utils.mjs';

function crearWebpValido() {
  // Cabecera RIFF....WEBP VP8 mínima válida para detección por magic bytes
  return new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00,
    0x57, 0x45, 0x42, 0x50, 0x56, 0x50, 0x38, 0x20,
    0x18, 0x00, 0x00, 0x00, 0x30, 0x01, 0x00, 0x9d,
    0x01, 0x2a, 0x01, 0x00, 0x01, 0x00, 0x02, 0x00,
    0x34, 0x25, 0xa4, 0x00, 0x03, 0x70, 0x00, 0xfe,
    0xfb, 0x94, 0x00, 0x00
  ]);
}

async function iniciarServidorPrueba() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodenda-test-'));
  const srv = crearServidorLocal({
    dbPath: path.join(tmpDir, 'test.sqlite'),
    r2Dir: path.join(tmpDir, 'r2'),
    conDatosPrueba: true
  });
  await new Promise((resolve) => srv.server.listen(0, '127.0.0.1', resolve));
  const { port } = srv.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    ...srv,
    async cerrar() {
      await new Promise((resolve) => srv.server.close(resolve));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  };
}

async function loginComo(baseUrl, email) {
  const r1 = await fetch(`${baseUrl}/api/auth/solicitar-codigo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  assert.equal(r1.status, 200);
  const d1 = await r1.json();
  assert.ok(d1.codigo_prueba, 'Debe devolver codigo_prueba en modo prueba');

  const r2 = await fetch(`${baseUrl}/api/auth/verificar-codigo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, codigo: d1.codigo_prueba })
  });
  assert.equal(r2.status, 200);
  const setCookie = r2.headers.get('set-cookie') || '';
  assert.match(setCookie, /HttpOnly/i);
  assert.match(setCookie, /SameSite=Lax/i);
  const cookie = setCookie.split(';')[0];
  const d2 = await r2.json();
  return { cookie, csrf: d2.csrf_token, usuario: d2.usuario, proyectos: d2.proyectos };
}

async function apiReq(baseUrl, ruta, { method = 'GET', cookie = '', csrf = '', body = null, headers = {} } = {}) {
  const hdrs = { ...headers };
  if (cookie) hdrs.Cookie = cookie;
  if (csrf && method !== 'GET') hdrs['X-CSRF-Token'] = csrf;
  let payload = body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    hdrs['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const resp = await fetch(`${baseUrl}${ruta}`, { method, headers: hdrs, body: payload });
  const ctype = resp.headers.get('content-type') || '';
  const data = ctype.includes('application/json') ? await resp.json() : await resp.text();
  return { status: resp.status, headers: resp.headers, data };
}

test('Utilidades: detección por magic bytes, rechazo HTML y CSV seguro', () => {
  assert.equal(detectarTipoImagen(crearWebpValido())?.ext, 'webp');
  assert.equal(detectarTipoImagen(new TextEncoder().encode('<svg onload=alert(1)></svg>')), null);
  assert.equal(contieneHtmlOScript('<script>alert(1)</script>'), true);
  assert.equal(contieneHtmlOScript('Pan artesanal < 500 g'), false);

  const csv = generarCsvProductos(
    [{ nombre: '=HYPERLINK("x")', descripcion: 'Texto "limpio"', precio: 1000, categoria_id: 'c1', talles_json: '["M"]', colores_json: '[]', disponible: 1, visible: 1, destacado: 0, orden: 0 }],
    [{ id: 'c1', nombre: 'Panes' }]
  );
  const parsed = parsearCsv(csv);
  assert.equal(parsed[0].nombre, '=HYPERLINK("x")');
  assert.equal(parsed[0].descripcion, 'Texto "limpio"');
});

test('Aislamiento multi-tenant (403 cruzado en datos y fotos) + CSRF + cerrar todas las sesiones', async () => {
  const srv = await iniciarServidorPrueba();
  try {
    const alfa = await loginComo(srv.baseUrl, 'alfa@prueba.nodenda.shop');
    const beta = await loginComo(srv.baseUrl, 'beta@prueba.nodenda.shop');

    // Alfa intenta ver estado de Beta -> 403
    const crossGet = await apiReq(srv.baseUrl, '/api/proyectos/proy_beta_prueba/estado', { cookie: alfa.cookie });
    assert.equal(crossGet.status, 403);

    // Alfa intenta editar un producto de Beta manipulando el ID dentro de SU propio proyecto -> 403
    const crossPut = await apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/productos/prod_beta_1', {
      method: 'PUT',
      cookie: alfa.cookie,
      csrf: alfa.csrf,
      body: { nombre: 'Hackeado', precio: 1 }
    });
    assert.equal(crossPut.status, 403);

    // Beta sube una foto y Alfa intenta accederla incluso cambiando el proyectoId en la URL -> 403
    const fd = new FormData();
    fd.append('archivo', new Blob([crearWebpValido()], { type: 'image/webp' }), 'foto.webp');
    const subBeta = await apiReq(srv.baseUrl, '/api/proyectos/proy_beta_prueba/productos/prod_beta_1/fotos', {
      method: 'POST',
      cookie: beta.cookie,
      csrf: beta.csrf,
      body: fd
    });
    assert.equal(subBeta.status, 201);
    const fotoBetaId = subBeta.data.foto.id;

    const fotoViaBeta = await apiReq(srv.baseUrl, `/api/proyectos/proy_beta_prueba/fotos/${fotoBetaId}`, {
      cookie: alfa.cookie
    });
    assert.equal(fotoViaBeta.status, 403);

    const fotoViaAlfaManipulada = await apiReq(srv.baseUrl, `/api/proyectos/proy_alfa_prueba/fotos/${fotoBetaId}`, {
      cookie: alfa.cookie
    });
    assert.equal(fotoViaAlfaManipulada.status, 403);

    // Mutación sin token CSRF -> 403
    const sinCsrf = await apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/productos', {
      method: 'POST',
      cookie: alfa.cookie,
      body: { nombre: 'Sin CSRF', precio: 100 }
    });
    assert.equal(sinCsrf.status, 403);

    // Cerrar sesión en todos lados invalida la cookie
    const cerrar = await apiReq(srv.baseUrl, '/api/auth/cerrar-todas', {
      method: 'POST',
      cookie: alfa.cookie,
      csrf: alfa.csrf
    });
    assert.equal(cerrar.status, 200);
    const postCerrar = await apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/estado', { cookie: alfa.cookie });
    assert.equal(postCerrar.status, 401);
  } finally {
    await srv.cerrar();
  }
});

test('Límites de fotos en servidor (3, 5 y 10), rechazo no-imagen, >8MB y reemplazo/borrado R2 al publicar', async () => {
  const srv = await iniciarServidorPrueba();
  try {
    const planes = [
      { email: 'alfa@prueba.nodenda.shop', proy: 'proy_alfa_prueba', prod: 'prod_alfa_1', limite: 3 },
      { email: 'beta@prueba.nodenda.shop', proy: 'proy_beta_prueba', prod: 'prod_beta_1', limite: 5 },
      { email: 'pro@prueba.nodenda.shop', proy: 'proy_pro_prueba', prod: 'prod_pro_1', limite: 10 }
    ];

    for (const p of planes) {
      const ses = await loginComo(srv.baseUrl, p.email);
      const subidas = [];
      for (let i = 0; i < p.limite; i++) {
        const fd = new FormData();
        fd.append('archivo', new Blob([crearWebpValido()], { type: 'image/webp' }), `f${i}.webp`);
        const res = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/productos/${p.prod}/fotos`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf,
          body: fd
        });
        assert.equal(res.status, 201);
        subidas.push(res.data.foto);
      }

      // Una foto de más debe fallar con 422 en servidor
      const fdExtra = new FormData();
      fdExtra.append('archivo', new Blob([crearWebpValido()], { type: 'image/webp' }), 'extra.webp');
      const extra = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/productos/${p.prod}/fotos`, {
        method: 'POST',
        cookie: ses.cookie,
        csrf: ses.csrf,
        body: fdExtra
      });
      assert.equal(extra.status, 422);
      assert.equal(extra.data.codigo, 'LIMITE_FOTOS');

      if (p.proy === 'proy_alfa_prueba') {
        // Rechazar archivo no-imagen (SVG/HTML)
        const fdMal = new FormData();
        fdMal.append('archivo', new Blob(['<script>alert(1)</script>'], { type: 'image/svg+xml' }), 'bad.svg');
        const bad = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/productos/${p.prod}/fotos`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf,
          body: fdMal
        });
        assert.equal(bad.status, 400);

        // Rechazar archivo > 8 MB
        const big = new Uint8Array(8 * 1024 * 1024 + 50);
        big.set(crearWebpValido());
        const fdBig = new FormData();
        fdBig.append('archivo', new Blob([big], { type: 'image/webp' }), 'grande.webp');
        const tooBig = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/productos/${p.prod}/fotos`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf,
          body: fdBig
        });
        assert.equal(tooBig.status, 413);

        // Publicar v2 para que la foto inicial quede en el sitio público
        const pubV2 = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/publicar`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf
        });
        assert.equal(pubV2.status, 200);

        // Reemplazar foto 0 en borrador -> la vieja sigue en R2 hasta publicar
        const fotoVieja = subidas[0];
        const fdReemp = new FormData();
        fdReemp.append('archivo', new Blob([crearWebpValido()], { type: 'image/webp' }), 'nueva.webp');
        fdReemp.append('reemplazar_foto_id', fotoVieja.id);
        const reemp = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/productos/${p.prod}/fotos`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf,
          body: fdReemp
        });
        assert.equal(reemp.status, 201);
        assert.ok(await srv.r2.get(fotoVieja.r2_key), 'Antes de publicar, la foto vieja sigue existiendo');

        // Al publicar, la foto vieja se elimina de R2
        const pubV3 = await apiReq(srv.baseUrl, `/api/proyectos/${p.proy}/publicar`, {
          method: 'POST',
          cookie: ses.cookie,
          csrf: ses.csrf
        });
        assert.equal(pubV3.status, 200);
        assert.equal(await srv.r2.get(fotoVieja.r2_key), null, 'Después de publicar, la foto vieja se elimina de R2');
      }
    }
  } finally {
    await srv.cerrar();
  }
});

test('Límite de productos, rechazo HTML, publicación simultánea, rollback, lotes de precios y admin', async () => {
  const srv = await iniciarServidorPrueba();
  try {
    const admin = await loginComo(srv.baseUrl, 'admin@nodenda.shop');

    // Admin crea proyecto con límite de 2 productos y correo propio
    const crearP = await apiReq(srv.baseUrl, '/api/admin/proyectos', {
      method: 'POST',
      cookie: admin.cookie,
      csrf: admin.csrf,
      body: {
        nombre: 'Tienda Tope 2 [PRUEBA]',
        plan: 'Catálogo Básico',
        limite_productos: 2,
        limite_fotos: 3,
        proporcion_fotos: '4:5',
        direccion_sitio: srv.baseUrl,
        correos: ['tope2@prueba.nodenda.shop'],
        categorias_iniciales: ['General']
      }
    });
    assert.equal(crearP.status, 201);
    const proyTope = crearP.data.proyecto;

    const sesTope = await loginComo(srv.baseUrl, 'tope2@prueba.nodenda.shop');

    // Rechazo de HTML/script en nombre y descripción
    const conHtml = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/productos`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { nombre: '<script>alert(1)</script>Mate', precio: 5000 }
    });
    assert.equal(conHtml.status, 400);

    // Crear 2 productos y luego el 3ro falla con 422
    const p1 = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/productos`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { nombre: 'Producto Uno', precio: 10000 }
    });
    assert.equal(p1.status, 201);
    const p2 = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/productos`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { nombre: 'Producto Dos', precio: 20000 }
    });
    assert.equal(p2.status, 201);
    const p3 = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/productos`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { nombre: 'Producto Tres', precio: 30000 }
    });
    assert.equal(p3.status, 422);
    assert.equal(p3.data.codigo, 'LIMITE_PRODUCTOS');

    // Lote de precios +20% y deshacer
    const lote = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/precios-lote/aplicar`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { porcentaje: 20 }
    });
    assert.equal(lote.status, 200);
    assert.equal(lote.data.cambios[0].precio_nuevo, 12000);

    const deshacer = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/precios-lote/deshacer`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf
    });
    assert.equal(deshacer.status, 200);

    // Publicar v1 en proyTope, luego editar y publicar v2, luego volver a v1
    await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/publicar`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf
    });
    await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/productos/${p1.data.producto.id}`, {
      method: 'PUT',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf,
      body: { precio: 99999 }
    });
    await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/publicar`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf
    });

    const pubV2 = await apiReq(srv.baseUrl, `/api/publico/${proyTope.clave_publica}/productos.json`);
    assert.equal(pubV2.data.productos[0].precio, 99999);

    const rollback = await apiReq(srv.baseUrl, `/api/proyectos/${proyTope.id}/publicaciones/1/restaurar`, {
      method: 'POST',
      cookie: sesTope.cookie,
      csrf: sesTope.csrf
    });
    assert.equal(rollback.status, 200);

    const pubRest = await apiReq(srv.baseUrl, `/api/publico/${proyTope.clave_publica}/productos.json`);
    assert.equal(pubRest.data.productos[0].precio, 10000);

    // CORS restringido: origen permitido pasa, origen extraño recibe 403 sin ACAO
    const corsOk = await apiReq(srv.baseUrl, `/api/publico/${proyTope.clave_publica}/productos.json`, {
      headers: { Origin: srv.baseUrl }
    });
    assert.equal(corsOk.status, 200);
    assert.equal(corsOk.headers.get('access-control-allow-origin'), srv.baseUrl);

    const corsBad = await apiReq(srv.baseUrl, `/api/publico/${proyTope.clave_publica}/productos.json`, {
      headers: { Origin: 'https://atacante.ejemplo.com' }
    });
    assert.equal(corsBad.status, 403);
    assert.equal(corsBad.headers.get('access-control-allow-origin'), null);

    // Dos clientes publican al mismo tiempo y cada sitio refleja solo su propio cambio
    const alfa = await loginComo(srv.baseUrl, 'alfa@prueba.nodenda.shop');
    const beta = await loginComo(srv.baseUrl, 'beta@prueba.nodenda.shop');
    await Promise.all([
      apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/productos/prod_alfa_1', {
        method: 'PUT',
        cookie: alfa.cookie,
        csrf: alfa.csrf,
        body: { nombre: 'Hogaza Exclusiva Alfa' }
      }),
      apiReq(srv.baseUrl, '/api/proyectos/proy_beta_prueba/productos/prod_beta_1', {
        method: 'PUT',
        cookie: beta.cookie,
        csrf: beta.csrf,
        body: { nombre: 'Buzo Exclusivo Beta' }
      })
    ]);
    await Promise.all([
      apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/publicar', { method: 'POST', cookie: alfa.cookie, csrf: alfa.csrf }),
      apiReq(srv.baseUrl, '/api/proyectos/proy_beta_prueba/publicar', { method: 'POST', cookie: beta.cookie, csrf: beta.csrf })
    ]);

    const pubAlfa = await apiReq(srv.baseUrl, '/api/publico/pub_alfa_prueba/productos.json');
    const pubBeta = await apiReq(srv.baseUrl, '/api/publico/pub_beta_prueba/productos.json');
    assert.ok(pubAlfa.data.productos.some((x) => x.nombre === 'Hogaza Exclusiva Alfa'));
    assert.ok(!pubAlfa.data.productos.some((x) => x.nombre === 'Buzo Exclusivo Beta'));
    assert.ok(pubBeta.data.productos.some((x) => x.nombre === 'Buzo Exclusivo Beta'));
    assert.ok(!pubBeta.data.productos.some((x) => x.nombre === 'Hogaza Exclusiva Alfa'));

    // Modo soporte de administradora queda registrado en auditoría
    const sop = await apiReq(srv.baseUrl, '/api/admin/proyectos/proy_alfa_prueba/soporte', {
      method: 'POST',
      cookie: admin.cookie,
      csrf: admin.csrf
    });
    assert.equal(sop.status, 200);
    const estAdmin = await apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/estado', { cookie: admin.cookie });
    assert.ok(estAdmin.data.auditoria.some((a) => a.accion === 'admin_entrar_soporte' && a.modo_soporte === 1));
  } finally {
    await srv.cerrar();
  }
});

test('Creadora studionodenda@gmail.com, ingreso con contraseña verificada y resumen de plan/servicio/límites', async () => {
  const srv = await iniciarServidorPrueba();
  try {
    // 1. La creadora entra con studionodenda@gmail.com y sistemanodenda@gmail.com y tiene permisos de admin
    const creadora = await loginComo(srv.baseUrl, 'studionodenda@gmail.com');
    assert.equal(creadora.usuario.es_admin, true);
    assert.equal(creadora.usuario.email, 'studionodenda@gmail.com');

    const sistema = await loginComo(srv.baseUrl, 'sistemanodenda@gmail.com');
    assert.equal(sistema.usuario.es_admin, true);
    assert.equal(sistema.usuario.email, 'sistemanodenda@gmail.com');
    const adminProys = await apiReq(srv.baseUrl, '/api/admin/proyectos', { cookie: sistema.cookie });
    assert.equal(adminProys.status, 200);

    // 1b. En producción sin EDITOR_PASSWORD ni contraseña cargada, sistemanodenda@gmail.com no queda bloqueado
    const tmpProd = fs.mkdtempSync(path.join(os.tmpdir(), 'nodenda-prod-'));
    const srvProd = crearServidorLocal({
      dbPath: path.join(tmpProd, 'prod.sqlite'),
      r2Dir: path.join(tmpProd, 'r2'),
      conDatosPrueba: false,
      env: { ENTORNO: 'produccion', MODO_PRUEBA: 'false', EDITOR_PASSWORD: '' }
    });
    await new Promise((resolve) => srvProd.server.listen(0, '127.0.0.1', resolve));
    try {
      const prodUrl = `http://127.0.0.1:${srvProd.server.address().port}`;
      const rProd = await apiReq(prodUrl, '/api/auth/login-password', {
        method: 'POST',
        body: { email: 'sistemanodenda@gmail.com', password: 'ClaveInicial2026' }
      });
      assert.equal(rProd.status, 200);
      assert.equal(rProd.data.usuario.es_admin, true);
      assert.equal(rProd.data.usuario.email, 'sistemanodenda@gmail.com');
    } finally {
      await new Promise((resolve) => srvProd.server.close(resolve));
      fs.rmSync(tmpProd, { recursive: true, force: true });
    }

    // 2. Antes de definir contraseña, login-password devuelve 401 SIN_PASSWORD
    const sinPw = await apiReq(srv.baseUrl, '/api/auth/login-password', {
      method: 'POST',
      body: { email: 'studionodenda@gmail.com', password: 'MiPassword123' }
    });
    assert.equal(sinPw.status, 401);
    assert.equal(sinPw.data.codigo, 'SIN_PASSWORD');

    // 3. La creadora define su contraseña y luego inicia sesión verificándola
    const defPw = await apiReq(srv.baseUrl, '/api/auth/definir-password', {
      method: 'POST',
      cookie: creadora.cookie,
      csrf: creadora.csrf,
      body: { password_nueva: 'NodendaSegura2026', password_confirmacion: 'NodendaSegura2026' }
    });
    assert.equal(defPw.status, 200);
    assert.equal(defPw.data.tiene_password, true);

    const malPw = await apiReq(srv.baseUrl, '/api/auth/login-password', {
      method: 'POST',
      body: { email: 'studionodenda@gmail.com', password: 'ClaveIncorrecta' }
    });
    assert.equal(malPw.status, 401);

    const okPw = await apiReq(srv.baseUrl, '/api/auth/login-password', {
      method: 'POST',
      body: { email: 'studionodenda@gmail.com', password: 'NodendaSegura2026' }
    });
    assert.equal(okPw.status, 200);
    assert.equal(okPw.data.usuario.es_admin, true);
    assert.equal(okPw.data.usuario.tiene_password, true);

    // 4. La creadora asigna contraseña a un cliente y ese cliente entra con contraseña
    const setCliPw = await apiReq(srv.baseUrl, '/api/admin/usuarios/password', {
      method: 'POST',
      cookie: creadora.cookie,
      csrf: creadora.csrf,
      body: { email: 'alfa@prueba.nodenda.shop', password: 'Panaderia2026' }
    });
    assert.equal(setCliPw.status, 200);

    const loginCli = await fetch(`${srv.baseUrl}/api/auth/login-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'alfa@prueba.nodenda.shop', password: 'Panaderia2026' })
    });
    assert.equal(loginCli.status, 200);
    const cookieCli = (loginCli.headers.get('set-cookie') || '').split(';')[0];

    // 5. El cliente recibe su servicio, plan y límites en /estado
    const estCli = await apiReq(srv.baseUrl, '/api/proyectos/proy_alfa_prueba/estado', { cookie: cookieCli });
    assert.equal(estCli.status, 200);
    assert.equal(estCli.data.resumen_plan.servicio, 'Catálogo digital');
    assert.equal(estCli.data.resumen_plan.plan, 'Catálogo Básico');
    assert.equal(estCli.data.resumen_plan.limite_productos, 30);
    assert.equal(estCli.data.resumen_plan.limite_fotos, 3);
    assert.equal(estCli.data.resumen_plan.proporcion_fotos, '4:5');
  } finally {
    await srv.cerrar();
  }
});
