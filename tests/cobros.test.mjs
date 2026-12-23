import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import Stripe from 'stripe';
import { manejarPeticion } from '../src/app.mjs';
import { Ediciones } from '../src/ediciones.mjs';
import { EVENTOS_STRIPE, validarCobro } from '../src/cobros.mjs';

// Stripe simulado: responde por la red como la API real, con estado, claves de idempotencia y fallas a pedido.
function stripeFalso() {
  const f = { objetos: {}, llamadas: [], idem: new Map(), fallar: null, antesDeResponder: null, n: 0 };
  const leerForm = (t) => {
    const r = {};
    for (const [k, v] of new URLSearchParams(t)) {
      const p = k.replace(/\]/g, '').split('['); let o = r;
      p.forEach((x, i) => { if (i === p.length - 1) o[x] = v; else o = o[x] ??= {}; });
    }
    return r;
  };
  const poner = (o) => (f.objetos[o.id] = o);
  const nuevo = (p) => `${p}_${++f.n}`;
  f.rutas = (metodo, ruta, d) => {
    const m = (re) => ruta.match(re);
    let x;
    if (metodo === 'POST' && ruta === '/v1/checkout/sessions') {
      const p = d.line_items[0].price_data, id = nuevo('cs_test');
      return poner({ id, object: 'checkout.session', livemode: false, status: 'open', payment_status: 'unpaid', client_secret: `${id}_secret`, client_reference_id: d.client_reference_id, currency: p.currency, amount_total: Number(p.unit_amount), mode: d.mode, metadata: d.metadata, payment_intent: null, subscription: null, _datos: d });
    }
    if ((x = m(/^\/v1\/checkout\/sessions\/(\w+)\/expire$/))) { const s = f.objetos[x[1]]; if (s.status !== 'open') return null; s.status = 'expired'; s.client_secret = null; return s; }
    if (metodo === 'POST' && ruta === '/v1/webhook_endpoints') return poner({ id: nuevo('we'), object: 'webhook_endpoint', secret: 'whsec_real', _datos: d });
    if (metodo === 'POST' && ruta === '/v1/customers') return poner({ id: nuevo('cus'), object: 'customer', ...d });
    if (metodo === 'POST' && ruta === '/v1/invoices') return poner({ id: nuevo('in'), object: 'invoice', livemode: false, status: 'draft', currency: d.currency, total: 0, metadata: d.metadata, _envios: 0, payments: { object: 'list', data: [] } });
    if (metodo === 'POST' && ruta === '/v1/invoiceitems') { f.objetos[d.invoice].total += Number(d.amount); return poner({ id: nuevo('ii'), object: 'invoiceitem' }); }
    if ((x = m(/^\/v1\/invoices\/(\w+)\/finalize$/))) return Object.assign(f.objetos[x[1]], { status: 'open', number: 'NOD-1', hosted_invoice_url: 'https://invoice.stripe.com/i/x', due_date: 1800000000 });
    if ((x = m(/^\/v1\/invoices\/(\w+)\/send$/))) { f.objetos[x[1]]._envios++; return f.objetos[x[1]]; }
    if ((x = m(/^\/v1\/invoices\/(\w+)\/void$/))) return Object.assign(f.objetos[x[1]], { status: 'void' });
    if (metodo === 'POST' && ruta === '/v1/billing_portal/configurations') return poner({ id: nuevo('bpc') });
    if (metodo === 'POST' && ruta === '/v1/billing_portal/sessions') return { id: 'bps_1', url: 'https://billing.stripe.com/p/session/x', _datos: d };
    if (metodo === 'POST' && (x = m(/^\/v1\/subscriptions\/(\w+)$/))) return Object.assign(f.objetos[x[1]], { cancel_at_period_end: d.cancel_at_period_end === 'true' });
    if (metodo === 'GET' && ruta === '/v1/disputes') return { object: 'list', data: f.disputas || [] };
    if (metodo === 'GET' && ruta === '/v1/invoice_payments') return { object: 'list', data: Object.values(f.objetos).filter((o) => o.object === 'invoice' && o._pago === d.payment.payment_intent).map((invoice) => ({ invoice })) };
    if (metodo === 'GET' && (x = m(/^\/v1\/(?:checkout\/sessions|payment_intents|invoices|subscriptions)\/(\w+)$/))) return f.objetos[x[1]] || null;
    throw new Error(`ruta sin simular: ${metodo} ${ruta}`);
  };
  f.fetch = async (url, init) => {
    const u = new URL(url); assert.equal(u.host, 'api.stripe.com');
    const metodo = init.method, d = leerForm(metodo === 'GET' ? u.search.slice(1) : init.body || ''), clave = new Headers(init.headers).get('idempotency-key');
    f.llamadas.push(`${metodo} ${u.pathname}`);
    const responder = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'request-id': 'req_1' } });
    if (f.fallar && f.fallar(metodo, u.pathname)) return responder({ error: { type: 'invalid_request_error', code: 'falla_simulada', message: 'x' } }, 400);
    let foto;
    if (metodo === 'POST' && f.idem.has(clave)) { const g = f.idem.get(clave); assert.equal(g.cuerpo, init.body, `misma clave con otros datos: ${clave}`); foto = g.foto; } else {
      const r = f.rutas(metodo, u.pathname, d);
      if (!r) return responder({ error: { type: 'invalid_request_error', code: 'resource_missing', message: 'x' } }, 400);
      foto = JSON.stringify(r);
      if (metodo === 'POST') f.idem.set(clave, { cuerpo: init.body, foto });
    }
    if (f.antesDeResponder) { const g = f.antesDeResponder; f.antesDeResponder = null; await g(metodo, u.pathname); }
    return new Response(foto, { status: 200, headers: { 'content-type': 'application/json' } });
  };
  f.pagar = (cs, extra = {}) => {
    const s = f.objetos[cs], pi = nuevo('pi');
    poner({ id: pi, object: 'payment_intent', status: 'succeeded', metadata: s._datos.payment_intent_data?.metadata || {}, latest_charge: { id: nuevo('ch'), amount_refunded: 0, refunded: false, disputed: false, ...extra } });
    Object.assign(s, { status: 'complete', payment_status: 'paid', payment_intent: pi });
    return pi;
  };
  return f;
}

