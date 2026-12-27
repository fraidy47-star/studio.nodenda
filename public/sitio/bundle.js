/* @ds-bundle: {"format":4,"namespace":"Nodenda","components":[{"name":"Muro"},{"name":"Relieve"},{"name":"Inclinar"},{"name":"Nube"},{"name":"Despiece"},{"name":"Union"},{"name":"Boton"},{"name":"Rodar"},{"name":"Capas"},{"name":"Recorrido"},{"name":"Cursor"},{"name":"Escribir"},{"name":"Letras"}]} */
/* Nodenda: piezas con movimiento. JavaScript sin dependencias. */
(function () {
  'use strict';
  var LOGO = {"palabra": {"w": 4162.0, "h": 826, "t": ["M0 788V778H1Q37 778 59 756Q81 734 81 698V370Q81 332 65.5 311Q50 290 0 290V280H99Q150 280 177 269Q202 258 212 242H222L223 382Q249 330 302 298Q355 266 414 266Q481 266 521.5 310Q562 354 562 426V698Q562 734 584 756Q606 778 642 778H643V788H338V778H339Q375 778 397 756Q419 734 419 698V416Q419 366 399.5 336Q380 306 348 306Q317 306 283.5 332.5Q250 359 225 404V698Q225 734 247 756Q269 778 305 778H306V788Z", "M902 802Q820 802 758.5 769Q697 736 663 676Q629 616 629 534Q629 452 663 392Q697 332 758.5 299Q820 266 902 266Q984 266 1045 299Q1106 332 1140 392Q1174 452 1174 534Q1174 616 1140 676Q1106 736 1045 769Q984 802 902 802ZM901 789Q936 789 961 754Q986 719 1000 660.5Q1014 602 1014 533Q1014 458 999.5 400.5Q985 343 959.5 310.5Q934 278 902 278Q868 278 842.5 313Q817 348 803 406Q789 464 789 533Q789 609 804 667Q819 725 844.5 757Q870 789 901 789Z", "M1573 826 1572 684Q1548 736 1500 769.5Q1452 803 1397 803Q1343 803 1300 769Q1257 735 1232 675.5Q1207 616 1207 541Q1207 457 1238.5 395Q1270 333 1326 299.5Q1382 266 1455 266Q1496 266 1522 278.5Q1548 291 1569 321V128Q1569 92 1546.5 70Q1524 48 1488 48V38H1590Q1640 38 1666 28Q1692 18 1703 0H1713V698Q1713 734 1735 756Q1757 778 1794 778V788H1692Q1648 788 1622.5 797Q1597 806 1583 826ZM1452 763Q1475 763 1498.5 748.5Q1522 734 1541 710Q1560 686 1569 659V415Q1564 355 1539.5 319Q1515 283 1476 283Q1424 283 1395 349Q1367 415 1367 544Q1367 763 1452 763Z", "M2011 800Q1942 800 1888.5 766Q1835 732 1805 671.5Q1775 611 1775 533Q1775 453 1808 393Q1841 333 1898.5 299.5Q1956 266 2029 266Q2090 266 2137.5 290Q2185 314 2213.5 357.5Q2242 401 2246 458L2247 473H1911V478Q1911 584 1958 647.5Q2005 711 2084 711Q2132 711 2175.5 687.5Q2219 664 2246 624L2255 627Q2238 678 2202 717Q2166 756 2117 778Q2068 800 2011 800ZM1912 458H2115Q2115 379 2089.5 330Q2064 281 2018 281Q1974 281 1945 329Q1916 377 1912 458Z", "M2250 788V778H2251Q2287 778 2309 756Q2331 734 2331 698V370Q2331 332 2315.5 311Q2300 290 2250 290V280H2349Q2400 280 2427 269Q2452 258 2462 242H2472L2473 382Q2499 330 2552 298Q2605 266 2664 266Q2731 266 2771.5 310Q2812 354 2812 426V698Q2812 734 2834 756Q2856 778 2892 778H2893V788H2588V778H2589Q2625 778 2647 756Q2669 734 2669 698V416Q2669 366 2649.5 336Q2630 306 2598 306Q2567 306 2533.5 332.5Q2500 359 2475 404V698Q2475 734 2497 756Q2519 778 2555 778H2556V788Z", "M3246 826 3245 684Q3221 736 3173 769.5Q3125 803 3070 803Q3016 803 2973 769Q2930 735 2905 675.5Q2880 616 2880 541Q2880 457 2911.5 395Q2943 333 2999 299.5Q3055 266 3128 266Q3169 266 3195 278.5Q3221 291 3242 321V128Q3242 92 3219.5 70Q3197 48 3161 48V38H3263Q3313 38 3339 28Q3365 18 3376 0H3386V698Q3386 734 3408 756Q3430 778 3467 778V788H3365Q3321 788 3295.5 797Q3270 806 3256 826ZM3125 763Q3148 763 3171.5 748.5Q3195 734 3214 710Q3233 686 3242 659V415Q3237 355 3212.5 319Q3188 283 3149 283Q3097 283 3068 349Q3040 415 3040 544Q3040 763 3125 763Z", "M3581 802Q3520 802 3483 769Q3446 736 3446 682Q3446 659 3454 638.5Q3462 618 3484 598Q3507 578 3547 556.5Q3587 535 3653 511L3746 477V402Q3746 345 3728 311.5Q3710 278 3678 278Q3640 279 3613.5 328Q3587 377 3578 464L3470 402Q3487 361 3522 330Q3557 299 3602.5 282Q3648 265 3698 265Q3783 265 3836.5 312.5Q3890 360 3890 442V683Q3890 741 3929 741Q3952 741 3974 716L3982 723Q3956 758 3919 780Q3882 802 3847 802Q3809 802 3781.5 776Q3754 750 3747 707Q3698 757 3661.5 779.5Q3625 802 3581 802ZM3656 740Q3678 740 3698.5 729Q3719 718 3745 693L3746 490L3706 505Q3655 524 3628 543.5Q3601 563 3590.5 587Q3580 611 3580 642Q3580 685 3601.5 712.5Q3623 740 3656 740Z"], "a": ["M4012.00 713.00a75.0 75.0 0 1 1 150.0 0a75.0 75.0 0 1 1 -150.0 0Z"], "corte": 1775}, "simbolo": {"w": 833.0, "h": 546, "t": ["M0 546V536H1Q37 536 59 514Q81 492 81 456V128Q81 90 65.5 69Q50 48 0 48V38H99Q150 38 177 27Q202 16 212 0H222L223 140Q249 88 302 56Q355 24 414 24Q481 24 521.5 68Q562 112 562 184V456Q562 492 584 514Q606 536 642 536H643V546H338V536H339Q375 536 397 514Q419 492 419 456V174Q419 124 399.5 94Q380 64 348 64Q317 64 283.5 90.5Q250 117 225 162V456Q225 492 247 514Q269 536 305 536H306V546Z"], "a": ["M673.00 466.00a80.0 80.0 0 1 1 160.0 0a80.0 80.0 0 1 1 -160.0 0Z"]}};
  var mq = matchMedia('(prefers-reduced-motion: reduce)');
  var quieto = function () { return mq.matches; };

  /* ---------- Marco: alto de pantalla estable, posiciones guardadas y calidad según el equipo ---------- */
  var tactil = matchMedia('(hover: none) and (pointer: coarse)').matches, Marco = (function () {
    var alto = 0, ancho = 0, y = 0, G = [], cambios = [], sonda = document.createElement('div'), pend = 0, prev = 0, doc = document.documentElement;
    sonda.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
    function fijarAlto() { if (!sonda.parentNode && document.body) document.body.appendChild(sonda); alto = tactil && sonda.offsetHeight || innerHeight; ancho = innerWidth; if (doc.classList.contains('viejo')) { alto = innerHeight; doc.style.setProperty('--vh', alto / 100 + 'px'); } }
    /* mide todo junto, una sola vez, con lo pegajoso en su lugar natural */
    function medir() {
      pend = 0; y = scrollY; doc.classList.add('midiendo'); G.forEach(function (g) { var b = g.e.getBoundingClientRect(); g.y = b.top + y; g.x = b.left; g.w = b.width; g.h = b.height; if (g.fijo) { var q = g.e.parentNode.getBoundingClientRect(); g.fin = q.bottom + y; } }); doc.classList.remove('midiendo');
      G.forEach(function (g) { if (g.fijo) g.tope = parseFloat(getComputedStyle(g.e).top) || 0; });
    }
    function geo(e, fijo) { for (var i = 0; i < G.length; i++) if (G[i].e === e) return G[i]; var g = { e: e, fijo: !!fijo, y: 0, x: 0, w: 0, h: 0, fin: 1e9, tope: 0 }; g.arriba = function () { var t = g.y - y; return g.fijo ? Math.min(Math.max(t, g.tope), g.fin - y - g.h) : t; }; g.abajo = function () { return g.arriba() + g.h; }; G.push(g); if (!pend) { pend = 1; Promise.resolve().then(function () { if (pend) medir(); }); } return g; }
    function avisar() { fijarAlto(); medir(); cambios.forEach(function (f) { f(); }); }
    function remedir() { if (prev) return; prev = requestAnimationFrame(function () { prev = 0; medir(); cambios.forEach(function (f) { f(); }); }); }
    /* en el teléfono la barra del navegador cambia el alto a cada rato: eso no es un cambio de pantalla */
    addEventListener('resize', function () { if (innerWidth !== ancho || !tactil) avisar(); }); addEventListener('orientationchange', function () { setTimeout(avisar, 260); }); addEventListener('scroll', function () { y = scrollY; }, { passive: true, capture: true });
    if (document.readyState !== 'complete') addEventListener('load', remedir); if (document.fonts) document.fonts.ready.then(remedir);
    if (document.body) { fijarAlto(); var hd = 0; new ResizeObserver(function () { var n = document.body.offsetHeight; if (Math.abs(n - hd) > 1) { hd = n; remedir(); } }).observe(document.body); }
    return { geo: geo, medir: medir, avisar: avisar, alCambiar: function (f) { cambios.push(f); }, leer: function () { y = scrollY; }, get alto() { return alto || (fijarAlto(), alto); }, get ancho() { return ancho; }, get y() { return y; } };
  })();
  /* nivel: 2 completo, 1 medio, 0 liviano. Arranca según el equipo, baja si los cuadros llegan tarde y se acuerda para la próxima página */
  var Nivel = (function () {
    var m = navigator.deviceMemory || 0, c = navigator.hardwareConcurrency || 8, n = tactil ? (m && m <= 3 || c <= 4 ? 0 : m && m <= 4 ? 1 : 2) : (c <= 2 ? 1 : 2), s = 0, k = 0, u = 0, g = null; try { g = sessionStorage.getItem('nodenda-nivel'); } catch (e) { /* sin almacenamiento */ } if (g !== null && g !== undefined && +g < n) n = +g; var fijo = /[?&]nivel=([012])/.exec(location.search); if (fijo) n = +fijo[1];
    var api = { get n() { return n; }, dpr: function (a) { return Math.min(devicePixelRatio || 1, a[n]); },
      /* lo llama cada pieza pesada al dibujar: si 40 cuadros seguidos promedian lento, baja un escalón */
      cuadro: function (t) { if (t === u) return; var d = t - u; u = t; if (d > 180 || d <= 0) { s = k = 0; return; } s += d; if (++k < 40) return; var p = s / k; s = k = 0; if (p > 23 && n > 0 && !fijo) { n--; try { sessionStorage.setItem('nodenda-nivel', n); } catch (e) { /* sin almacenamiento */ } } } };
    return api;
  })();
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  
  /* ---------- Formas del muro: cada una se dibuja en grises (negro = plano, blanco = altura máxima) ---------- */
  var tono = function (n, t, a) { return 'rgb(' + [n, t || 0, a || 0].map(function (v) { return Math.round(clamp(v, 0, 1) * 255); }).join(',') + ')'; }, gris = function (n) { return tono(n); };
  function caja(c, x, y, w, h, n) { c.fillStyle = typeof n === 'number' ? gris(n) : n; c.fillRect(x, y, w, h); }
  function encajar(r, ratio) { var w = Math.min(r.w, r.h * ratio), h = w / ratio; return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w: w, h: h }; }
  var LETRA = 'serif', PESO = 400, JUNTO = -0.025;
  function palabra(c, t, px, x, y) {
    c.font = PESO + ' ' + px + 'px ' + LETRA; if ('letterSpacing' in c) c.letterSpacing = (JUNTO * px).toFixed(2) + 'px'; c.textBaseline = 'alphabetic';
    if (y != null) { c.fillText(t, x, y); c.strokeStyle = c.fillStyle; c.lineWidth = px * 0.022; c.lineJoin = 'round'; c.strokeText(t, x, y); } return c.measureText(t).width;
  }
  /* trazo: {w, h, t: [trazos en tinta], a: [trazos en acento]} */
  function trazo(c, r, l) {
    var b = encajar(r, l.w / l.h), k = b.w / l.w; c.save(); c.translate(b.x, b.y); c.scale(k, k);
    c.lineJoin = 'round'; c.lineWidth = l.h * (l.w / l.h > 3 ? 0.028 : 0.012); /* engrosa apenas las líneas finas, para que no se pierdan entre pieza y pieza */
    [[l.t, tono(0.82, 1), 1], [l.a, tono(1, 0, 1), 0]].forEach(function (q) { c.fillStyle = c.strokeStyle = q[1]; (q[0] || []).forEach(function (p) { p = new Path2D(p); c.fill(p); if (q[2]) c.stroke(p); }); }); c.restore();
  }
  var FORMAS = {
    plano: function () {},
    nodenda: function (c, r) { trazo(c, r, LOGO.palabra); },
    apilado: function (c, r) { /* nod(o) arriba, (ti)enda abajo: el nombre completo en dos líneas del mismo tamaño */
      var l = LOGO.palabra, xe = l.corte, w1 = l.corte, w2 = l.w - xe, al = l.h * 0.98, b = encajar(r, Math.max(w1, w2) / (l.h + al)), k = b.w / Math.max(w1, w2); c.save(); c.translate(b.x, b.y); c.scale(k, k); c.fillStyle = tono(0.82, 1); l.t.forEach(function (p, i) { if (i === 3) c.translate(-xe, al); c.fill(new Path2D(p)); }); c.fillStyle = tono(1, 0, 1); l.a.forEach(function (p) { c.fill(new Path2D(p)); }); c.restore();
    },
    nombre: function (c, r, texto) {
      var t = String(texto || '').trim(); if (!t) return;
      var P = t.split(/\s+/), op = [[t]], mejor = null; if (P.length > 1) op.push(P);
      if (P.length > 2) op.push([P.slice(0, Math.ceil(P.length / 2)).join(' '), P.slice(Math.ceil(P.length / 2)).join(' ')]);
      op.forEach(function (L) { var m = Math.max.apply(0, L.map(function (l) { return palabra(c, l, 100); })), px = Math.min(r.w / m * 100, r.h / L.length / 0.95); if (!mejor || px > mejor.px) mejor = { px: px, L: L }; });
      var px = mejor.px, y = r.y + (r.h - px * 0.95 * mejor.L.length) / 2; c.fillStyle = tono(0.82, 1);
      mejor.L.forEach(function (l, i) { palabra(c, l, px, r.x, y + px * 0.95 * i + px * 0.76); });
    },
    simbolo: function (c, r) { trazo(c, r, LOGO.simbolo); },
    sitio: function (c, r) {
      var b = encajar(r, 1.32), w = b.w, h = b.h; c.save(); c.translate(b.x, b.y);
      caja(c, 0, 0, w, h, 0.3); caja(c, 0, 0, w, h * 0.1, tono(0.62, 1));
      [0.03, 0.065, 0.1].forEach(function (x) { caja(c, w * x, h * 0.034, w * 0.022, h * 0.034, 0.1); });
      caja(c, w * 0.06, h * 0.2, w * 0.4, h * 0.1, tono(0.92, 1)); caja(c, w * 0.06, h * 0.34, w * 0.31, h * 0.1, tono(0.92, 1));
      caja(c, w * 0.06, h * 0.52, w * 0.36, h * 0.03, 0.55); caja(c, w * 0.06, h * 0.59, w * 0.3, h * 0.03, 0.55);
      caja(c, w * 0.06, h * 0.72, w * 0.2, h * 0.13, tono(1, 0, 1));
      caja(c, w * 0.53, h * 0.18, w * 0.41, h * 0.7, 0.1);
      var cx = w * 0.735, cy = h * 0.53, R = Math.min(w * 0.17, h * 0.26), g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, gris(1)); g.addColorStop(0.7, gris(0.72)); g.addColorStop(1, gris(0.3)); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.restore();
    },
    agenda: function (c, r) { /* un almanaque con el día elegido y su tilde */
      var b = encajar(r, 1), w = b.w, h = b.h; c.save(); c.translate(b.x, b.y);
      caja(c, 0, h * 0.09, w, h * 0.91, 0.4); caja(c, 0, h * 0.09, w, h * 0.19, tono(0.62, 1));
      [0.24, 0.7].forEach(function (x) { caja(c, w * x, 0, w * 0.06, h * 0.2, tono(1, 0, 1)); });
      for (var i = 0; i < 12; i++) if (i !== 6) caja(c, w * (0.08 + (i % 4) * 0.22), h * (0.36 + (i / 4 | 0) * 0.205), w * 0.18, h * 0.15, i === 1 || i === 4 || i === 11 ? tono(0.75, 1) : 0.75);
      caja(c, w * 0.49, h * 0.535, w * 0.24, h * 0.21, tono(0.9, 0, 1));
      c.strokeStyle = tono(1, 1); c.lineWidth = w * 0.036; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(w * 0.555, h * 0.645); c.lineTo(w * 0.595, h * 0.685); c.lineTo(w * 0.67, h * 0.6); c.stroke(); c.restore();
    },
    tienda: function (c, r) {
      var b = encajar(r, 0.86), w = b.w, h = b.h; c.save(); c.translate(b.x, b.y); c.lineWidth = w * 0.065;
      c.strokeStyle = tono(0.62, 1); c.beginPath(); c.moveTo(w * 0.3, h * 0.36); c.lineTo(w * 0.3, h * 0.24); c.arc(w * 0.5, h * 0.24, w * 0.2, Math.PI, 0); c.lineTo(w * 0.7, h * 0.36); c.stroke();
      c.fillStyle = tono(0.55, 1); c.beginPath(); c.moveTo(w * 0.1, h * 0.28); c.lineTo(w * 0.9, h * 0.28); c.lineTo(w, h); c.lineTo(0, h); c.fill();
      c.strokeStyle = tono(1, 0, 1); c.beginPath(); c.moveTo(w * 0.3, h * 0.27); c.lineTo(w * 0.3, h * 0.44); c.moveTo(w * 0.7, h * 0.27); c.lineTo(w * 0.7, h * 0.44); c.stroke();
      caja(c, w * 0.24, h * 0.6, w * 0.52, h * 0.08, 1); caja(c, w * 0.24, h * 0.75, w * 0.32, h * 0.08, 1); c.restore();
    },
    contenido: function (c, r) {
      var b = encajar(r, 1.02), g = b.w * 0.04, w = (b.w - g * 2) / 3, h = (b.h - g) / 2, F = [[0.45, 1], [0.85, 0, 1], [0.3], [0.95], [0.45, 1], [0.7, 0, 1]];
      F.forEach(function (n, i) { caja(c, b.x + (i % 3) * (w + g), b.y + (i / 3 | 0) * (h + g), w, h, tono(n[0], n[1], n[2])); });
      var X = function (k) { return b.x + k * (w + g); }, y = b.y + h + g; c.fillStyle = tono(1); c.beginPath(); c.arc(X(0) + w / 2, b.y + h / 2, w * 0.27, 0, 7); c.fill();
      caja(c, X(1) + w * 0.2, b.y + h * 0.24, w * 0.6, h * 0.1, tono(0.5, 1)); caja(c, X(1) + w * 0.2, b.y + h * 0.42, w * 0.6, h * 0.1, tono(0.5, 1)); caja(c, X(1) + w * 0.2, b.y + h * 0.6, w * 0.36, h * 0.1, tono(0.5, 1));
      caja(c, X(2) + w * 0.2, b.y + h * 0.16, w * 0.6, h * 0.68, tono(0.8, 1)); caja(c, X(0) + w * 0.18, y + h * 0.18, w * 0.64, h * 0.42, tono(0.45, 0, 1));
      var s = w * 0.24; c.fillStyle = tono(1); c.beginPath(); c.moveTo(X(1) + w / 2 - s * 0.7, y + h / 2 - s); c.lineTo(X(1) + w / 2 + s, y + h / 2); c.lineTo(X(1) + w / 2 - s * 0.7, y + h / 2 + s); c.fill();
      c.fillStyle = tono(1, 1); c.beginPath(); c.arc(X(2) + w / 2, y + h / 2, w * 0.2, 0, 7); c.fill();
    },
    video: function (c, r) {
      var b = encajar(r, 1.25), w = b.w, h = b.h, s = h * 0.15, cx = w / 2, cy = h * 0.345; c.save(); c.translate(b.x, b.y);
      caja(c, 0, 0, w, h * 0.69, tono(0.4, 1)); c.fillStyle = tono(1, 0, 1); c.beginPath(); c.moveTo(cx - s * 0.75, cy - s); c.lineTo(cx + s, cy); c.lineTo(cx - s * 0.75, cy + s); c.fill();
      [[0, 0.24, 0.5, 1, 0], [0.27, 0.33, 0.9, 0, 1], [0.63, 0.15, 0.4, 1, 0], [0.81, 0.19, 0.7, 1, 0]].forEach(function (k) { caja(c, w * k[0], h * 0.77, w * k[1], h * 0.1, tono(k[2], k[3], k[4])); });
      [[0, 0.42, 0.35], [0.45, 0.55, 0.65]].forEach(function (k) { caja(c, w * k[0], h * 0.91, w * k[1], h * 0.09, tono(k[2], 1)); }); caja(c, w * 0.47, h * 0.73, w * 0.018, h * 0.27, tono(1.0)); c.restore();
    }
  };

  /* ---------- Sombreadores ---------- */
  var VS = '#version 300 es\nprecision highp float;precision highp int;layout(location=0) in vec3 p;layout(location=1) in vec3 n;' +
    'uniform ivec2 G;uniform mat4 M;uniform highp sampler2D A;out vec3 P;flat out vec3 N;flat out float H;flat out vec3 K;' +
    'void main(){ivec2 c=ivec2(gl_InstanceID%G.x,gl_InstanceID/G.x);vec4 a=texelFetch(A,c,0);H=a.r;K=a.gba;float s=.5-.022*(1.-max(K.x,max(smoothstep(0.,.5,K.y),smoothstep(0.,.5,K.z))));' +
    'vec2 o=vec2(float(c.x)-float(G.x-1)*.5,float(G.y-1)*.5-float(c.y));P=vec3(o+p.xy*s*2.,mix(-5.,H,p.z));N=n;gl_Position=M*vec4(P,1.);}';
  var FS = '#version 300 es\nprecision highp float;precision highp int;in vec3 P;flat in vec3 N;flat in float H;flat in vec3 K;out vec4 O;' +
    'uniform ivec2 G;uniform highp sampler2D A;uniform vec3 cCara,cAlto,cTinta,cAcento,cIzq,cDer,cArr,cSombra;uniform int pasos;' +
    'float alt(vec2 q){ivec2 c=ivec2(floor(vec2(q.x+float(G.x)*.5,float(G.y)*.5-q.y)));if(c.x<0||c.y<0||c.x>=G.x||c.y>=G.y)return 0.;return texelFetch(A,c,0).r;}' +
    'void main(){vec2 L=normalize(vec2(-.72,.69));float so=0.;vec2 q=P.xy+N.xy*.06;for(int i=1;i<=pasos;i++){float t=float(i)*.62;float d=alt(q+L*t)-(P.z+t*.74+.05);so=max(so,clamp(d*1.6,0.,1.)*(1.-t/14.));}' +
    'vec3 b=mix(cCara,cAlto,smoothstep(.4,5.,P.z)*(1.-K.x));b=mix(b,cTinta,smoothstep(.3,.7,K.y));b=mix(b,cAcento,smoothstep(.3,.7,K.z));vec3 c;' +
    'if(N.z>.5){float ao=0.;ao+=max(0.,alt(P.xy+vec2(1.,0.))-P.z);ao+=max(0.,alt(P.xy-vec2(1.,0.))-P.z);ao+=max(0.,alt(P.xy+vec2(0.,1.))-P.z);ao+=max(0.,alt(P.xy-vec2(0.,1.))-P.z);' +
    'c=mix(b,mix(b,cSombra,.5)*.9,so*.8);c*=1.-min(.34,ao*.035);}' +
    'else{float hv=alt(P.xy+N.xy*.55),e=smoothstep(.12,1.1,H-hv)*step(hv-.02,P.z);vec3 k=N.x<-.5?cIzq:N.x>.5?cDer*.93:N.y>.5?cArr:mix(cDer,cSombra,.55);float f=clamp((H-P.z)/max(H+.6,1.),0.,1.);k*=1.-.34*f*f;if(dot(N.xy,L)>0.)k=mix(k,cSombra,so*.5);c=mix(b*mix(.9,1.,K.x),k,e);}' +
    'O=vec4(c,1.);}';

  var CLAVES = ['Cara', 'Alto', 'Tinta', 'Acento', 'Izq', 'Der', 'Arr', 'Sombra'], VARS = ['--fondo', '--suave', '--tinta', '--fucsia', '--fucsia', '--lila', '--lima', ''];
  /* acepta "#rrggbb", cualquier color CSS o el nombre de un token ("--lila") */
  function rgb(el, s) {
    if (/^--/.test(s)) s = getComputedStyle(el).getPropertyValue(s).trim() || '#000000'; var m = /^#([0-9a-f]{6})$/i.exec(s);
    if (!m) { var x = document.createElement('canvas').getContext('2d'); x.fillStyle = s; m = /^#([0-9a-f]{6})$/i.exec(x.fillStyle) || [0, 'dde2e6']; }
    var n = parseInt(m[1], 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  /* Muro(el, {forma, texto, paso, region, altura, calma, activo}) -> {forma(), texto(), girar(), color(), destruir()} */
  function Muro(el, o) {
    o = o || {}; if (o.logo) LOGO = o.logo; if (o.peso) PESO = o.peso; if (o.junto != null) JUNTO = o.junto;
    var cv = document.createElement('canvas'); cv.className = 'muro-lienzo'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); el.classList.add('muro');
    var gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
    var nada = function () {}, api = { forma: nada, texto: nada, girar: nada, color: nada, destruir: nada, con3d: false };
    if (!gl) { cv.remove(); el.classList.add('muro-sin3d'); return api; }
    var compilar = function (t, s) { var h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; };
    var pr = gl.createProgram(); gl.attachShader(pr, compilar(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, compilar(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    var U = {}; ['G', 'M', 'A', 'pasos'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); }); CLAVES.forEach(function (k) { U[k] = gl.getUniformLocation(pr, 'c' + k); });
    /* un prisma: frente y cuatro cantos */
    var v = [], Q = function (a, b, c, d, n) { [a, b, c, a, c, d].forEach(function (p) { v.push(p[0], p[1], p[2], n[0], n[1], n[2]); }); }, h = 0.5;
    Q([-h, -h, 1], [h, -h, 1], [h, h, 1], [-h, h, 1], [0, 0, 1]);
    Q([h, -h, 0], [h, h, 0], [h, h, 1], [h, -h, 1], [1, 0, 0]); Q([-h, h, 0], [-h, -h, 0], [-h, -h, 1], [-h, h, 1], [-1, 0, 0]);
    Q([h, h, 0], [-h, h, 0], [-h, h, 1], [h, h, 1], [0, 1, 0]); Q([-h, -h, 0], [h, -h, 0], [h, -h, 1], [-h, -h, 1], [0, -1, 0]);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); });
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);

    var W = 1, Hh = 1, C = 1, R = 1, VC = 1, VR = 1, paso = 10, D = 100, tan = Math.tan(13 * Math.PI / 180);
    var X, V, T, T2, Dl, Kc, Kt, I0, I1, A0, A1, dat, t0 = -1e9, forma = o.forma || 'plano', texto = o.texto || '', region = o.region || null, max = o.altura || 7;
    var lista = null, niv = -1, yaw = 0, pit = 0, tyaw = 0, tpit = 0, gx = 0, gy = 0, mx = -1e4, my = -1e4, vis = true, raf = 0, listo = false, ultimo = 0, cc = document.createElement('canvas'), cx = cc.getContext('2d', { willReadFrequently: true });

    function mapa(dest) {
      /* se dibuja al triple y se toma la muestra del centro: bordes limpios, sin medias alturas */
      if (cc.width !== C * 3 || cc.height !== R * 3) { cc.width = C * 3; cc.height = R * 3; } cx.setTransform(3, 0, 0, 3, 0, 0); cx.fillStyle = '#000'; cx.fillRect(0, 0, C, R);
      var f = typeof region === 'function' ? region(W, Hh) : region || { x: 0.08, y: 0.08, w: 0.84, h: 0.84 }, ox = (C - VC) / 2, oy = (R - VR) / 2;
      (FORMAS[forma] || FORMAS.plano)(cx, { x: ox + f.x * VC, y: oy + f.y * VR, w: f.w * VC, h: f.h * VR }, texto);
      var d = cx.getImageData(0, 0, C * 3, R * 3).data, i, j, k, q; for (j = 0, k = 0; j < R; j++) for (i = 0; i < C; i++, k++) { q = ((j * 3 + 1) * C * 3 + i * 3 + 1) * 4; dest[k] = d[q] / 255 * max; I1[k] = d[q + 1] / 255; A1[k] = d[q + 2] / 255; }
    }
    function medir() {
      var r = el.getBoundingClientRect(); W = Math.max(1, el.clientWidth || r.width); Hh = Math.max(1, el.clientHeight || r.height);
      paso = o.paso || (W < 700 ? 4.6 : clamp(W / [120, 170, 220][niv = Nivel.n], 6, 14)); var dpr = Nivel.dpr([1, 1.25, 2]);
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); gl.viewport(0, 0, cv.width, cv.height);
      VC = W / paso; VR = Hh / paso; D = VR / 2 / tan; C = Math.ceil(VC * 1.24) + 6; R = Math.ceil(VR * 1.2) + 6;
      var n = C * R; X = new Float32Array(n); V = new Float32Array(n); T = new Float32Array(n); T2 = new Float32Array(n); Dl = new Float32Array(n); Kc = new Float32Array(n); Kt = new Float32Array(n); I0 = new Float32Array(n); I1 = new Float32Array(n); A0 = new Float32Array(n); A1 = new Float32Array(n); dat = new Float32Array(n * 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, C, R, 0, gl.RGBA, gl.FLOAT, dat); gl.uniform2i(U.G, C, R); gl.uniform1i(U.pasos, W < 700 ? 9 : 14);
      mapa(T); calma(); if (quieto() || listo) { X.set(T); Kc.set(Kt); I0.set(I1); A0.set(A1); } else barrido(0, R); pedir();
    }
    /* zonas de calma: detrás del texto el muro se aplana para que se lea */
    function calma() {
      Kt.fill(0); if (!o.calma) return; var b = cv.getBoundingClientRect(), ox = (C - VC) / 2, oy = (R - VR) / 2;
      (typeof o.calma === 'function' ? o.calma() : lista || (lista = [].slice.call(document.querySelectorAll(o.calma)))).forEach(function (e) {
        var r = e.getBoundingClientRect(); if (r.bottom < b.top || r.top > b.bottom || !r.width) return;
        var x0 = (r.left - b.left) / paso + ox - 1, x1 = (r.right - b.left) / paso + ox + 1, y0 = (r.top - b.top) / paso + oy - 1, y1 = (r.bottom - b.top) / paso + oy + 1, M = 9, dx, dy, k, v;
        for (var j = Math.max(0, y0 - M | 0); j < Math.min(R, y1 + M); j++) for (var i = Math.max(0, x0 - M | 0); i < Math.min(C, x1 + M); i++) {
          dx = Math.max(x0 - i, i - x1, 0); dy = Math.max(y0 - j, j - y1, 0); v = clamp(1 - Math.sqrt(dx * dx + dy * dy) / M, 0, 1); v = v * v * (3 - 2 * v); k = j * C + i; if (v > Kt[k]) Kt[k] = v;
        }
      });
    }
    function barrido(ci, cj) { t0 = performance.now(); for (var j = 0, k = 0; j < R; j++) for (var i = 0; i < C; i++, k++) Dl[k] = Math.hypot(i - ci, (j - cj) * 0.8) * 7; }
    function cambiar() { T2.set(T); mapa(T); if (quieto()) { t0 = -1e9; X.set(T); I0.set(I1); A0.set(A1); V.fill(0); pedir(); } else { for (var k = 0; k < Dl.length; k++) if (performance.now() - t0 > Dl[k]) T2[k] = X[k]; barrido(forma === 'nombre' ? C * 0.2 : 0, R / 2); pedir(); } }

    var m = new Float32Array(16);
    function matriz() {
      var cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pit), sp = Math.sin(pit);
      /* cámara en órbita alrededor del centro del muro */
      var z = [syw * cp, sp, cyw * cp], x = [cyw, 0, -syw], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
      var f = 1 / tan, as = W / Hh, zn = D * 0.3, zf = D * 2.2, a = (zf + zn) / (zn - zf), b = 2 * zf * zn / (zn - zf), e = D * 0.985;
      for (var i = 0; i < 3; i++) { m[i * 4] = f / as * x[i]; m[i * 4 + 1] = f * y[i]; m[i * 4 + 2] = a * z[i]; m[i * 4 + 3] = -z[i]; }
      m[12] = 0; m[13] = 0; m[14] = -e * a + b; m[15] = e; gl.uniformMatrix4fv(U.M, false, m);
    }
    function cuadro(t) {
      raf = 0; if (!vis || document.hidden || o.activo && !o.activo()) return; Nivel.cuadro(t); if (niv !== Nivel.n) { medir(); cancelAnimationFrame(raf); raf = 0; } var q = quieto(), dt = clamp((t - ultimo) / 16.7 || 1, 0.1, 8); ultimo = t; /* en equipos lentos se calcula en varios pasos, para que tarde lo mismo */
      var np = Math.ceil(dt / 2.2), h = dt / np, u, ac = function (k) { return 1 - Math.pow(1 - k, dt); }, k12 = ac(0.12), k14 = ac(0.14), k05 = ac(0.055);
      if (o.calma) calma();
      tyaw = q ? gx : gx + (mx > -9e3 ? (mx / W - 0.5) * 0.42 : Math.sin(t * 0.00035) * 0.12); tpit = q ? gy : gy + (my > -9e3 ? (my / Hh - 0.5) * 0.26 : Math.sin(t * 0.00027) * 0.05);
      yaw += (tyaw - yaw) * (q ? 1 : k05); pit += (tpit - pit) * (q ? 1 : k05);
      var ci = (C - VC) / 2 + mx / paso, cj = (R - VR) / 2 + my / paso, el0 = t - t0, s = t * 0.001, amp = o.ola == null ? 0.55 : o.ola, j, i, k = 0, meta, d2, kk, k4, mov = !q, fr = Math.pow(0.8, h);
      for (j = 0; j < R; j++) { var sj = Math.sin(j * 0.085 + s * 0.7); for (i = 0; i < C; i++, k++) {
        meta = el0 > Dl[k] || q ? T[k] : T2[k];
        if (mov) { meta += amp * (1 + Math.sin(i * 0.1 + s * 0.9 + sj * 1.7) * sj); d2 = (i - ci) * (i - ci) + (j - cj) * (j - cj); if (d2 < 170) meta += 3.4 * Math.exp(-d2 / 34); }
        Kc[k] += (Kt[k] - Kc[k]) * (q ? 1 : k12); kk = Kc[k]; meta *= 1 - kk;
        if (q) X[k] = meta; else for (u = 0; u < np; u++) { V[k] = (V[k] + (meta - X[k]) * 0.055 * h) * fr; X[k] += V[k] * h; }
        if (el0 > Dl[k] || q) { I0[k] += (I1[k] - I0[k]) * (q ? 1 : k14); A0[k] += (A1[k] - A0[k]) * (q ? 1 : k14); }
        k4 = k * 4; dat[k4] = X[k] < 0.004 ? 0 : X[k]; dat[k4 + 1] = kk; dat[k4 + 2] = I0[k] * (1 - kk); dat[k4 + 3] = A0[k] * (1 - kk); } }
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, C, R, gl.RGBA, gl.FLOAT, dat); matriz(); tinte(q ? 1 : ac(0.085));
      var f = COL[0]; gl.clearColor(f[0], f[1], f[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, C * R);
      if (!listo) { listo = true; el.classList.add('muro-listo'); } if (!q) pedir();
    }
    function pedir() { if (!raf) raf = requestAnimationFrame(cuadro); }
    /* colores: {cara, alto, tinta, acento, izq, der, arr, sombra}; lo que falta sale de los tokens del tema */
    var COL, DES, pal = o.colores || {};
    function color(c) {
      if (c) pal = c; var cs = getComputedStyle(el); LETRA = cs.getPropertyValue('--font-titulo').trim() || cs.fontFamily;
      DES = CLAVES.map(function (k, i) { var v = pal[k.toLowerCase()]; return v || i < 7 ? rgb(el, v || VARS[i]) : null; }); if (!DES[7]) DES[7] = DES[0][1] > 0.4 ? DES[5].map(function (v) { return v * 0.62; }) : [0.01, 0.06, 0.045];
      if (!COL || quieto()) COL = DES.map(function (v) { return v.slice(); }); pedir();
    }
    function tinte(a) { for (var i = 0; i < 8; i++) { for (var j = 0; j < 3; j++) COL[i][j] += (DES[i][j] - COL[i][j]) * a; gl.uniform3fv(U[CLAVES[i]], COL[i]); } }
    var mover = function (e) { if (e.pointerType === 'touch') return; var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, salir = function () { mx = my = -1e4; };
    var tocar = function (e) { var r = cv.getBoundingClientRect(), p = e.touches[0]; mx = p.clientX - r.left; my = p.clientY - r.top; };
    addEventListener('pointermove', mover, { passive: true }); document.documentElement.addEventListener('pointerleave', salir);
    addEventListener('touchmove', tocar, { passive: true }); addEventListener('touchend', salir, { passive: true });
    var io = new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) pedir(); }); io.observe(el);
    var ro = new ResizeObserver(function () { if (Math.abs(el.clientWidth - W) > 1 || Math.abs(el.clientHeight - Hh) > 90) medir(); }); ro.observe(el);
    var alVer = function () { if (!document.hidden) pedir(); }; document.addEventListener('visibilitychange', alVer); mq.addEventListener('change', function () { salir(); cambiar(); });
    if (quieto()) addEventListener('scroll', pedir, { passive: true });
    color(); medir();
    if (document.fonts && document.fonts.load) document.fonts.load(PESO + ' 40px ' + LETRA).then(function () { cambiar(); }).catch(nada);
    return {
      con3d: true, forma: function (f, reg) { if (reg !== undefined) region = reg; if (f === forma && reg === undefined) return; forma = f; cambiar(); },
      texto: function (t) { texto = t; if (forma === 'nombre') cambiar(); }, girar: function (a, b) { gx = a || 0; gy = b || 0; }, color: color,
      pedir: pedir, destruir: function () { cancelAnimationFrame(raf); vis = false; io.disconnect(); ro.disconnect(); removeEventListener('pointermove', mover); cv.remove(); }
    };
  }

