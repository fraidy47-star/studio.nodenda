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
- **Claves del Worker**: `STRIPE_SECRET_KEY` y `STRIPE_PUBLISHABLE_KEY`, las dos de prueba o las dos reales: un cobro de prueba no funciona con claves reales, ni al revés. `STRIPE_WEBHOOK_SECRET` es solo la firma del modo prueba.
- **Avisos**: llegan a `https://nodenda.shop/api/stripe/webhook` con los eventos de `EVENTOS_STRIPE` (`src/cobros.mjs`). En modo real el primer cobro crea el webhook en Stripe y guarda su firma en el Durable Object (`stripe-avisos:real`); si no se puede, no se crea el cobro. Si borrás ese webhook en Stripe, borrá también esa clave. El estado siempre se vuelve a consultar a Stripe.
- **Permisos mínimos de la clave real**, si se crea restringida: escritura en Checkout Sessions, Customers, Invoices, Subscriptions, Customer portal y Webhook Endpoints; lectura en PaymentIntents, Charges y Disputes.
- **Impuestos**: no se suman (sin Stripe Tax).