const SECRETO = 'whsec_prueba', BASE = 'https://nodenda.shop';
const fetchReal = globalThis.fetch;
let S, datos, env, cookie;
const firmador = new Stripe('sk_test_x');

function pedir(ruta, init = {}) { return manejarPeticion(new Request(BASE + ruta, init), { env }); }
async function admin(ruta, cuerpo) {
  const r = await pedir('/api/editor/' + ruta, { headers: { cookie, origin: BASE }, ...(cuerpo ? { method: 'POST', body: JSON.stringify(cuerpo) } : {}) });
  return { status: r.status, ...(await r.json()) };
}
const uno = async (id) => (await admin('cobros')).cobros.find((c) => c.id === id);
let serie = 0;
async function crear(extra = {}) {
  const r = await admin('cobros', { pedido: `pedido-de-prueba-${++serie}`, tipo: 'pago', cliente: 'Ana <b>Smith</b>', email: 'ana@ejemplo.com', concepto: 'Landing page', monto: 300, idioma: 'es', ...extra });
  assert.equal(r.status, 200, r.error); return r.id;
}
async function avisar(type, object, { id = `evt_${++serie}`, secreto = SECRETO, livemode = false, timestamp } = {}) {
  const payload = JSON.stringify({ id, object: 'event', type, livemode, data: { object } });
  const firma = await firmador.webhooks.generateTestHeaderStringAsync({ payload, secret: secreto, ...(timestamp ? { timestamp } : {}) });
  const r = await pedir('/api/stripe/webhook', { method: 'POST', body: payload, headers: { 'stripe-signature': firma } });
  return { status: r.status, ...(await r.json()) };
}
const abrir = async (id) => { const r = await pedir(`/pagar/${id}`, { method: 'POST', headers: { origin: BASE } }); return { status: r.status, ...(await r.json()) }; };
const sesiones = () => Object.values(S.objetos).filter((o) => o.object === 'checkout.session');

