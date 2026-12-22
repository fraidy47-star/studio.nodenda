/* STUDIO NODENDA · Diagnóstico gratis (diagnostico.html).
   1. Tres pasos cortos: tu marca (@ y web), tu negocio (rubro y qué te cuesta) y fotos de referencia (opcional).
   2. Carga de 0 a 100 mientras el servidor revisa la web y la IA analiza: el creativo se arma en vivo en un celular.
   3. Resultado: puntaje, chequeo de la web, lectura del Instagram, 3 mejoras, creativo de regalo y plan recomendado.
   El servidor (/api/diagnostico) es el que decide el plan; acá solo se muestra. No se guarda nada. */
(function () {
  'use strict';
  var raiz = document.getElementById('dg');
  var D = window.DATOS;
  if (!raiz || !D) return;
  var G = (D.propuesta && D.propuesta.diagnostico) || {};
  var DOLORES = G.dolores || [['vender', 'Vender más'], ['encontrar', 'Que me encuentren'], ['profesional', 'Verme más profesional'], ['publicar', 'Publicar seguido en redes']];
  var reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var medir = window.EMBUDO_MEDIR || function () {};
  var datos = { instagram: '', web: '', rubro: '', dolor: '', detalle: '', capturas: [] };
  var paso = 1;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function wa(t) { return 'https://wa.me/' + D.contacto.whatsapp + '?text=' + encodeURIComponent(t); }
  function arroba() { var h = datos.instagram.replace(/^@/, '').trim(); return h ? '@' + h : ''; }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, reducido ? 0 : ms); }); }
  function claro(h) { var n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 160; }
  var NODO = '<svg class="dg-nodo" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z"/><circle class="dg-punto" cx="80" cy="80" r="13" fill="#ff2e7e"/></svg>';
  /* rediseño (?nuevo): la mascota Nodo en 3D acompaña el diagnóstico */
  var NUEVO = true; // el resultado con el post listo para publicar es el de todos
  var safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  function nodoVid(p) { return safari ? '<img class="nodo-quieto n-' + p + '" src="img/nodo/nodo-' + p + '.webp" alt="">' : '<video muted playsinline autoplay loop preload="auto" poster="img/nodo/nodo-' + p + '-cuadro.webp"><source src="img/nodo/nodo-' + p + '.webm" type="video/webm"></video>'; }

  /* ---------- 1. Formulario en tres pasos ---------- */
  function pintarFormulario() {
    raiz.innerHTML =
      '<div class="dg-cab"><p class="dg-rotulo">' + NODO + '<span>' + esc(G.rotulo || 'Gratis · 1 minuto') + '</span></p>' +
      '<h1>' + esc(G.titulo || 'Diagnóstico gratis de tu marca') + '</h1>' +
      '<p class="dg-bajada">' + esc(NUEVO ? 'Dejanos tu Instagram y tu web, si tenés. En un minuto te damos tu puntaje, 3 mejoras concretas, un post listo para publicar con su texto y el plan que más te conviene.' : (G.texto || '')) + '</p>' +
      '<ul class="dg-beneficios"><li>Puntaje de tu presencia digital</li><li>3 mejoras concretas</li><li>' + (NUEVO ? 'Un post listo para publicar' : 'Un creativo de regalo') + '</li><li>El plan que te conviene</li></ul></div>' +
      '<form class="dg-card dg-form" novalidate>' +
      '<ol class="dg-pasos" aria-label="Pasos"><li data-p="1">Tu marca</li><li data-p="2">Tu negocio</li><li data-p="3">Fotos</li></ol>' +
      '<fieldset class="dg-paso" data-paso="1"><legend>¿Dónde te encontramos?</legend>' +
        '<label>Tu Instagram<input name="instagram" maxlength="120" placeholder="@tunegocio" autocomplete="off" autocapitalize="none"></label>' +
        '<label>Tu web <small>(si tenés)</small><input name="web" maxlength="300" inputmode="url" placeholder="tunegocio.com.ar" autocomplete="off" autocapitalize="none"></label>' +
        '<p class="dg-ayuda">Con al menos uno de los dos alcanza.</p></fieldset>' +
      '<fieldset class="dg-paso" data-paso="2" hidden><legend>Contanos de tu negocio</legend>' +
        '<label>¿A qué se dedica? *<input name="rubro" maxlength="80" placeholder="Ej: panadería, estética, ropa"></label>' +
        '<p class="dg-sub">¿Qué te cuesta más hoy? *</p><div class="dg-chips">' + DOLORES.map(function (d) { return '<label><input type="radio" name="dolor" value="' + esc(d[0]) + '"><span>' + esc(d[1]) + '</span></label>'; }).join('') + '</div>' +
        '<label>Algo más <small>(opcional)</small><input name="detalle" maxlength="300" placeholder="Ej: vendo por mensaje privado y me lleva mucho tiempo"></label></fieldset>' +
      '<fieldset class="dg-paso" data-paso="3" hidden><legend>Sumá fotos <small>(opcional)</small></legend>' +
        '<p class="dg-ayuda">Si querés, sumá hasta 3 fotos de referencia: una captura de tu perfil de Instagram, tus productos, tu logo, tu local o lo que quieras que veamos. Con una captura de tu perfil también analizamos tu cuenta. Si no, seguí sin fotos.</p>' +
        '<label class="dg-subir"><input type="file" accept="image/*" multiple><span>+ Subir fotos</span></label><div class="dg-previas"></div></fieldset>' +
      '<p class="dg-aviso" role="status"></p>' +
      '<div class="dg-botones"><button type="button" class="boton dg-atras" hidden>← Atrás</button><button type="submit" class="boton lleno dg-seguir">Siguiente</button></div>' +
      '<p class="dg-legal">No guardamos estos datos: los usamos solo para armar tu diagnóstico. <a href="privacidad.html">Privacidad</a></p>' +
      '</form>';
    var f = raiz.querySelector('form');
    f.instagram.value = datos.instagram; f.web.value = datos.web; f.rubro.value = datos.rubro; f.detalle.value = datos.detalle;
    if (datos.dolor) { var r = f.querySelector('input[name=dolor][value="' + datos.dolor + '"]'); if (r) r.checked = true; }
    mostrarPaso(f, paso);
    pintarPrevias(f);
    f.addEventListener('submit', function (e) { e.preventDefault(); seguir(f); });
    f.querySelector('.dg-atras').addEventListener('click', function () { leer(f); mostrarPaso(f, paso - 1); });
    f.querySelector('input[type=file]').addEventListener('change', function (e) { sumarCapturas(f, e.target.files); e.target.value = ''; });
    f.querySelector('.dg-previas').addEventListener('click', function (e) { var b = e.target.closest('[data-quitar]'); if (b) { datos.capturas.splice(+b.getAttribute('data-quitar'), 1); pintarPrevias(f); } });
  }
  function leer(f) {
    datos.instagram = f.instagram.value.trim(); datos.web = f.web.value.trim(); datos.rubro = f.rubro.value.trim(); datos.detalle = f.detalle.value.trim();
    datos.dolor = (f.querySelector('input[name=dolor]:checked') || {}).value || '';
  }
  function mostrarPaso(f, n) {
    paso = n;
    [].forEach.call(f.querySelectorAll('.dg-paso'), function (x) { x.hidden = +x.getAttribute('data-paso') !== n; });
    [].forEach.call(f.querySelectorAll('.dg-pasos li'), function (x) { var p = +x.getAttribute('data-p'); x.className = p < n ? 'hecho' : p === n ? 'activo' : ''; });
    f.querySelector('.dg-atras').hidden = n === 1;
    f.querySelector('.dg-seguir').innerHTML = n === 3 ? 'Analizar mi marca' : 'Siguiente';
    f.querySelector('.dg-aviso').textContent = '';
    var primero = f.querySelector('.dg-paso[data-paso="' + n + '"] input'); if (primero && n !== 3) primero.focus({ preventScroll: true });
  }
  function seguir(f) {
    leer(f);
    var aviso = f.querySelector('.dg-aviso');
    if (paso === 1) { if (!datos.instagram && !datos.web) { aviso.textContent = 'Dejanos tu Instagram o tu web para poder analizarla.'; return; } mostrarPaso(f, 2); return; }
    if (paso === 2) {
      if (!datos.rubro) { aviso.textContent = 'Contanos a qué se dedica tu negocio.'; f.rubro.focus(); return; }
      if (!datos.dolor) { aviso.textContent = 'Elegí qué te cuesta más hoy.'; return; }
      mostrarPaso(f, 3); return;
    }
    analizar();
  }

  /* capturas: se achican a 1280 px en JPEG para que viajen livianas */
  function achicar(archivo) {
    return new Promise(function (listo, falla) {
      if (!/^image\//.test(archivo.type)) { falla(new Error('Subí imágenes (fotos o capturas).')); return; }
      var img = new Image(), url = URL.createObjectURL(archivo);
      img.onload = function () {
        var max = 1280, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        listo(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = function () { URL.revokeObjectURL(url); falla(new Error('No pudimos leer esa imagen.')); };
      img.src = url;
    });
  }
  function sumarCapturas(f, lista) {
    var aviso = f.querySelector('.dg-aviso'), nuevos = [].slice.call(lista, 0, 3 - datos.capturas.length);
    if (!nuevos.length) { aviso.textContent = 'Con 3 fotos alcanza.'; return; }
    Promise.all(nuevos.map(achicar)).then(function (r) { datos.capturas = datos.capturas.concat(r).slice(0, 3); aviso.textContent = ''; pintarPrevias(f); })
      .catch(function (e) { aviso.textContent = e.message; });
  }
  function pintarPrevias(f) {
    var cont = f.querySelector('.dg-previas');
    cont.innerHTML = datos.capturas.map(function (c, i) { return '<figure><img src="' + c + '" alt="Foto ' + (i + 1) + '"><button type="button" data-quitar="' + i + '" aria-label="Quitar foto">×</button></figure>'; }).join('');
    f.querySelector('.dg-subir').hidden = datos.capturas.length >= 3;
  }

  /* ---------- 2. La carga: anillo de 0 a 100 y el creativo que se arma ---------- */
  var MENSAJES = [
    [0, 'Conectando con tu marca'],
    [10, 'Leyendo tu Instagram'],
    [26, 'Revisando tu web en el celular'],
    [42, 'Pensando mejoras para tu rubro'],
    [58, 'Eligiendo tu paleta de colores'],
    [72, 'Escribiendo tu eslogan'],
    [84, 'Diseñando tus publicaciones'],
    [96, 'Últimos detalles']
  ];
  var MSG = MENSAJES;
  function prepararMensajes() {
    MSG = MENSAJES.filter(function (m) { return (m[0] !== 10 || datos.instagram) && (m[0] !== 26 || datos.web); })
      .map(function (m) { return m[0] === 10 && datos.capturas.length ? [10, 'Mirando tus fotos'] : m; });
  }
  function pintarCarga() {
    var nombre = arroba() || datos.rubro;
    prepararMensajes();
    raiz.innerHTML = '<div class="dg-carga' + (NUEVO ? ' con-lupa' : '') + '" aria-live="polite">' + (NUEVO ? '<div class="dg-lupa" aria-hidden="true">' + nodoVid('lupa') + '</div>' : '') +
      '<div class="dg-anillo"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="dg-pista" cx="60" cy="60" r="52"/><circle class="dg-progreso" cx="60" cy="60" r="52"/></svg><div class="dg-centro">' + NODO + '<b class="dg-pct">0%</b></div></div>' +
      '<p class="dg-estado">Conectando con tu marca</p><ul class="dg-lista"></ul>' +
      '</div>' +
      '<div class="dg-celu" aria-hidden="true"><div class="dg-pantalla">' +
        '<div class="dg-perfil"><span class="dg-avatar"></span><div><b>' + esc(nombre || 'tu marca') + '</b><small>' + esc(datos.rubro) + '</small></div></div>' +
        '<p class="dg-esl dg-vacio"><span></span></p>' +
        '<div class="dg-pal"><i></i><i></i><i></i></div>' +
        '<div class="dg-grilla"><figure></figure><figure></figure><figure></figure></div>' +
        (datos.capturas.length ? '<div class="dg-escaneo">' + datos.capturas.map(function (c) { return '<figure><img src="' + c + '" alt=""><i></i></figure>'; }).join('') + '</div>' : '') +
      '</div></div>';
    raiz.classList.add('cargando');
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' });
  }
  function ponerPct(p) {
    var c = raiz.querySelector('.dg-progreso'), t = raiz.querySelector('.dg-pct');
    if (!c) return;
    var largo = 2 * Math.PI * 52;
    c.style.strokeDasharray = largo; c.style.strokeDashoffset = largo * (1 - p / 100);
    t.textContent = Math.round(p) + '%';
    var M = MSG, actual = M.filter(function (m) { return p >= m[0]; }).pop();
    var est = raiz.querySelector('.dg-estado');
    if (actual && est.textContent !== actual[1]) {
      var lista = raiz.querySelector('.dg-lista');
      if (est.textContent && est.dataset.hecho !== est.textContent) { lista.insertAdjacentHTML('beforeend', '<li>✓ ' + esc(est.textContent) + '</li>'); est.dataset.hecho = est.textContent; }
      est.textContent = actual[1];
    }
    raiz.querySelector('.dg-pal').classList.toggle('vivo', p >= 58);
    raiz.querySelector('.dg-esl').classList.toggle('vivo', p >= 72);
    raiz.querySelector('.dg-grilla').classList.toggle('vivo', p >= 84);
  }
  function analizar() {
    medir('diagnostico_pedido', datos.dolor);
    pintarCarga();
    var p = 0, inicio = Date.now(), MIN = 9000, listo = null, fallo = null, cerrar;
    var pedido = fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) throw new Error(d.error || 'No se pudo armar el diagnóstico.'); return d; }); })
      .then(function (d) { listo = d; }, function (e) { fallo = e; });
    var reloj = setInterval(function () {
      var t = Date.now() - inicio;
      var meta = listo || fallo ? 100 : Math.min(92, 92 * (1 - Math.exp(-t / 6500)));
      if (listo && t < MIN) meta = Math.min(meta, 100 * t / MIN);
      p += (meta - p) * (listo ? 0.12 : 0.08);
      if (fallo) { clearInterval(reloj); error(fallo); return; }
      if (listo && p > 88 && !cerrar) { cerrar = true; armarCreativo(listo); }
      ponerPct(p);
      if (listo && p >= 99.5) { clearInterval(reloj); ponerPct(100); setTimeout(function () { resultado(listo); }, reducido ? 0 : 900); }
    }, 60);
    return pedido;
  }
  /* el creativo real entra al celular: colores, eslogan letra por letra y cada post */
  function armarCreativo(d) {
    var C = d.creativo; if (!C) return;
    var pal = raiz.querySelectorAll('.dg-pal i');
    C.colores.forEach(function (c, i) { if (pal[i]) pal[i].style.background = c; });
    var av = raiz.querySelector('.dg-avatar'); if (av) av.style.background = 'linear-gradient(135deg,' + C.colores[0] + ',' + C.colores[1] + ')';
    var esl = raiz.querySelector('.dg-esl span'), txt = C.eslogan || '', k = 0;
    raiz.querySelector('.dg-esl').classList.remove('dg-vacio');
    (function tipear() { if (!esl) return; esl.textContent = txt.slice(0, ++k); if (k < txt.length) setTimeout(tipear, reducido ? 0 : 28); })();
    var figs = raiz.querySelectorAll('.dg-grilla figure');
    C.posts.forEach(function (p, i) {
      setTimeout(function () {
        var f = figs[i]; if (!f) return; var col = C.colores[i % 3];
        f.style.background = col; f.className = 'lleno' + (claro(col) ? ' claro' : '');
        f.innerHTML = '<b>' + esc(p.titulo) + '</b>';
      }, reducido ? 0 : 350 + i * 420);
    });
  }
  function error(e) {
    raiz.classList.remove('cargando');
    pintarFormulario();
    var a = raiz.querySelector('.dg-aviso'); if (a) a.textContent = e.message || 'No se pudo armar el diagnóstico. Probá de nuevo o escribinos.';
  }

  /* ---------- 3. Resultado ---------- */
  function anilloPuntaje(n) {
    var col = n >= 70 ? '#2f7d4a' : n >= 45 ? '#e0a100' : '#ff2e7e';
    return '<div class="dg-puntaje" style="--n:' + n + ';--col:' + col + '"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="dg-pista" cx="60" cy="60" r="52"/><circle class="dg-progreso" cx="60" cy="60" r="52"/></svg><div><b>' + n + '</b><small>de 100</small></div></div>';
  }
  /* ---------- resultado del rediseño (?nuevo): por pasos y con el post de regalo listo para publicar ---------- */
  function lineas(ctx, t, ancho) {
    var pal = String(t || '').split(' '), out = [], l = '';
    pal.forEach(function (w) { var prueba = l ? l + ' ' + w : w; if (ctx.measureText(prueba).width > ancho && l) { out.push(l); l = w; } else l = prueba; });
    if (l) out.push(l);
    return out;
  }
  /* ---------- Post de regalo: 3 diseños con la paleta de la marca ---------- */
  function hexRgb(h) { var n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function luz(h) { var c = hexRgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function satur(h) { var c = hexRgb(h), mx = Math.max.apply(null, c), mn = Math.min.apply(null, c); return mx ? (mx - mn) / mx : 0; }
  function rgba(h, a) { var c = hexRgb(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function roles(colores) {
    var l = (colores || []).filter(function (c) { return /^#[0-9a-f]{6}$/i.test(c); });
    if (l.length < 3) l = ['#0f3d2e', '#ff2e7e', '#f4f3ee'];
    var porLuz = l.slice().sort(function (a, b) { return luz(a) - luz(b); });
    var oscuro = porLuz[0], claro = porLuz[porLuz.length - 1];
    if (luz(oscuro) > 0.18) oscuro = '#14201b';
    if (luz(claro) < 0.6) claro = '#f6f4ee';
    var resto = l.filter(function (c) { return c !== porLuz[0] && c !== porLuz[porLuz.length - 1]; });
    var acento = (resto.length ? resto : l).slice().sort(function (a, b) { return satur(b) - satur(a); })[0];
    if (satur(acento) < 0.25) acento = l.slice().sort(function (a, b) { return satur(b) - satur(a); })[0];
    return { oscuro: oscuro, claro: claro, acento: acento, sobreAcento: luz(acento) > 0.45 ? oscuro : '#ffffff' };
  }
  function cubrir(c, foto, x, y, w, h) {
    var r = Math.max(w / foto.width, h / foto.height), fw = foto.width * r, fh = foto.height * r;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(foto, x + (w - fw) / 2, y + (h - fh) / 2, fw, fh); c.restore();
  }
  function sinFoto(c, R, x, y, w, h) {
    var g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, R.acento); g.addColorStop(1, R.oscuro); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = rgba(R.claro, 0.18); for (var i = 0; i < 5; i++) { c.beginPath(); c.arc(x + w * (0.2 + i * 0.17), y + h * (0.3 + (i % 2) * 0.35), 60 + i * 30, 0, 7); c.fill(); }
  }
  /* escribe líneas achicando la letra hasta que entren */
  function bloqueTexto(c, texto, peso, tam, min, ancho, maxL) {
    var t = tam, l;
    do { c.font = peso + ' ' + t + 'px "DM Sans", system-ui, sans-serif'; l = lineas(c, texto, ancho); t -= 4; } while (l.length > maxL && t >= min);
    return { lineas: l.slice(0, maxL), tam: t + 4 };
  }
  function pastilla(c, txt, x, y, fondo, color, tam, alinearDer) {
    c.font = '700 ' + tam + 'px "DM Sans", system-ui, sans-serif';
    var w = c.measureText(txt).width + tam * 1.5, h = tam * 2;
    if (alinearDer) x -= w;
    c.fillStyle = fondo; redondo(c, x, y, w, h, h / 2); c.fill();
    c.fillStyle = color; c.textBaseline = 'middle'; c.fillText(txt, x + tam * 0.75, y + h / 2 + 1); c.textBaseline = 'alphabetic';
    return w;
  }
  function sticker(c, txt, cx, cy, r, R) {
    c.save(); c.translate(cx, cy); c.rotate(-0.21);
    c.fillStyle = R.acento; c.beginPath(); var n = 16;
    for (var i = 0; i < n * 2; i++) { var a = i * Math.PI / n, rr = i % 2 ? r * 0.9 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill();
    c.strokeStyle = rgba(R.sobreAcento, 0.5); c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.arc(0, 0, r * 0.74, 0, 7); c.stroke(); c.setLineDash([]);
    var b = bloqueTexto(c, txt, '800', 40, 18, r * 1.15, 2); c.fillStyle = R.sobreAcento; c.textAlign = 'center';
    b.lineas.forEach(function (l, i) { c.fillText(l, 0, (i - (b.lineas.length - 1) / 2) * b.tam * 1.05 + b.tam * 0.35); });
    c.textAlign = 'left'; c.restore();
  }
  function componerPost(lienzo, foto, P, colores, firma, diseno) {
    var W = 1080, H = 1350, c = lienzo.getContext('2d'), R = roles(colores);
    lienzo.width = W; lienzo.height = H;
    var cta = (P.cta || 'Escribinos por DM') + '  →', etiqueta = P.etiqueta || 'NUEVO';
    if (diseno === 1) {
      /* Foto completa con degradé del color de la marca */
      if (foto) cubrir(c, foto, 0, 0, W, H); else sinFoto(c, R, 0, 0, W, H);
      var g = c.createLinearGradient(0, H * 0.35, 0, H); g.addColorStop(0, rgba(R.oscuro, 0)); g.addColorStop(0.5, rgba(R.oscuro, 0.72)); g.addColorStop(1, rgba(R.oscuro, 0.96));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      pastilla(c, firma, 60, 60, 'rgba(255,255,255,.9)', R.oscuro, 32);
      pastilla(c, etiqueta, W - 60, 60, R.acento, R.sobreAcento, 32, true);
      var t = bloqueTexto(c, P.titulo, '800', 104, 64, W - 140, 3), b = P.bajada ? bloqueTexto(c, P.bajada, '400', 44, 32, W - 140, 2) : { lineas: [], tam: 0 };
      var y = H - 170 - b.lineas.length * b.tam * 1.25 - 30 - (t.lineas.length - 1) * t.tam * 1.02;
      c.fillStyle = R.acento; redondo(c, 70, y - t.tam - 34, 120, 14, 7); c.fill();
      c.fillStyle = '#ffffff'; c.font = '800 ' + t.tam + 'px "DM Sans", system-ui, sans-serif';
      t.lineas.forEach(function (l, i) { c.fillText(l, 70, y + i * t.tam * 1.02); });
      y += (t.lineas.length - 1) * t.tam * 1.02 + 30 + b.tam;
      c.fillStyle = 'rgba(255,255,255,.88)'; c.font = '400 ' + b.tam + 'px "DM Sans", system-ui, sans-serif';
      b.lineas.forEach(function (l, i) { c.fillText(l, 70, y + i * b.tam * 1.25); });
      pastilla(c, cta, 70, H - 140, R.acento, R.sobreAcento, 36);
      return;
    }
    if (diseno === 2) {
      /* Partido: foto arriba y bloque claro con el título */
      var corte = 760;
      c.fillStyle = R.claro; c.fillRect(0, 0, W, H);
      if (foto) cubrir(c, foto, 0, 0, W, corte); else sinFoto(c, R, 0, 0, W, corte);
      c.fillStyle = R.claro; c.beginPath(); c.moveTo(0, corte); for (var x = 0; x <= W; x += 20) c.lineTo(x, corte - 18 + Math.sin(x / 70) * 14); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      pastilla(c, firma, 60, 60, 'rgba(255,255,255,.9)', R.oscuro, 32);
      sticker(c, etiqueta, W - 170, corte - 40, 118, R);
      var t2 = bloqueTexto(c, P.titulo, '800', 92, 60, W - 140, 2), y2 = corte + 70 + t2.tam * 0.8;
      c.fillStyle = R.oscuro; c.font = '800 ' + t2.tam + 'px "DM Sans", system-ui, sans-serif';
      t2.lineas.forEach(function (l, i) { c.fillText(l, 70, y2 + i * t2.tam * 1.04); });
      var fin = y2 + (t2.lineas.length - 1) * t2.tam * 1.04;
      var ul = c.measureText(t2.lineas[t2.lineas.length - 1] || '').width;
      c.strokeStyle = R.acento; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); for (var u = 0; u <= ul; u += 10) c.lineTo(70 + u, fin + 26 + Math.sin(u / 22) * 5); c.stroke();
      if (P.bajada) { var b2 = bloqueTexto(c, P.bajada, '400', 40, 30, W - 140, 2); c.fillStyle = rgba(R.oscuro, 0.78); b2.lineas.forEach(function (l, i) { c.fillText(l, 70, fin + 100 + i * b2.tam * 1.25); }); }
      pastilla(c, cta, 70, H - 130, R.oscuro, '#ffffff', 34);
      return;
    }
    /* 0 · Tarjeta: fondo de la marca, foto enmarcada, sticker y botón */
    c.fillStyle = R.oscuro; c.fillRect(0, 0, W, H);
    c.fillStyle = rgba(R.acento, 0.9); c.beginPath(); c.arc(W + 30, -40, 330, 0, 7); c.fill();
    c.strokeStyle = rgba(R.claro, 0.25); c.lineWidth = 3; c.beginPath(); c.arc(-60, H - 120, 260, 0, 7); c.stroke();
    c.fillStyle = rgba(R.claro, 0.22); for (var i = 0; i < 5; i++) for (var j = 0; j < 3; j++) { c.beginPath(); c.arc(W - 220 + i * 34, H - 110 + j * 30, 4, 0, 7); c.fill(); }
    c.save(); redondo(c, 60, 60, W - 120, 740, 44); c.clip();
    if (foto) cubrir(c, foto, 60, 60, W - 120, 740); else sinFoto(c, R, 60, 60, W - 120, 740);
    c.restore();
    pastilla(c, firma, 96, 96, 'rgba(255,255,255,.92)', R.oscuro, 30);
    sticker(c, etiqueta, W - 175, 790, 112, R);
    var t0 = bloqueTexto(c, P.titulo, '800', 88, 56, W - 300, 3), y0 = 870 + t0.tam * 0.8;
    c.fillStyle = '#ffffff'; c.font = '800 ' + t0.tam + 'px "DM Sans", system-ui, sans-serif';
    t0.lineas.forEach(function (l, i) { c.fillText(l, 70, y0 + i * t0.tam * 1.04); });
    var f0 = y0 + (t0.lineas.length - 1) * t0.tam * 1.04;
    if (P.bajada) { var b0 = bloqueTexto(c, P.bajada, '400', 38, 28, W - 140, 2); c.fillStyle = 'rgba(255,255,255,.8)'; b0.lineas.forEach(function (l, i) { if (f0 + 64 + i * b0.tam * 1.25 < H - 160) c.fillText(l, 70, f0 + 64 + i * b0.tam * 1.25); }); }
    pastilla(c, cta, 70, H - 132, R.acento, R.sobreAcento, 34);
  }
  function redondo(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function armarPostRegalo(C, firma) {
    var caja = raiz.querySelector('.dgr-post'), lienzo = caja && caja.querySelector('canvas');
    if (!lienzo) return;
    var P = C.publicacion || { titulo: C.posts[0].titulo, bajada: C.posts[0].texto, copy: '', escena: '' };
    var fuentes = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('700 96px "DM Sans"'), document.fonts.load('400 42px "DM Sans"')]).catch(function () {}) : Promise.resolve();
    var diseno = 0, fotoActual = null;
    var dibujar = function () { componerPost(lienzo, fotoActual, P, C.colores, firma, diseno); };
    var listo = function (foto, origen) {
      fotoActual = foto;
      fuentes.then(function () {
        dibujar();
        caja.classList.remove('creando'); caja.classList.add('lista');
        medir('diagnostico_post', origen || (foto ? 'con_foto' : 'sin_foto'));
      });
    };
    var otro = caja.querySelector('.dgr-otro');
    if (otro) otro.addEventListener('click', function () { diseno = (diseno + 1) % 3; dibujar(); otro.textContent = 'Otro diseño (' + (diseno + 1) + ' de 3)'; });
    var credito = caja.querySelector('.dgr-credito');
    if (!P.escena) { listo(null); }
    else {
    var ctl = window.AbortController ? new AbortController() : null, corte = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    fetch('/api/creativo-imagen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ escena: P.escena, busqueda: P.busqueda || '', colores: C.colores }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        clearTimeout(corte);
        if (!j || !j.imagen) { listo(null); return; }
        if (j.credito && j.credito.autor && credito) { credito.innerHTML = 'Foto de <a href="' + esc(j.credito.url) + '" target="_blank" rel="noopener">' + esc(j.credito.autor) + '</a> en <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a> (uso libre).'; credito.hidden = false; }
        var im = new Image(); im.onload = function () { listo(im, j.fuente || 'ia'); }; im.onerror = function () { listo(null); }; im.src = j.imagen;
      }, function () { clearTimeout(corte); listo(null); });
    }
    caja.querySelector('.dgr-bajar').addEventListener('click', function () {
      lienzo.toBlob(function (b) {
        if (!b) return;
        var nombreArchivo = 'post-' + (firma || 'nodenda').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() + '.jpg';
        var archivo = window.File ? new File([b], nombreArchivo, { type: 'image/jpeg' }) : null;
        medir('diagnostico_post_bajar', '');
        if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) { navigator.share({ files: [archivo], text: P.copy }).catch(function () {}); return; }
        var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombreArchivo; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }, 'image/jpeg', 0.92);
    });
    caja.querySelector('.dgr-copiar').addEventListener('click', function (e) {
      var b = e.currentTarget, ok = function () { b.textContent = '¡Texto copiado!'; setTimeout(function () { b.textContent = 'Copiar el texto'; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText(P.copy).then(ok, function () {}); else { var t = caja.querySelector('.dgr-copy'); var rg = document.createRange(); rg.selectNodeContents(t); var sl = getSelection(); sl.removeAllRanges(); sl.addRange(rg); document.execCommand('copy'); ok(); }
      medir('diagnostico_post_copiar', '');
    });
  }
  function resultadoNuevo(d, msg) {
    var R = d.recomendacion, C = d.creativo, I = d.instagramAnalisis, nombre = arroba() || datos.rubro;
    var P = C.publicacion || { titulo: C.posts[0].titulo, bajada: C.posts[0].texto, copy: '' };
    var paso = function (n, t, sub) { return '<header class="dgr-cab"><span class="dgr-n">' + n + '</span><div><h2>' + t + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div></header>'; };
    var vistos = [];
    if (I) {
      if (I.seguidores || I.publicaciones) vistos.push('<li class="dato"><b>Instagram</b>' + (I.seguidores ? esc(I.seguidores) + ' seguidores' : '') + (I.seguidores && I.publicaciones ? ' · ' : '') + (I.publicaciones ? esc(I.publicaciones) + ' publicaciones' : '') + '</li>');
      if (I.interaccion != null) vistos.push('<li><b>Interacción</b>' + esc(String(I.interaccion).replace('.', ',')) + '% por publicación' + (I.diasDesdeUltima != null ? ' · última hace ' + esc(String(I.diasDesdeUltima)) + ' días' : '') + '</li>');
      if (I.bio) vistos.push('<li><b>Bio</b>' + esc(I.bio) + '</li>');
      if (I.estilo) vistos.push('<li><b>Estilo</b>' + esc(I.estilo) + '</li>');
      (I.puntos || []).forEach(function (x) { vistos.push('<li class="mal">' + esc(x) + '</li>'); });
    }
    d.chequeo.forEach(function (c) { vistos.push('<li class="' + (c.ok ? 'ok' : 'mal') + '">' + esc(c.t) + '</li>'); });
    raiz.innerHTML =
      '<div class="dgr">' +
      '<div class="dgr-hola"><img class="dg-festeja" src="img/nodo/nodo-festeja.webp" alt="" aria-hidden="true"><div><p class="dg-rotulo"><span>Listo' + (nombre ? ' · ' + esc(nombre) : '') + '</span></p><h1>' + esc(d.resumen || 'Esto es lo que vemos para tu marca') + '</h1></div></div>' +
      '<nav class="dgr-indice" aria-label="Partes del diagnóstico"><a href="#dgr-1">1 · Puntaje</a><a href="#dgr-2">2 · Tu post</a><a href="#dgr-3">3 · Qué vimos</a><a href="#dgr-4">4 · Mejoras</a><a href="#dgr-5">5 · Tu plan</a></nav>' +
      '<section class="dgr-bloque" id="dgr-1">' + paso('1', 'Tu puntaje', 'Qué tan lista está tu presencia digital para vender.') + '<div class="dgr-puntaje">' + anilloPuntaje(d.puntaje) + '<p>' + (d.puntaje >= 70 ? 'Vas muy bien. Con unos ajustes podés vender más.' : d.puntaje >= 45 ? 'Tenés una base, pero hay cosas que te están haciendo perder clientes.' : 'Hoy tu marca no está mostrando todo lo que vale. Hay mucho para ganar.') + '</p></div></section>' +
      '<section class="dgr-bloque dgr-regalo" id="dgr-2">' + paso('2', 'Tu post de regalo, listo para publicar', 'Lo creamos con los colores de tu marca. Descargalo y copiá el texto para la descripción.') +
        '<div class="dgr-post creando"><div class="dgr-lienzo"><canvas width="1080" height="1350" role="img" aria-label="Post para Instagram: ' + esc(P.titulo) + '"></canvas><div class="dgr-creando" aria-live="polite"><span></span>Nodo está creando tu imagen…</div></div>' +
        '<div class="dgr-texto"><p class="dgr-mono">Texto para la descripción</p><p class="dgr-copy">' + esc(P.copy).replace(/\n/g, '<br>') + '</p>' +
        '<div class="dgr-acc"><button type="button" class="boton lleno dgr-bajar">Descargar imagen</button><button type="button" class="boton dgr-copiar">Copiar el texto</button><button type="button" class="boton dgr-otro">Otro diseño (1 de 3)</button></div>' +
        '<p class="dgr-credito" hidden></p>' +
        '<div class="dgr-paleta" aria-label="Tu paleta">' + C.colores.map(function (c) { return '<span style="background:' + c + '" title="' + c + '"></span>'; }).join('') + '<small>Tu paleta</small></div></div></div>' +
        '<details class="dgr-mas"><summary>2 ideas más para publicar</summary><ul>' + C.posts.slice(1).map(function (p) { return '<li><b>' + esc(p.titulo) + '</b> ' + esc(p.texto) + '</li>'; }).join('') + '</ul></details></section>' +
      (vistos.length || arroba() ? '<section class="dgr-bloque" id="dgr-3">' + paso('3', 'Qué vimos', (d.web ? 'Revisamos tu web' : '') + (d.web && arroba() ? ' y ' : '') + (arroba() ? (I ? 'leímos tu Instagram' : 'tomamos tu Instagram') : '') + '.') +
        '<ul class="dgr-vistos">' + vistos.join('') + '</ul>' + (!I && arroba() ? '<p class="dgr-nota">' + (d.instagramEncontrado === false ? 'No encontramos @' + esc(arroba().replace(/^@/, '')) + ' como cuenta de empresa o creador. ' : '') + 'Para leer tu Instagram por dentro sumá una captura de tu perfil. <button type="button" class="enlace dg-rehacer">Repetir con una captura</button></p>' : '') + '</section>' : '') +
      '<section class="dgr-bloque" id="dgr-4">' + paso(vistos.length || arroba() ? '4' : '3', '3 mejoras para empezar hoy', 'Las podés hacer vos, sin contratar nada.') + '<ol class="dgr-mejoras">' + d.mejoras.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="dgr-bloque dgr-plan" id="dgr-5">' + paso(vistos.length || arroba() ? '5' : '4', 'El plan que te recomendamos', R.porque ? esc(R.porque) : 'Es el que mejor resuelve lo que nos contaste.') +
        '<div class="dgr-plan-caja"><div><p class="dgr-mono">' + esc(R.servicioNombre) + '</p><h3>' + esc(R.planNombre) + (R.adicional ? ' <i>+</i> ' + esc(R.adicionalNombre) : '') + '</h3><p class="dg-total"><b>' + pesos(R.total) + '</b><small>ARS · precio cerrado · pago único</small></p><p class="dgr-mono">' + (R.servicio === 'redes' ? 'Pago total por adelantado, por transferencia' : '50% para empezar y 50% al terminar, por transferencia') + '</p></div>' +
        '<div class="dg-botones"><button type="button" class="boton lleno" data-diag-plan="' + esc(R.servicio + ':' + R.plan + ':' + (R.adicional || '')) + '">Elegir este plan</button>' +
        '<a class="boton" href="' + esc(wa(msg)) + '" target="_blank" rel="noopener" data-ev="diagnostico_whatsapp" data-sv="' + esc(R.servicio) + '">Consultar por WhatsApp</a></div></div>' +
        '<p class="dg-legal"><button type="button" class="enlace dg-rehacer">Hacer otro diagnóstico</button></p></section>' +
      '</div>' +
      '<div class="dgr-fijo"><span><b>' + esc(R.planNombre) + '</b> ' + pesos(R.total) + '</span><button type="button" class="boton lleno" data-diag-plan="' + esc(R.servicio + ':' + R.plan + ':' + (R.adicional || '')) + '">Lo quiero</button></div>';
    armarPostRegalo(C, arroba() || (datos.rubro ? datos.rubro : 'tu marca'));
  }
  function resultado(d) {
    medir('diagnostico_listo', d.recomendacion.servicio + ':' + d.recomendacion.plan);
    raiz.classList.remove('cargando');
    var R = d.recomendacion, C = d.creativo, I = d.instagramAnalisis, nombre = arroba() || datos.rubro;
    var msg = [((D.ofertas && D.ofertas.mensajeWa) || {}).saludo || 'Hola, Nodenda.', '', 'Hice el diagnóstico gratis en la web' + (arroba() ? ' (Instagram: ' + arroba() + ')' : '') + (d.web ? ' (web: ' + d.web + ')' : '') + '. Mi puntaje: ' + d.puntaje + '/100.',
      'Me recomendaron: ' + R.servicioNombre + ' · ' + R.planNombre + ' — ' + pesos(R.precio) + (R.adicional ? ' + ' + R.adicionalNombre + ' — ' + pesos(R.precioAdicional) : '') + '.', 'Total estimado: ' + pesos(R.total) + '.', '', 'Me gustaría recibir más información para comenzar.'].join('\n');
    if (NUEVO) {
      resultadoNuevo(d, msg);
    } else raiz.innerHTML =
      '<div class="dg-res-cab">' + anilloPuntaje(d.puntaje) + '<div><p class="dg-rotulo">' + NODO + '<span>Tu diagnóstico' + (nombre ? ' · ' + esc(nombre) : '') + '</span></p><h1>' + esc(d.resumen || 'Esto es lo que vemos para tu marca') + '</h1>' +
        '<p class="dg-bajada">Tu presencia digital está en <b>' + d.puntaje + ' de 100</b>. Abajo tenés qué mejorar, tu creativo de regalo y el plan que te recomendamos.</p></div></div>' +
      '<div class="dg-res-grid">' +
      (I ? '<section class="dg-card"><h2>Tu Instagram</h2>' + (I.seguidores || I.publicaciones ? '<p class="dg-datos">' + (I.seguidores ? '<span><b>' + esc(I.seguidores) + '</b> seguidores</span>' : '') + (I.publicaciones ? '<span><b>' + esc(I.publicaciones) + '</b> publicaciones</span>' : '') + '</p>' : '') +
        (I.bio ? '<p><b>Bio:</b> ' + esc(I.bio) + '</p>' : '') + (I.estilo ? '<p><b>Estilo:</b> ' + esc(I.estilo) + '</p>' : '') + (I.puntos.length ? '<ul class="dg-puntos">' + I.puntos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</section>'
        : (arroba() ? '<section class="dg-card"><h2>Tu Instagram</h2><p>Para leer tu cuenta por dentro necesitamos una captura de tu perfil. <button type="button" class="enlace dg-rehacer">Sumar una captura y repetir</button></p></section>' : '')) +
      (d.chequeo.length ? '<section class="dg-card"><h2>Tu web</h2><ul class="dg-chequeo">' + d.chequeo.map(function (c) { return '<li class="' + (c.ok ? 'ok' : 'mal') + '">' + esc(c.t) + '</li>'; }).join('') + '</ul></section>' : '') +
      '<section class="dg-card"><h2>3 mejoras para empezar hoy</h2><ol class="dg-mejoras">' + d.mejoras.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ol></section>' +
      (C ? '<section class="dg-card dg-regalo"><h2>Tu creativo de regalo</h2>' + (C.eslogan ? '<p class="dg-eslogan">“' + esc(C.eslogan) + '”</p>' : '') +
        '<div class="dg-paleta">' + C.colores.map(function (c) { return '<span style="background:' + c + '"><small>' + c + '</small></span>'; }).join('') + '</div>' +
        '<div class="dg-posts">' + C.posts.map(function (p, i) { var col = C.colores[i % 3]; return '<figure class="' + (claro(col) ? 'claro' : '') + '" style="background:' + col + '"><figcaption>' + esc(nombre || 'tu marca') + '</figcaption><div><b>' + esc(p.titulo) + '</b><span>' + esc(p.texto) + '</span></div></figure>'; }).join('') + '</div>' +
        '<p class="dg-nota">Son ideas para que arranques. Con un pack de contenido las diseñamos con tu marca, listas para publicar.</p></section>' : '') +
      '</div>' +
      '<section class="dg-card dg-reco"><p class="dg-rotulo"><span>Lo que te recomendamos</span></p><h2>' + esc(R.servicioNombre) + ' · ' + esc(R.planNombre) + (R.adicional ? ' <i>+</i> ' + esc(R.adicionalNombre) : '') + '</h2>' +
        (R.porque ? '<p>' + esc(R.porque) + '</p>' : '') + '<p class="dg-total"><b>' + pesos(R.total) + '</b><small>ARS · precio cerrado</small></p>' +
        '<div class="dg-botones"><button type="button" class="boton lleno" data-diag-plan="' + esc(R.servicio + ':' + R.plan + ':' + (R.adicional || '')) + '">Elegir este plan</button>' +
        '<a class="boton" href="' + esc(wa(msg)) + '" target="_blank" rel="noopener" data-ev="diagnostico_whatsapp" data-sv="' + esc(R.servicio) + '">Mandar mi diagnóstico por WhatsApp</a></div>' +
        '<p class="dg-legal">' + (R.servicio === 'redes' ? 'Pago total por adelantado, por transferencia' : '50% para empezar y 50% al terminar, por transferencia') + '. <button type="button" class="enlace dg-rehacer">Hacer otro diagnóstico</button></p></section>';
    var re = raiz.querySelectorAll('.dg-rehacer');
    [].forEach.call(re, function (b) { b.addEventListener('click', function () { paso = 3; pintarFormulario(); window.scrollTo({ top: 0 }); }); });
    requestAnimationFrame(function () { var c = raiz.querySelector('.dg-puntaje'); if (c) c.classList.add('vivo'); });
    window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' });
  }

  pintarFormulario();
})();
/* la cinta de v2 va justo antes del pie (el pie lo agrega sitio.js al final) */
(function () { var c = document.querySelector('.dgv-cinta'), pie = document.querySelector('footer.pie'); if (c && pie) pie.parentNode.insertBefore(c, pie); })();
