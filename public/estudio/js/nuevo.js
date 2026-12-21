/* STUDIO NODENDA · Rediseño en revisión (?nuevo): movimiento 3D con el scroll, mascota en video y limpieza del menú. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  if (!raiz.classList.contains('con-nuevo')) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Branding deja de ser servicio principal: sale del menú (queda como "otros proyectos") */
  [].forEach.call(document.querySelectorAll('.barra a[href="branding.html"], #menu a[href="branding.html"], .pie a[href="branding.html"]'), function (a) { a.remove(); });

  if (quieto) return;

  /* las fotos de los servicios, el diagnóstico y los combos giran en 3D al entrar y salir de la pantalla */
  var objetivos = [].slice.call(document.querySelectorAll('.servicio .foto, .p-diag-nodo, .equipos, .p-nodo-arte, .op-arte'));
  objetivos.forEach(function (el, i) { el.setAttribute('data-tres', ''); el.dataset.lado = i % 2 ? '-1' : '1'; });
  var pide = false;
  function pintar() {
    pide = false;
    var H = innerHeight;
    objetivos.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      var p = ((r.top + r.height / 2) - H / 2) / (H / 2 + r.height / 2); /* -1 arriba, 0 centro, 1 abajo */
      p = Math.max(-1, Math.min(1, p));
      var lado = +el.dataset.lado;
      el.style.setProperty('--rx', (p * 14).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (p * 18 * lado).toFixed(2) + 'deg');
      el.style.setProperty('--sc', (1 - Math.abs(p) * 0.08).toFixed(3));
    });
  }
  function pedir() { if (!pide) { pide = true; requestAnimationFrame(pintar); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pintar();
})();
/* videos de Nodo fuera de la portada: se cargan y reproducen recién al verse */
(function(){var vs=document.querySelectorAll("video[data-perezoso]");if(!vs.length)return;
if(!("IntersectionObserver" in window)){vs.forEach(function(v){v.play&&v.play().catch(function(){})});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.play().catch(function(){})}else if(!v.paused)v.pause()})},{rootMargin:"200px 0px"});
vs.forEach(function(v){io.observe(v)})})();
/* cinta de confianza en movimiento: se duplica el contenido para que el bucle no tenga cortes */
(function(){var c=document.querySelector(".confianza");if(!c||c.classList.contains("cinta-mueve"))return;
var items=c.innerHTML;c.innerHTML='<div class="cinta-pista">'+items+'</div><div class="cinta-pista cinta-copia" aria-hidden="true">'+items+'</div>';c.classList.add("cinta-mueve")})();

