# Studio Nodenda · nodenda.shop

Sitio del estudio en **nodenda.shop**, servido por un Worker de Cloudflare con archivos estáticos.

- **Web del estudio**: en la raíz (`/`). Los archivos viven en `public/estudio/` y el build los copia a `dist/`.
- **Editor del sitio**: `/editar/`, con contraseña propia (`EDITOR_PASSWORD`). Guarda los cambios en un Durable Object.
- **Nodo con IA**: `POST /api/nodo`, usa el secreto `GEMINI_API_KEY`. Sin la clave responde 503 y el sitio sigue con las respuestas armadas.

El panel de autogestión para clientes se dio de baja. Las direcciones viejas (`/panel`, `/demo`, `/panel-productos.js`) redirigen a la portada y su API ya no existe. Los enlaces viejos `/estudio/...` redirigen a la raíz.

## Correr en local

Requisitos: Node.js 22+.

```bash
npm run build
EDITOR_PASSWORD="una-clave-larga" npm run dev
```

- Sitio: `http://127.0.0.1:8787/`
- Editor: `http://127.0.0.1:8787/editar/`

## Pruebas

```bash
npm test
```

Comprueba que la raíz abre la web, que las direcciones del panel redirigen y su API devuelve 404, las redirecciones de `/estudio/`, el ingreso y guardado del editor, y que `/api/salud` y `/api/nodo` responden.

## Despliegue en Cloudflare

Con la integración de Git de Workers:
- **Build command**: `npm run build`
- **Deploy command**: `npx wrangler deploy`

Secretos (una sola vez, nunca en el código):

```bash
npx wrangler secret put EDITOR_PASSWORD   # 10 caracteres o más
npx wrangler secret put GEMINI_API_KEY    # opcional, activa el Nodo con IA
```

Los secretos que usaba el panel (`SESSION_SECRET`, `RESEND_API_KEY`) ya no hacen falta y se pueden borrar en Cloudflare: Workers, studio-nodenda, Settings, Variables and Secrets.

## Editar el sitio desde el navegador (`/editar`)

1. Entrá a `https://nodenda.shop/editar/` con la contraseña de `EDITOR_PASSWORD`.
2. Elegí página y sección, cambiá el HTML, mirá la vista previa y guardá.
3. "Volver al original" borra el cambio de esa sección.

Una sección guardada queda fija: los cambios posteriores en `public/estudio/js/datos.js` no la modifican hasta volver al original.