/*RELIEVE>*/
  /* ---------- Inclinar: el teléfono como mando. Sensor de movimiento donde existe, dedo donde no ---------- */
  var INC = { x: 0, y: 0, hay: false }, incB = null, incG = null, arr = { x: 0, y: 0, tx: 0, ty: 0, on: false, x0: 0, y0: 0 };
  function alOrientar(e) {
    if (e.gamma == null || e.beta == null) return; var g = e.gamma, b = e.beta, a = screen.orientation ? screen.orientation.angle : 0, k; if (a === 90) { k = g; g = b; b = -k; } else if (a === 270) { k = g; g = -b; b = k; }
    if (incB === null || Math.abs(b - incB) > 70) { incB = b; incG = g; } incB += (b - incB) * 0.01; incG += (g - incG) * 0.01; INC.hay = true; var nx = clamp((g - incG) / 20, -1, 1), ny = clamp((b - incB) / 20, -1, 1); /* el temblor de la mano no cuenta */ if (Math.abs(nx - INC.x) > 0.03) INC.x += (nx - INC.x) * 0.5; if (Math.abs(ny - INC.y) > 0.03) INC.y += (ny - INC.y) * 0.5;
  }
  addEventListener('deviceorientation', alOrientar);
  addEventListener('touchstart', function (e) { var p = e.touches[0]; arr.on = !!(e.target.closest && e.target.closest('.muro,.sobre-escena,[data-muro]')); arr.x0 = p.clientX; arr.y0 = p.clientY; }, { passive: true });
  addEventListener('touchmove', function (e) { if (!arr.on) return; var p = e.touches[0], dx = p.clientX - arr.x0, dy = p.clientY - arr.y0; if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { arr.on = false; arr.tx = 0; return; } arr.tx = clamp(dx / 130, -1, 1); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { addEventListener(n, function () { arr.on = false; arr.tx = arr.ty = 0; }, { passive: true }); });
  /* Inclinar() -> {x, y} de −1 a 1 · Inclinar.pedir() pide permiso en iPhone (tiene que salir de un toque) */
  function Inclinar() { return { x: clamp(INC.x + arr.x, -1.2, 1.2), y: clamp(INC.y, -1.2, 1.2), sensor: INC.hay }; }
  Inclinar.pide = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  Inclinar.pedir = function () { return Inclinar.pide ? DeviceOrientationEvent.requestPermission().then(function (r) { return r === 'granted'; }) : Promise.resolve(true); };

  /* ---------- Relieve: las mismas figuras del muro en volumen macizo, con borde nítido a cualquier tamaño. Es el 3D del celular ---------- */
  var RV = '#version 300 es\nin vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
  var RF = '#version 300 es\nprecision highp float;precision highp int;uniform sampler2D A,B;uniform vec2 R,V,toque;uniform vec4 caja;uniform float H,t,celda,fz,brillo,linea;uniform int pasos;uniform vec3 cCara,cAlto,cTinta,cAcento,cIzq,cDer,cArr,cSombra;out vec4 O;' +
    'float az(vec2 c){return fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);}' +
    'vec3 mapa(vec2 p,float l){vec2 u=p/R;vec3 b=textureLod(B,u,l).rgb;if(t<1.){vec2 c=floor(p/celda),n=R/celda;float d=(c.x/n.x*.55+(1.-c.y/n.y)*.45)*.62+az(c)*.16,k=clamp((t-d)/.22,0.,1.),e=k-1.;float w=1.+2.2*e*e*e+1.2*e*e;vec3 a=textureLod(A,u,l).rgb;b=vec3(max(0.,mix(a.r,b.r,w)),mix(a.gb,b.gb,step(.35,k)));}' +
    'if(fz>.001){vec2 d=(p-toque)/(celda*4.6);b.r*=1.+fz*.75*exp(-dot(d,d));}return b*smoothstep(linea-celda*2.,linea+celda*3.,p.y);}' +
    'void main(){vec2 s=gl_FragCoord.xy;if(s.x<caja.x||s.y<caja.y||s.x>caja.z||s.y>caja.w){O=vec4(cCara,1.);return;}' +
    'vec2 v=V+(s-(caja.xy+caja.zw)*.5)/R.x*-.12;float T=H*1.75,z=T,pz=T,dz=T/float(pasos);bool f=false;vec3 m=vec3(0.);vec2 p=s;' +
    'for(int i=0;i<pasos;i++){pz=z;z-=dz;p=s+v*z;m=mapa(p,0.);if(m.r*H>=z&&z>0.){f=true;break;}}' +
    'if(f){float a=z,b=pz;for(int i=0;i<6;i++){float c=(a+b)*.5;m=mapa(s+v*c,0.);if(m.r*H>=c)a=c;else b=c;}z=a;}else z=0.;p=s+v*z;' +
    /* de qué pared se trata: se mira un poco más adentro de la pieza y se toma el perfil suavizado, así el canto sale limpio */
    'float px=max(1.,R.x/420.);vec2 dir=normalize(v+vec2(1e-5));vec3 dn=mapa(p-dir*px*1.6,0.);float hT=dn.r*H;bool lado=f&&hT-z>px*1.5;vec3 K;' +
    'if(lado){float o=px*2.6;vec2 q=p-dir*px*.8,g=vec2(mapa(q-vec2(o,0.),2.).r-mapa(q+vec2(o,0.),2.).r,mapa(q-vec2(0.,o),2.).r-mapa(q+vec2(0.,o),2.).r);vec2 n=g/max(length(g),1e-4);' +
    'float ax=abs(n.x),ay=abs(n.y)*.92;vec3 lx=n.x<0.?cIzq:cDer,ly=n.y>0.?cArr:mix(cSombra,cTinta,.35);K=mix(lx,ly,smoothstep(-.05,.05,ay-ax));K*=.84+.2*clamp(z/max(hT,1.),0.,1.);}' +
    'else{m=mapa(p,0.);if(f&&m.r<dn.r)m=dn;float al=smoothstep(.02,.2,m.r);K=mix(mix(mix(cCara,cAlto,al),cTinta,m.g),cAcento,m.b);' +
    'if(al>.4){float h=m.r*H;if(h-mapa(p+vec2(-1.1,1.1)*px,0.).r*H>H*.12)K=mix(K,vec3(1.),.2);float b=fract((p.x+p.y*.45)/R.x*.8-brillo);K+=(.5+.5*m.g)*.13*exp(-pow((b-.5)*7.,2.));}}' +
    'if(!lado){float oc=0.;for(int i=1;i<=9;i++){float k=float(i)/9.;k*=k;float zz=z+k*H*.95;oc+=smoothstep(0.,H*.2,mapa(p+vec2(-.62,.78)*k*H*.95,1.+k*3.5).r*H-zz-H*.03)*(1.-k*.55);}oc=min(1.,oc/4.2);K=mix(K,cSombra,oc*(m.g>.5?0.:.26));}' +
    'O=vec4(K,1.);}';
  function Relieve(el, o) {
    o = o || {}; if (o.logo) LOGO = o.logo; var cv = document.createElement('canvas'), nada = function () {}, api = { forma: nada, texto: nada, girar: nada, color: nada, linea: nada, destruir: nada, con3d: false }; cv.className = 'muro-lienzo'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); el.classList.add('muro');
    var gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) { cv.remove(); el.classList.add('muro-sin3d'); return api; }
    var comp = function (k, s) { var h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, pr = gl.createProgram(); gl.attachShader(pr, comp(gl.VERTEX_SHADER, RV)); gl.attachShader(pr, comp(gl.FRAGMENT_SHADER, RF)); gl.linkProgram(pr); gl.useProgram(pr);
    var U = {}; ['A', 'B', 'R', 'V', 'toque', 'caja', 'H', 't', 'celda', 'fz', 'brillo', 'linea', 'pasos'].concat(CLAVES.map(function (k) { return 'c' + k; })).forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); var lq = gl.getAttribLocation(pr, 'q'); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
    var tx = [0, 1].map(function (i) { var x = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); return x; }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    var W = 1, Hh = 1, dpr = 1, cal = 1, forma = o.forma || 'plano', texto = o.texto || '', region = o.region || null, act = 1, prog = 1, dur = 1050, raf = 0, vis = true, yaw = 0, pit = 0, gx = 0, gy = 0, mx = 0, my = 0, fz = 0, fzm = 0, ult = 0, cuenta = 0, suma = 0, cajaA = null, cajaB = null, COL, DES, pal = o.colores || {}, L = [document.createElement('canvas'), document.createElement('canvas')], alto = 58, lin = 1e4, linM = 1e4;
    function dibujar(i) {
      alto = { nodenda: 30, nombre: Math.max(26, 48 - texto.length * 1.2), simbolo: 62 }[forma] || (forma === 'plano' ? alto : 52);
      var c = L[i], x, f = typeof region === 'function' ? region(W, Hh) : region || { x: 0.08, y: 0.08, w: 0.84, h: 0.84 }; c.width = Math.round(W * TD); c.height = Math.round(Hh * TD); x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
      var r = { x: f.x * c.width, y: f.y * c.height, w: f.w * c.width, h: f.h * c.height }; (FORMAS[forma] || FORMAS.plano)(x, r, texto); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      var m = alto * TD * 1.5; return forma === 'plano' ? null : [r.x - m, c.height - r.y - r.h - m, r.x + r.w + m, c.height - r.y + m];
    }
    var TD = Math.min(devicePixelRatio || 1, tactil ? 1.5 : 1.75), niv = -1;
    function lienzo() { niv = Nivel.n; dpr = Nivel.dpr(tactil ? [1, 1.25, 1.6] : [1, 1.25, 1.75]); var a = Math.round(W * dpr), b = Math.round(Hh * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; gl.viewport(0, 0, a, b); } }
    function medir() { W = Math.max(1, el.clientWidth); Hh = Math.max(1, el.clientHeight); lienzo(); cajaB = dibujar(act); cajaA = cajaB; prog = 1; pedir(); }
    function cambiar() { act = 1 - act; cajaA = cajaB; cajaB = dibujar(act); prog = quieto() ? 1 : 0; pedir(); }
    function cuadro(t) {
      raf = 0; if (!vis || document.hidden) { ult = 0; return; } if (o.activo && !o.activo()) { ult = 0; return; } Nivel.cuadro(t); if (niv !== Nivel.n) lienzo(); var q = quieto(), dt = ult ? Math.min(100, t - ult) : 16, i, j, n = Inclinar(), k = q ? 1 : 1 - Math.pow(0.9, dt / 16.7); ult = t;
      arr.x += (arr.tx - arr.x) * k; arr.y += (arr.ty - arr.y) * k; if (prog < 1) prog = Math.min(1, prog + dt / dur);
      yaw += (gx + (q ? 0 : n.x * 0.62 + Math.sin(t * 0.0006) * 0.1) - yaw) * k; pit += (gy + (q ? 0 : n.y * 0.3 + Math.sin(t * 0.00047) * 0.05) - pit) * k; fz += (fzm - fz) * k; for (i = 0; i < 8; i++) { for (j = 0; j < 3; j++) COL[i][j] += (DES[i][j] - COL[i][j]) * (q ? 1 : k * 0.9); gl.uniform3fv(U['c' + CLAVES[i]], COL[i]); }
      gl.uniform1i(U.A, 1 - act); gl.uniform1i(U.B, act); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.V, Math.sin(yaw), Math.sin(pit)); gl.uniform2f(U.toque, mx * dpr, cv.height - my * dpr); lin += (linM - lin) * (q || lin > 9e3 ? 1 : 1 - Math.pow(0.6, dt / 16.7)); gl.uniform1f(U.linea, cv.height - lin * dpr); gl.uniform1f(U.fz, fz); gl.uniform1f(U.H, alto * dpr); gl.uniform1f(U.t, prog); gl.uniform1f(U.celda, 11 * dpr); gl.uniform1f(U.brillo, yaw * 1.1 + pit * 0.6);
      var a = prog < 1 ? cajaA : null, b = cajaB, u = a && b ? [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])] : a || b || [0, 0, 0, 0]; j = dpr / TD; gl.uniform1i(U.pasos, [18, 24, 34][niv]); gl.uniform4f(U.caja, u[0] * j, u[1] * j, u[2] * j, u[3] * j); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!q) pedir();
    }
    function pedir() { if (!raf) raf = requestAnimationFrame(cuadro); }
    function color(c) { if (c) pal = c; var cs = getComputedStyle(el); LETRA = cs.getPropertyValue('--font-titulo').trim() || cs.fontFamily; DES = CLAVES.map(function (k, i) { var v = pal[k.toLowerCase()]; return v || i < 7 ? rgb(el, v || VARS[i]) : null; }); if (!DES[7]) DES[7] = DES[0][1] > 0.4 ? DES[5].map(function (v) { return v * 0.5; }) : [0.01, 0.06, 0.045]; if (!COL || quieto()) COL = DES.map(function (v) { return v.slice(); }); pedir(); }
    function tocar(e) { var r = cv.getBoundingClientRect(), p = e.touches[0]; mx = p.clientX - r.left; my = p.clientY - r.top; fzm = 1; } function soltar() { fzm = 0; }
    addEventListener('touchstart', tocar, { passive: true }); addEventListener('touchmove', tocar, { passive: true }); addEventListener('touchend', soltar, { passive: true }); addEventListener('touchcancel', soltar, { passive: true });
    var io = new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; ult = 0; if (vis) pedir(); }); io.observe(el); var ro = new ResizeObserver(function () { if (Math.abs(el.clientWidth - W) > 1 || Math.abs(el.clientHeight - Hh) > 90) medir(); }); ro.observe(el); document.addEventListener('visibilitychange', function () { if (!document.hidden) pedir(); }); if (quieto()) addEventListener('scroll', pedir, { passive: true });
    color(); medir(); if (document.fonts && document.fonts.load) document.fonts.load(PESO + ' 40px ' + LETRA).then(function () { if (forma !== 'plano') { cajaB = dibujar(act); pedir(); } }).catch(nada);
    return { con3d: true, pedir: pedir, linea: function (y) { linM = y; if (quieto()) pedir(); }, forma: function (f, reg) { if (reg !== undefined) region = reg; if (f === forma && reg === undefined) return; forma = f; cambiar(); }, texto: function (x) { texto = x; if (forma === 'nombre') cambiar(); }, girar: function (a, b) { gx = a || 0; gy = b || 0; if (quieto()) pedir(); }, color: color, destruir: function () { cancelAnimationFrame(raf); vis = false; io.disconnect(); ro.disconnect(); cv.remove(); } };
  }
