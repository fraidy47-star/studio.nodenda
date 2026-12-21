/* STUDIO NODENDA · embudo de venta.
   1. "Elegir este plan" en cada servicio: recomendación del adicional, resumen y WhatsApp con el mensaje armado.
   2. Formulario de solicitud en contacto.html: guarda en el sitio (POST /api/pedido), con archivos.
   3. Cartel de salida: una vez por visita, nunca encima de otro cartel ni si ya escribió.
   4. Medición anónima (POST /api/evento): sin cookies ni datos personales.
   Precios y textos salen de DATOS.ofertas, DATOS.salida y DATOS.solicitud (datos.js). */
(function () {
  'use strict';
  var D = window.DATOS, O = D && D.ofertas;
  if (!O) return;
  var pagina = document.body.getAttribute('data-pagina') || '';
  var SEL = 'nodenda_seleccion', YA_ESCRIBIO = 'nodenda_escribio', SALIDA = 'nodenda_salida';

  /* ---------- ayudantes ---------- */
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function servicio(id) { return D.servicios.filter(function (s) { return s.id === id; })[0]; }
  function plan(sv, id) { return ((O[sv] || {}).planes || []).filter(function (p) { return p.id === id; })[0]; }
  function guardar(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function leer(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function medir(e, d) {
    var cuerpo = JSON.stringify({ e: e, d: d || '-' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/api/evento', new Blob([cuerpo], { type: 'text/plain' }))) return;
      fetch('/api/evento', { method: 'POST', body: cuerpo, keepalive: true }).catch(function () {});
    } catch (err) {}
  }
  function wa(texto) { return 'https://wa.me/' + D.contacto.whatsapp + '?text=' + encodeURIComponent(texto); }
  var reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.EMBUDO_MEDIR = medir;

  /* Selección actual: { servicio, plan, precio, adicional } */
  function seleccion() {
    var s = leer(SEL);
    if (!s || !plan(s.servicio, s.plan)) return null;
    if (s.adicional && !plan('redes', s.adicional)) s.adicional = '';
    return s;
  }
  function detalle(s) {
    var sv = servicio(s.servicio), p = plan(s.servicio, s.plan), a = s.adicional ? plan('redes', s.adicional) : null;
    return { sv: sv, p: p, a: a, total: p.precio + (a ? a.precio : 0) };
  }
  function mensaje(s) {
    var x = detalle(s), M = O.mensajeWa;
    var l = [M.saludo, '', 'Servicio: ' + x.sv.nombre + '.', 'Plan: ' + x.p.nombre + ' — ' + pesos(x.p.precio) + '.'];
    if (x.a) l.push('Adicional: ' + x.a.nombre + ' de contenido — ' + pesos(x.a.precio) + '.');
    l.push('Total estimado: ' + pesos(x.total) + '.', '', M.cierre);
    return l.join('\n');
  }
  function enlaceFormulario(s) {
    return 'contacto.html?servicio=' + encodeURIComponent(s.servicio) + '&plan=' + encodeURIComponent(s.plan) + (s.adicional ? '&adicional=' + encodeURIComponent(s.adicional) : '') + '#solicitud';
  }

  /* ---------- ventana del embudo (una sola, cambia de paso) ---------- */
  var fondo = document.createElement('div');
  fondo.className = 'extra-fondo embudo-fondo';
  fondo.hidden = true;
  fondo.innerHTML = '<div class="extra-dialogo embudo-dialogo" role="dialog" aria-modal="true" aria-labelledby="embudo-titulo"><button type="button" class="embudo-cerrar" data-accion="cerrar" aria-label="Cerrar">×</button><div class="embudo-cuerpo"></div></div>';
  document.body.appendChild(fondo);
  var cuerpo = fondo.querySelector('.embudo-cuerpo'), antes = null, paso = '', completado = false;

  function abrir() {
    if (!fondo.hidden) return;
    antes = document.activeElement;
    fondo.hidden = false;
    document.body.classList.add('con-extra');
  }
  function enfocar() { var b = cuerpo.querySelector('.boton.lleno') || cuerpo.querySelector('button,a'); if (b) b.focus(); }
  function cerrar(porUsuario) {
    if (fondo.hidden) return;
    if (porUsuario && !completado && (paso === 'recomendacion' || paso === 'resumen')) medir('abandono', paso + ':' + ((seleccion() || {}).plan || '-'));
    fondo.hidden = true;
    paso = '';
    document.body.classList.remove('con-extra');
    if (antes && antes.focus) antes.focus({ preventScroll: true });
  }
  window.EMBUDO_ABIERTO = function () { return !fondo.hidden; };

  function pasoRecomendacion(s) {
    var x = detalle(s), a = plan('redes', x.p.recomienda), R = O.recomendacion;
    paso = 'recomendacion';
    medir('recomendacion_mostrada', s.servicio + ':' + s.plan + '+' + a.id);
    cuerpo.innerHTML = '<p class="micro">Elegiste ' + esc(x.p.nombre) + ' · ' + pesos(x.p.precio) + '</p>' +
      '<h2 id="embudo-titulo">' + esc(R.titulo) + '</h2>' +
      '<p>Podés agregar nuestro <b>' + esc(a.nombre) + '</b> de contenido por ' + pesos(a.precio) + '.</p>' +
      '<div class="extra-precio embudo-adicional"><p><b>+ ' + pesos(a.precio) + '</b> <span>' + esc(a.nombre) + '</span></p><ul>' + a.incluye.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>' +
      '<p class="extra-total">Total con adicional: <b>' + pesos(x.p.precio + a.precio) + '</b></p>' +
      '<div class="extra-botones"><button type="button" class="boton lleno" data-accion="sumar" data-adicional="' + esc(a.id) + '">' + esc(R.si) + '</button><button type="button" class="boton" data-accion="sin-adicional">' + esc(R.no) + '</button></div>';
    enfocar();
  }
  function pasoResumen(s) {
    var x = detalle(s), rec = x.p.recomienda ? plan('redes', x.p.recomienda) : null;
    paso = 'resumen';
    completado = false;
    medir('resumen_mostrado', s.servicio + ':' + s.plan + (x.a ? '+' + x.a.id : ''));
    cuerpo.innerHTML = '<p class="micro">Resumen de tu pedido</p><h2 id="embudo-titulo">Revisá y confirmá.</h2>' +
      '<dl class="embudo-resumen">' +
      '<div><dt>Servicio</dt><dd>' + esc(x.sv.nombre) + '</dd></div>' +
      '<div><dt>Plan</dt><dd>' + esc(x.p.nombre) + '<b>' + pesos(x.p.precio) + '</b></dd></div>' +
      (x.a ? '<div><dt>Adicional</dt><dd>' + esc(x.a.nombre) + ' de contenido<b>' + pesos(x.a.precio) + '</b></dd></div>' : '') +
      '<div class="total"><dt>Total estimado</dt><dd><b>' + pesos(x.total) + '</b></dd></div></dl>' +
      (rec ? (x.a ? '<button type="button" class="enlace embudo-cambio" data-accion="quitar">Quitar el ' + esc(x.a.nombre) + '</button>' : '<button type="button" class="enlace embudo-cambio" data-accion="sumar" data-adicional="' + esc(rec.id) + '">Sumar el ' + esc(rec.nombre) + ' por ' + pesos(rec.precio) + '</button>') : '') +
      '<p class="extra-total">' + esc((D.solicitud || {}).fuera || '') + '</p>' +
      '<div class="extra-botones"><a class="boton lleno boton-wa-embudo" href="' + esc(wa(mensaje(s))) + '" target="_blank" rel="noopener" data-accion="whatsapp">Pedir por WhatsApp <span aria-hidden="true">↗</span></a>' +
      '<a class="boton" href="' + esc(enlaceFormulario(s)) + '" data-accion="formulario">Prefiero completar el formulario</a>' +
      '<button type="button" class="enlace embudo-volver" data-accion="volver">← Volver y cambiar de plan</button></div>';
    enfocar();
  }

  function elegirPlan(sv, id) {
    var p = plan(sv, id);
    if (!p) return;
    var s = { servicio: sv, plan: id, precio: p.precio, adicional: '' };
    guardar(SEL, s);
    medir('plan_elegido', sv + ':' + id);
    abrir();
    if (p.recomienda && plan('redes', p.recomienda)) pasoRecomendacion(s);
    else pasoResumen(s);
  }
  /* ---------- Diagnóstico gratis (inicio): /api/diagnostico ---------- */
  var formDiag = document.querySelector('.p-diag-form');
  if (formDiag) {
    var resDiag = document.querySelector('.p-diag-resultado'), avisoDiag = formDiag.querySelector('.aviso'), botonDiag = formDiag.querySelector('button[type=submit]');
    formDiag.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = formDiag, dolor = (f.querySelector('input[name=dolor]:checked') || {}).value || '';
      if (!f.rubro.value.trim()) { avisoDiag.textContent = 'Contanos a qué se dedica tu negocio.'; f.rubro.focus(); return; }
      if (!dolor) { avisoDiag.textContent = 'Elegí qué te cuesta más hoy.'; return; }
      avisoDiag.textContent = ''; botonDiag.disabled = true; botonDiag.dataset.t = botonDiag.dataset.t || botonDiag.innerHTML;
      botonDiag.textContent = 'Analizando tu marca…';
      resDiag.hidden = false; resDiag.innerHTML = '<p class="p-diag-cargando">Revisando tu web y armando tu creativo… puede tardar unos segundos.</p>';
      medir('diagnostico_pedido', dolor);
      fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ instagram: f.instagram.value, web: f.web.value, rubro: f.rubro.value, dolor: dolor, detalle: f.detalle.value }) })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'No se pudo armar el diagnóstico.'); return d; }); })
        .then(function (d) { medir('diagnostico_listo', d.recomendacion.servicio + ':' + d.recomendacion.plan); pintarDiag(d, f.rubro.value.trim()); })
        .catch(function (err) { resDiag.hidden = true; avisoDiag.textContent = err.message || 'No se pudo armar el diagnóstico. Probá de nuevo o escribinos.'; })
        .then(function () { botonDiag.disabled = false; botonDiag.innerHTML = botonDiag.dataset.t; });
    });
    function pintarDiag(d, rubro) {
      var R = d.recomendacion, C = d.creativo, nombre = d.instagram ? '@' + d.instagram : rubro;
      var msg = [M0(), '', 'Hice el diagnóstico gratis en la web' + (d.instagram ? ' (Instagram: @' + d.instagram + ')' : '') + (d.web ? ' (web: ' + d.web + ')' : '') + '.', 'Me recomendaron: ' + R.servicioNombre + ' · ' + R.planNombre + ' — ' + pesos(R.precio) + (R.adicional ? ' + ' + R.adicionalNombre + ' — ' + pesos(R.precioAdicional) : '') + '.', 'Total estimado: ' + pesos(R.total) + '.', '', 'Me gustaría recibir más información para comenzar.'].join('\n');
      resDiag.innerHTML = '<div class="p-diag-card"><p class="micro">Tu diagnóstico' + (nombre ? ' · ' + esc(nombre) : '') + '</p>' +
        (d.resumen ? '<h3>' + esc(d.resumen) + '</h3>' : '<h3>Esto es lo que vemos para tu marca</h3>') +
        (d.chequeo.length ? '<h4>Tu web</h4><ul class="p-diag-chequeo">' + d.chequeo.map(function (c) { return '<li class="' + (c.ok ? 'ok' : 'mal') + '">' + esc(c.t) + '</li>'; }).join('') + '</ul>' : '') +
        (d.mejoras.length ? '<h4>3 mejoras para empezar hoy</h4><ol class="p-diag-mejoras">' + d.mejoras.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol>' : '') + '</div>' +
        (C ? '<div class="p-diag-card p-diag-creativo" style="--c1:' + C.colores[0] + ';--c2:' + C.colores[1] + ';--c3:' + C.colores[2] + '"><p class="micro">Tu creativo de regalo</p>' + (C.eslogan ? '<p class="p-diag-eslogan">“' + esc(C.eslogan) + '”</p>' : '') +
          '<div class="p-diag-paleta">' + C.colores.map(function (c) { return '<span style="background:' + c + '" title="' + c + '"><small>' + c + '</small></span>'; }).join('') + '</div>' +
          '<div class="p-diag-posts">' + C.posts.map(function (p, i) { var col = C.colores[i % 3]; return '<figure class="p-diag-post' + (claro(col) ? ' claro' : '') + '" style="--fondo:' + col + '"><figcaption>' + esc(nombre || 'tu marca') + '</figcaption><div><b>' + esc(p.titulo) + '</b><span>' + esc(p.texto) + '</span></div></figure>'; }).join('') + '</div>' +
          '<p class="p-diag-nota">Son ideas para que arranques. Con un pack las diseñamos con tu marca, listas para publicar.</p></div>' : '') +
        '<div class="p-diag-card p-diag-reco"><p class="micro">Lo que te recomendamos</p><h3>' + esc(R.servicioNombre) + ' · ' + esc(R.planNombre) + (R.adicional ? ' <i>+</i> ' + esc(R.adicionalNombre) : '') + '</h3>' +
          (R.porque ? '<p>' + esc(R.porque) + '</p>' : '') + '<p class="p-diag-total"><b>' + pesos(R.total) + '</b><small>ARS</small></p>' +
          '<div class="extra-botones"><button type="button" class="boton lleno" data-diag-plan="' + esc(R.servicio + ':' + R.plan + ':' + (R.adicional || '')) + '">Elegir este plan <span aria-hidden="true">→</span></button>' +
          '<a class="boton" href="' + esc(wa(msg)) + '" target="_blank" rel="noopener" data-ev="diagnostico_whatsapp" data-sv="' + esc(R.servicio) + '">Mandar mi diagnóstico por WhatsApp</a></div></div>';
      resDiag.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' });
    }
    function claro(h) { var n = parseInt(h.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) > 160; }
    function M0() { return (O.mensajeWa || {}).saludo || 'Hola, Nodenda.'; }
  }
  /* "Elegir este plan" desde el diagnóstico (inicio o diagnostico.html) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-diag-plan]'); if (!b) return;
    var v = b.getAttribute('data-diag-plan').split(':'), p = plan(v[0], v[1]); if (!p) return;
    var s = { servicio: v[0], plan: v[1], precio: p.precio, adicional: v[2] && plan('redes', v[2]) ? v[2] : '' };
    guardar(SEL, s); medir('diagnostico_plan', v[0] + ':' + v[1]); abrir();
    if (!s.adicional && p.recomienda && plan('redes', p.recomienda)) pasoRecomendacion(s); else pasoResumen(s);
  });

  window.EMBUDO_CONTINUAR = function () { var s = seleccion(); if (!s) return false; abrir(); pasoResumen(s); return true; };

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-elegir-plan]');
    if (b) { var v = b.getAttribute('data-elegir-plan').split(':'); elegirPlan(v[0], v[1]); return; }
    var cb = e.target.closest('[data-elegir-combo]');
    if (cb) { var c = cb.getAttribute('data-elegir-combo').split(':'), pc = plan(c[0], c[1]); if (!pc || !plan('redes', c[2])) return; var sc = { servicio: c[0], plan: c[1], precio: pc.precio, adicional: c[2] }; guardar(SEL, sc); medir('combo_elegido', c.join(':')); abrir(); pasoResumen(sc); return; }
    var ev = e.target.closest('[data-ev]');
    if (ev) medir(ev.getAttribute('data-ev'), ev.getAttribute('data-sv') || '-');
  });

  fondo.addEventListener('click', function (e) {
    if (e.target === fondo) { cerrar(true); return; }
    var b = e.target.closest('[data-accion]');
    if (!b) return;
    var s = seleccion(), a = b.getAttribute('data-accion');
    if (a === 'cerrar') cerrar(true);
    else if (!s) cerrar(false);
    else if (a === 'sumar') {
      s.adicional = b.getAttribute('data-adicional'); guardar(SEL, s);
      if (paso === 'recomendacion') medir('adicional_aceptado', s.servicio + ':' + s.plan + '+' + s.adicional);
      pasoResumen(s);
    } else if (a === 'sin-adicional') {
      s.adicional = ''; guardar(SEL, s);
      medir('adicional_rechazado', s.servicio + ':' + s.plan);
      pasoResumen(s);
    } else if (a === 'quitar') { s.adicional = ''; guardar(SEL, s); pasoResumen(s); }
    else if (a === 'volver') {
      cerrar(false);
      var planes = document.getElementById('planes');
      if (planes && s.servicio === pagina) planes.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth' });
      else location.href = servicio(s.servicio).pagina + '#planes';
    } else if (a === 'whatsapp') {
      completado = true; guardar(YA_ESCRIBIO, 1);
      medir('whatsapp', s.servicio + ':' + s.plan + (s.adicional ? '+' + s.adicional : ''));
      setTimeout(function () { cerrar(false); }, 300);
    } else if (a === 'formulario') { completado = true; }
  });
  fondo.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { cerrar(true); return; }
    if (e.key !== 'Tab') return;
    var f = fondo.querySelectorAll('button,a[href]'), pri = f[0], ult = f[f.length - 1];
    if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
    else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); }
  });

  /* WhatsApp desde cualquier botón del sitio: ya no se le muestra el cartel de salida */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="https://wa.me/"]');
    if (a && !fondo.contains(a)) { guardar(YA_ESCRIBIO, 1); medir('whatsapp', (pagina || '-') + ':directo'); }
  }, true);

  if (servicio(pagina)) medir('visita_servicio', pagina);

  /* ---------- formulario de solicitud (contacto.html) ---------- */
  var form = document.querySelector('.solicitud .form-pedido');
  if (form) iniciarFormulario(form);

  function iniciarFormulario(form) {
    var selSv = form.servicio, selPlan = form.plan, caja = form.querySelector('.sol-adicional'), chk = form.adicional;
    var resumen = form.querySelector('.sol-resumen'), aviso = form.querySelector('.aviso'), boton = form.querySelector('button[type=submit]');
    var previa = form.querySelector('.fotos-previa'), entrada = form.querySelector('input[type=file]');
    var archivos = [], MAX = 3;

    function pintarPlanes(elegido) {
      var P = (O[selSv.value] || {}).planes || [];
      selPlan.innerHTML = '<option value="">' + (P.length ? 'Todavía no sé' : 'A medida') + '</option>' + P.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nombre) + ' — ' + pesos(p.precio) + '</option>'; }).join('');
      var C = (O[selSv.value] || {}).consulta;
      if (C) selPlan.innerHTML += '<option value="' + esc(C.id) + '">' + esc(C.nombre) + ' — a consultar</option>';
      selPlan.disabled = !P.length;
      if (elegido && (plan(selSv.value, elegido) || (C && C.id === elegido))) selPlan.value = elegido;
    }
    function pintarAdicional(marcado) {
      var p = plan(selSv.value, selPlan.value), a = p && p.recomienda ? plan('redes', p.recomienda) : null;
      caja.hidden = !a;
      if (a) { caja.querySelector('span').textContent = 'Sumar el ' + a.nombre + ' de contenido por ' + pesos(a.precio); chk.value = a.id; if (marcado !== undefined) chk.checked = marcado; }
      else chk.checked = false;
      pintarResumen();
    }
    function pintarResumen() {
      var p = plan(selSv.value, selPlan.value), a = p && chk.checked ? plan('redes', chk.value) : null;
      resumen.hidden = !p;
      if (!p) return;
      resumen.innerHTML = '<p class="micro">Tu selección</p><dl class="embudo-resumen"><div><dt>Plan</dt><dd>' + esc(servicio(selSv.value).nombre) + ' · ' + esc(p.nombre) + '<b>' + pesos(p.precio) + '</b></dd></div>' +
        (a ? '<div><dt>Adicional</dt><dd>' + esc(a.nombre) + '<b>' + pesos(a.precio) + '</b></dd></div>' : '') +
        '<div class="total"><dt>Total estimado</dt><dd><b>' + pesos(p.precio + (a ? a.precio : 0)) + '</b></dd></div></dl>';
    }

    /* precarga: viene del embudo (?servicio&plan&adicional) o de lo último elegido */
    var q = new URLSearchParams(location.search), s = seleccion();
    var qs = q.get('servicio') || (s && s.servicio) || '', qp = q.get('plan') || (s && s.plan) || '', qa = q.get('adicional') || (s && s.adicional) || '';
    if (qs && (servicio(qs) || qs === 'otros')) selSv.value = qs;
    if (qs === 'otros') form.quiere.value = 'Tengo un proyecto distinto: ';
    pintarPlanes(qp);
    pintarAdicional(!!qa && plan(selSv.value, selPlan.value) && plan(selSv.value, selPlan.value).recomienda === qa);
    selSv.addEventListener('change', function () { pintarPlanes(); pintarAdicional(false); });
    selPlan.addEventListener('change', function () { pintarAdicional(false); });
    chk.addEventListener('change', pintarResumen);

    /* archivos: las imágenes se achican a 1400 px; los PDF van como están (hasta 1,4 MB) */
    function leerArchivo(f) {
      return new Promise(function (listo, falla) {
        if (f.type === 'application/pdf') {
          if (f.size > 1400 * 1024) { falla(new Error(f.name + ' pesa más de 1,4 MB.')); return; }
          var r = new FileReader();
          r.onload = function () { listo({ dato: r.result, nombre: f.name, pdf: true }); };
          r.onerror = function () { falla(new Error('No se pudo leer ' + f.name + '.')); };
          r.readAsDataURL(f);
          return;
        }
        var url = URL.createObjectURL(f), img = new Image();
        img.onload = function () {
          var k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          var cal = 0.82, dato = c.toDataURL('image/jpeg', cal);
          while (dato.length > 1400 * 1024 && cal > 0.4) { cal -= 0.12; dato = c.toDataURL('image/jpeg', cal); }
          listo({ dato: dato, nombre: f.name });
        };
        img.onerror = function () { URL.revokeObjectURL(url); falla(new Error('No se pudo leer ' + f.name + '.')); };
        img.src = url;
      });
    }
    function pintarArchivos() {
      previa.innerHTML = archivos.map(function (a, i) {
        return '<figure' + (a.pdf ? ' class="es-pdf"' : '') + '>' + (a.pdf ? '<span>PDF</span><small>' + esc(a.nombre) + '</small>' : '<img src="' + a.dato + '" alt="' + esc(a.nombre) + '">') + '<button type="button" data-quitar="' + i + '" aria-label="Quitar ' + esc(a.nombre) + '">×</button></figure>';
      }).join('');
    }
    entrada.addEventListener('change', function () {
      var lista = Array.prototype.slice.call(entrada.files || []), lugar = MAX - archivos.length;
      entrada.value = '';
      if (!lista.length) return;
      if (lugar <= 0) { aviso.textContent = 'Podés adjuntar hasta ' + MAX + ' archivos.'; return; }
      aviso.textContent = lista.length > lugar ? 'Solo se suman ' + lugar + ': el máximo es ' + MAX + ' archivos.' : '';
      Promise.all(lista.slice(0, lugar).map(leerArchivo)).then(function (n) { archivos = archivos.concat(n).slice(0, MAX); pintarArchivos(); })
        .catch(function (err) { aviso.textContent = err.message; });
    });
    previa.addEventListener('click', function (e) { var b = e.target.closest('[data-quitar]'); if (b) { archivos.splice(Number(b.getAttribute('data-quitar')), 1); pintarArchivos(); } });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form, falta = null;
      if (!f.nombre.value.trim()) falta = ['Completá tu nombre y apellido.', f.nombre];
      else if (f.whatsapp.value.replace(/\D/g, '').length < 8) falta = ['Dejanos un WhatsApp válido para escribirte.', f.whatsapp];
      else if (f.quiere.value.trim().length < 10) falta = ['Contanos un poco más de lo que necesitás.', f.quiere];
      else if (!f.acepta.checked) falta = ['Para enviar tenés que aceptar la política de privacidad.', f.acepta];
      if (falta) { aviso.textContent = falta[0]; falta[1].focus(); return; }
      var datos = {
        servicio: f.servicio.value, plan: f.plan.value, adicional: chk.checked ? chk.value : '',
        nombre: f.nombre.value.trim(), negocio: f.negocio.value.trim(), whatsapp: f.whatsapp.value.trim(),
        instagram: f.instagram.value.trim(), quiere: f.quiere.value.trim(), especial: f.especial.value.trim(),
        referencias: f.referencias.value.split(/\s+/).filter(Boolean), fotos: archivos.map(function (a) { return a.dato; }),
        sitio: f.sitio.value, acepta: f.acepta.checked
      };
      boton.disabled = true;
      aviso.textContent = 'Enviando tu solicitud…';
      fetch('/api/pedido', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || 'No se pudo enviar.'); return j; }); })
        .then(function (j) {
          guardar(YA_ESCRIBIO, 1);
          var p = plan(datos.servicio, datos.plan), a = datos.adicional ? plan('redes', datos.adicional) : null;
          var sec = form.parentNode, gracias = document.createElement('div');
          gracias.className = 'pedido-listo';
          gracias.tabIndex = -1;
          gracias.innerHTML = '<p class="micro">Solicitud recibida</p><h2>¡Gracias, ' + esc(datos.nombre.split(' ')[0]) + '!</h2><p class="grande">' + esc(D.solicitud.gracias) + '</p>' +
            '<dl class="embudo-resumen"><div><dt>Servicio</dt><dd>' + esc(datos.servicio === 'otros' ? 'Otro proyecto' : servicio(datos.servicio).nombre) + '</dd></div>' +
            (p ? '<div><dt>Plan</dt><dd>' + esc(p.nombre) + '<b>' + pesos(p.precio) + '</b></dd></div>' : '') +
            (a ? '<div><dt>Adicional</dt><dd>' + esc(a.nombre) + '<b>' + pesos(a.precio) + '</b></dd></div>' : '') +
            (j.total ? '<div class="total"><dt>Total estimado</dt><dd><b>' + pesos(j.total) + '</b></dd></div>' : '') +
            '<div><dt>N.º de solicitud</dt><dd>' + esc(j.id) + '</dd></div></dl>';
          sec.replaceChild(gracias, form);
          gracias.focus({ preventScroll: true });
          gracias.scrollIntoView({ block: 'start' });
        })
        .catch(function (err) {
          boton.disabled = false;
          aviso.innerHTML = esc(err.message || 'No se pudo enviar.') + ' Si sigue fallando, <a href="' + esc(wa('Hola, quiero hacer una consulta y el formulario de la web no me anduvo.')) + '" target="_blank" rel="noopener">escribinos por WhatsApp</a>.';
        });
    });
  }

  /* ---------- cartel de salida ---------- */
  var S = D.salida;
  if (!S || leer(SALIDA)) return;
  var entrada0 = Date.now(), MIN_MS = 12000, tocado = 0, quieto = null, mostrado = false;
  function puedeMostrar() {
    if (mostrado || leer(SALIDA) || leer(YA_ESCRIBIO) || Date.now() - entrada0 < MIN_MS) return false;
    if (!fondo.hidden || document.body.classList.contains('con-extra') || document.body.classList.contains('con-asistente')) return false;
    var menu = document.getElementById('menu'); if (menu && !menu.hidden) return false;
    var act = document.activeElement; if (act && act.closest && act.closest('form') && /INPUT|TEXTAREA|SELECT/.test(act.tagName)) return false;
    if (document.querySelector('.form-pedido') && document.querySelector('.form-pedido').contains(act)) return false;
    return true;
  }
  function mostrarSalida(motivo) {
    if (!puedeMostrar()) return;
    mostrado = true; guardar(SALIDA, 1);
    var s = seleccion(), x = s ? detalle(s) : null, texto = (S.porPagina || {})[pagina] || S.texto;
    medir('salida_mostrada', (pagina || '-') + ':' + motivo);
    var ctx = 'Hola, Nodenda. Estaba mirando ' + (servicio(pagina) ? 'la página de ' + servicio(pagina).nombre : 'la web') + ' y quiero asesorarme.' + (x ? ' Me interesa el plan ' + x.p.nombre + ' de ' + x.sv.nombre + ' (' + pesos(x.p.precio) + ')' + (x.a ? ' con el ' + x.a.nombre + ' (' + pesos(x.a.precio) + ')' : '') + '.' : '');
    abrir();
    paso = 'salida';
    cuerpo.innerHTML = '<p class="micro">Antes de irte</p><h2 id="embudo-titulo">' + esc(S.titulo) + '</h2><p>' + esc(texto) + '</p>' +
      (x ? '<p class="extra-total">Guardamos tu elección: ' + esc(x.p.nombre) + (x.a ? ' + ' + esc(x.a.nombre) : '') + ', ' + pesos(x.total) + '.</p>' : '') +
      '<div class="extra-botones"><a class="boton lleno" href="' + esc(wa(ctx)) + '" target="_blank" rel="noopener" data-salida="si">' + esc(S.si) + ' <span aria-hidden="true">↗</span></a>' +
      (x ? '<button type="button" class="boton" data-salida="resumen">Ver mi pedido</button>' : '') +
      '<button type="button" class="boton" data-salida="no">' + esc(S.no) + '</button></div>';
    enfocar();
  }
  fondo.addEventListener('click', function (e) {
    var b = e.target.closest('[data-salida]');
    if (!b) return;
    var v = b.getAttribute('data-salida');
    if (v === 'si') { guardar(YA_ESCRIBIO, 1); medir('salida_aceptada', pagina || '-'); setTimeout(function () { cerrar(false); }, 300); }
    else if (v === 'resumen') { var s = seleccion(); if (s) pasoResumen(s); }
    else cerrar(false);
  });
  /* compu: el mouse sale por arriba de la ventana (hacia las pestañas o la barra de direcciones) */
  document.addEventListener('mouseout', function (e) {
    if (e.relatedTarget || e.clientY > 8) return;
    mostrarSalida('mouse');
  });
  /* celular: no hay forma confiable de saber que alguien se va. Usamos una señal razonable:
     bajó por la página y después lleva 40 segundos sin tocar ni desplazarse. */
  if (matchMedia('(pointer: coarse)').matches) {
    var reiniciar = function () {
      clearTimeout(quieto);
      var hondo = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
      if (hondo > 0.3) tocado = 1;
      if (tocado) quieto = setTimeout(function () { if (!document.hidden) mostrarSalida('quieto'); }, 40000);
    };
    ['scroll', 'touchstart', 'keydown'].forEach(function (t) { addEventListener(t, reiniciar, { passive: true }); });
  }
})();
