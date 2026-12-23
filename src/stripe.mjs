// Conexión con Stripe. La clave vive solo en los secretos de Cloudflare: nunca se escribe acá ni se manda al navegador.
import Stripe from 'stripe';

export function hayStripe(env) {
  return /^(sk|rk)_(test|live)_/.test(String(env?.STRIPE_SECRET_KEY || ''));
}

export function esClaveReal(env) {
  return /^(sk|rk)_live_/.test(String(env?.STRIPE_SECRET_KEY || ''));
}

// La clave publicable es la única que ve el navegador. Tiene que ser del mismo modo (prueba o real) que la secreta.
export function clavePublicable(env) {
  const pk = String(env?.STRIPE_PUBLISHABLE_KEY || '');
  return pk.startsWith(esClaveReal(env) ? 'pk_live_' : 'pk_test_') ? pk : '';
}

export function crearStripe(env) {
  return new Stripe(String(env.STRIPE_SECRET_KEY), {
    httpClient: Stripe.createFetchHttpClient(),
    maxNetworkRetries: 2,
    timeout: 20000
  });
}

// Lanza un error si la firma no corresponde o el aviso tiene más de 5 minutos.
export function leerEvento(stripe, crudo, firma, secreto) {
  return stripe.webhooks.constructEventAsync(crudo, firma, secreto, undefined, Stripe.createSubtleCryptoProvider());
}

export function explicarError(err) {
  const tipo = err?.type || '';
  if (tipo === 'StripeAuthenticationError') return 'Stripe no aceptó la clave. Revisá STRIPE_SECRET_KEY en Cloudflare.';
  if (tipo === 'StripePermissionError') return 'A la clave de Stripe le falta un permiso para hacer esto.';
  if (tipo === 'StripeConnectionError' || tipo === 'StripeAPIError') return 'Stripe no respondió. Probá de nuevo en un minuto: no se cobra dos veces.';
  if (tipo === 'StripeRateLimitError') return 'Stripe recibió demasiados pedidos juntos. Probá de nuevo en un minuto.';
  return 'Stripe rechazó la operación' + (err?.code ? ` (${err.code})` : '') + '.';
}