/*<RELIEVE*/

  /* Recorrido(el, fn) : avisa cuánto se recorrió de un bloque alto con hijo fijo, de 0 a 1, suavizado */
  function Recorrido(el, fn, o) {
    o = o || {}; var p = -1, vis = false, raf = 0, ult = 0, g = Marco.geo(el), caja = { top: 0, height: 0 };
    function cuadro(t) {
      raf = 0; if (!vis) { ult = 0; return; } caja.top = g.y - Marco.y; caja.height = g.h; var d = clamp(-caja.top / Math.max(1, g.h - Marco.alto), 0, 1), k = 1 - Math.exp(-Math.min(64, ult ? t - ult : 16) / (tactil ? 80 : 95)), tope = Math.min(64, ult ? t - ult : 16) / 950; ult = t;
      if (p < 0 || quieto() || o.directo || caja.top > Marco.alto || caja.top + caja.height < 0) p = d; else { p += clamp((d - p) * k, -tope, tope); if (Math.abs(d - p) < 0.0006) p = d; } fn(p, caja); if (p !== d) pedir(); else ult = 0;
    }
    function pedir() { if (!raf && vis) raf = requestAnimationFrame(cuadro); }
    new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; pedir(); }, { rootMargin: '30%' }).observe(el);
    addEventListener('scroll', pedir, { passive: true }); Marco.alCambiar(function () { p = -1; pedir(); }); vis = true; pedir(); return { pedir: pedir };
  }

  /* Union(el) : "nodo + tienda" se juntan hasta formar "nodenda". Devuelve {ver(p)} con p de 0 a 1 */
  function Union(el) {
    var K = {}, F, W, y0, tam; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'nodo más tienda es igual a nodenda'); el.textContent = ''; el.classList.add('union');
    [['nod', 'nod'], ['o', 'o'], ['mas', '+'], ['ti', 'ti'], ['enda', 'enda']].forEach(function (d) { var s = document.createElement('span'); s.className = 'union-' + d[0]; s.textContent = d[1]; s.setAttribute('aria-hidden', 'true'); el.appendChild(s); K[d[0]] = { e: s }; });
    var pt = document.createElement('span'); pt.className = 'union-punto'; pt.setAttribute('aria-hidden', 'true'); el.appendChild(pt);
    var base = document.createElement('i'); base.className = 'union-base'; K.nod.e.appendChild(base);
    var suave = function (a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, u = 0;
    function medir() {
      W = el.clientWidth; F = 200; el.style.setProperty('--t', F + 'px'); Object.keys(K).forEach(function (k) { K[k].w = K[k].e.offsetWidth; }); y0 = base.offsetTop;
      var g = F * 0.17, a = K.nod.w + K.o.w + g * 2 + K.mas.w + K.ti.w + K.enda.w, b = K.nod.w + K.enda.w + F * 0.17; tam = { g: g, a: a, b: b, s0: W / a, s1: Math.min(W / b, (el.dataset.max || 1e4) / F) }; el.style.height = F * 1.02 * Math.min(tam.s1, W / b) + 'px'; ver(u);
    }
    function ver(p) {
      u = p; var m = suave(0.12, 0.62, p), fu = suave(0.1, 0.4, p), s = tam.s0 + (tam.s1 - tam.s0) * m, an = (tam.a + (tam.b - tam.a) * m) * s, x = (W - an) / 2, alto = el.clientHeight, y = (alto - F * s) / 2 - F * s * 0.02;
      var g = tam.g * (1 - m), po = function (k, X, Y, o) { K[k].e.style.transform = 'translate(' + X.toFixed(2) + 'px,' + Y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')'; K[k].e.style.opacity = o; };
      var ox = x + K.nod.w * s; po('nod', x, y, 1); po('o', ox, y, 1 - suave(0.1, 0.2, p)); var X = ox + (K.o.w * (1 - m) + g) * s; po('mas', X, y - F * s * 0.5 * fu, 1 - fu); X += (K.mas.w * (1 - m) + g) * s; po('ti', X, y - F * s * 0.7 * fu, 1 - fu); X += K.ti.w * (1 - m) * s; po('enda', X, y, 1);
      /* la "o" de nodo se vuelve el punto del logotipo */
      var v = suave(0.16, 0.86, p), d0 = K.o.w * 0.86, d1 = F * 0.15, d = (d0 + (d1 - d0) * suave(0.1, 0.55, p)) * s, cx0 = ox + K.o.w * s / 2, cy0 = y + (y0 - F * 0.235) * s, cx1 = X + (K.enda.w + F * 0.1) * s, cy1 = y + (y0 - F * 0.075) * s, cx = cx0 + (cx1 - cx0) * v, cy = cy0 + (cy1 - cy0) * v + Math.sin(v * Math.PI) * F * s * 0.42;
      pt.style.width = pt.style.height = d.toFixed(2) + 'px'; pt.style.transform = 'translate(' + (cx - d / 2).toFixed(2) + 'px,' + (cy - d / 2).toFixed(2) + 'px)'; pt.style.opacity = suave(0.08, 0.16, p);
    }
    medir(); new ResizeObserver(function () { if (Math.abs(el.clientWidth - W) > 1) medir(); }).observe(el); if (document.fonts) document.fonts.ready.then(medir); return { ver: ver };
  }

  /* Rodar(el) : las letras giran sobre sí mismas al pasar por el enlace o la zona .rodar-zona que lo contiene */
  function Rodar(el) {
    var t = el.textContent.trim(); el.textContent = ''; el.classList.add('rodar'); var o = document.createElement('span'); o.className = 'oculto'; o.textContent = t; el.appendChild(o); var c = document.createElement('span'); c.className = 'rodar-fila'; c.setAttribute('aria-hidden', 'true'); el.appendChild(c); var n = 0;
    t.split(' ').forEach(function (p, i) { if (i) c.appendChild(document.createTextNode(' ')); var w = document.createElement('span'); w.className = 'rodar-palabra'; Array.from(p).forEach(function (ch) { var s = document.createElement('span'); s.className = 'rodar-letra'; s.style.setProperty('--i', n++); s.dataset.l = ch; s.textContent = ch; w.appendChild(s); }); c.appendChild(w); });
  }

  /* Capas(el) : los hijos con data-prof (−1 a 1) se desplazan con el scroll y el cursor */
  function Capas(el) {
    var K = [].slice.call(el.querySelectorAll('[data-prof]')).map(function (e) { return { e: e, p: +e.dataset.prof }; }), vis = false, raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    function cuadro() {
      raf = 0; if (quieto()) { K.forEach(function (k) { k.e.style.translate = ''; }); return; } if (!vis) return;
      var r = el.getBoundingClientRect(), s = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1.2, 1.2); x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      K.forEach(function (k) { k.e.style.translate = (x * k.p * -40).toFixed(1) + 'px ' + (s * k.p * 170 + y * k.p * -24).toFixed(1) + 'px'; }); raf = requestAnimationFrame(cuadro);
    }
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(cuadro); }, { rootMargin: '20%' }).observe(el);
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    mq.addEventListener('change', function () { if (!raf) raf = requestAnimationFrame(cuadro); });
  }

  /* Boton(el) : arma las dos caras del prisma a partir del texto */
  function Boton(el) { if (el.querySelector('.boton-cara')) return; var t = el.textContent.trim(); el.textContent = ''; ['cara', 'canto'].forEach(function (k, i) { var s = document.createElement('span'); s.className = 'boton-' + k; s.textContent = t; if (i) s.setAttribute('aria-hidden', 'true'); el.appendChild(s); }); }

  /* Cursor() : el nodo sigue al puntero y crece con la palabra de data-cursor. No reemplaza al cursor del sistema */
  function Cursor() {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return; var c = document.createElement('div'), l = document.createElement('span'), x = -99, y = -99, tx = -99, ty = -99, raf = 0; c.className = 'nodo-cursor'; c.setAttribute('aria-hidden', 'true'); c.appendChild(l); document.body.appendChild(c);
    function cuadro() { raf = 0; var k = quieto() ? 1 : 0.2; x += (tx - x) * k; y += (ty - y) * k; c.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; if (Math.abs(tx - x) + Math.abs(ty - y) > 0.2) raf = requestAnimationFrame(cuadro); }
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; if (tx < -90) { x = e.clientX; y = e.clientY; } tx = e.clientX; ty = e.clientY; var z = e.target.closest && e.target.closest('[data-cursor]'), a = e.target.closest && e.target.closest('a,button,input,label,summary'); c.classList.add('nodo-cursor-vive'); c.classList.toggle('nodo-cursor-grande', !!z); c.classList.toggle('nodo-cursor-chico', !z && !!a); if (z) l.textContent = z.dataset.cursor; if (!raf) raf = requestAnimationFrame(cuadro); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', function () { c.classList.remove('nodo-cursor-vive'); });
  }