beforeEach(async () => {
  S = stripeFalso(); globalThis.fetch = S.fetch; datos = new Map();
  const clon = (v) => (v === undefined ? v : structuredClone(v));
  const storage = { get: async (k) => clon(datos.get(k)), put: async (k, v) => { datos.set(k, clon(v)); }, delete: async (k) => datos.delete(k), list: async ({ prefix = '' } = {}) => new Map([...datos].filter(([k]) => k.startsWith(prefix)).map(([k, v]) => [k, clon(v)])) };
  env = { EDITOR_PASSWORD: 'clave-de-prueba-123', STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PUBLISHABLE_KEY: 'pk_test_x', STRIPE_WEBHOOK_SECRET: SECRETO };
  env.EDICIONES = { idFromName: () => 'x', get: () => ({ fetch: (r) => new Ediciones({ storage }, env).fetch(r) }) };
  const r = await pedir('/api/editor/ingresar', { method: 'POST', body: JSON.stringify({ password: env.EDITOR_PASSWORD }) }); cookie = r.headers.get('set-cookie').split(';')[0];
});
afterEach(() => { globalThis.fetch = fetchReal; });

test('Cobros: solo entra el dueño y valida lo que se carga', async () => {
  assert.equal((await pedir('/api/editor/cobros')).status, 401);
  assert.equal((await pedir('/api/editor/cobros/cancelar', { method: 'POST', body: '{}' })).status, 401);
  const base = { tipo: 'pago', cliente: 'Ana', email: 'a@b.co', concepto: 'X', monto: 10 };
  for (const mal of [{ tipo: 'otro' }, { cliente: '' }, { email: 'a@b' }, { concepto: ' ' }, { monto: 0 }, { monto: -5 }, { monto: 10.001 }, { monto: '10' }, { monto: 50001 }, { tipo: 'factura', dias: 0 }]) assert.ok(validarCobro({ ...base, ...mal }).error, JSON.stringify(mal));
  assert.equal(validarCobro({ ...base, monto: 19.99 }).datos.centavos, 1999);
});

