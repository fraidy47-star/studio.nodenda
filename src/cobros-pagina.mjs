// Página del link de pago (/pagar/<id>). El formulario es de Stripe, dentro de un marco: acá no se toca ningún dato de tarjeta.
import { conceptoVisible } from './cobros.mjs';

const TEXTOS = {
  es: {
    para: 'Para', mes: 'por mes', cargando: 'Cargando el formulario de pago…', volver: 'Si no llegaste a pagar, volvé al formulario', sinScript: 'Para pagar hace falta activar JavaScript en el navegador.', reintentar: 'Probar de nuevo',
    seguro: 'El pago lo procesa Stripe. Nosotros no vemos los datos de tu tarjeta.',
    mensual: 'Se renueva todos los meses hasta que la canceles.',
    error: 'No pudimos cargar el formulario. No se te cobró nada.',
    prueba: 'Cobro de prueba: no mueve dinero real.', ayuda: '¿Dudas? Escribinos a',
    estados: {
      pagado: ['Pago recibido', 'Gracias. Ya nos llegó el aviso.'],
      activa: ['Suscripción activa', 'Gracias. Ya está en marcha.'],
      procesando: ['Pago en proceso', 'Tu banco lo está confirmando. No hace falta que pagues de nuevo.'],
      esperando: ['Estamos confirmando tu pago', 'Actualizá esta página en un minuto. No hace falta que pagues de nuevo.'],
      fallido: ['El pago no se completó', 'Podés probar de nuevo con el mismo medio o con otro.'],
      cancelado: ['Este link ya no está disponible', 'Escribinos si necesitás uno nuevo.'],
      otro: ['Este cobro ya está cerrado', 'Escribinos si tenés alguna duda.']
    }
  },
  en: {
    para: 'For', mes: 'per month', cargando: 'Loading the payment form…', volver: 'If you did not get to pay, go back to the form', sinScript: 'Turn on JavaScript in your browser to pay.', reintentar: 'Try again',
    seguro: 'Stripe processes the payment. We never see your card details.',
    mensual: 'Renews every month until you cancel.',
    error: 'We could not load the payment form. You have not been charged.',
    prueba: 'Test payment: no real money is moved.', ayuda: 'Questions? Write to',
    estados: {
      pagado: ['Payment received', 'Thank you.'],
      activa: ['Subscription active', 'Thank you. You are all set.'],
      procesando: ['Payment processing', 'Your bank is confirming it. You do not need to pay again.'],
      esperando: ['We are confirming your payment', 'Refresh this page in a minute. You do not need to pay again.'],
      fallido: ['The payment did not go through', 'You can try again with the same or another method.'],
      cancelado: ['This link is no longer available', 'Write to us if you need a new one.'],
      otro: ['This payment is closed', 'Write to us if you have any questions.']
    }
  }
};

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function dolares(centavos, idioma = 'es') {
  return 'USD ' + new Intl.NumberFormat(idioma === 'en' ? 'en-US' : 'es-AR', { minimumFractionDigits: centavos % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(centavos / 100);
}

const STRIPE = 'https://*.stripe.com https://*.link.com';

function pagina(idioma, titulo, cuerpo, { status = 200, formulario = false } = {}) {
  const html = `<!doctype html>
<html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow">
<title>${esc(titulo)} | Studio Nodenda</title><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/tokens.css"><link rel="stylesheet" href="/pagar.css">
${formulario ? '<script src="https://js.stripe.com/endive/stripe.js" defer></script><script src="/pagar.js" defer></script>' : ''}</head>
<body${formulario ? ' class="con-formulario"' : ''}><main class="cobro"><a class="cobro-marca" href="/">Nodenda</a>${cuerpo}</main></body></html>`;
  return new Response(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin',
      'Content-Security-Policy': `default-src 'none'; script-src 'self' ${STRIPE}; frame-src ${STRIPE}; connect-src 'self' ${STRIPE}; img-src 'self' data: ${STRIPE}; style-src 'self'; font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`
    }
  });
}

export function paginaNoEncontrada() {
  return pagina('es', 'Link no disponible', '<h1>Este link no está disponible</h1><p>Revisá que esté completo o escribinos a <a href="mailto:studionodenda@gmail.com">studionodenda@gmail.com</a>.</p><p lang="en">This link is not available. Check that it is complete or write to us.</p>', { status: 404 });
}

export function paginaCobro(c, { volvio = false } = {}) {
  const t = TEXTOS[c.idioma] || TEXTOS.es;
  const mensual = c.tipo === 'suscripcion';
  const abierto = c.estado === 'fallido' || (c.estado === 'pendiente' && !volvio);
  const clave = c.estado === 'pendiente' ? (volvio ? 'esperando' : '') : (t.estados[c.estado] ? c.estado : 'otro');
  const aviso = clave ? `<div class="cobro-estado" data-estado="${clave}"><strong>${t.estados[clave][0]}</strong><br>${t.estados[clave][1]}${clave === 'esperando' ? `<br><a href="/pagar/${c.id}">${t.volver}</a>` : ''}</div>` : '';
  const formulario = abierto ? `<p class="cobro-nota">${mensual ? t.mensual + ' ' : ''}${t.seguro}</p>
<div id="formulario" data-id="${c.id}" aria-live="polite"><p class="cobro-cargando">${t.cargando}</p></div>
<div id="error" class="cobro-estado" role="alert" hidden><p>${t.error}</p><button type="button" id="reintentar">${t.reintentar}</button></div>
<noscript><p class="cobro-estado">${t.sinScript}</p></noscript>` : '';
  return pagina(c.idioma, conceptoVisible(c), `
<h1>${esc(conceptoVisible(c))}</h1>
<p class="cobro-para">${t.para} ${esc(c.cliente)}</p>
<p class="cobro-monto">${dolares(c.centavos, c.idioma)}${mensual ? ` <span>${t.mes}</span>` : ''}</p>
${c.real ? '' : `<p class="cobro-prueba">${t.prueba}</p>`}
${aviso}${formulario}
<p class="cobro-nota">${t.ayuda} <a href="mailto:studionodenda@gmail.com">studionodenda@gmail.com</a></p>`, { formulario: abierto });
}
