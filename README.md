# Panel de autogestión · Studio Nodenda

Sistema multi-proyecto de autogestión para clientes de **Studio Nodenda**. Cada cliente entra con su correo (sin contraseña, con código de 6 números), edita **solo sus productos, precios y fotos** con una vista previa en vivo al costado, y publica los cambios a su sitio web o catálogo estático en **Cloudflare** sin poder modificar el diseño ni ver proyectos de otros clientes.

---

## 1. Stack elegido y justificación (costo $0)

| Capa | Tecnología | Por qué |
| :--- | :--- | :--- |
| **Hosting + API unificados** | **Cloudflare Workers + Static Assets** (`wrangler.toml`) | Sirve el panel (`/`), el conector (`/panel-productos.js`), los demos (`/demo/`) y toda la API (`/api/*`) en el mismo Worker, compatible con `npx wrangler deploy` y `npx wrangler preview`. |
| **Base de datos** | **Cloudflare D1** (SQLite en el borde) | Almacena proyectos, usuarios (solo correo y nombre, Ley 25.326), categorías, productos, borradores, últimas 20 publicaciones y auditoría. |
| **Fotos de productos** | **Cloudflare R2** | Guarda las fotos recortadas y comprimidas en WebP (máx. 1600 px) bajo `proyectos/{proyecto_id}/productos/{producto_id}/{foto_id}.webp` sin costos de egreso. |
| **Acceso sin contraseña** | **Código OTP de un solo uso en D1 + Resend (capa gratuita)** | Cloudflare Access gratuito limita a 50 usuarios totales en la cuenta. Con OTP de 6 dígitos en D1 (validez 10 min, hash SHA-256, máx. 5 intentos) + API HTTP gratuita de Resend (hasta 3.000 correos/mes), el costo sigue siendo **$0** incluso con 200+ clientes. |
| **Frontend del panel** | **HTML + CSS + JS modular sin dependencias externas** | Pesa < 45 KB en total, respeta el diseño de Studio Nodenda (`DM Sans`, `#ff2e7e`, `#f4f3ee`, `#0f231c`, `#0f3d2e`, `#cfe6d8`), cumple CSP estricta (`script-src 'self'; style-src 'self'`) y logra máxima velocidad en celular. |

> **Modo dual automático en Cloudflare:** Si desplegás el repositorio por primera vez con `npx wrangler deploy` antes de crear D1 y R2, el Worker arranca automáticamente en modo demostración en memoria con los datos marcados `[PRUEBA]`. Apenas vinculás `DB` (D1) y `FOTOS` (R2) en `wrangler.toml`, pasa automáticamente a persistencia real.

---

## 2. Estimación de costos mensuales (Cloudflare Free Tier)

Límites gratuitos vigentes de referencia:
- **Cloudflare Workers + Assets**: 100.000 pedidos/día (3.000.000/mes) en Workers; archivos estáticos ilimitados.
- **Cloudflare D1**: 5 GB de almacenamiento, 5 millones de filas leídas/día, 100.000 escrituras/día.
- **Cloudflare R2**: 10 GB almacenamiento/mes, 1 millón de escrituras/mes, 10 millones de lecturas/mes, $0 de tráfico de salida.
- **Resend (correos OTP)**: 3.000 correos/mes (100/día).

| Escenario | Pedidos API / día (con caché 60 s) | Espacio D1 | Fotos en R2 (WebP ~80 KB c/u) | Costo mensual estimado |
| :--- | :--- | :--- | :--- | :--- |
| **10 clientes** (avg 60 prod, 3 fotos) | ~2.500 – 8.000 / día | < 5 MB | ~1.800 fotos (~145 MB) | **$0 / mes** |
| **50 clientes** (avg 80 prod, 4 fotos) | ~12.000 – 35.000 / día | < 25 MB | ~16.000 fotos (~1,3 GB) | **$0 / mes** |
| **200 clientes** (avg 90 prod, 5 fotos) | ~40.000 – 85.000 / día | < 100 MB | ~90.000 fotos (~7,2 GB) | **$0 / mes** *(con caché 60 s en borde; si el tráfico público supera 100k invocaciones/día, Workers Paid cuesta USD 5/mes fijos)* |

---

## 3. Instalación y pruebas locales

Requisitos: **Node.js 22+** y npm.

```bash
git clone https://github.com/fraidy47-star/studio.nodenda.git
cd studio.nodenda
npm install
npm run build
npm run dev
```

