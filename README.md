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


## Cobros con Stripe

En `/editar`, pestaña **Cobros**, se crean pagos únicos (enteros o 50% y 50%), facturas y suscripciones mensuales en dólares. El cliente paga en `/pagar/<id>`, con el formulario de Stripe dentro de la página; las facturas se pagan en la página de Stripe.

- **Código**: `src/cobros.mjs` (lógica), `src/cobros-pagina.mjs` (página del cliente), `src/stripe.mjs` (conexión). Se guarda en el Durable Object `Ediciones`, claves `cobro:<id>`.
- **Secretos del Worker**: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY` y `STRIPE_WEBHOOK_SECRET`. Los tres de prueba o los tres reales: un cobro de prueba no funciona con claves reales, ni al revés.
- **Avisos**: en Stripe, un webhook a `https://nodenda.shop/api/stripe/webhook` con los eventos de `EVENTOS_STRIPE` (`src/cobros.mjs`). El estado siempre se vuelve a consultar a Stripe; el aviso solo dice cuándo mirar.
- **Permisos mínimos de la clave real**, si se crea restringida: escritura en Checkout Sessions, Customers, Invoices, Subscriptions y Customer portal; lectura en PaymentIntents, Charges y Disputes.
- **Impuestos**: no se suman (sin Stripe Tax).
