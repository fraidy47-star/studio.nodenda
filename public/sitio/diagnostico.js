/* Diagnóstico: el camino de un cliente, dibujado con los datos del perfil */
(function () {
  if (!document.documentElement.classList.contains('con-js') || !document.getElementById('diagnostico')) return;
  var N = window.Nodenda, W = N.sitio, d = document, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), quieto = function () { return mq.matches; }, tope = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var NOMBRE = { ven: 'Te ven', entienden: 'Te entienden', creen: 'Te creen', escriben: 'Te escriben' }, OFERTAS = JSON.parse($('#dg-ofertas').textContent);

  /* ---------- El camino: su ancho es la nota de cada tramo. Los nodos son personas; donde no entran, se van ---------- */
  function Rio(caja, o) {
    var base = d.createElement('canvas'), capa = d.createElement('canvas'), b = base.getContext('2d'), c = capa.getContext('2d'), v = !!o.vertical, w = o.anchos.slice(), meta = w.slice(), cen = [0.125, 0.375, 0.625, 0.875], P = [], An = 0, Al = 0, L = 0, A = 0, HW = 0, a0 = 0, Lu = 1, rf = 0, pul = 0, boca = false, R = 4, dpr = 1, vis = false, raf = 0, ult = 0, sucio = true, dedo = null, fd = 0, yo = {};
    caja.appendChild(base); caja.appendChild(capa); var col = o.colores;
    function suave(x) { x = tope(x, 0, 1); return x * x * (3 - 2 * x); }
    function ancho(s) {
      var x = 1, i, a = -0.02, va = 1, k, ci; for (i = 0; i < 4; i++) { ci = donde(i); if (s <= ci) { k = suave(((s - a) / (ci - a) - 0.12) / 0.72); x = va + (w[i] - va) * k; break; } a = ci; va = w[i]; x = va; }
      if (dedo !== null && fd > 0.01) x += fd * 0.5 * Math.exp(-Math.pow((s - dedo) / 0.07, 2)); return tope(x, 0.09, 1);
    }
    function donde(i) { return Math.min(0.985, (cen[i] * L - a0) / Lu); }
    function en(s) { return a0 + s * Lu; }
    function grueso(s) { var g = ancho(s) * HW + R * 0.7 + 1.5, f = suave((s - 1 + rf * 2.6 / Lu) / (rf * 2.6 / Lu)); return g + (rf * 0.62 - g) * f; }
    function eje(s) { return A / 2 + Math.sin(s * (v ? 7.2 : 5.4) + 0.6) * A * (v ? 0.055 : 0.07); }
    function medir() {
      var x = caja.clientWidth, y = caja.clientHeight; if (!x || !y) return; dpr = Math.min(window.devicePixelRatio || 1, x * y > 260000 ? 1.5 : 2); if (x !== An || y !== Al) [base, capa].forEach(function (q) { q.width = Math.round(x * dpr); q.height = Math.round(y * dpr); }); An = x; Al = y; L = v ? y : x; A = v ? x : y;
      HW = A * (o.medio || 0.36); R = tope(HW * 0.075, 3, 6.5); rf = tope(HW * 0.3, 15, 46); boca = v || (o.boca && innerWidth > 860); a0 = boca ? HW * 0.17 + 3 : 0; Lu = L - a0 - rf * 1.45; var n = Math.round(tope(L * HW / (o.denso || 420), 24, 110)); while (P.length < n) P.push(nace({}, true)); P.length = n; sucio = true; if (quieto()) { for (var i = 0; i < 260; i++) mover(0.033); pinta(); } pedir();
    }
    function nace(p, azar) { p.s = azar ? Math.random() * 1.1 - 0.05 : -0.04 - Math.random() * 0.06; p.u = (Math.random() * 2 - 1) * 0.9; p.v = 0.75 + Math.random() * 0.5; p.r = 0.7 + Math.random() * 0.6; p.f = 0; p.x = 0; p.fase = Math.random() * 6.3; if (azar && Math.abs(p.u) > menor(p.s)) p.u *= menor(p.s); return p; }
    function menor(s) { var m = 1, i; for (i = 0; i < 4; i++) if (s > donde(i) - 0.02) m = Math.min(m, w[i]); return m; }
    function mover(dt) {
      var vel = (o.vel || (v ? 135 : 74)) / Math.max(1, Lu); pul = Math.max(0, pul - dt * 2.6); P.forEach(function (p) {
        if (!p.f) { p.s += vel * p.v * dt; if (p.s > 1) { nace(p); pul = 1; } else if (p.s > 0 && Math.abs(p.u) > ancho(p.s) - 0.02) { p.f = 0.001; p.l = p.u < 0 ? -1 : 1; } }
        else { p.f += dt / 1.25; p.s += vel * p.v * dt * 0.35 * (1 - p.f); p.x += p.l * dt * (A * 0.17 + 14) * (1 - p.f * 0.6); if (p.f >= 1) nace(p); }
      });
    }
    function cuerpo() {
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, An, Al); var paso = Math.max(4, L / 150), T = new Path2D(), s, i, pts = [], n = Math.ceil(L / paso), s0 = boca ? 0 : -0.04; for (i = 0; i <= n; i++) { s = s0 + (1 - s0) * i / n; pts.push([en(s), eje(s), grueso(s)]); }
      for (i = 0; i <= n; i++) { var q = pts[i], x = q[0], y = q[1] - q[2]; if (v) T[i ? 'lineTo' : 'moveTo'](y, x); else T[i ? 'lineTo' : 'moveTo'](x, y); } for (i = n; i >= 0; i--) { q = pts[i]; x = q[0]; y = q[1] + q[2]; if (v) T.lineTo(y, x); else T.lineTo(x, y); } T.closePath();
      var H = o.canto || (v ? 11 : 13); b.fillStyle = col.canto; for (i = H; i > 0; i--) { b.save(); b.translate(v ? i : i * 0.35, v ? i * 0.35 : i); b.fill(T); b.restore(); } b.fillStyle = col.frente; b.fill(T);
      if (boca) { var g0 = grueso(0), cx = eje(0), bo = function (a, z) { b.beginPath(); if (v) b.ellipse(cx, a0, a, z, 0, 0, 6.283); else b.ellipse(a0, cx, z, a, 0, 0, 6.283); b.fill(); }; bo(g0, g0 * 0.17); b.fillStyle = col.canto; bo(g0 - 4, g0 * 0.17 - 2.5); }
    }
    function pinta() {
      if (sucio) { cuerpo(); sucio = false; } c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, An, Al);
      for (var i = 0; i < P.length; i++) {
        var p = P[i], z = eje(p.s) + p.u * HW + p.x, m = en(p.s), r = R * p.r * (p.f ? 1 - p.f * 0.35 : 1), X = v ? z : m, Y = v ? m : z;
        if (!p.f) { c.fillStyle = col.sombra; c.beginPath(); c.arc(X + r * 0.32, Y + r * 0.36, r, 0, 6.283); c.fill(); c.fillStyle = col.nodo; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.fill(); }
        else { c.globalAlpha = 1 - p.f; c.strokeStyle = col.perdido; c.lineWidth = 1.6; c.beginPath(); c.arc(X, Y, r, 0, 6.283); c.stroke(); c.globalAlpha = 1; }
      }
      /* el final del camino es el nodo de la marca: late cada vez que alguien llega */
      var rr = rf * (0.86 + suave(w[3]) * 0.2 + pul * 0.09), fx = L - rf * 1.3, fy = eje(1), QX = v ? fy : fx, QY = v ? fx : fy, hh = Math.max(4, rf * 0.2); c.fillStyle = col.finS || col.sombra; for (i = Math.round(hh); i > 0; i--) { c.beginPath(); c.arc(QX + i, QY + i * 0.8, rr, 0, 6.283); c.fill(); } c.fillStyle = col.fin || col.nodo; c.beginPath(); c.arc(QX, QY, rr, 0, 6.283); c.fill();
    }
    function cuadro(t) {
      raf = 0; if (!vis || !L) return; var dt = Math.min(0.05, ult ? (t - ult) / 1000 : 0.016), k = 1 - Math.exp(-dt / 0.24); ult = t; for (var i = 0; i < 4; i++) if (Math.abs(meta[i] - w[i]) > 0.001) { w[i] += (meta[i] - w[i]) * k; sucio = true; } else w[i] = meta[i];
      var fm = yo.toca ? 1 : 0; if (Math.abs(fm - fd) > 0.004) { fd += (fm - fd) * (1 - Math.exp(-dt / 0.13)); sucio = true; } else if (fd !== fm) { fd = fm; sucio = true; } mover(dt); pinta(); pedir();
    }
    function pedir() { if (!raf && vis && !quieto()) raf = requestAnimationFrame(cuadro); }
    yo.anchos = function (a, ya) { meta = a.map(function (x) { return tope(x, 0.09, 1); }); if (ya || quieto()) { w = meta.slice(); sucio = true; if (L && quieto()) { P.length = 0; medir(); } } pedir(); };
    yo.centros = function (a) { cen = a; sucio = true; pedir(); }; yo.medir = medir; yo.caja = caja;
    if (o.toque !== false) {
      var pon = function (e) { var r = caja.getBoundingClientRect(); dedo = v ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; yo.toca = true; sucio = true; pedir(); }, saca = function () { yo.toca = false; };
      caja.addEventListener('pointerdown', pon); caja.addEventListener('pointermove', pon); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { caja.addEventListener(n, saca); });
    }
    new ResizeObserver(medir).observe(caja); new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; ult = 0; pedir(); }, { rootMargin: '60px' }).observe(caja); medir(); return yo;
  }
  var OSCURO = { frente: '#ffffff', canto: '#c6b2ff', nodo: '#ff3d9e', sombra: '#a01260', perdido: '#ff8cc6' }, CLARO = { frente: '#0d2b21', canto: '#c6b2ff', nodo: '#ff3d9e', sombra: '#8e1258', perdido: '#c80f72' }, LIMA = { frente: '#0d2b21', canto: '#ffffff', nodo: '#c8f23f', sombra: '#5d7d12', perdido: '#0d2b21', fin: '#ff3d9e', finS: '#8e1258' }, LILA = { frente: '#0d2b21', canto: '#ffffff', nodo: '#ff3d9e', sombra: '#8e1258', perdido: '#0d2b21' }, MUESTRA = [0.94, 0.6, 0.42, 0.16];
  var rio = {}; function pon(k, s, o) { if (!rio[k]) rio[k] = Rio($(s), o); return rio[k]; }
  /* cada río se arma recién cuando está por verse */
  [['i', '.dg-rio-i'], ['h', '.dg-rio-h']].forEach(function (x) { new IntersectionObserver(function (e, io) { if (!e[0].isIntersecting) return; io.disconnect(); pon(x[0], x[1], { anchos: MUESTRA, colores: OSCURO, medio: 0.36 }); }, { rootMargin: '50% 0px' }).observe($(x[1])); });

  /* ---------- Pedido ---------- */
  var pag = $('#diagnostico'), por = $('.dg-portada'), res = $('.dg-resultado'), luego = $('.dg-luego'), preg = $('.dg-preguntas'), que = $('.dg-que'), estado = null, turno = 0, corta = null, inp = $('#dg-usuario'), perfil = $('.dg-perfil');
  function limpio(v) { v = String(v || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.|m\.)?instagram\.com\//i, '').replace(/^@+/, '').split(/[/?#\s]/)[0].toLowerCase(); return /^[a-z0-9._]{1,30}$/.test(v) ? v : ''; }
  function falla(f, t) { var e = $('.campo-error', f), i = $('input', f); e.textContent = t; if (t) { i.setAttribute('aria-invalid', 'true'); i.focus({ preventScroll: true }); } else i.removeAttribute('aria-invalid'); }
  $$('.dg-form').forEach(function (f) {
    var i = $('input', f); i.addEventListener('input', function () { if ($('.campo-error', f).textContent) falla(f, ''); var r = f.closest('#inicio') ? rio.i : rio.h, k = Math.min(1, i.value.length / 12); if (r) r.anchos(MUESTRA.map(function (x) { return x + (0.96 - x) * k * 0.7; })); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var u = limpio(i.value), b = $('.boton', f).getBoundingClientRect(); if (!u) { falla(f, i.value.trim() ? 'Ese usuario no es válido. Escribilo como aparece en Instagram, sin espacios.' : 'Escribí tu usuario de Instagram.'); return; }
      falla(f, ''); i.blur(); inp.value = u; if (W.actual() === 'diagnostico') arranca(u); else { estado = 'viene'; W.ir('diagnostico', b.left + b.width / 2, b.top + b.height / 2); estado = null; espera(u); }
    });
  });
  function espera(u) { if (W.actual() === 'diagnostico') arranca(u); else setTimeout(function () { espera(u); }, 40); }
  function vista(k) { por.hidden = k !== 'pide'; res.hidden = k !== 'resultado'; preg.hidden = k !== 'preguntas'; que.hidden = k !== 'pide'; W.avisar(); }
  function reinicia() { turno++; if (corta) corta.abort(); vista('pide'); inp.value = ''; scrollTo(0, 0); $('h1', por).focus({ preventScroll: true }); }
  $$('.dg-otra').forEach(function (b) { b.addEventListener('click', reinicia); }); W.alMostrar(function (id) { if (id !== 'diagnostico' && !por.hidden) return; if (id !== 'diagnostico') { turno++; if (corta) corta.abort(); vista('pide'); } });

  function arranca(u) {
    var yo = ++turno; if (corta) corta.abort(); corta = window.AbortController ? new AbortController() : null; limpiaRes(u); vista('resultado'); scrollTo(0, 0); $('.dg-estado').focus({ preventScroll: true });
    var recibio = false, reloj = setTimeout(function () { if (corta) corta.abort(); }, 75000);
    function linea(t) { if (!t.trim() || yo !== turno) return; var o; try { o = JSON.parse(t); } catch (e) { return; } recibio = true; paso(o, u, yo); }
    fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ usuario: u }), signal: corta ? corta.signal : undefined }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { if (yo !== turno) return; if (r.status === 429 || r.status === 400) { vista('pide'); inp.value = u; falla($('.dg-form', por), j.error || 'Probá de nuevo en un momento.'); } else preguntar('sin-meta', u); });
      if (!r.body || !r.body.getReader) return r.text().then(function (t) { t.split('\n').forEach(linea); });
      var l = r.body.getReader(), dec = new TextDecoder(), resto = ''; return (function lee() { return l.read().then(function (x) { resto += x.value ? dec.decode(x.value, { stream: true }) : ''; var q = resto.split('\n'); resto = q.pop(); q.forEach(linea); if (x.done) { linea(resto); return; } return lee(); }); })();
    }).then(function () { if (yo === turno && !recibio && !res.hidden) preguntar('sin-meta', u); }, function () { if (yo === turno && !d.body.classList.contains('dg-con-nota')) preguntar('sin-meta', u); else if (yo === turno) sinIA(); }).then(function () { clearTimeout(reloj); });
  }
  function paso(o, u, yo) {
    if (o.paso === 'no-encontrado' || o.paso === 'sin-meta') preguntar(o.paso, u);
    else if (o.paso === 'error') { if (d.body.classList.contains('dg-con-nota')) sinIA(); else preguntar('sin-meta', u); }
    else if (o.paso === 'perfil') muestraPerfil(o, yo); else if (o.paso === 'nota') { R = o; R.usuario = u; muestraNota(yo); } else if (o.paso === 'texto') muestraTexto(o);
  }

  /* ---------- El perfil, como lo ve un cliente ---------- */
  var R = null, P = null, pasea = 0, nodo = $('.dg-nodo'), cola = [];
  function limpiaRes(u) {
    R = P = null; clearTimeout(pasea); cola.forEach(clearTimeout); cola = []; d.body.classList.remove('dg-con-nota'); luego.hidden = true; $('.dg-quien').textContent = '@' + u; $('.dg-estado').hidden = false; $('.dg-estado').textContent = 'Leyendo tu perfil'; $('.dg-num').hidden = $('.dg-aclara').hidden = true; $('.dg-resumen').textContent = 'Le pedimos a Instagram lo que ve cualquiera que entra.';
    perfil.hidden = false; $('.dg-mesa').classList.remove('dg-sola'); perfil.className = 'dg-perfil dg-cargando'; $('.dg-usuario').textContent = u; ['.dg-nombre', '.dg-c-pub', '.dg-c-seg', '.dg-bio', '.dg-enlace', '.dg-lee'].forEach(function (s) { $(s, perfil).textContent = ''; }); var im = $('.dg-foto img'); im.removeAttribute('src'); im.hidden = true; $('.dg-foto').dataset.l = u[0].toUpperCase();
    $('.dg-grilla').innerHTML = Array(10).join('<span></span>'); $$('.dg-marca', perfil).forEach(function (m) { m.remove(); }); $('.dg-espera').hidden = false; $('.dg-ia').hidden = true; $('.dg-escrito').hidden = false; nodo.style.opacity = 1; paseo();
  }
  function centro(e) { var a = perfil.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left + Math.min(b.width - 8, Math.max(20, b.width * 0.5)), b.top - a.top + b.height / 2]; }
  function lleva(x, y) { nodo.style.transform = 'translate(' + x + 'px,' + y + 'px)'; }
  function paseo() { /* mientras esperamos, el nodo recorre la tarjeta en el orden en que la mira una persona */
    var l = ['.dg-foto', '.dg-cifras', '.dg-bio', '.dg-enlace', '.dg-grilla span:nth-child(2)', '.dg-grilla span:nth-child(6)', '.dg-grilla span:nth-child(7)'], i = 0; (function va() { var e = $(l[i++ % l.length], perfil); if (e) lleva.apply(null, centro(e)); if (!quieto()) pasea = setTimeout(va, 620); })();
  }
  function num(n) { return n == null ? '–' : n.toLocaleString('es-AR'); }
  function muestraPerfil(o) {
    P = o; perfil.classList.remove('dg-cargando'); $('.dg-usuario').textContent = o.usuario; $('.dg-nombre').textContent = o.nombre || 'Sin nombre'; $('.dg-c-pub').textContent = num(o.publicaciones); $('.dg-c-seg').textContent = num(o.seguidores); $('.dg-bio').textContent = o.bio || 'Sin bio'; $('.dg-enlace').textContent = o.web || 'Sin enlace';
    if (o.foto) { var im = $('.dg-foto img'); im.hidden = false; im.src = o.foto; } var g = $('.dg-grilla'); g.innerHTML = ''; (o.grilla.length ? o.grilla : [{}, {}, {}]).forEach(function (x) { var s = d.createElement('span'); if (x.v) s.className = 'dg-video'; if (x.u) { var i = d.createElement('img'); i.alt = ''; i.referrerPolicy = 'no-referrer'; i.onload = function () { i.classList.add('ya'); }; i.onerror = function () { i.remove(); }; i.src = x.u; s.appendChild(i); } g.appendChild(s); });
    $('.dg-resumen').textContent = o.revisadas ? 'Mirando tus últimas ' + o.revisadas + ' publicaciones' + (o.web ? ' y probando el enlace.' : '.') : 'Tu perfil todavía no tiene publicaciones. Miramos el resto.'; W.avisar();
  }
  var ANCLA = { nombre: '[data-ancla=nombre]', zona: '[data-ancla=bio]', bio: '[data-ancla=bio]', interaccion: '[data-ancla=interaccion]', destino: '[data-ancla=destino]', ultima: '.dg-grilla span:nth-child(1)', videos: '.dg-grilla span:nth-child(3)', comentarios: '.dg-grilla span:nth-child(5)', invitacion: '.dg-grilla span:nth-child(7)' }, ORDEN = ['nombre', 'interaccion', 'bio', 'destino', 'ultima', 'videos', 'comentarios', 'invitacion'];
  var DIBUJO = ['M6 6l8 8M14 6l-8 8', 'M5 10h10', 'M5 10.5l3.4 3.4L15 6.8'], SIGNO = ['Falta', 'A medias', 'Bien'];
  function signo(n) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + DIBUJO[n] + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function senal(k) { var x = null; R.tramos.forEach(function (t) { t.senales.forEach(function (s) { if (s.k === k) x = s; }); }); return x; }
  function lee(m) { $$('.dg-marca', perfil).forEach(function (q) { q.classList.toggle('dg-elegida', q === m); }); $('.dg-lee').textContent = m.dataset.t; }
  function marca(k) { /* cada marca queda donde está el problema: se toca y cuenta qué vimos */
    var s = senal(k), e = $(ANCLA[k], perfil); if (!s || !e) return null; var b = d.createElement('button'); b.type = 'button'; b.className = 'dg-marca dg-n' + s.n; b.innerHTML = signo(s.n); b.dataset.t = s.t + '.'; b.setAttribute('aria-label', SIGNO[s.n] + ': ' + s.t); b.addEventListener('click', function () { lee(b); }); if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; e.appendChild(b); return b;
  }
  function muestraNota(yo) {
    d.body.classList.add('dg-con-nota'); clearTimeout(pasea); var l = ORDEN.filter(senal), peor = null, i = 0;
    function pone(k) { var m = marca(k); if (!m) return; lee(m); if (!peor || +m.className.slice(-1) < +peor.className.slice(-1)) peor = m; }
    function fin() { if (yo !== turno) return; nodo.style.opacity = 0; if (peor) lee(peor); cuenta(); arma(); }
    if (quieto()) { l.forEach(pone); fin(); return; }
    (function va() { if (yo !== turno) return; if (i >= l.length) { fin(); return; } var k = l[i++], e = $(ANCLA[k], perfil); if (e) { var r = e.getBoundingClientRect(), a = perfil.getBoundingClientRect(); lleva(r.right - a.left - 14, r.top - a.top + 14); } cola.push(setTimeout(function () { if (yo !== turno) return; pone(k); va(); }, 330)); })();
  }
  function cuenta() {
    var n = $('.dg-num'), b = $('b', n), e = $('.dg-estado'); n.hidden = $('.dg-aclara').hidden = false; e.textContent = 'preparado para vender'; e.classList.add('dg-chico'); $('.dg-nota').classList.add('dg-lista-nota'); $('.dg-resumen').textContent = R.resumen; e.setAttribute('aria-label', 'Tu perfil está ' + R.total + ' por ciento preparado para vender');
    if (quieto()) { b.textContent = R.total; return; } var t0 = 0; requestAnimationFrame(function va(t) { t0 = t0 || t; var u = Math.min(1, (t - t0) / 1100); b.textContent = Math.round(R.total * (1 - Math.pow(1 - u, 3))); if (u < 1) requestAnimationFrame(va); });
  }

  /* ---------- Resultado ---------- */
  function notas(arregladas) { return R.tramos.map(function (t) { var a = 0, b = 0; t.senales.forEach(function (s) { a += arregladas && arregladas[s.k] ? s.de : s.pts; b += s.de; }); return Math.round(a / b * 100); }); }
  function total(l) { return Math.round((l[0] + l[1] + l[2] + l[3]) / 4); }
  function txt(tag, cl, t) { var e = d.createElement(tag); if (cl) e.className = cl; if (t != null) e.textContent = t; return e; }
  function arma() {
    var c = $('.dg-tramos'); c.innerHTML = ''; R.tramos.forEach(function (t) {
      var a = txt('article', t.k === R.corte ? 'dg-corte' : ''), h = txt('h3', 'subtitulo', NOMBRE[t.k]), ul = txt('ul', 'dg-senales'); a.appendChild(h); a.appendChild(txt('p', 'dg-pct', t.nota + ' %')); if (t.k === R.corte) a.appendChild(txt('p', 'dg-aqui', R.corta ? 'Acá se corta la venta' : 'El tramo más flojo'));
      t.senales.forEach(function (s) { var l = txt('li', 'dg-n' + s.n), i = txt('i'); i.innerHTML = signo(s.n); l.appendChild(i); l.appendChild(txt('span', 'oculto', SIGNO[s.n] + ': ')); l.appendChild(txt('span', '', s.t)); ul.appendChild(l); }); a.appendChild(ul); c.appendChild(a);
    });
    var ul = $('.dg-lista'); ul.innerHTML = ''; R.falta.forEach(function (f, i) {
      var l = txt('li'), la = txt('label'), q = txt('input'), t = txt('span', 'dg-falta'); q.type = 'checkbox'; q.dataset.k = f.k; t.appendChild(txt('b', '', f.t)); t.appendChild(txt('span', 'cuerpo dg-arreglo', f.arreglo)); la.appendChild(q); la.appendChild(txt('i', 'dg-llave')); la.appendChild(t); l.appendChild(la); ul.appendChild(l); q.addEventListener('change', simula);
    });
    $('.dg-arreglos').hidden = !R.falta.length; oferta(); luego.hidden = false; W.avisar();
    var base = notas().map(function (x) { return x / 100; }), nace = [0.9, 0.9, 0.9, 0.9]; pon('v', '.dg-rio-v', { vertical: true, anchos: nace, colores: CLARO, medio: 0.4, denso: 520, toque: false }).medir(); pon('m', '.dg-rio-m', { anchos: base, colores: LIMA, medio: 0.32, canto: 9 }).medir();
    var cv = $('.dg-rio-v'); requestAnimationFrame(function () { var H = cv.clientHeight, y = cv.getBoundingClientRect().top; rio.v.centros($$('article', c).map(function (a) { var r = a.getBoundingClientRect(); return tope((r.top - y + r.height * 0.42) / H, 0.02, 0.98); })); }); rio.v.anchos(nace, true); new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); rio.v.anchos(base); } }, { threshold: 0.12 }).observe(cv); simula();
  }
  function simula() {
    var a = {}, n = 0; $$('.dg-lista input').forEach(function (q) { if (q.checked) { a[q.dataset.k] = 1; n++; } }); var l = notas(a), t = total(l); rio.m.anchos(l.map(function (x) { return x / 100; })); $('.dg-antes').textContent = (n ? t : R.total) + ' %'; $('.dg-despues').textContent = n ? '+' + (t - R.total) + (t - R.total === 1 ? ' punto' : ' puntos') + (n < R.falta.length ? '' : ' con los ' + (n > 1 ? n + ' arreglos' : 'cambios')) : 'hoy';
    if (rio.v && n) rio.v.anchos(l.map(function (x) { return x / 100; }));
  }
  function oferta() {
    var o = OFERTAS[R.servicio], c = $('.dg-oferta'); $('.titulo', c).textContent = o.titulo; $('.bajada', c).textContent = o.baja; $('.dg-desde').textContent = o.desde; $('.dg-plazo').textContent = o.plazo; var ul = $('.lista', c); ul.innerHTML = ''; o.incluye.forEach(function (x) { ul.appendChild(txt('li', '', x)); });
    $('.dg-ver').setAttribute('href', W.ruta(R.servicio)); $('.dg-wa').href = 'https://wa.me/5492644635321?text=' + encodeURIComponent('Hola, Nodenda. Hice el diagnóstico' + (R.usuario ? ' de @' + R.usuario : '') + ' y dio ' + R.total + ' %. ' + (R.corta ? 'La venta se corta en "' + NOMBRE[R.corte] + '". ' : '') + 'Quiero consultar por ' + o.pide + '.');
  }
  var DATO = $('.dg-escrito .dato').textContent;
  function sinIA() { $('.dg-escrito').hidden = true; W.avisar(); }
  function muestraTexto(o) {
    if (!o.conIA && !o.bio) { sinIA(); return; } $('.dg-escrito .dato').textContent = o.conIA ? DATO : 'Ahora la inteligencia artificial no contesta, así que te dejamos una base nuestra con tu frase. Completá lo que está entre corchetes antes de publicar.'; if (o.resumen) { $('.dg-resumen').textContent = o.resumen; R.resumen = o.resumen; }
    (function espera2() { if (luego.hidden) { cola.push(setTimeout(espera2, 200)); return; } (o.falta || []).forEach(function (f) { var q = $('.dg-lista input[data-k="' + f.k + '"]'); if (q && f.arreglo) $('.dg-arreglo', q.parentNode).textContent = f.arreglo; }); })();
    var b = $('.dg-bios'), p = $('.dg-publi'), m = $('.dg-mirada'); b.hidden = !o.bio; $('.titulo', b).textContent = P ? 'Tu bio, reescrita' : 'Una bio para vos'; $('.dg-hoy').hidden = !P; $('.dg-hoy p').textContent = P && P.bio || 'Sin bio'; $('.dg-nueva p').textContent = o.bio || ''; p.hidden = !o.publicacion; if (o.publicacion) { $('.dg-placa p').textContent = o.publicacion.gancho; $('.dg-placa-u').textContent = R && R.usuario ? '@' + R.usuario : ''; $('.dg-texto p').textContent = o.publicacion.texto; }
    m.hidden = !o.mirada; if (o.mirada) { var c = $('.dg-colores'); c.innerHTML = ''; o.mirada.colores.forEach(function (x) { var i = txt('i'); i.style.background = x; c.appendChild(i); }); c.hidden = !o.mirada.colores.length; $('.bajada', m).textContent = o.mirada.texto; }
    $('.dg-espera').hidden = true; $('.dg-ia').hidden = false; $('.dg-escrito').hidden = !(o.bio || o.publicacion || o.mirada); W.avisar();
  }
  $$('.dg-copiar').forEach(function (b) { var t = b.textContent; b.addEventListener('click', function () {
    var s = b.closest('.dg-nueva') ? $('.dg-nueva p').textContent : $('.dg-placa p').textContent + '\n\n' + $('.dg-texto p').textContent; function ya(ok) { b.textContent = ok ? 'Copiado' : 'No se pudo copiar'; b.classList.toggle('dg-ok', ok); setTimeout(function () { b.textContent = t; b.classList.remove('dg-ok'); }, 1800); }
    function amano() { var a = txt('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (z) { /* sin permiso */ } a.remove(); ya(ok); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { ya(true); }, amano); else amano();
  }); });

  /* ---------- Sin acceso al perfil: las mismas señales, contestadas por vos ---------- */
  var Q = [
    ['ven', 'ultima', '¿Cuándo publicaste por última vez?', ['Esta semana', 'Este mes', 'Hace más'], ['Hace más de un mes que no publicás', 'Publicaste este mes', 'Publicaste esta semana'], 'Subí algo esta semana: un trabajo terminado, un producto o cómo lo hacés.'],
    ['ven', 'videos', '¿Subís videos?', ['Seguido', 'Alguna vez', 'Nunca'], ['No usás video', 'Usás poco video', 'Usás video seguido'], 'Grabá con el celular 15 segundos de tu trabajo. El video es lo que más te muestra a gente que no te sigue.'],
    ['entienden', 'bio', '¿Tu bio dice qué hacés y para quién?', ['Sí, clarito', 'Más o menos', 'No'], ['Tu bio no dice qué hacés', 'Tu bio lo dice a medias', 'Tu bio dice qué hacés'], 'Contá en una línea qué hacés y para quién, y en otra cómo te compran.'],
    ['entienden', 'zona', '¿Se ve dónde estás o si hacés envíos?', ['Sí', 'Solo en algún posteo', 'No'], ['No dice dónde estás ni si hacés envíos', 'Tu zona o tus envíos están escondidos', 'Se entiende dónde estás o si hacés envíos'], 'Poné tu ciudad o "Envíos a todo el país". Es lo primero que pregunta alguien que quiere comprar.'],
    ['creen', 'comentarios', '¿Te comentan las publicaciones?', ['Casi siempre', 'A veces', 'Casi nunca'], ['Casi nadie comenta', 'Te comentan a veces', 'Te comentan seguido'], 'Cerrá cada publicación con una pregunta fácil de contestar.'],
    ['creen', 'vidriera', '¿Mostrás trabajos terminados o clientes reales?', ['Seguido', 'Pocas veces', 'No'], ['No se ven trabajos ni clientes', 'Se ven pocos trabajos o clientes', 'Se ven tus trabajos y tus clientes'], 'Mostrá un antes y después, un pedido listo o lo que te escribió un cliente, con su permiso.'],
    ['escriben', 'destino', '¿A dónde lleva el enlace de tu bio?', ['A mi web, mi tienda o WhatsApp', 'A una lista de enlaces', 'No tengo enlace'], ['No tenés un enlace en la bio', 'Tu enlace lleva a una lista: es un paso más', 'Tu enlace lleva directo a comprarte o escribirte'], 'Llevá el enlace a un lugar propio, que abra rápido en el celular y muestre qué hacés y cuánto sale.'],
    ['escriben', 'invitacion', '¿Tus publicaciones dicen cómo comprarte?', ['Siempre', 'A veces', 'No'], ['Tus publicaciones no dicen cómo comprarte', 'A veces decís cómo comprarte', 'Tus publicaciones dicen cómo comprarte'], 'Decí qué hacer al final de cada texto: "Escribinos y te pasamos precios".'],
    ['', 'vende', '¿Qué vendés?', ['Productos', 'Servicios']],
    ['', 'hace', '¿Qué hacés, en una frase?', null]
  ], qi = 0, resp = [], qu = '', hace = '';
  function preguntar(porque, u) {
    turno++; if (corta) corta.abort(); clearTimeout(pasea); qu = u; qi = 0; resp = []; hace = ''; vista('preguntas'); $('.titulo', preg).textContent = porque === 'no-encontrado' ? 'No pudimos leer @' + u : 'Ahora no podemos leer Instagram'; $('.bajada', preg).textContent = porque === 'no-encontrado' ? 'Puede estar mal escrito o ser una cuenta personal: Meta solo deja leer cuentas de empresa o de creador. Respondé diez preguntas cortas y te damos el resultado igual.' : 'Respondé diez preguntas cortas y te damos el resultado igual.'; $('.dg-q-pro').hidden = porque !== 'no-encontrado';
    pon('q', '.dg-rio-q', { anchos: [0.5, 0.5, 0.5, 0.5], colores: LILA, medio: 0.32, canto: 9, boca: true }).medir(); rio.q.anchos([0.5, 0.5, 0.5, 0.5]); muestraQ(); scrollTo(0, 0); $('.titulo', preg).focus({ preventScroll: true });
  }
  function muestraQ(foco) {
    var q = Q[qi], op = $('.dg-op'), f = $('fieldset', preg), arr = $('.dg-q').getBoundingClientRect().top; if (foco && innerWidth <= 860 && (arr < 40 || arr > 110)) scrollTo({ top: scrollY + arr - 76, behavior: quieto() ? 'auto' : 'smooth' }); $('.dg-q-n').textContent = 'Pregunta ' + (qi + 1) + ' de ' + Q.length; $('legend', preg).textContent = q[2]; op.innerHTML = ''; $('.dg-q-atras').hidden = !qi;
    if (!q[3]) escribeQ(op); else q[3].forEach(function (t, i) { var b = txt('button', 'dg-r', t); b.type = 'button'; if (resp[qi] === i) b.setAttribute('aria-pressed', 'true'); b.addEventListener('click', function () { responde(i); }); op.appendChild(b); }); if (f.animate && !quieto()) f.animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' }); if (foco && q[3]) $('button', op).focus({ preventScroll: true });
  }
  function escribeQ(op) { /* con esa frase la IA escribe la bio y la publicación; si la salteás, el resultado sale igual */
    var f = txt('form', 'dg-hace'), c = txt('div', 'campo'), l = txt('label', '', 'Con esto te escribimos la bio y una publicación'), i = txt('input'), b = txt('button', 'boton boton-sobre-color', 'Ver mi resultado'), s = txt('button', 'enlace', 'Saltear'); i.type = 'text'; i.id = 'dg-hace'; i.maxLength = 160; i.placeholder = 'Hago tortas por encargo en Mendoza'; i.value = hace; l.htmlFor = 'dg-hace'; b.type = 'submit'; s.type = 'button';
    c.appendChild(l); c.appendChild(i); f.appendChild(c); f.appendChild(b); f.appendChild(s); op.appendChild(f); if (N.Boton) N.Boton(b); f.addEventListener('submit', function (e) { e.preventDefault(); hace = i.value.trim(); i.blur(); calcula(); }); s.addEventListener('click', function () { hace = ''; calcula(); });
  }
  function porTramo() { return ['ven', 'entienden', 'creen', 'escriben'].map(function (k) { var a = 0, n = 0; Q.forEach(function (q, i) { if (q[0] === k && resp[i] != null) { a += 2 - resp[i]; n += 2; } }); return n ? a / n : 0.5; }); }
  function responde(i) { resp[qi] = i; rio.q.anchos(porTramo()); qi++; setTimeout(function () { muestraQ(true); }, quieto() ? 0 : 160); }
  function escribe(yo) {
    fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hace: hace, falta: R.falta.map(function (f) { return f.k; }) }) }).then(function (r) { return r.ok ? r.json() : { conIA: false }; }).catch(function () { return { conIA: false }; }).then(function (o) { if (yo === turno) muestraTexto(o); });
  }
  $('.dg-q-atras').addEventListener('click', function () { if (qi) { qi--; muestraQ(true); } });
  function calcula() {
    var T = ['ven', 'entienden', 'creen', 'escriben'].map(function (k) { var l = []; Q.forEach(function (q, i) { if (q[0] === k) { var n = 2 - resp[i]; l.push({ k: q[1], n: n, t: q[4][n], pts: n * 5, de: 10, a: q[5] }); } }); return { k: k, senales: l, nota: Math.round(l.reduce(function (a, s) { return a + s.pts; }, 0) / (l.length * 10) * 100) }; });
    var corte = T.reduce(function (a, t) { return t.nota <= a.nota ? t : a; }), ord = T.slice().sort(function (a, b) { return (b === corte) - (a === corte) || a.nota - b.nota; }), falta = []; ord.forEach(function (t) { t.senales.filter(function (s) { return s.n < 2; }).sort(function (a, b) { return a.n - b.n; }).forEach(function (s) { falta.push({ k: s.k, tramo: t.k, t: s.t, arreglo: s.a }); }); });
    R = { usuario: qu, tramos: T, corte: corte.k, corta: corte.nota < 75, falta: falta.slice(0, 3), total: Math.round((T[0].nota + T[1].nota + T[2].nota + T[3].nota) / 4), servicio: { ven: 'contenido', entienden: 'branding', creen: 'contenido', escriben: resp[8] === 0 ? 'tiendas-online' : 'sitios-web' }[corte.k] };
    R.resumen = !R.corta ? 'Por lo que contás, tu perfil está bien armado. Quedan detalles para afinar.' : { ven: 'Lo primero es que te vean: hoy tu perfil se mueve poco.', entienden: 'La gente llega, pero no termina de entender qué hacés.', creen: 'Se entiende qué hacés. Falta que se note que otros ya confían en vos.', escriben: 'El interés está, y se pierde en el último paso: escribirte o comprarte cuesta demasiado.' }[corte.k];
    turno++; perfil.hidden = true; $('.dg-mesa').classList.add('dg-sola'); $('.dg-quien').textContent = 'Con tus respuestas'; vista('resultado'); d.body.classList.add('dg-con-nota'); cuenta(); arma(); P = null; $('.dg-ia').hidden = true; $('.dg-espera').hidden = false; $('.dg-escrito').hidden = hace.length < 4; if (hace.length >= 4) escribe(turno); scrollTo(0, 0); $('.dg-estado').focus({ preventScroll: true }); W.avisar();
  }
})();