Al levantar `npm run dev`:
- **Panel de autogestión**: `http://127.0.0.1:8787/panel`
- **Sitio estático de demostración**: `http://127.0.0.1:8787/demo/index.html`
- **Sitio institucional de Studio Nodenda**: `http://127.0.0.1:8787/`

### Cuentas de prueba incluidas (`migrations/0002_datos_prueba.sql`)
Todas las entidades iniciales están marcadas como `[PRUEBA]`:
- **Administradora**: `admin@nodenda.shop`
- **Panadería Masa Madre `[PRUEBA]`** (Catálogo Básico, 30 prod / **3 fotos por producto**): `alfa@prueba.nodenda.shop`
- **Indumentaria Sur `[PRUEBA]`** (Catálogo Completo, 100 prod / **5 fotos por producto**): `beta@prueba.nodenda.shop`
- **Cerámica Andina `[PRUEBA]`** (Catálogo Premium, 150 prod / **10 fotos por producto**): `pro@prueba.nodenda.shop`

En modo prueba (`MODO_PRUEBA="true"`), no se envían correos reales: el código de 6 dígitos aparece en pantalla para probar de inmediato.

### Correr la suite completa de pruebas
```bash
npm test
```
Ejecuta:
1. `npm run build`
2. Pruebas unitarias y de API (`tests/api.test.mjs`): aislamiento `403` entre proyectos (incluso manipulando IDs de productos y fotos), validación de límites 3/5/10 fotos y límite de productos en servidor, rechazo de HTML/scripts y archivos no-imagen o > 8 MB, borrado real en R2 tras publicar, lotes de precios + deshacer, publicación simultánea de 2 proyectos y rollback.
3. Pruebas E2E con Playwright (`tests/e2e.mjs`) en móvil (`390x844`) y escritorio (`1280x800`), incluyendo vista previa `< 1s` por `postMessage` y respaldo `productos-respaldo.json` cuando cae la API.

---

## 4. Script para crear un proyecto de cliente

Podés crear un proyecto directamente en SQLite local con:

```bash
node scripts/crear-proyecto.mjs \
  --nombre "Café del Sur" \
  --email "hola@cafedelsur.com" \
  --plan "Catálogo Completo" \
  --sitio "https://cafedelsur.nodenda.shop" \
  --proporcion "4:5" \
  --categorias "Cafés,Pastelería,Accesorios"
```

También podés crear, pausar, editar y dar soporte a proyectos desde el **Panel de Administradora** iniciando sesión con `admin@nodenda.shop`.

---

## 5. Despliegue en Cloudflare paso a paso

### Configuración en Cloudflare Workers (Git Integration)
En el panel de Cloudflare al conectar este repositorio:
- **Build command (Optional)**: `npm run build` *(también puede quedar vacío porque `wrangler.toml` ya define `[build] command = "node scripts/build.mjs"` y `dist/` se versiona compilado)*
- **Deploy command**: `npx wrangler deploy`
- **Preview command**: `npx wrangler preview`

### Pasar a producción con base de datos D1 y fotos en R2 reales
1. Autenticá Wrangler: `npx wrangler login`
2. Creá la base D1 y el bucket R2:
   ```bash
   npx wrangler d1 create nodenda-panel-db
   npx wrangler r2 bucket create nodenda-panel-fotos
   ```
3. Pegá el `database_id` generado en `wrangler.toml` descomentando `[[d1_databases]]` y `[[r2_buckets]]`.
4. Aplicá el esquema en producción (solo `0001_inicial.sql` en prod, o también `0002` si querés proyectos demo):
   ```bash
   npx wrangler d1 execute nodenda-panel-db --remote --file=migrations/0001_inicial.sql
   ```
5. Creá tus secretos de entorno en Cloudflare (nunca en el código):
   ```bash
   npx wrangler secret put SESSION_SECRET
   npx wrangler secret put RESEND_API_KEY
   ```
6. En producción, cambiá `MODO_PRUEBA = "false"` en `wrangler.toml` (o desplegá con `npx wrangler deploy --env produccion`) para que los códigos OTP se envíen por correo real vía Resend y no se muestren en pantalla.

