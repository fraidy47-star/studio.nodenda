// Cobros en dólares con Stripe: pagos por link, facturas y suscripciones mensuales.
// - El dueño los crea y los sigue en /editar, pestaña Cobros.
// - El cliente paga en /pagar/<id>, un link propio que no vence, con el formulario de Stripe dentro de la página.
//   Los datos de la tarjeta van del navegador a Stripe: nunca pasan por este servidor.
// - El estado sale siempre de consultar a Stripe, nunca de lo que diga el navegador ni del contenido del aviso.
// Todo se guarda en el Durable Object Ediciones con claves "cobro:<id>".
import { clavePublicable, crearStripe, esClaveReal, explicarError, hayStripe, leerEvento } from './stripe.mjs';
import { paginaCobro, paginaNoEncontrada } from './cobros-pagina.mjs';

export const TIPOS = ['pago', 'factura', 'suscripcion'];
const MIN_CENTAVOS = 100;
const MAX_CENTAVOS = 5000000;
const MAX_CUERPO = 512 * 1024;
const ID = /^[0-9a-f]{32}$/;
const RUTA_PAGAR = /^\/pagar\/([0-9a-f]{32})\/?$/;
const RUTA_AVISO = '/api/stripe/webhook';
const DIRECCION_AVISOS = `https://nodenda.shop${RUTA_AVISO}`;
const CLAVE_AVISOS = 'stripe-avisos:real';

export const EVENTOS_STRIPE = [
  'checkout.session.completed', 'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed', 'checkout.session.expired',
  'invoice.paid', 'invoice.payment_failed', 'invoice.voided', 'invoice.marked_uncollectible',
  'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted',
  'charge.refunded', 'charge.dispute.created', 'charge.dispute.closed'
];

export function esRutaCobros(pathname) {
  return pathname === RUTA_AVISO || pathname.startsWith('/pagar/');
}

function json(datos, status = 200) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  });
}

function texto(v, max) {
  return String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
}

function nuevoId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
}

const idDe = (x) => (x && typeof x === 'object' ? x.id : x) || '';
const fechaDe = (s) => (s ? new Date(s * 1000).toISOString() : '');

// ---------------------------------------------------------------- Guardado

const leer = (storage, id) => (ID.test(String(id)) ? storage.get(`cobro:${id}`) : undefined);

// Lee, cambia y guarda sin ninguna llamada externa en el medio, así dos pedidos a la vez no se pisan.
async function cambiar(storage, id, fn) {
  const c = await storage.get(`cobro:${id}`);
  if (!c) return null;
  const nuevo = { ...c, ...fn(c), v: (c.v || 0) + 1 };
  await storage.put(`cobro:${id}`, nuevo);
  return nuevo;
}

// ---------------------------------------------------------------- Alta

export function validarCobro(body) {
  if (!body || typeof body !== 'object') return { error: 'No llegaron los datos del cobro.' };
  const tipo = TIPOS.includes(body.tipo) ? body.tipo : '';
  const cliente = texto(body.cliente, 100);
  const email = texto(body.email, 200);
  const concepto = texto(body.concepto, 200);
  const monto = typeof body.monto === 'number' ? body.monto : NaN;
  const total = Math.round(monto * 100);
  const dias = body.dias === undefined ? 7 : body.dias;
  if (!tipo) return { error: 'Elegí qué tipo de cobro es.' };
  if (!cliente) return { error: 'Completá el nombre del cliente.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Completá un mail válido del cliente.' };
  if (!concepto) return { error: 'Completá qué le estás cobrando.' };
  if (!Number.isFinite(monto) || Math.abs(monto * 100 - total) > 1e-6) return { error: 'El monto tiene que ser un número con hasta dos decimales.' };
  if (total < MIN_CENTAVOS || total > MAX_CENTAVOS) return { error: 'El monto tiene que estar entre USD 1 y USD 50.000.' };
  if (tipo === 'factura' && !(Number.isInteger(dias) && dias >= 1 && dias <= 90)) return { error: 'El plazo de la factura va de 1 a 90 días.' };
  const dividir = tipo === 'pago' && body.dividir === true;
  if (dividir && total < MIN_CENTAVOS * 2) return { error: 'Para dividirlo en dos, el total tiene que ser de USD 2 o más.' };
  return {
    datos: {
      tipo, cliente, email, concepto,
      idioma: body.idioma === 'en' ? 'en' : 'es',
      centavos: dividir ? Math.ceil(total / 2) : total,
      ...(dividir ? { parte: 'anticipo', centavosProyecto: total } : {}),
      ...(tipo === 'factura' ? { dias } : {})
    }
  };
}

