/* STUDIO NODENDA · formulario de los packs (packs.html).
   Achica las fotos en el navegador, pregunta por el extra de creativos antes de enviar
   y guarda el pedido en el sitio (POST /api/pedido). Los pedidos se ven en /editar, pestaña Pedidos. */
(function () {
  'use strict';
  var D = window.DATOS, K = D && D.packs;
  var form = document.querySelector('.form-pedido');
  if (!K || !form) return;
  var aviso = form.querySelector('.aviso'), boton = form.querySelector('button[type=submit]');
  var previa = form.querySelector('.fotos-previa'), entrada = form.querySelector('input[type=file]');
  var fotos = [], MAX_FOTOS = 3, LADO = 1400;

  function pesos(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pack(id) { return K.lista.filter(function (p) { return p.id === id; })[0]; }
  function elegir(id) {
    var r = form.querySelector('input[name=pack][value="' + id + '"]');
    if (r) r.checked = true;
  }

  /* El pack viene del botón que tocaron (?pack=landing) o de las tarjetas de arriba */
  var qp = new URLSearchParams(location.search).get('pack');
  if (qp && pack(qp)) elegir(qp);
  document.querySelectorAll('[data-elige-pack]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      elegir(a.getAttribute('data-elige-pack'));
      document.getElementById('pedir').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      setTimeout(function () { form.nombre.focus({ preventScroll: true }); }, 600);
    });
  });

  /* Fotos: se achican a 1400 px como máximo y se mandan como JPG liviano */
  function achicar(archivo) {
    return new Promise(function (listo, falla) {
      var url = URL.createObjectURL(archivo), img = new Image();
      img.onload = function () {
        var e = Math.min(1, LADO / Math.max(img.naturalWidth, img.naturalHeight));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * e));
        c.height = Math.max(1, Math.round(img.naturalHeight * e));
        var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        var q = 0.82, dato = c.toDataURL('image/jpeg', q);
        while (dato.length > 1400 * 1024 && q > 0.4) { q -= 0.12; dato = c.toDataURL('image/jpeg', q); }
        listo(dato);
      };
      img.onerror = function () { URL.revokeObjectURL(url); falla(new Error('No se pudo leer ' + archivo.name + '.')); };
      img.src = url;
    });
  }
  function pintarFotos() {
    previa.innerHTML = fotos.map(function (f, i) {
      return '<figure><img src="' + f + '" alt="Foto ' + (i + 1) + '"><button type="button" data-quitar="' + i + '" aria-label="Quitar la foto ' + (i + 1) + '">×</button></figure>';
    }).join('');
  }
  entrada.addEventListener('change', function () {
    var lista = Array.prototype.slice.call(entrada.files || []);
    entrada.value = '';
    var lugar = MAX_FOTOS - fotos.length;
    if (!lista.length) return;
    if (lugar <= 0) { aviso.textContent = 'Podés mandar hasta ' + MAX_FOTOS + ' fotos.'; return; }
    if (lista.length > lugar) aviso.textContent = 'Solo se suman ' + lugar + ': el máximo es ' + MAX_FOTOS + ' fotos.';
    else aviso.textContent = '';
    Promise.all(lista.slice(0, lugar).map(achicar)).then(function (nuevas) {
      fotos = fotos.concat(nuevas).slice(0, MAX_FOTOS);
      pintarFotos();
    }).catch(function (err) { aviso.textContent = err.message; });
  });
  previa.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quitar]');
    if (!b) return;
    fotos.splice(Number(b.getAttribute('data-quitar')), 1);
    pintarFotos();
  });

  function datos() {
    var f = form;
    var marcado = f.querySelector('input[name=pack]:checked');
    return {
      pack: marcado ? marcado.value : '',
      nombre: f.nombre.value.trim(),
      whatsapp: f.whatsapp.value.trim(),
      email: f.email.value.trim(),
      quiere: f.quiere.value.trim(),
      especial: f.especial.value.trim(),
      referencias: f.referencias.value.split(/\s+/).filter(Boolean),
      instagram: f.instagram.value.trim(),
      webActual: f.webActual.value.trim(),
      sitio: f.sitio.value,
      acepta: f.acepta.checked,
      fotos: fotos
    };
  }
  function falta(d) {
    if (!d.pack) return ['Elegí si querés una landing o una web institucional.', form.querySelector('input[name=pack]')];
    if (!d.nombre) return ['Completá tu nombre.', form.nombre];
    if (d.whatsapp.replace(/\D/g, '').length < 8) return ['Dejanos un WhatsApp válido para escribirte.', form.whatsapp];
    if (d.quiere.length < 10) return ['Contanos un poco más de lo que querés en tu página.', form.quiere];
    if (!d.acepta) return ['Para enviar tenés que aceptar la política de privacidad.', form.acepta];
    return null;
  }

  /* Cartel del extra: aparece una vez, antes de enviar */
  var E = K.extra, dlg = document.createElement('div');
  dlg.className = 'extra-fondo';
  dlg.hidden = true;
  dlg.innerHTML = '<div class="extra-dialogo" role="dialog" aria-modal="true" aria-labelledby="extra-titulo" aria-describedby="extra-texto">' +
    '<p class="micro">Antes de enviar</p><h2 id="extra-titulo">' + esc(E.titulo) + '</h2>' +
    '<p id="extra-texto">' + esc(E.texto) + '</p>' +
    '<p class="extra-precio"><b>+ ' + pesos(E.precio) + '</b> <span>' + esc(E.nombre) + '</span></p>' +
    '<p class="extra-total" aria-live="polite"></p>' +
    '<div class="extra-botones"><button type="button" class="boton lleno" data-extra="si">' + esc(E.si) + '</button><button type="button" class="boton" data-extra="no">' + esc(E.no) + '</button></div></div>';
  document.body.appendChild(dlg);
  var antes = null;
  function abrirExtra(d) {
    var p = pack(d.pack);
    dlg.querySelector('.extra-total').textContent = 'Tu ' + p.nombre.toLowerCase() + ' queda en ' + pesos(p.precio + E.precio) + ' en total.';
    antes = document.activeElement;
    dlg.hidden = false;
    document.body.classList.add('con-extra');
    dlg.querySelector('[data-extra=si]').focus();
  }
  function cerrarExtra() {
    dlg.hidden = true;
    document.body.classList.remove('con-extra');
    if (antes && antes.focus) antes.focus();
  }
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { cerrarExtra(); return; }
    if (e.key !== 'Tab') return;
    var bs = dlg.querySelectorAll('button'), a = bs[0], z = bs[bs.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { cerrarExtra(); return; }
    var b = e.target.closest('[data-extra]');
    if (!b) return;
    cerrarExtra();
    enviar(b.getAttribute('data-extra') === 'si');
  });

  function listo(r, d) {
    var p = pack(d.pack);
    var resumen = 'Hola, soy ' + d.nombre + '. Acabo de pedir el pack ' + r.pack + (r.creativos ? ' + ' + E.nombre : '') + ' desde la web (pedido ' + r.id + ').';
    var sec = document.getElementById('pedir');
    sec.innerHTML = '<div class="pedido-listo" tabindex="-1"><p class="micro">Pedido recibido</p><h2>¡Listo, ' + esc(d.nombre.split(' ')[0]) + '!</h2>' +
      '<p class="grande">Te escribimos por WhatsApp dentro de las 48 horas para confirmar y coordinar el pago.</p>' +
      '<dl class="pack-datos"><div><dt>Pack</dt><dd>' + esc(p.nombre) + (r.creativos ? ' + ' + esc(E.nombre) : '') + '</dd></div><div><dt>Total</dt><dd>' + pesos(r.total) + ', pago único</dd></div><div><dt>N.º de pedido</dt><dd>' + esc(r.id) + '</dd></div></dl>' +
      '<p>¿Te urge? Avisanos y lo vemos antes.</p><a class="boton boton-wa" href="https://wa.me/' + D.contacto.whatsapp + '?text=' + encodeURIComponent(resumen) + '" target="_blank" rel="noopener">Avisar por WhatsApp <span aria-hidden="true">↗</span></a></div>';
    var caja = sec.querySelector('.pedido-listo');
    caja.focus({ preventScroll: true });
    sec.scrollIntoView({ block: 'start' });
  }

  function enviar(creativos) {
    var d = datos();
    d.creativos = !!creativos;
    boton.disabled = true;
    aviso.textContent = 'Enviando tu pedido…';
    fetch('/api/pedido', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar.'); return j; }); })
      .then(function (j) { listo(j, d); })
      .catch(function (err) {
        boton.disabled = false;
        aviso.innerHTML = esc(err.message || 'No se pudo enviar.') + ' Si sigue fallando, <a href="https://wa.me/' + D.contacto.whatsapp + '?text=' + encodeURIComponent('Hola, quiero pedir un pack desde la web y el formulario no me anduvo.') + '" target="_blank" rel="noopener">escribinos por WhatsApp</a>.';
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = datos(), m = falta(d);
    if (m) { aviso.textContent = m[0]; if (m[1] && m[1].focus) m[1].focus(); return; }
    aviso.textContent = '';
    abrirExtra(d);
  });
})();
