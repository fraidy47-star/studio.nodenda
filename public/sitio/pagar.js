// Formulario de pago dentro de la página. Los datos de la tarjeta se escriben en un marco de Stripe.
(function () {
  'use strict';
  var caja = document.getElementById('formulario'), error = document.getElementById('error');
  var cargando = caja.innerHTML;

  function abrir() {
    error.hidden = true; caja.hidden = false; caja.innerHTML = cargando;
    var ruta = '/pagar/' + caja.dataset.id;
    fetch(ruta, { method: 'POST' }).then(function (r) {
      if (r.status === 409) { location.replace(ruta); return null; } // ya se pagó o se canceló
      if (!r.ok) throw new Error('pago');
      return r.json();
    }).then(function (d) {
      if (!d) return null;
      return window.Stripe(d.clave).createEmbeddedCheckoutPage({ fetchClientSecret: function () { return Promise.resolve(d.secreto); } })
        .then(function (pago) { caja.innerHTML = ''; pago.mount(caja); });
    }).catch(function () { caja.hidden = true; error.hidden = false; });
  }

  document.getElementById('reintentar').addEventListener('click', function () {
    if (window.Stripe) abrir(); else location.reload();
  });
  abrir();
})();
