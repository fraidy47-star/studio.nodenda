# Studio Nodenda · nodenda.shop

Web institucional del estudio, servida por un Worker de Cloudflare con archivos estáticos.

- **Web**: `public/sitio/`, una página HTML por dirección (`/`, `/servicios`, `/branding`, `/sitios-web`, `/tiendas`, `/contenido`, `/trabajos`, `/nosotros`, `/contacto`, `/privacidad`, `/terminos`).
- **Bandeja de pedidos**: `/editar/`, con la contraseña del secreto `EDITOR_PASSWORD`. Guarda en el Durable Object `Ediciones`: no borrarlo, tiene los pedidos.
- **Direcciones anteriores**: las que Google tenía indexadas redirigen (ver `src/app.mjs`); el resto responde 404.
- **Sitio anterior**: queda en la etiqueta `respaldo-sitio-anterior` (commit bc648e6).

## Correr y probar

```bash
npm run build && npm run dev
```

```bash
npm test
```

Al subir a `main`, Cloudflare corre `npm run build` y `npx wrangler deploy`.
