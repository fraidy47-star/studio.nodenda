import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { manejarPeticion } from '../src/app.mjs';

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
  distDir = path.resolve(process.cwd(), 'dist'),
  env = {}
} = {}) {
  const runtimeEnv = {
    ENTORNO: 'desarrollo',
    EDITOR_PASSWORD: process.env.EDITOR_PASSWORD || '',
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY || '',
    STRIPE_PUBLISHABLE_KEY: process.env.STRIPE_PUBLISHABLE_KEY || '',
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET || '',
    ...env
  };

  async function serveAsset(request, url) {
    let relPath = decodeURIComponent(url.pathname);
    if (relPath === '/') relPath = '/index.html';

    const normalized = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(distDir, normalized);
    if (!fullPath.startsWith(distDir)) return null;

    let target = fullPath;
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      target = path.join(target, 'index.html');
    }
    if (!fs.existsSync(target) && fs.existsSync(`${target}.html`)) target += '.html'; // igual que Cloudflare: /branding abre branding.html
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

      const webResp = await manejarPeticion(webReq, { env: runtimeEnv, serveAsset });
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

  return { server, env: runtimeEnv };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT || 8787);
  const { server } = crearServidorLocal();
  server.listen(port, '127.0.0.1', () => {
    console.log(`Sitio de Studio Nodenda en http://127.0.0.1:${port}/`);
    console.log(`Editor del sitio en http://127.0.0.1:${port}/editar/`);
  });
}
