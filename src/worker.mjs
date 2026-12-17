import { manejarPeticion } from './app.mjs';

export { Ediciones } from './ediciones.mjs';

export default {
  async fetch(request, env) {
    async function serveAsset(req, url) {
      if (!env?.ASSETS) return null;
      const resp = await env.ASSETS.fetch(new Request(url.toString(), { method: req.method, headers: req.headers }));
      if (resp.status === 404) return null;
      return resp;
    }
    return manejarPeticion(request, { env, serveAsset });
  }
};