// La misma clave de pedido devuelve siempre el mismo cobro: un doble clic no crea dos.
async function guardarNuevo(storage, env, origen, clavePedido, datos) {
  const previo = await storage.get(`cobro-pedido:${clavePedido}`);
  if (previo) return leer(storage, previo);
  const c = {
    id: nuevoId(), fecha: new Date().toISOString(), estado: datos.tipo === 'factura' ? 'preparando' : 'pendiente',
    moneda: 'usd', real: esClaveReal(env), origen, v: 1, eventos: [], ...datos
  };
  await Promise.all([storage.put(`cobro:${c.id}`, c), storage.put(`cobro-pedido:${clavePedido}`, c.id)]);
  return c;
}

export function conceptoVisible(c) {
  const en = c.idioma === 'en';
  if (c.parte === 'anticipo') return c.concepto + (en ? ' (50% deposit)' : ' (anticipo del 50%)');
  if (c.parte === 'saldo') return c.concepto + (en ? ' (final 50%)' : ' (50% final)');
  return c.concepto;
}

// ---------------------------------------------------------------- Factura

// Cada paso guarda su resultado y usa una clave fija: si algo se corta, reintentar sigue desde donde quedó.
async function prepararFactura(storage, stripe, id) {
  let c = await leer(storage, id);
  if (c.enviada) return c;
  const meta = { cobro: c.id };
  if (!c.clienteStripe) {
    const cl = await stripe.customers.create({ name: c.cliente, email: c.email, preferred_locales: [c.idioma], metadata: meta }, { idempotencyKey: `cliente-${id}` });
    c = await cambiar(storage, id, () => ({ clienteStripe: cl.id }));
  }
  if (!c.factura) {
    const f = await stripe.invoices.create({
      customer: c.clienteStripe, currency: c.moneda, collection_method: 'send_invoice', days_until_due: c.dias,
      auto_advance: false, pending_invoice_items_behavior: 'exclude', metadata: meta
    }, { idempotencyKey: `factura-${id}` });
    c = await cambiar(storage, id, () => ({ factura: f.id }));
  }
  if (!c.renglon) {
    const r = await stripe.invoiceItems.create({
      customer: c.clienteStripe, invoice: c.factura, currency: c.moneda, amount: c.centavos, description: conceptoVisible(c), metadata: meta
    }, { idempotencyKey: `renglon-${id}` });
    c = await cambiar(storage, id, () => ({ renglon: r.id }));
  }
  const actual = await stripe.invoices.retrieve(c.factura);
  if (actual.status === 'draft') await stripe.invoices.finalizeInvoice(c.factura, {}, { idempotencyKey: `cerrar-${id}` });
  if (actual.status === 'draft' || actual.status === 'open') await stripe.invoices.sendInvoice(c.factura, {}, { idempotencyKey: `enviar-${id}` });
  await cambiar(storage, id, () => ({ enviada: new Date().toISOString() }));
  return sincronizar(storage, stripe, id);
}

// ---------------------------------------------------------------- Estado, consultado a Stripe

