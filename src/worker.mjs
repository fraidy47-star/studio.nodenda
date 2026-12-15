import { manejarPeticion } from './app.mjs';
import { crearStoreD1 } from './store-d1.mjs';
import { crearStoreMemoria } from './store-memory.mjs';
import { SCHEMA_SQL, SEED_PRUEBA_SQL } from './migraciones-embebidas.mjs';

export { Ediciones } from './ediciones.mjs';

let memoriaStoreSingleton = null;
let esquemaD1Listo = false;

async function asegurarEsquemaD1(db, env) {
  if (esquemaD1Listo) return;
  const existe = await db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'usuarios'")
    .first();
  if (!existe) {
    const sentencias = SCHEMA_SQL.split(/;\s*\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sql of sentencias) {
      await db.prepare(sql).run();
    }
    if (String(env?.MODO_PRUEBA || 'true').toLowerCase() !== 'false') {
      const seeds = SEED_PRUEBA_SQL.split(/;\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const sql of seeds) {
        await db.prepare(sql).run();
      }
    }
  }
  esquemaD1Listo = true;
}

export default {
  async fetch(request, env) {
    let store;
    if (env?.DB) {
      await asegurarEsquemaD1(env.DB, env);
      store = crearStoreD1(env.DB, env.FOTOS || null);
    } else {
      if (!memoriaStoreSingleton) {
        memoriaStoreSingleton = crearStoreMemoria();
      }
      store = memoriaStoreSingleton;
    }

    const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;

    async function serveAsset(req, url) {
      if (!env?.ASSETS) return null;
      let targetUrl = new URL(url.toString());
      if (targetUrl.pathname === '/panel' || targetUrl.pathname === '/panel/') {
        targetUrl.pathname = '/';
      } else if (targetUrl.pathname === '/demo') {
        targetUrl.pathname = '/demo/';
      } else if (targetUrl.pathname === '/estudio') {
        targetUrl.pathname = '/estudio/';
      }
      const assetReq = new Request(targetUrl.toString(), {
        method: req.method,
        headers: req.headers
      });
      const resp = await env.ASSETS.fetch(assetReq);
      if (resp.status === 404) return null;
      return resp;
    }

    return manejarPeticion(request, { store, env, cache, serveAsset });
  }
};