/* ===== Capa de microinteracciones (referente: Axus). Solo en ?nuevo. =====
   Botones con texto que rueda y relleno que sube, menú en píldora "Menú / Cerrar",
   cursor propio en compu, títulos que aparecen letra por letra, servicios que se apilan y scroll suave. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  if (!raiz.classList.contains('con-nuevo')) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* --- botones: el texto se duplica para que ruede al pasar el mouse --- */
  function rueda(b) {
    if (b.querySelector('.bt-rueda')) return;
    var nodos = [].slice.call(b.childNodes), txt = '';
    var primero = null, ultimo = null;
    nodos.forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) { txt += n.textContent; if (!primero) primero = n; ultimo = n; } });
    txt = txt.trim(); if (!txt || txt.length > 42) return;
    var s = document.createElement('span'); s.className = 'bt-rueda';
    s.innerHTML = '<span class="bt-a"></span><span class="bt-b" aria-hidden="true"></span>';
    s.firstChild.textContent = txt; s.lastChild.textContent = txt;
    b.insertBefore(s, primero);
    nodos.forEach(function (n) { if (n.nodeType === 3 && n.textContent.trim()) n.remove(); });
  }
  function todosLosBotones(ctx) { [].forEach.call((ctx || document).querySelectorAll('.boton, .p-boton'), rueda); }
  todosLosBotones();
  document.addEventListener('pointerover', function (e) { var b = e.target.closest && e.target.closest('.boton, .p-boton'); if (b) rueda(b); }, { passive: true });
  new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { if (n.classList && (n.classList.contains('boton') || n.classList.contains('p-boton'))) rueda(n); else if (n.querySelectorAll) todosLosBotones(n); } }); }); }).observe(document.body, { childList: true, subtree: true });

  /* --- menú: píldora "Menú / Cerrar" con dos puntos que giran --- */
  var hb = document.querySelector('.hamburguesa');
  if (hb) { hb.innerHTML = '<span class="hb-txt"><b>Menú</b><b aria-hidden="true">Cerrar</b></span><span class="hb-pts" aria-hidden="true"><i></i><i></i></span>'; }
  var menu = document.getElementById('menu');
  if (menu) menu.setAttribute('data-lenis-prevent', '');

  /* --- títulos que aparecen letra por letra (solo los que son texto plano) --- */
  if (!quieto && 'IntersectionObserver' in window) {
    var titulos = [].filter.call(document.querySelectorAll('main h2, section h2'), function (h) {
      return !h.children.length && h.textContent.trim().length > 2 && h.textContent.length < 70 && !h.closest('.dgr, .dg, .menu, .asis, [role=dialog]');
    });
    titulos.forEach(function (h) {
      var t = h.textContent.trim(), k = 0;
      h.setAttribute('aria-label', t);
      h.innerHTML = t.split(/(\s+)/).map(function (p) {
        if (/^\s+$/.test(p)) return ' ';
        return '<span class="le-pal" aria-hidden="true">' + p.split('').map(function (ch) { return '<span class="le" style="--i:' + (k++) + '">' + ch.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '</span>'; }).join('') + '</span>';
      }).join('');
      h.classList.add('le-tit');
    });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('le-ver'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
    titulos.forEach(function (h) { io.observe(h); });
  }

  /* --- portada: palabra que rota ("Diseño que hace crecer tu marca / tienda / web / feed") --- */
  var hTexto = document.querySelector('.hero .hero-texto'), hAbajo = hTexto && hTexto.querySelector('.h-abajo');
  if (hAbajo) {
    var pals = ['marca', 'tienda online', 'web', 'feed', 'negocio'];
    var rota = document.createElement('p'); rota.className = 'h-rota';
    rota.innerHTML = '<span class="sr">Diseño que hace crecer tu marca, tu tienda online, tu web, tu feed y tu negocio.</span><span aria-hidden="true">Diseño que hace crecer tu <span class="rota">' + pals.map(function (w, i) { return '<b' + (i ? '' : ' class="ya"') + '>' + w + '.</b>'; }).join('') + '</span></span>';
    hTexto.insertBefore(rota, hAbajo);
    if (!quieto) {
      var bs = rota.querySelectorAll('.rota b'), ir = 0, caja = rota.querySelector('.rota');
      var medir = function () { caja.style.width = bs[ir].offsetWidth + 'px'; };
      setTimeout(medir, 60);
      setInterval(function () { var a = bs[ir]; ir = (ir + 1) % bs.length; a.classList.remove('ya'); a.classList.add('va'); bs[ir].classList.remove('va'); bs[ir].classList.add('ya'); medir(); setTimeout(function () { a.classList.remove('va'); }, 700); }, 2200);
    }
  }

  /* --- letras que se levantan al pasar el mouse (título de la portada) --- */
  if (fino && !quieto) {
    [].forEach.call(document.querySelectorAll('.hero .h-titulo [aria-hidden] .l > span'), function (sp) {
      [].slice.call(sp.childNodes).forEach(function (n) {
        if (n.nodeType !== 3) return;
        var f = document.createDocumentFragment();
        n.textContent.split('').forEach(function (ch) { if (ch === ' ') { f.appendChild(document.createTextNode(' ')); return; } var e = document.createElement('span'); e.className = 'lv'; e.textContent = ch; f.appendChild(e); });
        n.replaceWith(f);
      });
    });
  }

  /* --- servicios del inicio: tarjetas que se apilan al bajar --- */
  var pila = [].slice.call(document.querySelectorAll('.servicios > .servicio'));
  if (!quieto && pila.length > 1) {
    raiz.classList.add('con-pila');
    var ubicar = function () {
      var top = (parseFloat(getComputedStyle(raiz).getPropertyValue('--barra')) || 70) + 22;
      pila.forEach(function (c, i) { var h = c.offsetHeight; c.style.top = Math.min(top + i * 12, innerHeight - h - 14) + 'px'; });
    };
    var pidePila = false;
    var achicar = function () {
      pidePila = false;
      pila.forEach(function (c, i) {
        var sig = pila[i + 1]; if (!sig) { c.style.setProperty('--pila', '0'); return; }
        var a = c.getBoundingClientRect(), b = sig.getBoundingClientRect();
        var p = Math.max(0, Math.min(1, (a.bottom - b.top) / a.height));
        c.style.setProperty('--pila', p.toFixed(3));
      });
    };
    ubicar(); achicar();
    addEventListener('resize', ubicar);
    addEventListener('scroll', function () { if (!pidePila) { pidePila = true; requestAnimationFrame(achicar); } }, { passive: true });
  }

  /* --- entradas alternadas (Ori): una sube, la otra entra de un costado, otra sube, la otra entra del otro costado --- */
  var conEntrada = [].slice.call(document.querySelectorAll('.servicios > .servicio, .p-combos-lista > .p-combo, .pg-cn-lista > .pg-cn'));
  if (!quieto && conEntrada.length && 'IntersectionObserver' in window) {
    var modos = ['ent-sube', 'ent-izq', 'ent-sube', 'ent-der'], cuenta = new Map();
    conEntrada.forEach(function (c) {
      var g = c.parentNode, n = cuenta.get(g) || 0; cuenta.set(g, n + 1);
      c.classList.add('ent', modos[n % 4]);
    });
    var vigia = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('ent-ya'); vigia.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    conEntrada.forEach(function (c) { vigia.observe(c); });
  }

  /* --- cursor propio (solo compu con mouse) --- */
  if (fino && !quieto) {
    var cur = document.createElement('div'); cur.className = 'cursor-n'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i>';
    document.body.appendChild(cur);
    var x = -100, y = -100, cx = x, cy = y, vivo = false;
    addEventListener('pointermove', function (e) { x = e.clientX; y = e.clientY; if (!vivo) { vivo = true; cx = x; cy = y; cur.classList.add('vivo'); } var t = e.target.closest && e.target.closest('a, button, [role=button], input, select, textarea, label'); cur.classList.toggle('sobre', !!t); }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('vivo'); vivo = false; });
    addEventListener('pointerdown', function () { cur.classList.add('pulsa'); }); addEventListener('pointerup', function () { cur.classList.remove('pulsa'); });
    (function mover() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; requestAnimationFrame(mover); })();
  }

  /* --- scroll suave (Lenis), se frena cuando hay un modal o el menú abierto --- */
  if (!quieto) {
    var s = document.createElement('script'); s.src = 'js/vendor/lenis.min.js'; s.defer = true;
    s.onload = function () {
      if (!window.Lenis) return;
      raiz.style.scrollBehavior = 'auto';
      var l = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -((parseFloat(getComputedStyle(raiz).getPropertyValue('--barra')) || 70) + 16) }, prevent: function (n) { return !!(n.closest && n.closest('.menu, [role=dialog], dialog, .modal, .embudo, .asis, [data-lenis-prevent]')); } });
      window.__lenis = l;
      (function rf(t) { l.raf(t); requestAnimationFrame(rf); })(performance.now());
      new MutationObserver(function () { if (document.body.style.overflow === 'hidden') l.stop(); else l.start(); }).observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] });
    };
    document.head.appendChild(s);
  }
})();