async function estadoDelCargo(stripe, pagoId) {
  if (!pagoId) return { estado: 'pagado' };
  const pago = await stripe.paymentIntents.retrieve(pagoId, { expand: ['latest_charge'] });
  const cargo = pago.latest_charge;
  if (!cargo || typeof cargo !== 'object') return { estado: 'pagado', pago: pagoId };
  const base = { pago: pagoId, devuelto: cargo.amount_refunded || 0 };
  if (cargo.disputed) {
    const d = (await stripe.disputes.list({ payment_intent: pagoId, limit: 1 })).data[0];
    if (d && !['won', 'warning_closed', 'prevented'].includes(d.status)) return { ...base, estado: d.status === 'lost' ? 'disputa_perdida' : 'disputa' };
  }
  if (cargo.refunded) return { ...base, estado: 'devuelto' };
  if (cargo.amount_refunded > 0) return { ...base, estado: 'devuelto_parte' };
  return { ...base, estado: 'pagado' };
}

function coincide(c, objeto, total) {
  return objeto.currency === c.moneda && total === c.centavos && Boolean(objeto.livemode) === c.real;
}

const ESTADO_SUSCRIPCION = { active: 'activa', trialing: 'activa', past_due: 'con_deuda', unpaid: 'con_deuda', paused: 'con_deuda', incomplete: 'procesando', canceled: 'terminada', incomplete_expired: 'pendiente' };

// Devuelve solo los campos que cambian según lo que Stripe dice ahora mismo.
async function consultar(stripe, c) {
  if (c.tipo === 'factura') {
    if (!c.factura) return {};
    const f = await stripe.invoices.retrieve(c.factura, { expand: ['payments'] });
    const base = { linkFactura: f.hosted_invoice_url || '', numeroFactura: f.number || '', vence: fechaDe(f.due_date) };
    if (f.status === 'draft') return { ...base, estado: 'preparando' };
    if (!coincide(c, f, f.total)) return { ...base, estado: 'revisar' };
    if (f.status === 'void') return { ...base, estado: 'cancelado' };
    if (f.status === 'uncollectible') return { ...base, estado: 'incobrable' };
    if (f.status !== 'paid') return { ...base, estado: 'pendiente' };
    const pago = (f.payments?.data || []).find((p) => p.status === 'paid')?.payment?.payment_intent;
    return { ...base, pagadoEl: fechaDe(f.status_transitions?.paid_at), ...(await estadoDelCargo(stripe, idDe(pago))) };
  }

  let sesion = null;
  if (c.sesion) {
    sesion = await stripe.checkout.sessions.retrieve(c.sesion);
    if (sesion.client_reference_id !== c.id || !coincide(c, sesion, sesion.amount_total)) return { estado: 'revisar' };
  }

  if (c.tipo === 'suscripcion') {
    const id = c.suscripcion || idDe(sesion?.subscription);
    if (!id) return c.estado === 'cancelado' ? {} : { estado: 'pendiente' };
    const s = await stripe.subscriptions.retrieve(id);
    if (s.status === 'incomplete_expired') return { estado: c.estado === 'cancelado' ? 'cancelado' : 'pendiente', suscripcion: '', sesion: '', intento: (c.intento || 0) + 1 };
    return {
      suscripcion: id, clienteStripe: idDe(s.customer), estado: ESTADO_SUSCRIPCION[s.status] || 'revisar',
      proximoCobro: s.status === 'canceled' || s.cancel_at_period_end || s.cancel_at ? '' : fechaDe(s.items?.data?.[0]?.current_period_end),
      terminaEl: fechaDe(s.ended_at || s.cancel_at || (s.cancel_at_period_end ? s.items?.data?.[0]?.current_period_end : 0))
    };
  }

  if (!sesion) return {};
  if (sesion.payment_status === 'paid') return { pagadoEl: c.pagadoEl || new Date().toISOString(), ...(await estadoDelCargo(stripe, idDe(sesion.payment_intent))) };
  if (sesion.status === 'complete') {
    // Medio de pago que tarda en confirmarse (por ejemplo, débito bancario): o sigue en camino o falló y se puede reintentar.
    const p = await stripe.paymentIntents.retrieve(idDe(sesion.payment_intent));
    if (p.status === 'processing' || p.status === 'succeeded') return { estado: 'procesando' };
    return { estado: 'fallido', sesion: '', intento: (c.intento || 0) + 1 };
  }
  return c.estado === 'cancelado' ? {} : { estado: 'pendiente' };
}

