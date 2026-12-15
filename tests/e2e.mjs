import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { crearServidorLocal } from '../scripts/server.mjs';

const CHROME_PATH = process.env.CHROME_PATH || '/usr/bin/google-chrome';

// PNG mínimo válido de 10x10 en rojo fucsia para pruebas de subida desde navegador
function crearArchivoImagenPrueba(dir) {
  const ruta = path.join(dir, 'producto-prueba.png');
  // PNG válido 1x1 RGB (#ff2e7e)
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAADklEQVR4nGP8z4AfjK4QAJX3AQ8l1w1qAAAAAElFTkSuQmCC';
  fs.writeFileSync(ruta, Buffer.from(pngBase64, 'base64'));
  return ruta;
}

async function ejecutarE2E() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nodenda-e2e-'));
  const imgPrueba = crearArchivoImagenPrueba(tmpDir);
  const srv = crearServidorLocal({
    dbPath: path.join(tmpDir, 'e2e.sqlite'),
    r2Dir: path.join(tmpDir, 'r2'),
    conDatosPrueba: true
  });

  await new Promise((resolve) => srv.server.listen(0, '127.0.0.1', resolve));
  const { port } = srv.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  // Actualizar direccion_sitio de proyectos de prueba al puerto dinámico del test
  srv.d1.sqlite
    .prepare('UPDATE proyectos SET direccion_sitio = ?, direcciones_extra = ?')
    .run(baseUrl, 'same-origin');

  const browser = await chromium.launch({
    ...(fs.existsSync(CHROME_PATH) ? { executablePath: CHROME_PATH } : {}),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  try {
    // 1. Prueba E2E en CELULAR (390x844): login, agregar producto con foto y precio, vista previa, publicar
    const ctxMovil = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const pageMovil = await ctxMovil.newPage();
    const erroresConsola = [];
    pageMovil.on('pageerror', (e) => erroresConsola.push(e.message));

    await pageMovil.goto(`${baseUrl}/panel`, { waitUntil: 'networkidle' });
    await pageMovil.click('#tab-modo-codigo');
    await pageMovil.fill('#login-email', 'alfa@prueba.nodenda.shop');
    await pageMovil.click('button[type="submit"]');
    await pageMovil.waitForSelector('#btn-usar-codigo');
    await pageMovil.click('#btn-usar-codigo');
    await pageMovil.waitForSelector('#btn-agregar-producto');

    // Verificar botones táctiles >= 44px en móvil
    const boxAgregar = await pageMovil.locator('#btn-agregar-producto').boundingBox();
    assert.ok(boxAgregar.height >= 44, `Botón móvil debe medir >= 44px (midió ${boxAgregar.height})`);

    // Abrir nuevo producto, completar nombre, precio y subir foto (recorte + WebP en canvas)
    await pageMovil.click('#btn-agregar-producto');
    await pageMovil.fill('#prod-nombre', 'Focaccia de Romero E2E');
    await pageMovil.fill('#prod-precio', '8900');
    await pageMovil.setInputFiles('#input-subir-foto', imgPrueba);
    await pageMovil.click('#rec-confirmar');
    await pageMovil.waitForSelector('.foto-card img');
    const contadorTxt = await pageMovil.textContent('#contador-fotos');
    assert.match(contadorTxt, /1 de 3 fotos/);

    await pageMovil.click('form#form-producto button[type="submit"]');
    await pageMovil.waitForSelector('.item-producto');

    // Antes de publicar, el endpoint público NO debe mostrar 'Focaccia de Romero E2E'
    const pubAntes = await (await fetch(`${baseUrl}/api/publico/pub_alfa_prueba/productos.json`)).json();
    assert.ok(!pubAntes.productos.some((p) => p.nombre === 'Focaccia de Romero E2E'));

    // Cambiar a pestaña móvil "Ver cómo queda" -> el iframe muestra el borrador por postMessage sin recargar
    await pageMovil.click('#movil-tab-preview');
    const frameMovil = pageMovil.frameLocator('#iframe-preview');
    await frameMovil.locator('text=Focaccia de Romero E2E').waitFor({ timeout: 5000 });

    // Publicar cambios desde móvil
    await pageMovil.click('#btn-publicar-top');
    await pageMovil.click('#pub-confirmar');
    await pageMovil.waitForSelector('text=¡Publicado!');

    const pubDespues = await (await fetch(`${baseUrl}/api/publico/pub_alfa_prueba/productos.json`)).json();
    const prodPub = pubDespues.productos.find((p) => p.nombre === 'Focaccia de Romero E2E');
    assert.ok(prodPub, 'El producto publicado debe aparecer en el JSON público');
    assert.equal(prodPub.precio, 8900);
    assert.equal(prodPub.fotos.length, 1);

    assert.equal(erroresConsola.length, 0, `Errores JS en móvil: ${erroresConsola.join('; ')}`);
    await ctxMovil.close();

    // 2. Prueba E2E en ESCRITORIO (1280x800): vista dividida con vista previa en vivo < 1s
    const ctxDesk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pageDesk = await ctxDesk.newPage();
    await pageDesk.goto(`${baseUrl}/panel`, { waitUntil: 'networkidle' });
    await pageDesk.click('#tab-modo-codigo');
    await pageDesk.fill('#login-email', 'alfa@prueba.nodenda.shop');
    await pageDesk.click('button[type="submit"]');
    await pageDesk.waitForSelector('#btn-usar-codigo');
    await pageDesk.click('#btn-usar-codigo');
    await pageDesk.waitForSelector('#iframe-preview');

    // Editar producto y verificar reflejo en vivo en el iframe en < 1 segundo sin publicar
    await pageDesk.locator('[data-editar-prod]').first().click();
    await pageDesk.waitForSelector('#prod-nombre');
    const t0 = Date.now();
    await pageDesk.fill('#prod-nombre', 'Producto Vivo Escritorio');
    const frameDesk = pageDesk.frameLocator('#iframe-preview');
    await frameDesk.locator('text=Producto Vivo Escritorio').waitFor({ timeout: 1000 });
    const elapsed = Date.now() - t0;
    assert.ok(elapsed < 1000, `Vista previa demoró ${elapsed}ms (debe ser < 1000ms)`);

    await ctxDesk.close();

    // 3. Prueba del sitio estático demo + fallback a productos-respaldo.json cuando la API cae
    const ctxDemo = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const pageDemo = await ctxDemo.newPage();
    await pageDemo.route('**/api/publico/*/productos.json', (route) => route.abort());
    await pageDemo.goto(`${baseUrl}/demo/index.html`, { waitUntil: 'networkidle' });
    await pageDemo.waitForSelector('[data-fuente="respaldo"]');
    const textoRespaldo = await pageDemo.textContent('#catalogo-demo');
    assert.match(textoRespaldo, /Respaldo offline/);
    await ctxDemo.close();

    console.log('✓ Todas las pruebas E2E de Playwright (móvil, escritorio y respaldo offline) pasaron.');
  } finally {
    await browser.close();
    await new Promise((resolve) => srv.server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

ejecutarE2E().catch((err) => {
  console.error(err);
  process.exit(1);
});