/*NUBE>*/
  /* ---------- Nube: miles de nodos en 3D que pasan de red a tienda y de tienda a nombre ---------- */
  var NV = '#version 300 es\nprecision highp float;precision highp int;layout(location=0) in vec2 q;layout(location=1) in vec3 a;layout(location=2) in vec3 b;layout(location=3) in vec3 c;layout(location=4) in vec3 r;layout(location=5) in vec3 k;layout(location=6) in float s;' +
    'uniform mat3 RA,RB,RC;uniform vec3 E,F;uniform vec2 V;uniform vec4 Z;uniform float P,T;uniform vec3 pal[5],raton;uniform int modo;out vec2 Q;out vec3 K;out float vz,vr,al;' +
    'float su(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}' +
    'void main(){float d=fract(s*7.31)*.32+.13*(a.x+1.);float u=su((P-d*.5)/.62),w=su((P-1.-d*.5)/.62);vec3 pa=RA*a*E.x,pb=RB*b*E.y,pc=RC*c*E.z,p=mix(mix(pa,pb,u),pc,w);float m=sin(3.14159*u)+sin(3.14159*w);' +
    'p+=m*.42*vec3(sin(s*91.+T*.4),cos(s*57.),sin(s*33.+1.));p+=.012*(1.-u*.85)*vec3(sin(T*.9+s*40.),cos(T*.8+s*70.),0.);float R=mix(mix(r.x*E.x,r.y*E.y,u),r.z*E.z,w)*(1.+m*.25);' +
    'vec2 dm=p.xy-raton.xy;float f=raton.z*exp(-dot(dm,dm)/.07)*.3;p.xy+=normalize(dm+.0001)*f;p.z+=f*.8;K=mix(mix(pal[int(k.x)],pal[int(k.y)],u),pal[int(k.z)],w);' +
    'if(modo==1){float y=mix(mix(F.x*E.x,F.y*E.y,u),F.z*E.z,w);p=vec3(p.x+(p.y-y)*.12,y+p.z*.1,0.);R=R*2.4+.03;Q=q;vec3 v=vec3(p.xy+q*R*vec2(1.,.3),-Z.x);gl_Position=vec4(v.x*V.x,v.y*V.y,.9*Z.x,Z.x);vz=v.z;vr=R;al=smoothstep(0.,.012,R-.03);return;}' +
    'vec3 v=vec3(p.xy,p.z-Z.x);if(modo==0)v.xy+=q*R*1.02;Q=q*1.02;vz=v.z;vr=R;al=modo==2?(1.-u)*(1.-smoothstep(.3,1.6,-p.z)*.75):1.;gl_Position=vec4(v.x*V.x,v.y*V.y,Z.y*v.z+Z.z,-v.z);}';
  var NF = '#version 300 es\nprecision highp float;precision highp int;in vec2 Q;in vec3 K;in float vz,vr,al;uniform int modo;uniform vec4 Z;uniform vec3 pal[5],fondo;out vec4 O;' +
    'void main(){gl_FragDepth=gl_FragCoord.z;if(modo==1){float g=1.-dot(Q,Q);if(g<0.)discard;float A=.05*g*g*al;O=vec4(pal[0]*A,A);return;}if(modo==2){float A=al*.42;O=vec4(pal[0]*A,A);return;}' +
    'float d=dot(Q,Q),e=fwidth(d);float A=1.-smoothstep(1.-e*1.5,1.,d);if(A<=0.||vr<.0005)discard;vec3 n=vec3(Q,sqrt(max(0.,1.-d)));vec3 L=normalize(vec3(-.5,.75,.62)),H=normalize(L+vec3(0.,0.,1.));float l=clamp(dot(n,L)*.6+.56,0.,1.);' +
    'vec3 c=mix(mix(K*.42,pal[2]*.4,.2),K*1.05,l);c+=pow(max(dot(n,H),0.),46.)*.42;c=mix(c,mix(K,pal[2],.75),pow(1.-n.z,3.)*.42);c=mix(c,fondo,clamp((-vz-Z.x)*.2,0.,.55));' +
    'float z=vz+n.z*vr;gl_FragDepth=.5*(Z.y*z+Z.z)/-z+.5;O=vec4(c*A,A);}';

  function Nube(el, o) {
    o = o || {}; var cv = document.createElement('canvas'), gl; cv.className = 'nube-lienzo'; cv.setAttribute('aria-hidden', 'true'); el.prepend(cv); el.classList.add('nube'); gl = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'high-performance' });
    if (!gl) { cv.remove(); el.classList.add('nube-sin3d'); return { ver: function () {}, con3d: false }; }
    var pr = gl.createProgram(); [[gl.VERTEX_SHADER, NV], [gl.FRAGMENT_SHADER, NF]].forEach(function (d) { var h = gl.createShader(d[0]); gl.shaderSource(h, d[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }); gl.linkProgram(pr); gl.useProgram(pr);
    var U = {}; ['RA', 'RB', 'RC', 'E', 'F', 'V', 'Z', 'P', 'T', 'pal', 'raton', 'modo', 'fondo'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var fino = innerWidth > 860, az = (function (n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; })(4242);
    /* cada punto: [x, y, z, radio, color]; colores: 0 tinta, 1 fucsia, 2 lila, 3 lima, 4 blanco */
    function red() {
      var P = [[0, 0, 0, 0.27, 1]], n = fino ? 1050 : 620, i, y, r, t, L = []; for (i = 0; i < 120; i++) { y = 1 - (i + 0.5) / 60; r = Math.sqrt(1 - y * y); t = i * 2.39996; var q = 0.74 + az() * 0.28; P.push([Math.cos(t) * r * q, y * q, Math.sin(t) * r * q, 0.026 + Math.pow(az(), 3) * 0.075, [0, 1, 2, 3, 2, 0][i % 6]]); }
      for (i = 0; i < n; i++) { y = 1 - (i + 0.5) / n * 2; r = Math.sqrt(1 - y * y); t = i * 2.39996; P.push([Math.cos(t) * r * 1.12, y * 1.12, Math.sin(t) * r * 1.12, 0.0085, 0]); }
      for (i = 0; i < 260; i++) { t = i / 260 * 6.2832; y = i % 2 ? 1 : -1; P.push([Math.cos(t) * 1.42, Math.sin(t) * 0.5 * y, Math.sin(t) * 1.32, 0.013, i % 2 ? 1 : 2]); }
      for (i = 1; i < 121; i++) { var D = []; for (var j = 1; j < 121; j++) if (j !== i) D.push([Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]), j]); D.sort(function (a, b) { return a[0] - b[0]; }); for (j = 0; j < 3; j++) if (D[j][1] > i || D[j][0] > 0.35) L.push(i, D[j][1]); if (i % 5 === 0) L.push(0, i); }
      P.lineas = L; return P;
    }
    function tienda() {
      var P = [[0.79, 0.9, 0.06, 0.13, 1]], s = fino ? 0.046 : 0.06, R = s * 0.54, x, y, z, i, en = function (x, y, a, b, c, d) { return x > a && x < b && y > c && y < d; };
      for (y = -0.85; y <= 0.62; y += s) for (x = -1.06; x <= 1.061; x += s) { var ve = en(x, y, -0.9, 0.16, -0.48, 0.24), pu = en(x, y, 0.38, 0.86, -0.9, 0.24); if (ve) { if (!en(x, y, -0.9 + s, 0.16 - s, -0.48 + s, 0.24 - s) || Math.abs(x + 0.37) < s * 0.5) P.push([x, y, 0.03, R, 0]); } else if (pu) P.push([x, y, en(x, y, 0.38 + s, 0.86 - s, -0.95, 0.24 - s) ? -0.02 : 0.03, R, 0]); else P.push([x, y, 0, R, 2]); }
      for (z = -s; z > -0.62; z -= s * 1.15) for (y = -0.85; y <= 0.62; y += s) { P.push([-1.06, y, z, R, 2]); P.push([1.06, y, z, R, 2]); }
      var filas = Math.round(0.62 / s); for (i = 0; i <= filas; i++) for (x = -1.16; x <= 1.161; x += s) { var t = i / filas, col = Math.floor((x + 1.16) / 0.2901) % 2; P.push([x, 0.64 - t * 0.34, 0.02 + t * 0.52, R, col ? 4 : 1]); if (i === filas) for (var g = 1; g < 5; g++) { var c = ((x + 1.16) % 0.2901) / 0.145 - 1; if (g * s < 0.15 * Math.sqrt(Math.max(0, 1 - c * c)) + 0.02) P.push([x, 0.3 - g * s, 0.545, R, col ? 4 : 1]); } }
      for (y = 0.74; y <= 1.04; y += s) for (x = -0.62; x <= 0.62; x += s) P.push([x, y, 0.04, R, 0]); for (x = -0.4; x <= 0.4; x += s * 1.1) P.push([x, 0.89, 0.09, R * 0.9, 4]);
      [[-0.72, 0.1, 3], [-0.52, 0.075, 1], [-0.2, 0.085, 4], [0.0, 0.1, 3]].forEach(function (b) { P.push([b[0], -0.42 + b[1], -0.1, b[1], b[2]]); P.push([b[0], -0.42 + b[1] * 2.5, -0.1, b[1] * 0.62, b[2]]); }); P.push([0.45, -0.32, 0.08, 0.035, 3]);
      for (x = -1.7; x <= 1.7; x += s) for (z = 0; z < 3; z++) P.push([x, -0.9, z * 0.28 - 0.1, R * 0.6, 0]); return P;
    }
    function nombre() {
      var l = fino ? LOGO.palabra : LOGO.simbolo, k = 520 / l.h, c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), W = c.canvas.width = Math.ceil(l.w * k), H = c.canvas.height = 520, an = fino ? 3 : 2, e = an / W, s = fino ? 0.0262 : 0.043, P = [], b;
      c.scale(k, k); c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = l.h * (fino ? 0.03 : 0.012); c.lineJoin = 'round'; l.t.forEach(function (p) { p = new Path2D(p); c.fill(p); c.stroke(p); });
      var d = c.getImageData(0, 0, W, H).data, f = 0; for (var y = s / 2; y < H * e; y += s * 0.866, f++) for (var x = s / 2 + (f % 2) * s / 2; x < an; x += s) if (d[((Math.floor(y / e) * W) + Math.floor(x / e)) * 4 + 3] > 120) for (b = 0; b < (fino ? 4 : 3); b++) P.push([x - an / 2, H * e / 2 - y, 0.06 - b * s * 1.05, s * 0.56, [0, 0, 1, 2][b + (fino ? 0 : 1)]]);
      var q = document.createElementNS('http://www.w3.org/2000/svg', 'path'), sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); q.setAttribute('d', l.a[0]); sv.appendChild(q); sv.style.cssText = 'position:absolute;width:0;height:0'; document.body.appendChild(sv); var bb = q.getBBox(); sv.remove(); var u = an / l.w;
      P.unshift([(bb.x + bb.width / 2) * u - an / 2, H * e / 2 - (bb.y + bb.height / 2) * u, 0.02, bb.width / 2 * u, 1]); return P;
    }
    var S = [red(), tienda(), nombre()], N = Math.max(S[0].length, S[1].length, S[2].length), por = 15, dat = new Float32Array(N * por + 0), lin = S[0].lineas;
    S.forEach(function (P, e) { var uno = P[0], re = P.slice(1), n = re.length; if (e) re.sort(function (a, b) { return a[0] + az() * 0.02 - b[0]; }); P.length = 0; P.push(uno); if (e) for (var i = 0; i < N - 1; i++) P.push(n >= N - 1 ? re[i] : re[Math.floor(i * n / (N - 1))].slice()); else P.push.apply(P, re);
      if (e && n < N - 1) { var ant = -1; for (i = 0; i < N - 1; i++) { var j = Math.floor(i * n / (N - 1)); if (j === ant) P[i + 1][3] = 0; ant = j; } } while (P.length < N) { var b = P[1 + Math.floor(az() * 120)]; P.push([b[0], b[1], b[2], 0, 0]); } });
    /* la red queda ordenada por x para que el paso de una figura a otra corra de lado a lado */
    var ord = S[0].map(function (p, i) { return i; }), r0 = ord.slice(1).sort(function (a, b) { return S[0][a][0] - S[0][b][0]; }); ord = [0].concat(r0); var inv = []; ord.forEach(function (v, i) { inv[v] = i; }); S[0] = ord.map(function (v) { return S[0][v]; });
    for (var i = 0; i < N; i++) { var a = S[0][i], b = S[1][i], c = S[2][i], w = i * por; dat.set([a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], a[3], b[3], c[3], a[4] + b[4] * 8 + c[4] * 64, i ? az() : 0.5, 0], w); }
    var col = new Float32Array(N * 3); for (i = 0; i < N; i++) col.set([S[0][i][4], S[1][i][4], S[2][i][4]], i * 3);
    function atar(vao, idx) {
      gl.bindVertexArray(vao); var D = dat, Cc = col, div = 1; if (idx) { D = new Float32Array(idx.length * por); Cc = new Float32Array(idx.length * 3); idx.forEach(function (v, n) { v = inv[v]; D.set(dat.subarray(v * por, v * por + por), n * por); Cc.set(col.subarray(v * 3, v * 3 + 3), n * 3); }); div = 0; gl.disableVertexAttribArray(0); gl.vertexAttrib2f(0, 0, 0); }
      else { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW); [[1, 3, 0], [2, 3, 3], [3, 3, 6], [4, 3, 9], [6, 1, 13]].forEach(function (x) { gl.enableVertexAttribArray(x[0]); gl.vertexAttribPointer(x[0], x[1], gl.FLOAT, false, por * 4, x[2] * 4); gl.vertexAttribDivisor(x[0], div); });
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, Cc, gl.STATIC_DRAW); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 3, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(5, div);
    }
    var va = gl.createVertexArray(), vl = gl.createVertexArray(); atar(va); atar(vl, lin);
    var D = 6, alto = 2.7, W = 1, Hh = 1, vis = false, raf = 0, P = o.p || 0, mx = 0, my = 0, tx = 0, ty = 0, rx = 0, ry = 0, rf = 0, trf = 0, niv = -1;
    function medir() {
      W = el.clientWidth || 1; Hh = el.clientHeight || 1; niv = Nivel.n; var dpr = Nivel.dpr(tactil ? [1.1, 1.4, 1.75] : [1, 1.4, 2]); cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); gl.viewport(0, 0, cv.width, cv.height);
      var f = 2 * D / alto, an = alto * W / Hh, fit = function (w, h) { return Math.min(an * 0.92 / w, alto * 0.94 / h); }, n = 2, z = 14; gl.uniform2f(U.V, f * Hh / W, f); gl.uniform4f(U.Z, D, (z + n) / (n - z), 2 * z * n / (n - z), 0); gl.uniform3f(U.E, fino ? fit(2.9, 2.6) : fit(2.42, 2.62), fino ? fit(3.3, 2.25) : fit(2.72, 2.2), fino ? fit(3.5, 1.3) : fit(2.35, 1.9)); gl.uniform3f(U.F, -1.27, -0.94, fino ? -0.47 : -0.8);
      var pal = []; ['--verde', '--fucsia', '--lila', '--lima'].forEach(function (v) { pal = pal.concat(rgb(el, v)); }); gl.uniform3fv(U.pal, new Float32Array(pal.concat([1, 1, 1]))); gl.uniform3fv(U.fondo, rgb(el, o.fondo || '--fondo')); pedir();
    }
    var rot = function (y, p) { var a = Math.cos(y), b = Math.sin(y), c = Math.cos(p), d = Math.sin(p); return new Float32Array([a, d * b, -c * b, 0, c, d, b, -d * a, c * a]); };
    function cuadro(t) {
      raf = 0; if (!vis || document.hidden) return; Nivel.cuadro(t); if (niv !== Nivel.n) { medir(); cancelAnimationFrame(raf); raf = 0; } var q = quieto(), s = q ? 4 : t * 0.001; mx += (tx - mx) * (q ? 1 : 0.06); my += (ty - my) * (q ? 1 : 0.06); rf += (trf - rf) * 0.1; if (q) { mx = my = rf = 0; }
      gl.uniform1f(U.P, P); gl.uniform1f(U.T, s); gl.uniform3f(U.raton, rx, ry, rf); gl.uniformMatrix3fv(U.RA, false, rot(s * 0.16 + mx * 0.5 + P * 0.9, 0.28 + my * 0.25)); gl.uniformMatrix3fv(U.RB, false, rot(-0.52 + mx * 0.45 + (P - 1) * 0.55, 0.14 + my * 0.14)); gl.uniformMatrix3fv(U.RC, false, rot(-0.16 + mx * 0.4 + (P - 2) * 0.5, 0.05 + my * 0.16));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST); gl.uniform1i(U.modo, 1); gl.bindVertexArray(va); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N); gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(U.modo, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N); if (P < 0.9) { gl.uniform1i(U.modo, 2); gl.bindVertexArray(vl); gl.drawArrays(gl.LINES, 0, lin.length); } if (!q) pedir();
    }
    function pedir() { if (!raf) raf = requestAnimationFrame(cuadro); }
    addEventListener('pointermove', function (e) { if (!vis) return; var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; trf = x >= 0 && x <= 1 && y >= 0 && y <= 1 ? 1 : 0; tx = clamp(x, 0, 1) * 2 - 1; ty = clamp(y, 0, 1) * 2 - 1; rx = tx * alto / 2 * W / Hh; ry = -ty * alto / 2; }, { passive: true }); addEventListener('touchend', function () { trf = 0; }, { passive: true });
    new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) pedir(); }).observe(el); new ResizeObserver(function () { if (el.clientWidth !== W || Math.abs(el.clientHeight - Hh) > (tactil ? 90 : 2)) medir(); }).observe(el); document.addEventListener('visibilitychange', pedir); medir();
    /* ver(p): 0 = red de nodos, 1 = tienda, 2 = nodenda */
    return { con3d: true, puntos: N, ver: function (p) { P = clamp(p, 0, 2); pedir(); } };
  }

  /* ---------- Despiece: las partes de una página, sueltas en el aire, por capas y armadas ---------- */
  /* Los hijos con [data-capa] se maquetan en su lugar final con CSS. data-suelto="x,y,z,rx,ry,rz" es dónde flotan al principio, en unidades --u y grados */
  function Despiece(el) {
    var mesa = el.querySelector('.despiece-mesa'), K = [].slice.call(mesa.querySelectorAll('[data-capa]')).map(function (e, i) { return { e: e, c: +e.dataset.capa, s: (e.dataset.suelto || '0,0,0,0,0,0').split(',').map(Number), fin: e.hasAttribute('data-final'), d: (i % 5) * 0.05 }; }), p = 0, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, vis = false, su = function (x) { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); }, mz = function (a, b, t) { return a + (b - a) * t; };
    function pintar(t) {
      raf = 0; if (!vis) return; Nivel.cuadro(t); var q = quieto(), s = q ? 0 : t * 0.001; mx += (tx - mx) * 0.07; my += (ty - my) * 0.07; var a = su(p), b = su(p - 1), RX = mz(mz(4, 52, a), 5, b), RY = mz(mz(-10, 0, a), -17, b), RZ = mz(mz(0, -36, a), 0, b), sc = mz(mz(innerWidth > 860 ? 0.74 : 0.9, innerWidth > 860 ? 0.8 : 0.86, a), 1, b);
      mesa.style.transform = 'scale(' + sc.toFixed(3) + ') rotateX(' + (RX - my * 7).toFixed(2) + 'deg) rotateY(' + (RY + mx * 10).toFixed(2) + 'deg) rotateZ(' + RZ.toFixed(2) + 'deg)'; el.style.setProperty('--guia', (a * (1 - b)).toFixed(3)); el.style.setProperty('--hoja', a.toFixed(3));
      K.forEach(function (k, i) { var u = 1 - su((p - k.d) / 0.78), f = Math.sin(s * 0.9 + i * 1.7) * u, z = k.s[2] * u + k.c * mz(11.5, 1.1, b) * (1 - u), g = k.fin ? su((p - 1.35) / 0.6) : 1; if (k.fin) z += (1 - g) * 60;
        k.e.style.transform = 'translate3d(calc(var(--u)*' + (k.s[0] * u).toFixed(2) + '),calc(var(--u)*' + (k.s[1] * u + f * 1.6).toFixed(2) + '),calc(var(--u)*' + z.toFixed(2) + ')) rotateX(' + (k.s[3] * u + f * 3).toFixed(1) + 'deg) rotateY(' + (k.s[4] * u).toFixed(1) + 'deg) rotateZ(' + (k.s[5] * u + f * 2).toFixed(1) + 'deg)'; if (k.fin) k.e.style.opacity = g.toFixed(3); });
      if (vis && !q) pedir();
    }
    function pedir() { if (!raf) raf = requestAnimationFrame(pintar); }
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true }); new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; pedir(); }, { rootMargin: '6%' }).observe(el); pedir();
    /* ver(p): 0 = suelto, 1 = por capas, 2 = terminado */
    return { ver: function (v) { p = clamp(v, 0, 2); pedir(); } };
  }