// Si mientras consultábamos cambió el registro, se vuelve a consultar: un dato viejo nunca pisa a uno nuevo.
async function sincronizar(storage, stripe, id, extra = null) {
  for (let i = 0; i < 4; i++) {
    const antes = await leer(storage, id);
    if (!antes) return null;
    const cambios = await consultar(stripe, antes);
    let guardado = true;
    const c = await cambiar(storage, id, (ahora) => {
      if (ahora.v !== antes.v) { guardado = false; return {}; }
      return { ...cambios, ...(extra ? extra(ahora) : {}), consultado: new Date().toISOString() };
    });
    if (guardado) return c;
  }
  throw new Error('El cobro cambió demasiadas veces a la vez.');
}

// ---------------------------------------------------------------- Link del cliente

async function abrirPago(storage, stripe, id) {
  let c = await leer(storage, id);
  if (c.sesion) {
    c = await sincronizar(storage, stripe, id);
    if (!['pendiente', 'fallido'].includes(c.estado)) return { c };
    if (c.sesion) {
      const s = await stripe.checkout.sessions.retrieve(c.sesion);
      if (s.status === 'open' && s.client_secret) return { c, secreto: s.client_secret };
      const vieja = c.sesion;
      c = await cambiar(storage, id, (a) => (a.sesion === vieja ? { sesion: '', intento: (a.intento || 0) + 1 } : {}));
    }
  }
  if (!['pendiente', 'fallido'].includes(c.estado)) return { c };

  const intento = c.intento || 0;
  const meta = { cobro: c.id };
  const s = await stripe.checkout.sessions.create({
    mode: c.tipo === 'suscripcion' ? 'subscription' : 'payment',
    ui_mode: 'embedded_page',
    origin_context: 'web',
    integration_identifier: 'nodenda_embebido_qkzwmvtr',
    client_reference_id: c.id,
    customer_email: c.email,
    locale: c.idioma,
    metadata: meta,
    line_items: [{
      quantity: 1,
      price_data: {
        currency: c.moneda, unit_amount: c.centavos, product_data: { name: conceptoVisible(c) },
        ...(c.tipo === 'suscripcion' ? { recurring: { interval: 'month' } } : {})
      }
    }],
    ...(c.tipo === 'suscripcion'
      ? { subscription_data: { metadata: meta, description: c.concepto } }
      : { customer_creation: 'always', payment_intent_data: { metadata: meta, description: conceptoVisible(c) } }),
    return_url: `${c.origen}/pagar/${c.id}?listo=1`
  }, { idempotencyKey: `sesion-${c.id}-${intento}` });

  c = await cambiar(storage, id, (a) => ((a.intento || 0) === intento ? { sesion: s.id, estado: a.estado === 'fallido' ? 'pendiente' : a.estado } : {}));
  if (c.estado === 'cancelado') { // lo cancelaron justo mientras se abría
    await stripe.checkout.sessions.expire(s.id).catch(() => null);
    return { c };
  }
  return { c, secreto: s.client_secret };
}