### Variables de entorno (`wrangler.toml` y secretos)
| Variable | Tipo | Uso |
| :--- | :--- | :--- |
| `ENTORNO` | Var | `desarrollo`, `preview` o `produccion` |
| `MODO_PRUEBA` | Var | `"true"` muestra código OTP en pantalla sin enviar emails; `"false"` exige envío real |
| `WHATSAPP_ESTUDIO` | Var | Número WhatsApp del estudio (`5492644635321`) para enlaces de soporte/ampliación |
| `EMAIL_ESTUDIO` | Var | Correo de contacto (`studionodenda@gmail.com`) |
| `REMITENTE_CORREO` | Var | Remitente verificado en Resend |
| `SESSION_SECRET` | Secret | Clave HMAC para tokens OTP y URLs firmadas de vista previa |
| `RESEND_API_KEY` | Secret | Token de Resend para enviar los códigos de 6 dígitos por correo |

---

## 6. Cómo conectar un sitio estático de cliente (`panel-productos.js`)

En el HTML del sitio estático del cliente (alojado en Cloudflare Pages o Workers), agregá un contenedor con `data-productos` y el script `panel-productos.js`:

```html
<div
  id="catalogo"
  data-productos
  data-clave="CLAVE_PUBLICA_DEL_PROYECTO"
  data-respaldo="/productos-respaldo.json"
  data-whatsapp="5492644635321"
></div>
<script src="https://TU-PANEL.workers.dev/panel-productos.js" defer></script>
```

- **CORS estricto**: `GET /api/publico/{clave}/productos.json` solo responde con `Access-Control-Allow-Origin` para la dirección principal y direcciones adicionales guardadas en el proyecto.
- **Caché de borde (60 s)**: la respuesta pública lleva `Cache-Control: public, max-age=60` y se invalida automáticamente al tocar **Publicar cambios**.
- **Respaldo offline**: si la API falla o no responde, `panel-productos.js` carga automáticamente `data-respaldo` (`productos-respaldo.json` del propio sitio).
- **Plantillas propias**: si el sitio usa un diseño a medida en lugar de las tarjetas estándar, definí `window.NODENDA_RENDER_CATALOGO = function (contenedor, datos, opciones) { ... }` antes de cargar `panel-productos.js`.
- **Catálogos en PDF**: los catálogos en PDF **no** se actualizan automáticamente desde este panel; si el cliente necesita un PDF nuevo, Studio Nodenda lo regenera aparte.

### Formato JSON público (`GET /api/publico/{clave}/productos.json`)

```json
{
  "version": 2,
  "generado_en": "2026-12-15T02:15:00.000Z",
  "proyecto": {
    "id": "proy_alfa_prueba",
    "nombre": "Panadería Masa Madre [PRUEBA]",
    "slug": "panaderia-prueba",
    "plan": "Catálogo Básico",
    "proporcion_fotos": "4:5"
  },
  "categorias": [
    { "id": "cat_alfa_1", "nombre": "Panes artesanales [PRUEBA]", "orden": 0 }
  ],
  "productos": [
    {
      "id": "prod_alfa_1",
      "categoria_id": "cat_alfa_1",
      "categoria_nombre": "Panes artesanales [PRUEBA]",
      "nombre": "Hogaza de campo [PRUEBA]",
      "descripcion": "Fermentación natural de 24 horas con harina orgánica.",
      "precio": 6500,
      "precio_anterior": 7200,
      "talles": ["750 g", "1 kg"],
      "colores": ["Integral", "Blanco"],
      "disponible": true,
      "visible": true,
      "destacado": true,
      "orden": 0,
      "fotos": [
        {
          "id": "foto_123",
          "url": "/api/publico/pub_alfa_prueba/fotos/foto_123",
          "ancho": 1200,
          "alto": 1500
        }
      ]
    }
  ]
}
```

---

## Editar el sitio desde el navegador (`/editar`)

1. Una sola vez, definí tu contraseña (10 caracteres o más): `npx wrangler secret put EDITOR_PASSWORD`, o en Cloudflare: Workers, tu proyecto, Settings, Variables and Secrets, tipo *Secret*.
2. Entrá a `https://TU-SITIO/editar/`, elegí página y sección, cambiá el HTML, mirá la vista previa y guardá.
3. "Volver al original" borra el cambio de esa sección.

Una sección guardada queda fija: los cambios posteriores en `datos.js` no la modifican hasta volver al original.

La web del estudio se sirve en la raiz y el panel en `/panel`. La creadora entra al panel (pestaña Contraseña) con su correo y el valor de `EDITOR_PASSWORD`.
