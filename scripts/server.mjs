import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { manejarPeticion } from '../src/app.mjs';
import { crearStoreD1 } from '../src/store-d1.mjs';
import {
  crearD1DesdeNodeSqlite,
  aplicarMigracionesLocales,
  crearR2Local,
  crearCacheMemoria
} from '../src/local-bindings.mjs';

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

export function crearServidorLocal({
  dbPath = path.resolve(process.cwd(), 'data', 'nodenda.sqlite'),
  r2Dir = path.resolve(process.cwd(), 'data', 'r2'),
  distDir = path.resolve(process.cwd(), 'dist'),
  conDatosPrueba = true,
  env = {}
} = {}) {
  const d1 = crearD1DesdeNodeSqlite(dbPath);
  aplicarMigracionesLocales(d1, { conDatosPrueba });
  const r2 = crearR2Local(r2Dir);
  const store = crearStoreD1(d1, r2);
  const cache = crearCacheMemoria();
  const runtimeEnv = {
    ENTORNO: 'desarrollo',
    MODO_PRUEBA: 'true',
    WHATSAPP_ESTUDIO: '5492644635321',
    EDITOR_PASSWORD: process.env.EDITOR_PASSWORD || '',
    SESSION_SECRET: 'nodenda-clave-local-pruebas',
    ...env
  };

  async function serveAsset(request, url) {
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === '/' || relPath === '/panel' || relPath === '/panel/' || relPath === '/panel.html') {
      relPath = '/index.html';
    } else if (relPath === '/demo' || relPath === '/demo/') {
      relPath = '/demo/index.html';
    } else if (relPath === '/estudio' || relPath === '/estudio/') {
      relPath = '/estudio/index.html';
    }

    const normalized = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(distDir, normalized);
    if (!fullPath.startsWith(distDir)) return null;

    let target = fullPath;
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html');
    }
    if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
      return null;
    }
    const ext = path.extname(target).toLowerCase();
    const bytes = fs.readFileSync(target);
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': MIME_MAP[ext] || 'application/octet-stream'
      }
    });
  }

  const server = http.createServer(async (req, res) => {
    try {
      const host = req.headers.host || '127.0.0.1:8787';
      const fullUrl = `http://${host}${req.url || '/'}`;
      const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (Array.isArray(v)) {
          for (const item of v) headers.append(k, item);
        } else if (v !== undefined) {
          headers.set(k, v);
        }
      }

      let body = undefined;
      if (hasBody) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        body = Buffer.concat(chunks);
      }

      const webReq = new Request(fullUrl, {
        method: req.method,
        headers,
        body
      });

      const webResp = await manejarPeticion(webReq, { store, env: runtimeEnv, cache, serveAsset });
      res.statusCode = webResp.status;
      webResp.headers.forEach((value, key) => {
        if (key.toLowerCase() === 'set-cookie') {
          const prev = res.getHeader('Set-Cookie');
          res.setHeader('Set-Cookie', prev ? [].concat(prev, value) : value);
        } else {
          res.setHeader(key, value);
        }
      });

      if (webResp.body) {
        Readable.fromWeb(webResp.body).pipe(res);
      } else {
        const buf = Buffer.from(await webResp.arrayBuffer());
        res.end(buf);
      }
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: err?.message || 'Error interno' }));
    }
  });

  return { server, d1, r2, store, cache, env: runtimeEnv };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8787);
  const { server } = crearServidorLocal();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Panel de Studio Nodenda corriendo en http://127.0.0.1:${port}`);
    console.log(`Demo cliente en http://127.0.0.1:${port}/demo`);
    console.log(`Sitio Studio Nodenda en http://127.0.0.1:${port}/estudio/`);
  });
}