export async function manejarCobrosPublico(request, env, storage) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  if (url.pathname === RUTA_AVISO) return recibirAviso(request, env, storage);

  const m = RUTA_PAGAR.exec(url.pathname);
  let c = m ? await leer(storage, m[1]) : null;
  if (!c || !hayStripe(env) || !clavePublicable(env) || c.real !== esClaveReal(env)) return paginaNoEncontrada();
  const esFactura = c.tipo === 'factura';

  if (method === 'GET' || method === 'HEAD') {
    if (esFactura) return c.linkFactura ? new Response(null, { status: 303, headers: { Location: c.linkFactura, 'Cache-Control': 'no-store' } }) : paginaNoEncontrada();
    if (url.searchParams.has('listo') && ['pendiente', 'procesando', 'fallido'].includes(c.estado)) {
      c = await sincronizar(storage, crearStripe(env), c.id).catch(() => c);
    }
    return paginaCobro(c, { volvio: url.searchParams.has('listo') });
  }
  if (method !== 'POST' || esFactura) return new Response('Método no permitido', { status: 405, headers: { Allow: 'GET, HEAD' } });
  const origen = request.headers.get('origin');
  if (origen && origen !== url.origin) return json({ error: 'Origen no permitido.' }, 403);
  try {
    const r = await abrirPago(storage, crearStripe(env), c.id);
    return r.secreto ? json({ secreto: r.secreto, clave: clavePublicable(env) }) : json({ cerrado: true }, 409);
  } catch (err) {
    console.error('cobros: no se pudo abrir el pago', err?.type || err?.name, err?.code || '', err?.requestId || '');
    return json({ error: 'No se pudo abrir el pago.' }, 502);
  }
}

// ---------------------------------------------------------------- Avisos de Stripe

async function cobroDelEvento(stripe, evento) {
  const o = evento.data.object;
  if (evento.type.startsWith('checkout.session.')) return o.client_reference_id;
  if (evento.type.startsWith('invoice.')) return o.metadata?.cobro || o.parent?.subscription_details?.metadata?.cobro;
  if (evento.type.startsWith('customer.subscription.')) return o.metadata?.cobro;
  const pagoId = idDe(o.payment_intent);
  if (!pagoId) return null;
  const pago = await stripe.paymentIntents.retrieve(pagoId);
  if (pago.metadata?.cobro) return pago.metadata.cobro;
  const f = (await stripe.invoicePayments.list({ payment: { type: 'payment_intent', payment_intent: pagoId }, limit: 1, expand: ['data.invoice'] })).data[0]?.invoice;
  return f?.metadata?.cobro || f?.parent?.subscription_details?.metadata?.cobro;
}

// En modo real los avisos se conectan solos con el primer cobro: Stripe entrega la firma una única vez y queda guardada acá.
// STRIPE_WEBHOOK_SECRET es solo la del modo prueba.
async function firmaDeAvisos(storage, env) {
  return esClaveReal(env) ? (await storage.get(CLAVE_AVISOS))?.firma || '' : env?.STRIPE_WEBHOOK_SECRET || '';
}

async function conectarAvisos(storage, stripe) {
  if (await storage.get(CLAVE_AVISOS)) return;
  const w = await stripe.webhookEndpoints.create({
    url: DIRECCION_AVISOS, enabled_events: EVENTOS_STRIPE, api_version: stripe.getApiField('version'), description: 'Cobros de nodenda.shop'
  }, { idempotencyKey: 'avisos-nodenda-1' });
  await storage.put(CLAVE_AVISOS, { id: w.id, firma: w.secret });
}