/*<NUBE*/
/*LETRAS>*/
  /* ---------- Letras: texto macizo en 3D real. Cada letra es un volumen propio que gira, entra y se puede tocar ---------- */
  var LV = '#version 300 es\nprecision highp float;precision highp int;layout(location=0) in vec2 q;uniform vec4 uR[32],uP[32],uS[32],uT[32];uniform vec4 V;uniform vec2 G;uniform float D,piso;uniform int N,modo;out vec2 uv;out vec2 nR;out float cap;flat out vec4 gi;flat out float co;' +
    'void main(){int l=modo==1?gl_InstanceID:gl_InstanceID/N,c=modo==1?0:gl_InstanceID%N;vec4 P=uP[l],S=uS[l],T=uT[l];float f=modo==1?.5:float(c)/float(N-1);cap=1.-f*2.;uv=uR[l].xy+(q*.5+.5)*uR[l].zw;co=S.w;' +
    'vec3 p=vec3(q*P.zw*S.z,cap*.5*D*S.z);float cy=cos(S.x),sy=sin(S.x),cx=cos(S.y),sx=sin(S.y),cg=cos(G.x),sg=sin(G.x),ch=cos(G.y),sh=sin(G.y);if(modo==1)p=vec3(p.x*1.06,0.,-p.y*.55);else p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);' +
    'p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);p+=vec3(P.x+T.x,modo==1?piso:P.y+T.y,T.z);p=vec3(p.x*cg+p.z*sg,p.y,-p.x*sg+p.z*cg);p=vec3(p.x,p.y*ch-p.z*sh,p.y*sh+p.z*ch);gi=vec4(S.x+G.x,S.y+G.y,modo==1?clamp(1.-abs(T.y)/(P.w*3.),0.,1.)*S.z:S.z,T.w);' +
    'float w=1.-p.z/V.z;gl_Position=vec4(p.x*2./V.x,(p.y+V.w)*2./V.y,-p.z/(V.z*2.)*w,w);}';
  var LF = '#version 300 es\nprecision highp float;precision highp int;in vec2 uv;in float cap;flat in vec4 gi;flat in float co;uniform sampler2D A;uniform vec3 cT,cA,cI,cD,cU,cS,cF;uniform float brillo;uniform int modo;out vec4 O;' +
    'void main(){if(modo==1){float s=textureLod(A,uv,4.6).r;O=vec4(cS,s*.3*gi.z);return;}float a=texture(A,uv).r,e=max(fwidth(a),.02);a=smoothstep(.5-e,.5+e,a);if(a<.04)discard;vec2 t=vec2(6.)/vec2(textureSize(A,0));' +
    'vec2 g=vec2(textureLod(A,uv+vec2(t.x,0.),2.2).r-textureLod(A,uv-vec2(t.x,0.),2.2).r,textureLod(A,uv+vec2(0.,t.y),2.2).r-textureLod(A,uv-vec2(0.,t.y),2.2).r);vec2 n=-g/max(length(g),1e-3);float cy=cos(gi.x),sy=sin(gi.x);vec3 base=mix(cT,cA,co),K;' +
    'if(abs(cap)>.985){float b=1.-smoothstep(.62,.98,textureLod(A,uv,3.).r);float up=dot(n,normalize(vec2(-.6,1.)));K=base+b*max(up,0.)*.34-b*max(-up,0.)*.1;float z=fract(uv.x*1.7+uv.y*.6-brillo);K+=exp(-pow((z-.5)*8.,2.))*.12;K*=.9+.1*abs(cy);}' +
    'else{vec3 M=vec3(n.x*cy,n.y,-n.x*sy);float ax=abs(n.x),ay=abs(n.y)*.92;vec3 lx=n.x*sign(cy)<0.?cI:cD,ly=n.y>0.?cU:cS;K=mix(lx,ly,smoothstep(-.12,.12,ay-ax));if(co>.5)K=mix(K,cA,.55);K*=.72+.36*clamp(dot(M,normalize(vec3(-.35,.6,.75)))*.5+.55,0.,1.);}O=vec4(K,a);}';
  function Letras(el, o) {
    o = o || {}; var cv = document.createElement('canvas'), gl = null, nada = function () {}; cv.className = 'letras-lienzo'; cv.setAttribute('aria-hidden', 'true'); el.classList.add('letras');
    var frase = o.texto || '', pal = o.colores || {};
    function plano() { /* sin WebGL: el mismo volumen, armado con capas de texto */
      cv.remove(); var b = document.createElement('div'); b.className = 'letras-capas'; b.setAttribute('aria-hidden', 'true'); el.prepend(b); function p(s) { b.innerHTML = ''; for (var i = 15; i >= 0; i--) { var e = document.createElement('span'); e.textContent = s; e.style.transform = 'translateZ(' + (18 - i * 2.4) + 'px)'; e.className = i ? 'canto' : ''; b.appendChild(e); } b.style.fontSize = 'min(' + Math.max(9, Math.min(26, 150 / Math.max(5, s.length))) + 'vw,120px)'; } p(o.logo ? 'nodenda' : frase);
      return { con3d: false, texto: p, color: nada, volar: nada, caja: function () { return el.getBoundingClientRect(); }, destruir: function () { b.remove(); } };
    }
    try {
      gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return plano();
      var pr = gl.createProgram(); [[gl.VERTEX_SHADER, LV], [gl.FRAGMENT_SHADER, LF]].forEach(function (d) { var h = gl.createShader(d[0]); gl.shaderSource(h, d[1]); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr);
    } catch (e) { if (window.console) console.warn('Letras sin WebGL', e.message); return plano(); }
    el.prepend(cv); var U = {}; ['uR', 'uP', 'uS', 'uT', 'V', 'G', 'D', 'N', 'modo', 'piso', 'cT', 'cA', 'cI', 'cD', 'cU', 'cS', 'cF', 'brillo'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); }); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    var W = 1, H = 1, dpr = 1, cal = 1, L = [], sale = [], at = document.createElement('canvas'), ax = at.getContext('2d'), AW = 2048, AH = 2048, fam = 'serif', esc = 1, alto = 1, yaw = o.yaw || 0, pit = 0, tyaw = 0, vyaw = 0, arr = null, vis = false, raf = 0, ult = 0, ola = 0, cien = 0, salt = 0, paso = -1, suma = 0, cont = 0, vuelo = null, brillo = 0, ancho = 1;
    var BL = [[0, 242, 643, 788], [629, 266, 1174, 802], [1207, 0, 1794, 826], [1775, 266, 2255, 800], [2250, 242, 2893, 788], [2880, 0, 3467, 826], [3446, 265, 3982, 802], [4012, 638, 4162, 788]];
    /* dibuja cada letra en su casillero y calcula dónde va; las que ya estaban conservan su movimiento */
    function componer() {
      var nue = [], x = 14, y = 14, fila = 0, pad = 16; at.width = AW; at.height = AH; ax.fillStyle = '#000'; ax.fillRect(0, 0, AW, AH); ax.fillStyle = '#fff';
      function casilla(w, h) { if (x + w + pad > AW) { x = 14; y += fila + 14; fila = 0; } var r = [x, y, w, h]; x += w + 14; fila = Math.max(fila, h); return r; }
      if (o.logo) {
        var dos = el.clientWidth < 861, k = 0.42; (o.logo === 'n' ? [BL[0], [673, 628, 833, 788]] : BL).forEach(function (b, i) { if (o.logo === 'n' && i) i = 7; var w = (b[2] - b[0]) * k + pad * 2, h = (b[3] - b[1]) * k + pad * 2, c = casilla(w, h); ax.save(); ax.translate(c[0] + pad - b[0] * k, c[1] + pad - b[1] * k); ax.scale(k, k); if (o.logo === 'n' && i) { ax.beginPath(); ax.arc(753, 708, 80, 0, 7); ax.fill(); } else ax.fill(new Path2D(i < 7 ? LOGO.palabra.t[i] : LOGO.palabra.a[0])); ax.restore(); var ab = dos && i > 2 && o.logo !== 'n'; nue.push({ id: i, c: c, x: (b[0] + b[2]) / 2 - (ab ? 1775 : 0), y: -((b[1] + b[3]) / 2) - (ab ? 750 : 0), w: w / k / 2, h: h / k / 2, col: i === 7 ? 1 : 0 }); });
      } else {
        var F = 250, tx = frase.trim() || o.vacio || '', lin = [], act = ''; ax.font = '400 ' + F + 'px ' + fam; ax.textBaseline = 'alphabetic'; tx.split(/\s+/).forEach(function (p) { if (act && (act + ' ' + p).length > (el.clientWidth < 861 ? 9 : 15)) { lin.push(act); act = p; } else act = act ? act + ' ' + p : p; }); if (act) lin.push(act); var nW = Math.max.apply(null, lin.map(function (s) { return ax.measureText(s).width; }).concat([1])), idx = 0;
        lin.forEach(function (s, f) { var a0 = (nW - ax.measureText(s).width) / 2; Array.from(s).forEach(function (ch, i) { idx++; if (ch === ' ' || nue.length > 30) return; var pre = ax.measureText(Array.from(s).slice(0, i + 1).join('')).width - ax.measureText(ch).width, m = ax.measureText(ch), l = m.actualBoundingBoxLeft, r = m.actualBoundingBoxRight, u = m.actualBoundingBoxAscent, b = m.actualBoundingBoxDescent, w = l + r + pad * 2, h = u + b + pad * 2, c = casilla(w, h); ax.fillText(ch, c[0] + pad + l, c[1] + pad + u); nue.push({ id: f + ':' + i + ch, c: c, x: a0 + pre - l + (l + r) / 2, y: (u - b) / 2 - f * F * 0.98, w: w / 2, h: h / 2, col: 0 }); }); });
        /* el nodo: siempre cierra el nombre */
        if (nue.length) { var z = nue[nue.length - 1], c = casilla(72, 72); ax.beginPath(); ax.arc(c[0] + 36, c[1] + 36, 20 * 1.0, 0, 7); ax.fill(); nue.push({ id: 'nodo', c: c, x: z.x + z.w + 8, y: -(lin.length - 1) * F * 0.98 + 20, w: 36, h: 36, col: 1 }); }
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, at); gl.generateMipmap(gl.TEXTURE_2D);
      if (nue.length) { var a = 1e9, b2 = -1e9, c2 = 1e9, d = -1e9, q = 0; nue.forEach(function (g) { a = Math.min(a, g.x - g.w); b2 = Math.max(b2, g.x + g.w); c2 = Math.min(c2, g.y - g.h); d = Math.max(d, g.y + g.h); }); ancho = b2 - a; alto = d - c2; esc = Math.min(W * (o.ancho || 0.84) / ancho, H * (o.alto || 0.62) / alto, o.max ? o.max / alto : 9); nue.forEach(function (g) { g.x = (g.x - (a + b2) / 2) * esc; g.y = (g.y - (c2 + d) / 2) * esc; g.w *= esc; g.h *= esc; }); }
      var vie = {}; L.forEach(function (g) { vie[g.id] = g; }); var q0 = quieto(); nue.forEach(function (g, i) { var v = vie[g.id]; if (v) { ['px', 'py', 'vx', 'vy', 'ry', 'vr', 'rx', 'vq', 's', 'vs', 'meta', 'esp'].forEach(function (k) { g[k] = v[k]; }); } else { g.px = g.x; g.py = g.y; g.vx = g.vy = g.vr = g.vq = g.vs = 0; g.meta = 0; var ya = q0 || o.puesto; g.ry = ya ? 0 : -3.6; g.rx = ya ? 0 : 0.9; g.s = ya ? 1 : 0; g.esp = ya || L.length ? 0 : 140 + i * 85; } }); L = nue.slice(0, 32); subir(); pedir();
    }
    function subir() { var R = new Float32Array(128), P = new Float32Array(128); L.forEach(function (g, i) { R.set([g.c[0] / AW, 1 - (g.c[1] + g.c[3]) / AH, g.c[2] / AW, g.c[3] / AH], i * 4); }); gl.uniform4fv(U.uR, R); }
    function color(c) { if (c) pal = c; fam = getComputedStyle(el).getPropertyValue('--font-titulo').trim() || 'serif'; [['cT', 'tinta', '--tinta'], ['cA', 'acento', '--fucsia'], ['cI', 'izq', '--fucsia'], ['cD', 'der', '--lila'], ['cU', 'arr', '--lima'], ['cS', 'sombra', '#0a2219'], ['cF', 'fondo', '--fondo']].forEach(function (k) { gl.uniform3fv(U[k[0]], rgb(el, pal[k[1]] || k[2])); }); var f = rgb(el, pal.fondo || '--fondo'); gl.clearColor(f[0], f[1], f[2], 1); pedir(); }
    var niv = -1; function lienzo() { niv = Nivel.n; dpr = Nivel.dpr(tactil ? [1.15, 1.5, 2] : [1, 1.4, 2]); var a = Math.round(W * dpr), b = Math.round(H * dpr); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; gl.viewport(0, 0, a, b); } }
    function medir() { W = el.clientWidth || 1; H = el.clientHeight || 1; lienzo(); componer(); }
    var uP = new Float32Array(128), uS = new Float32Array(128), uT = new Float32Array(128);
    function res(g, k, v, meta, r, a, dt) { g[v] = (g[v] + (meta - g[k]) * r * dt) * Math.pow(a, dt); g[k] += g[v] * dt; }
    function cuadro(t) {
      raf = 0; if (!vis || document.hidden) { ult = 0; return; } Nivel.cuadro(t); if (niv !== Nivel.n) lienzo(); var q = quieto(), dt = ult ? Math.min(3.2, (t - ult) / 16.7) : 1, n = Inclinar(), mx = 0; ult = t; if (!cien) cien = t;
      var sl = null; if (o.logo === true && !q && L.length > 7) { /* el nodo recorre el nombre: pisa cada letra y la hace girar */
        var en = vuelo && vuelo(0, L[0]).k > 0; if (!salt) salt = t + 2100; if (arr || en) salt = Math.max(salt, t + 1400);
        var u = (t - salt) / 330; if (u >= 0) { var j = Math.floor(u); if (j > 7) { salt = t + 4600; paso = -1; } else { var f = u - j, A = L[j - 1], B = L[j], Z = L[7], x0 = j ? A.x : Z.x, y0 = j ? A.y + A.h * 0.94 : Z.y, x1 = j < 7 ? B.x : Z.x, y1 = j < 7 ? B.y + B.h * 0.94 : Z.y; sl = { x: x0 + (x1 - x0) * f, y: y0 + (y1 - y0) * f + Math.sin(f * 3.1416) * Math.min(H * 0.16, 90) }; if (j !== paso) { if (j) { A.meta += 6.28318; A.vy -= 5; A.vq += 0.09; A.vs -= 0.05; } paso = j; } } } }
      if (!q && o.logo !== true) { if (!ola) ola = t + 3800; if (t > ola && !arr && !vuelo) { ola = t + 7200; L.forEach(function (g, i) { g.esp = 1 + i * 70; g.gira = 1; }); } }
      var meta = q ? -0.42 : (o.balance === 0 ? 0 : Math.sin(t * 0.00072) * 0.5) + n.x * 1.25 + tyaw; if (!arr) { tyaw *= Math.pow(0.94, dt); } vyaw = (vyaw + (meta - yaw) * 0.045 * dt) * Math.pow(0.84, dt); yaw = q ? meta : yaw + vyaw * dt; var pm = q ? 0.14 : 0.1 + Math.sin(t * 0.0005) * 0.09 + n.y * 0.8; pit += (pm - pit) * (q ? 1 : 0.07 * dt); brillo = yaw * 0.5 + (q ? 0 : t * 0.00009);
      L.forEach(function (g, i) {
        if (g.esp > 0) { g.esp -= dt * 16.7; if (g.esp <= 0 && g.gira) { g.meta += 6.28318; if (g.gira === 2) { g.vs += 0.13; g.vy += 5; } g.gira = 0; } }
        if (!q && !(g.esp > 0 && g.s < 0.5)) { res(g, 'ry', 'vr', g.meta, 0.02, 0.87, dt); res(g, 'rx', 'vq', 0, 0.03, 0.85, dt); res(g, 's', 'vs', 1, 0.05, 0.78, dt); if (sl && i === 7) { g.px = sl.x; g.py = sl.y; g.vx = g.vy = 0; } else { res(g, 'px', 'vx', g.x, 0.05, 0.76, dt); res(g, 'py', 'vy', g.y, 0.05, 0.76, dt); } } else if (q) { g.px = g.x; g.py = g.y; g.s = 1; g.ry = g.rx = 0; }
        var v = vuelo ? vuelo(i, g) : null, k = v ? v.k : 0, fx = 0, fy = 0, fs = 1, fr = 0; if (k) { var e = k * k * (3 - 2 * k); fx = (v.x - W / 2 - g.px) * e; fy = (H / 2 + 0 - v.y - g.py) * e + Math.sin(k * 3.1416) * 26; fs = 1 + (v.h / (g.h * 2) - 1) * e; fr = k * 6.28318; if (k >= 1) fs = 0; }
        uP.set([g.px, g.py, g.w, g.h], i * 4); uS.set([g.ry + fr + (q ? 0 : n.x * (i % 2 ? 0.5 : 0.12)), g.rx, Math.max(0, g.s * fs), g.col], i * 4); uT.set([fx, fy, k ? Math.sin(k * 3.1416) * 60 : 0, k], i * 4); mx = Math.max(mx, Math.abs(Math.sin(g.ry + fr + yaw)) + Math.abs(Math.sin(g.rx + pit)));
      });
      var gr = (o.grosor || 0.3) * Math.min(alto * esc, H * 0.34, 150), N = Math.round(clamp(gr * dpr * Math.min(1, mx) / [2.1, 1.6, 1.15][niv] + 3, 8, [22, 34, 54][niv])); gl.uniform4fv(U.uP, uP); gl.uniform4fv(U.uS, uS); gl.uniform4fv(U.uT, uT); gl.uniform4f(U.V, W, H, Math.max(W, H) * 1.7, o.sube || 0); gl.uniform2f(U.G, k0(yaw), k0(pit)); gl.uniform1f(U.D, gr); gl.uniform1i(U.N, N); gl.uniform1f(U.brillo, brillo); gl.uniform1f(U.piso, -alto * esc / 2 - H * 0.03);
      gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(U.modo, 1); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, L.length);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.uniform1i(U.modo, 0); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, L.length * N);
      if (!q) pedir();
    }
    function k0(v) { return v; } function pedir() { if (!raf) raf = requestAnimationFrame(cuadro); }
    /* con el dedo o el mouse: arrastrar gira todo, tocar una letra la hace girar sola */
    cv.style.touchAction = 'pan-y'; cv.addEventListener('pointerdown', function (e) { arr = { x: e.clientX, t: performance.now(), m: 0, y0: tyaw }; }); addEventListener('pointermove', mover, { passive: true }); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    function mover(e) { if (!arr) return; var dx = e.clientX - arr.x; arr.m = Math.max(arr.m, Math.abs(dx)); tyaw = arr.y0 + dx * 0.013; }
    function soltar(e) { if (!arr) return; if (arr.m < 7 && e.type === 'pointerup' && !quieto()) { /* onda desde el dedo: cada letra crece, salta y gira */ var r = cv.getBoundingClientRect(), x = e.clientX - r.left - W / 2, y = H / 2 - (e.clientY - r.top); L.forEach(function (g) { g.esp = 1 + Math.hypot(g.px - x, g.py - y) * 0.9; g.gira = 2; }); if (o.alTocar) o.alTocar(); } tyaw = clamp(tyaw, -2.4, 2.4); arr = null; ola = performance.now() + 5200; }
    var io = new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; ult = 0; if (vis) pedir(); }, { rootMargin: '4%' }), ro = new ResizeObserver(function () { if (Math.abs(el.clientWidth - W) > 1 || Math.abs(el.clientHeight - H) > 90) medir(); }), alVer = function () { if (!document.hidden) pedir(); }; io.observe(el); ro.observe(el); document.addEventListener('visibilitychange', alVer); color(); medir();
    if (!o.logo && document.fonts && document.fonts.load) document.fonts.load('400 40px ' + fam).then(componer).catch(nada);
    return { con3d: true, cajas: BL, lienzo: cv, texto: function (s) { frase = s; componer(); }, color: color, volar: function (f) { vuelo = f; if (quieto()) pedir(); }, ola: function () { ola = 1; }, letras: function () { return L; }, caja: function () { var r = el.getBoundingClientRect(); return { top: r.top + H / 2 - alto * esc / 2, bottom: r.top + H / 2 + alto * esc / 2, left: r.left + W / 2 - ancho * esc / 2, esc: esc }; },
      destruir: function () { cancelAnimationFrame(raf); vis = false; io.disconnect(); ro.disconnect(); document.removeEventListener('visibilitychange', alVer); removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar); cv.remove(); el.classList.remove('letras'); var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  }