test('Pago único: formulario embebido, monto del servidor y estado confirmado por Stripe', async () => {
  const id = await crear(), pag = await pedir(`/pagar/${id}`), h = await pag.text();
  assert.equal(pag.status, 200); assert.match(h, /USD 300/); assert.match(h, /id="formulario"/); assert.match(h, /js\.stripe\.com\/endive\/stripe\.js/);
  assert.doesNotMatch(h, /<b>Smith/); assert.doesNotMatch(h, /sk_test/); assert.match(pag.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(S.llamadas.length, 0, 'mirar el link no crea nada en Stripe');
  const a = await abrir(id); assert.equal(a.status, 200); assert.match(a.secreto, /_secret$/); assert.equal(a.clave, 'pk_test_x');
  const s = sesiones()[0]; assert.equal(s._datos.ui_mode, 'embedded_page'); assert.equal(s.amount_total, 30000); assert.equal(s._datos.payment_method_types, undefined); assert.equal(s._datos.return_url, `${BASE}/pagar/${id}?listo=1`);
  const falsa = await (await pedir(`/pagar/${id}?listo=1`)).text(); assert.match(falsa, /confirmando tu pago/); assert.equal((await uno(id)).estado, 'pendiente', 'volver al sitio sin pagar no marca pagado');
  S.pagar(s.id); assert.equal((await avisar('checkout.session.completed', s)).status, 200);
  assert.equal((await uno(id)).estado, 'pagado'); assert.equal((await abrir(id)).status, 409); assert.equal(sesiones().length, 1);
  assert.match(await (await pedir(`/pagar/${id}`)).text(), /Pago recibido/);
});

test('Pago único: el regreso también confirma si el aviso no llegó', async () => {
  const id = await crear(); await abrir(id); S.pagar(sesiones()[0].id);
  assert.match(await (await pedir(`/pagar/${id}?listo=1`)).text(), /Pago recibido/);
});

test('Doble clic y recargas: un solo cobro y una sola sesión', async () => {
  const c = { pedido: 'pedido-repetido-0001', tipo: 'pago', cliente: 'Ana', email: 'a@b.co', concepto: 'X', monto: 10 };
  const a = await admin('cobros', c), b = await admin('cobros', c); assert.equal(a.id, b.id); assert.equal((await admin('cobros')).cobros.length, 1);
  const id = b.id; const r = await Promise.all([abrir(id), abrir(id)]); assert.equal(r[0].secreto, r[1].secreto); await abrir(id); assert.equal(sesiones().length, 1);
  Object.assign(sesiones()[0], { status: 'expired', client_secret: null }); assert.equal((await abrir(id)).status, 200); assert.equal(sesiones().length, 2);
});

test('Avisos: firma falsa, viejo, repetido, de otro modo y ajeno', async () => {
  const id = await crear(); await abrir(id); const s = sesiones()[0]; S.pagar(s.id);
  assert.equal((await avisar('checkout.session.completed', s, { secreto: 'whsec_otro' })).status, 400);
  assert.equal((await avisar('checkout.session.completed', s, { timestamp: Math.floor(Date.now() / 1000) - 3600 })).status, 400);
  assert.equal((await avisar('checkout.session.completed', s, { livemode: true })).ignorado, true);
  assert.equal((await avisar('checkout.session.completed', { id: 'cs_x', client_reference_id: null })).ignorado, true);
  assert.equal((await uno(id)).estado, 'pendiente');
  assert.equal((await avisar('checkout.session.completed', s, { id: 'evt_igual' })).repetido, undefined);
  assert.equal((await avisar('checkout.session.completed', s, { id: 'evt_igual' })).repetido, true);
  assert.equal((await uno(id)).estado, 'pagado');
});

test('Avisos: si Stripe no responde devuelve error y el reintento lo aplica', async () => {
  const id = await crear(); await abrir(id); const s = sesiones()[0]; S.pagar(s.id);
  S.fallar = () => true; assert.equal((await avisar('checkout.session.completed', s, { id: 'evt_r' })).status, 500); assert.equal((await uno(id)).estado, 'pendiente');
  S.fallar = null; assert.equal((await avisar('checkout.session.completed', s, { id: 'evt_r' })).status, 200); assert.equal((await uno(id)).estado, 'pagado');
});

test('Avisos: el pago llega antes de que se guarde la sesión y no se pierde', async () => {
  const id = await crear();
  S.antesDeResponder = async () => { const s = sesiones()[0]; S.pagar(s.id); await avisar('checkout.session.completed', s); };
  await abrir(id); await pedir(`/pagar/${id}?listo=1`); assert.equal((await uno(id)).estado, 'pagado');
});

test('Monto cambiado en Stripe: no se marca como pagado', async () => {
  const id = await crear(); await abrir(id); const s = sesiones()[0]; S.pagar(s.id); s.amount_total = 100;
  await avisar('checkout.session.completed', s); assert.equal((await uno(id)).estado, 'revisar');
});

test('Reembolso parcial, total y contracargo; un aviso viejo después no lo vuelve a pagado', async () => {
  const id = await crear(); await abrir(id); const s = sesiones()[0], pi = S.pagar(s.id), cargo = S.objetos[pi].latest_charge;
  await avisar('checkout.session.completed', s);
  cargo.amount_refunded = 5000; await avisar('charge.refunded', { id: cargo.id, payment_intent: pi }); assert.equal((await uno(id)).estado, 'devuelto_parte'); assert.equal((await uno(id)).devuelto, 5000);
  Object.assign(cargo, { amount_refunded: 30000, refunded: true }); await avisar('charge.refunded', { id: cargo.id, payment_intent: pi }); await avisar('checkout.session.completed', s); assert.equal((await uno(id)).estado, 'devuelto');
  Object.assign(cargo, { amount_refunded: 0, refunded: false, disputed: true }); S.disputas = [{ id: 'du_1', status: 'needs_response' }]; await avisar('charge.dispute.created', { id: 'du_1', payment_intent: pi }); assert.equal((await uno(id)).estado, 'disputa');
  S.disputas[0].status = 'won'; await avisar('charge.dispute.closed', { id: 'du_1', payment_intent: pi }); assert.equal((await uno(id)).estado, 'pagado');
});

test('Medio de pago lento: en proceso y, si falla, se puede reintentar', async () => {
  const id = await crear(); await abrir(id); const s = sesiones()[0], pi = S.pagar(s.id); s.payment_status = 'unpaid'; S.objetos[pi].status = 'processing';
  await avisar('checkout.session.completed', s); assert.equal((await uno(id)).estado, 'procesando'); assert.equal((await abrir(id)).status, 409);
  S.objetos[pi].status = 'requires_payment_method'; await avisar('checkout.session.async_payment_failed', s); assert.equal((await uno(id)).estado, 'fallido');
  assert.equal((await abrir(id)).status, 200); assert.equal(sesiones().length, 2);
});

test('Anticipo y saldo: suman el total exacto y el saldo se crea una sola vez', async () => {
  const id = await crear({ monto: 300.01, dividir: true }); assert.equal((await uno(id)).centavos, 15001); assert.equal((await admin('cobros/saldo', { id })).status, 409);
  await abrir(id); S.pagar(sesiones()[0].id); await admin('cobros/actualizar', { id });
  const a = await admin('cobros/saldo', { id }), b = await admin('cobros/saldo', { id }); assert.equal(a.id, b.id); assert.equal((await uno(a.id)).centavos, 15000); assert.equal((await admin('cobros')).cobros.length, 2);
});

test('Cancelar: cierra el link y la sesión; si justo pagó, queda pagado', async () => {
  const id = await crear(); await abrir(id); assert.equal((await admin('cobros/cancelar', { id })).status, 200); assert.equal((await uno(id)).estado, 'cancelado'); assert.equal(sesiones()[0].status, 'expired'); assert.equal((await abrir(id)).status, 409);
  const otro = await crear(); await abrir(otro); S.pagar(sesiones()[1].id); assert.equal((await admin('cobros/cancelar', { id: otro })).status, 409); assert.equal((await uno(otro)).estado, 'pagado');
});

test('Factura: si se corta a la mitad, reintentar no la duplica ni la manda dos veces', async () => {
  S.fallar = (m, r) => r.endsWith('/finalize');
  assert.equal((await admin('cobros', { pedido: 'pedido-factura-0001', tipo: 'factura', cliente: 'Ana', email: 'a@b.co', concepto: 'Branding', monto: 500, dias: 10 })).status, 502);
  const c = (await admin('cobros')).cobros[0]; assert.equal(c.estado, 'preparando'); S.fallar = null;
  assert.equal((await admin('cobros/reintentar', { id: c.id })).status, 200); const f = await uno(c.id), inv = S.objetos[f.factura]; assert.equal(f.estado, 'pendiente'); assert.equal(inv.total, 50000); assert.equal(inv._envios, 1); assert.equal(Object.values(S.objetos).filter((o) => o.object === 'invoice').length, 1);
  Object.assign(inv, { status: 'paid', _pago: 'pi_f', payments: { data: [{ status: 'paid', payment: { payment_intent: 'pi_f' } }] } }); S.objetos.pi_f = { id: 'pi_f', metadata: {}, latest_charge: { amount_refunded: 0 } };
  await avisar('invoice.paid', inv); assert.equal((await uno(c.id)).estado, 'pagado');
  Object.assign(S.objetos.pi_f.latest_charge, { amount_refunded: 50000, refunded: true }); await avisar('charge.refunded', { id: 'ch', payment_intent: 'pi_f' }); assert.equal((await uno(c.id)).estado, 'devuelto');
});

test('Suscripción: alta, pago fallido, recuperación, cancelación al fin del período', async () => {
  const id = await crear({ tipo: 'suscripcion', monto: 90 }); await abrir(id); const s = sesiones()[0]; assert.equal(s.mode, 'subscription'); assert.equal(s._datos.line_items[0].price_data.recurring.interval, 'month');
  const sub = S.objetos.sub_1 = { id: 'sub_1', object: 'subscription', status: 'active', customer: 'cus_1', metadata: { cobro: id }, items: { data: [{ current_period_end: 1800000000 }] } };
  Object.assign(s, { status: 'complete', payment_status: 'paid', subscription: 'sub_1' });
  const inv = { id: 'in_s', parent: { subscription_details: { metadata: { cobro: id } } }, status_transitions: { paid_at: 1790000000 } };
  await avisar('invoice.paid', inv); let c = await uno(id); assert.equal(c.estado, 'activa'); assert.ok(c.ultimoPago); assert.ok(c.proximoCobro);
  sub.status = 'past_due'; await avisar('invoice.payment_failed', inv); assert.equal((await uno(id)).estado, 'con_deuda');
  sub.status = 'active'; await avisar('customer.subscription.updated', { ...sub, status: 'past_due' }); assert.equal((await uno(id)).estado, 'activa', 'vale lo que Stripe dice ahora, no el aviso viejo');
  assert.match((await admin('cobros/portal', { id })).url, /billing\.stripe\.com/);
  assert.equal((await admin('cobros/cancelar', { id })).status, 200); c = await uno(id); assert.equal(c.estado, 'activa'); assert.ok(c.terminaEl); assert.equal(c.proximoCobro, '');
  sub.status = 'canceled'; await avisar('customer.subscription.deleted', sub); assert.equal((await uno(id)).estado, 'terminada'); assert.equal((await abrir(id)).status, 409);
});

test('Prueba y real no se mezclan', async () => {
  const id = await crear(); env.STRIPE_SECRET_KEY = 'sk_live_x'; assert.equal((await pedir(`/pagar/${id}`)).status, 404);
  env.STRIPE_PUBLISHABLE_KEY = 'pk_live_x'; assert.equal((await pedir(`/pagar/${id}`)).status, 404); assert.equal((await admin('cobros/cancelar', { id })).status, 409);
});

test('Links inventados, otro origen y claves ausentes', async () => {
  for (const r of ['/pagar/', '/pagar/abc', `/pagar/${'0'.repeat(32)}`]) assert.equal((await pedir(r)).status, 404, r);
  const id = await crear(); assert.equal((await pedir(`/pagar/${id}`, { method: 'POST', headers: { origin: 'https://otro.com' } })).status, 403);
  delete env.STRIPE_SECRET_KEY; assert.equal((await pedir(`/pagar/${id}`)).status, 404); assert.equal((await admin('cobros')).stripe, false); assert.equal((await pedir('/api/stripe/webhook', { method: 'POST', body: '{}' })).status, 503);
});

test('Con clave real, el primer cobro conecta los avisos una sola vez y sin eso no se crea nada', async () => {
  Object.assign(env, { STRIPE_SECRET_KEY: 'sk_live_x', STRIPE_PUBLISHABLE_KEY: 'pk_live_x' });
  assert.equal((await avisar('charge.refunded', {}, { livemode: true })).status, 503);
  const datosCobro = { pedido: 'pedido-real-00001', tipo: 'pago', cliente: 'A', email: 'a@b.co', concepto: 'X', monto: 5 };
  S.fallar = (m, r) => r === '/v1/webhook_endpoints'; assert.equal((await admin('cobros', datosCobro)).status, 502); assert.equal((await admin('cobros')).cobros.length, 0);
  S.fallar = null; const { id } = await admin('cobros', datosCobro); await crear();
  const w = Object.values(S.objetos).filter((o) => o.object === 'webhook_endpoint'); assert.equal(w.length, 1);
  assert.equal(w[0]._datos.url, `${BASE}/api/stripe/webhook`); assert.equal(Object.values(w[0]._datos.enabled_events).length, EVENTOS_STRIPE.length);
  await abrir(id); const s = sesiones()[0]; s.livemode = true; S.pagar(s.id);
  assert.equal((await avisar('checkout.session.completed', s, { livemode: true })).status, 400, 'la firma de prueba no sirve en modo real');
  assert.equal((await avisar('checkout.session.completed', s, { livemode: true, secreto: 'whsec_real' })).status, 200); assert.equal((await uno(id)).estado, 'pagado');
  assert.doesNotMatch(JSON.stringify(await admin('cobros')), /whsec/);
});