async function recibirAviso(request, env, storage) {
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'Método no permitido.' }, 405);
  const secreto = hayStripe(env) ? await firmaDeAvisos(storage, env) : '';
  if (!secreto) return json({ error: 'Stripe no está configurado.' }, 503);
  if (Number(request.headers.get('content-length') || 0) > MAX_CUERPO) return json({ error: 'Demasiado grande.' }, 413);
  const crudo = await request.text();
  const stripe = crearStripe(env);
  let evento;
  try {
    evento = await leerEvento(stripe, crudo, request.headers.get('stripe-signature') || '', secreto);
  } catch {
    return json({ error: 'Firma inválida.' }, 400);
  }
  if (!EVENTOS_STRIPE.includes(evento.type) || Boolean(evento.livemode) !== esClaveReal(env)) return json({ ok: true, ignorado: true });

  try {
    const id = await cobroDelEvento(stripe, evento);
    const c = id ? await leer(storage, id) : null;
    if (!c || c.real !== esClaveReal(env)) return json({ ok: true, ignorado: true }); // movimientos de Stripe que no salieron de este panel
    if (c.eventos.includes(evento.id)) return json({ ok: true, repetido: true });
    const o = evento.data.object;
    await sincronizar(storage, stripe, id, (a) => {
      const extra = { eventos: [...a.eventos, evento.id].slice(-40) }; // se anota en el mismo guardado que aplica el cambio
      if (a.tipo === 'suscripcion' && evento.type === 'charge.refunded') extra.alerta = 'Hubo un reembolso en esta suscripción.';
      if (a.tipo === 'suscripcion' && evento.type.startsWith('charge.dispute.')) extra.alerta = o.status === 'won' ? 'Ganaste un contracargo de esta suscripción.' : 'Hay un contracargo en esta suscripción: miralo en Stripe.';
      if (a.tipo === 'suscripcion' && evento.type === 'invoice.paid') extra.ultimoPago = fechaDe(o.status_transitions?.paid_at) || new Date().toISOString();
      return extra;
    });
    return json({ ok: true });
  } catch (err) {
    console.error('cobros: aviso sin aplicar', evento.type, evento.id, err?.type || err?.message || '');
    return json({ error: 'No se pudo aplicar.' }, 500); // Stripe lo vuelve a mandar
  }
}

// ---------------------------------------------------------------- Panel del dueño (la sesión ya está comprobada)

async function configuracionPortal(storage, stripe, real) {
  const clave = `stripe-portal:${real ? 'real' : 'prueba'}`;
  const guardada = await storage.get(clave);
  if (guardada) return guardada;
  const c = await stripe.billingPortal.configurations.create({
    business_profile: { headline: 'Studio Nodenda' },
    features: {
      invoice_history: { enabled: true },
      payment_method_update: { enabled: true },
      subscription_cancel: { enabled: true, mode: 'at_period_end' }
    }
  }, { idempotencyKey: 'portal-nodenda-1' });
  await storage.put(clave, c.id);
  return c.id;
}

async function cancelar(storage, stripe, id) {
  let c = await sincronizar(storage, stripe, id);
  if (c.tipo === 'factura') {
    if (c.estado === 'preparando' && !c.factura) return cambiar(storage, id, () => ({ estado: 'cancelado', enviada: 'no' }));
    if (c.estado === 'preparando') {
      await stripe.invoices.del(c.factura);
      return cambiar(storage, id, () => ({ estado: 'cancelado', factura: '', enviada: 'no' }));
    }
    if (!['pendiente', 'incobrable'].includes(c.estado)) return { error: 'Esta factura ya no se puede cancelar.' };
    await stripe.invoices.voidInvoice(c.factura, {}, { idempotencyKey: `anular-${id}` });
    return sincronizar(storage, stripe, id);
  }
  if (c.tipo === 'suscripcion' && ['activa', 'con_deuda'].includes(c.estado)) {
    await stripe.subscriptions.update(c.suscripcion, { cancel_at_period_end: true });
    return sincronizar(storage, stripe, id);
  }
  if (!['pendiente', 'fallido'].includes(c.estado)) return { error: 'Este cobro ya no se puede cancelar.' };
  c = await cambiar(storage, id, () => ({ estado: 'cancelado' })); // primero se cierra el link, después la página abierta en Stripe
  if (c.sesion) await stripe.checkout.sessions.expire(c.sesion).catch(() => null);
  return sincronizar(storage, stripe, id); // si justo pagó, queda pagado
}