/*<LETRAS*/
  /* ---------- Escribir: el logotipo se teclea letra por letra y el nodo es el cursor ---------- */
  function Escribir(el) {
    var l = LOGO.palabra, fin = [643, 1174, 1794, 2255, 2893, 3467, 3982], n = 7, meta = 7, reloj = 0, pausa = 0, ult = 0;
    el.innerHTML = '<svg class="escribir" viewBox="0 0 ' + l.w + ' ' + l.h + '" aria-hidden="true" focusable="false">' + l.t.map(function (p) { return '<path class="l-t" fill="currentColor" d="' + p + '"/>'; }).join('') + '<g class="l-cursor"><path class="l-a" fill="var(--punto,var(--fucsia))" d="' + l.a.join('') + '"/></g></svg>';
    var le = [].slice.call(el.querySelectorAll('.l-t')), cu = el.querySelector('.l-cursor');
    function pintar() {
      le.forEach(function (p, i) { p.classList.toggle('fuera', i >= n); }); cu.style.transform = 'translateX(' + (n === 7 ? 0 : fin[n - 1] - 3982) + 'px)';
      clearTimeout(pausa); el.classList.remove('esperando'); if (n > 1 && n < 7 && !quieto()) pausa = setTimeout(function () { el.classList.add('esperando'); }, 420);
    }
    /* si el equipo viene lento, escribe de a varias letras para no quedar atrás */
    function tecla() { reloj = 0; if (n === meta) return; var va = n < meta, paso = va ? 75 : 48, a = performance.now(), k = Math.max(1, Math.min(Math.abs(meta - n), Math.floor((a - ult) / paso))); ult = a; n += va ? k : -k; pintar(); if (n !== meta) reloj = setTimeout(tecla, paso); }
    pintar();
    /* ver(letras, directo): 1 = "n." · 7 = "nodenda." */
    return { ver: function (v, directo) { v = Math.round(clamp(v, 1, 7)); if (quieto()) { v = v < 4 ? 1 : 7; directo = true; } if (v === meta && !directo) return; meta = v; if (directo) { clearTimeout(reloj); reloj = 0; if (n !== v) { n = v; pintar(); } } else if (!reloj) { ult = performance.now(); tecla(); } } };
  }
  window.Nodenda = { Marco: Marco, Nivel: Nivel, tactil: tactil, Escribir: Escribir, Letras: Letras, Muro: Muro, Relieve: Relieve, Inclinar: Inclinar, Nube: Nube, Despiece: Despiece, Union: Union, Boton: Boton, Rodar: Rodar, Capas: Capas, Recorrido: Recorrido, Cursor: Cursor, formas: Object.keys(FORMAS), logo: LOGO };
})();