export async function manejarCobrosAdmin(request, env, storage) {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const accion = url.pathname.slice('/api/editor/cobros'.length);
  const listo = hayStripe(env) && Boolean(clavePublicable(env));
  const real = esClaveReal(env);

  if (accion === '' && method === 'GET') {
    const lista = await storage.list({ prefix: 'cobro:' });
    const cobros = Array.from(lista.values()).sort((a, b) => b.fecha.localeCompare(a.fecha)).map(({ eventos, origen, v, ...c }) => ({ ...c, link: `${origen}/pagar/${c.id}` }));
    return json({ cobros, stripe: listo, real, avisos: real || Boolean(env?.STRIPE_WEBHOOK_SECRET) });
  }
  if (method !== 'POST') return json({ error: 'No encontrado.' }, 404);
  if (!listo) return json({ error: 'Faltan las claves de Stripe en Cloudflare (STRIPE_SECRET_KEY y STRIPE_PUBLISHABLE_KEY, las dos de prueba o las dos reales).' }, 503);
  const body = await request.json().catch(() => null);
  const stripe = crearStripe(env);

  try {
    if (accion === '') {
      if (!/^[\w-]{16,64}$/.test(String(body?.pedido || ''))) return json({ error: 'Actualizá la página y probá de nuevo.' }, 400);
      const v = validarCobro(body);
      if (v.error) return json({ error: v.error }, 400);
      if (real) await conectarAvisos(storage, stripe); // antes de guardar: sin avisos no se crea ningún cobro real
      let c = await guardarNuevo(storage, env, url.origin, body.pedido, v.datos);
      if (c.tipo === 'factura') c = await prepararFactura(storage, stripe, c.id);
      return json({ ok: true, id: c.id });
    }

    const c = await leer(storage, body?.id);
    if (!c) return json({ error: 'No existe ese cobro.' }, 404);
    if (c.real !== real) return json({ error: c.real ? 'Es un cobro real y ahora está cargada la clave de prueba.' : 'Es un cobro de prueba y ahora está cargada la clave real.' }, 409);

    if (accion === '/actualizar') { await sincronizar(storage, stripe, c.id); return json({ ok: true }); }
    if (accion === '/reintentar') {
      if (c.tipo !== 'factura' || c.estado !== 'preparando') return json({ error: 'No hace falta reintentar.' }, 409);
      await prepararFactura(storage, stripe, c.id);
      return json({ ok: true });
    }
    if (accion === '/cancelar') {
      const r = await cancelar(storage, stripe, c.id);
      return r.error ? json({ error: r.error }, 409) : json({ ok: true });
    }
    if (accion === '/saldo') {
      if (c.parte !== 'anticipo' || c.estado !== 'pagado') return json({ error: 'El saldo se cobra cuando el anticipo está pagado.' }, 409);
      const n = await guardarNuevo(storage, env, url.origin, `saldo-${c.id}`, {
        tipo: 'pago', cliente: c.cliente, email: c.email, concepto: c.concepto, idioma: c.idioma,
        parte: 'saldo', centavosProyecto: c.centavosProyecto, centavos: c.centavosProyecto - c.centavos
      });
      await cambiar(storage, c.id, () => ({ saldo: n.id }));
      return json({ ok: true, id: n.id });
    }
    if (accion === '/portal') {
      if (c.tipo !== 'suscripcion' || !c.clienteStripe) return json({ error: 'Esta suscripción todavía no empezó.' }, 409);
      const s = await stripe.billingPortal.sessions.create({ customer: c.clienteStripe, configuration: await configuracionPortal(storage, stripe, real), return_url: `${c.origen}/`, locale: c.idioma });
      return json({ ok: true, url: s.url });
    }
  } catch (err) {
    console.error('cobros: falló', accion || 'crear', err?.type || err?.message, err?.code || '', err?.requestId || '');
    return json({ error: explicarError(err) }, 502);
  }
  return json({ error: 'No encontrado.' }, 404);
}
