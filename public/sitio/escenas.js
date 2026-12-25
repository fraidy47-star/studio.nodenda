/* Escenas 3D de los servicios: objetos con espesor real, movidos por el scroll, el dedo y la inclinación del teléfono */
(function () {
  'use strict';
  var N = window.Nodenda, d = document, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var quieto = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; }, lim = function (x) { return Math.min(1, Math.max(0, x)); }, suave = function (x) { return x * x * (3 - 2 * x); }, chico = innerWidth <= 860, tactil = N.tactil, Nivel = N.Nivel;
  var ML = {}; $$('#marcas svg').forEach(function (s) { ML[s.dataset.marca] = s.outerHTML; });
  /* placa con espesor: el canto lleva los colores de Nodenda, fucsia a la izquierda, lila a la derecha y lima arriba */
  function losa(p, w, h, r, g, inn, cls) { var n = Math.max(1, Math.round(g * (chico ? 0.95 : 1.3))), s = ''; for (var i = n; i >= 1; i--) s += '<i class="canto" style="transform:translateZ(calc(var(--u)*' + (-g * i / n).toFixed(2) + '))"></i>'; return '<div class="pz ' + (cls || '') + '" data-p="' + p + '" style="--w:' + w + ';--h:' + h + ';--r:' + r + '">' + s + '<div class="cara">' + inn + '</div></div>'; }
  /* caja de seis caras; la tapa son dos solapas que se abren */
  function caja(p, w, h, f, c) { function k(n, a, b, t, x) { return '<div class="cc cc-' + n + '" style="--w:' + a + ';--h:' + b + ';transform:' + t + '">' + (x || '') + '</div>'; } var u = function (v) { return 'calc(var(--u)*' + v + ')'; };
    return '<div class="pz caja3" data-p="' + p + '" style="--w:' + w + ';--h:' + h + '">' + k('piso', w, f, 'rotateX(90deg) translateZ(' + u(-h / 2) + ')') + k('atras', w, h, 'rotateY(180deg) translateZ(' + u(f / 2) + ')', c.lado) + k('izq', f, h, 'rotateY(-90deg) translateZ(' + u(w / 2) + ')', c.lado) + k('der', f, h, 'rotateY(90deg) translateZ(' + u(w / 2) + ')', c.lado) + k('frente', w, h, 'translateZ(' + u(f / 2) + ')', c.frente) +
      '<div class="solapa sol-1" style="--w:' + w + ';--h:' + f / 2 + ';--f:' + f + ';--y:' + h + '">' + (c.tapa || '') + '</div><div class="solapa sol-2" style="--w:' + w + ';--h:' + f / 2 + ';--f:' + f + ';--y:' + h + '">' + (c.tapa || '') + '</div></div>'; }
  var ban = function () { return '<i class="ban"></i>' + marcas(); }, marcas = function () { return '<span class="mm">' + (ML.loza || '') + (ML.talud || '') + (ML.sobremesa || '') + '</span>'; };
  var im = function (s, c) { if (chico && s.slice(0, 4) === 'pan-') s += '-m'; return '<img src="img/' + s + '.jpg' + (/^pan-talud(-m)?$/.test(s) ? '?v=2' : '') + '" alt="" class="' + (c || '') + '" decoding="async">'; }, corre = function (s, r) { return '<div class="corre" style="--re:' + r + '">' + im(s) + '</div>'; };

  /* cada pieza: [avance, x, y, z, giroX, giroY, giroZ, escala, opacidad]; el mundo: [avance, giroX, giroY, giroZ, escala, x, y] */
  var DEF = {
    /* --- Inicio --- */
    'i-sistemas': { ancho: 100, alto: 112, html: function () { var f = function (n) { return '<img src="img/sis-' + n + '.webp" alt="" decoding="async">'; }; return losa('v', 88, 60, 2.4, 3, '<div class="barrita"><i></i><i></i><i></i></div><div class="corre" style="--re:0%">' + f('panel') + '</div>', 'vent') + losa('t', 38, 75, 6, 4.4, '<div class="panta"><div class="corre" style="--re:-50%">' + f('portada') + f('elegir') + '</div></div>', 'tele') + losa('n', 52, 22, 11, 4, '<b class="boto">15 días gratis<small>sin tarjeta</small></b>', 'chapa chapa-x2'); },
      mundo: [[0, 14, 40, 0, 0.74, 0, 0], [0.5, 9, -24, 0, 1, 0, 0], [1, 6, -40, 0, 0.96, 0, 0]],
      piezas: { v: [[0, -2, -18, -40, 0, 0, 0, 1, 1], [0.5, -4, -18, -14, 0, 0, 0, 1, 1], [1, -8, -20, -26, 0, 0, 0, 1, 1]], t: [[0, 24, 30, 0, 0, 0, 0, 1, 1], [0.5, 24, 12, 22, 0, 0, 0, 1, 1], [1, 22, 10, 40, 0, 0, 0, 1, 1]], n: [[0.2, -20, 40, 10, 0, 0, 0, 0.15, 0], [0.5, -20, 34, 26, 0, 0, 0, 0.5, 1], [1, -12, 34, 40, 0, 0, 0, 0.5, 1]] }, avance: function (p) { return lim((p - 0.3) / 0.3); } },
    'i-sitios': { ancho: 100, alto: 112, html: function () { return losa('v', 88, 62, 2.4, 3, '<div class="barrita"><i></i><i></i><i></i></div>' + corre('pan-talud-pc', '-46%'), 'vent') + losa('t', 38, 80, 6, 4.4, '<div class="panta">' + corre('pan-talud', '-62%') + '</div>', 'tele') + losa('n', 52, 22, 11, 4, '<b class="boto">Pedir una visita</b>', 'chapa chapa-x2'); },
      mundo: [[0, 14, 40, 0, 0.74, 0, 0], [0.5, 9, -24, 0, 1, 0, 0], [1, 6, -40, 0, 0.96, 0, 0]],
      piezas: { v: [[0, -2, -18, -40, 0, 0, 0, 1, 1], [0.5, -4, -18, -14, 0, 0, 0, 1, 1], [1, -8, -20, -26, 0, 0, 0, 1, 1]], t: [[0, 24, 30, 0, 0, 0, 0, 1, 1], [0.5, 24, 12, 22, 0, 0, 0, 1, 1], [1, 22, 10, 40, 0, 0, 0, 1, 1]], n: [[0.2, -20, 40, 10, 0, 0, 0, 0.15, 0], [0.5, -20, 34, 26, 0, 0, 0, 0.5, 1], [1, -12, 34, 40, 0, 0, 0, 0.5, 1]] }, avance: function (p) { return lim((p - 0.25) / 0.75); } },
    'i-tiendas': { ancho: 100, alto: 112, html: function () { var a = function (p, i, n, v) { return losa(p, 30, 40, 1.8, 1.8, '<img src="img/lz-' + i + '.webp" alt="">' + '<span class="pre">' + n + '<b>' + v + '</b></span>', 'prod prod-l'); }; return losa('t', 46, 97, 7, 5, '<div class="panta">' + corre('pan-loza', '-34%') + '</div>', 'tele') + a('a', 'cuenco', 'Cuenco alto', '$ 28.500') + a('b', 'jarron', 'Jarrón fino', '$ 31.000') + a('c', 'taza', 'Taza de todos', '$ 15.500') + losa('d', 25, 13, 6.5, 2, '<b class="boto">Vendido</b>', 'chapa chapa-f'); },
      mundo: [[0, 10, -46, 0, 0.74, 0, 0], [0.5, 6, 20, 0, 0.98, 0, 0], [1, 4, 36, 0, 0.96, 0, 0]],
      piezas: { t: [[0, 0, 0, 0, 0, 0, 0, 1, 1]], a: [[0.15, 0, 10, 1, 0, 0, 0, 0.5, 0], [0.5, -28, -18, 30, 0, -10, -5, 1, 1], [1, -32, -24, 44, 0, -14, -8, 1, 1]], b: [[0.2, 0, 14, 1, 0, 0, 0, 0.5, 0], [0.55, 25, 2, 20, 0, -6, 5, 0.94, 1], [1, 21, -4, 32, 0, -14, 9, 0.94, 1]], c: [[0.25, 0, 20, 1, 0, 0, 0, 0.5, 0], [0.6, -24, 32, 40, 0, -8, 4, 1, 1], [1, -28, 32, 58, 0, -14, 7, 1, 1]], d: [[0.45, 20, 40, 30, 0, 0, 0, 0.2, 0], [0.62, 22, 38, 34, 0, -6, -6, 1, 1], [1, 17, 38, 44, 0, -14, -8, 1, 1]] }, avance: function (p) { return lim((p - 0.2) / 0.8); } },
    'i-contenido': { ancho: 100, alto: 112, html: function () { var s = ''; ['carrusel-1', 'carrusel-2', 'post-talud', 'carrusel-3', 'carrusel-5'].forEach(function (f, i) { s += losa('r' + i, 32, 40, 1.4, 1.6, im(f), 'aro'); }); return s + losa('h', 25, 44.5, 2.4, 1.6, im('historia-sobremesa'), 'aro') + losa('t', 42, 72.3, 5.4, 4.6, '<div class="panta panta-v"><img class="cua" src="img/reel-loza.jpg" alt=""><video class="reel2" muted loop playsinline preload="none" src="video/loza-reel.mp4"></video></div>', 'tele'); },
      mundo: [[0, 8, -30, 0, 0.78, 0, 0], [0.5, 5, 12, 0, 1, 0, 0], [1, 3, 28, 0, 0.96, 0, 0]],
      piezas: { t: [[0, 0, -4, 8, 0, 0, 0, 1, 1]] }, cada: function (p, t, pon) { var a = p * 2.6 + t * 0.00018; ['r0', 'r1', 'r2', 'r3', 'r4', 'h'].forEach(function (n, i) { var g = a + i * Math.PI / 3, z = Math.cos(g); pon(n, [Math.sin(g) * 40, z * 30 + (i % 2 ? 5 : -5), z * 34 - 8, 0, Math.sin(g) * 30, Math.sin(g) * 5, 0.86, 1]); }); } },

    /* --- Sitios web: capas que se encastran en el teléfono --- */
    sitios: { ancho: 104, alto: 128, pasos: 4, html: function () { var c = function (p, x) { return '<div class="pz capa3" data-p="' + p + '" style="--w:50;--h:106;--r:5">' + x + '</div>'; }; return losa('t', 56, 114, 8, 5.4, '<div class="panta"><div class="corre" style="--re:-70%">' + im('pan-talud') + '</div></div>', 'tele tele-w') + c('k0', '<i class="al" style="inset:0 0 38%"></i><i class="al" style="inset:66% 6% 20%"></i><i class="al" style="inset:84% 6% 4%"></i>') + [1, 2, 3, 4].map(function (i) { return c('k' + i, '<img class="llena" src="img/tl-capa-' + i + '.webp" alt="">'); }).join(''); },
      mundo: [[0, 52, 0, 38, 0.76, 4, 4], [0.3, 50, 0, 30, 0.8, 4, 6], [0.62, 4, -24, 0, 1, 0, 0], [0.8, 0, 14, 0, 1.02, 0, 0], [1, 0, -10, 0, 1.02, 0, 0]],
      piezas: { t: [[0, 0, 0, -8, 0, 0, 0, 1, 1], [0.6, 0, 0, 0, 0, 0, 0, 1, 1]], k0: [[0, 0, 0, 14, 0, 0, 0, 1, 1], [0.3, 0, 0, 14, 0, 0, 0, 1, 1], [0.5, 0, 0, 0.6, 0, 0, 0, 1, 0]], k1: [[0.12, 0, 0, 74, 0, 0, 0, 1, 0], [0.3, 0, 0, 30, 0, 0, 0, 1, 1], [0.6, 0, 0, 0.8, 0, 0, 0, 1, 1], [0.7, 0, 0, 0.8, 0, 0, 0, 1, 1], [0.72, 0, 0, 0.8, 0, 0, 0, 1, 0]], k2: [[0, 0, 0, 34, 0, 0, 0, 1, 1], [0.3, 0, 0, 52, 0, 0, 0, 1, 1], [0.62, 0, 0, 1.2, 0, 0, 0, 1, 1], [0.7, 0, 0, 1.2, 0, 0, 0, 1, 1], [0.72, 0, 0, 1.2, 0, 0, 0, 1, 0]], k3: [[0, 0, 0, 50, 0, 0, 0, 1, 1], [0.3, 0, 0, 70, 0, 0, 0, 1, 1], [0.64, 0, 0, 1.6, 0, 0, 0, 1, 1], [0.7, 0, 0, 1.6, 0, 0, 0, 1, 1], [0.72, 0, 0, 1.6, 0, 0, 0, 1, 0]], k4: [[0, 0, 0, 66, 0, 0, 0, 1, 1], [0.3, 0, 0, 90, 0, 0, 0, 1, 1], [0.66, 0, 0, 2, 0, 0, 0, 1, 1], [0.7, 0, 0, 2, 0, 0, 0, 1, 1], [0.72, 0, 0, 2, 0, 0, 0, 1, 0]] },
      vars: { '--lleno': [[0.14, 0], [0.32, 1]], '--luz': [[0.5, 0], [0.62, 1]] }, avance: function (p) { return suave(lim((p - 0.74) / 0.26)); } },

    /* --- Tiendas: del celular al aviso de venta --- */
    tiendas: { ancho: 104, alto: 128, pasos: 3, html: function () { var a = function (p, i, n, v) { return losa(p, 32, 43, 1.8, 2, '<img src="img/lz-' + i + '.webp" alt="">' + '<span class="pre">' + n + '<b>' + v + '</b></span>', 'prod prod-l'); }; return losa('t', 54, 111.6, 8, 5.4, '<div class="panta">' + corre('pan-loza', '-52%') + '<div class="gracias"><i></i><b>Gracias por tu compra</b></div></div>', 'tele') + a('p', 'cuenco', 'Cuenco alto', '$ 28.500') + a('q', 'jarron', 'Jarrón fino', '$ 31.000') + losa('n', 74, 20, 5, 2.4, '<span class="noti"><i></i><b>Nueva venta</b>2 piezas, $ 59.500</span>', 'chapa-b') + losa('m', 60, 15, 5, 2.4, '<span class="noti noti-2"><b>Pago acreditado</b></span>', 'chapa-b'); },
      mundo: [[0, 6, -34, 0, 0.92, 0, 0], [0.26, 4, 18, 0, 0.98, 0, 0], [0.55, 6, -16, 0, 0.98, 0, 0], [0.8, 10, 24, 0, 0.94, 0, 0], [1, 6, 10, 0, 0.98, 0, 0]],
      piezas: { t: [[0, 0, 0, 0, 0, 0, 0, 1, 1]], p: [[0.1, 0, 22, 2, 0, 0, 0, 0.6, 0], [0.16, 0, 20, 8, 0, 0, 0, 0.8, 1], [0.32, 27, 20, 40, 0, -12, 6, 1, 1], [0.5, 27, 16, 44, 0, -12, 6, 1, 1], [0.6, 18, -46, 14, 0, 0, 0, 0.16, 1], [0.62, 18, -48, 8, 0, 0, 0, 0.05, 0]], q: [[0.16, 0, -6, 2, 0, 0, 0, 0.6, 0], [0.22, 0, -8, 8, 0, 0, 0, 0.8, 1], [0.38, -27, -14, 34, 0, 12, -7, 1, 1], [0.52, -27, -18, 38, 0, 12, -7, 1, 1], [0.62, 18, -46, 14, 0, 0, 0, 0.16, 1], [0.64, 18, -48, 8, 0, 0, 0, 0.05, 0]], n: [[0.66, 0, -100, 40, 40, 0, 0, 0.7, 0], [0.76, 2, -40, 30, 0, 0, -2, 0.9, 1], [1, 2, -38, 36, 0, 0, -2, 0.9, 1]], m: [[0.76, 0, -80, 30, 40, 0, 0, 0.7, 0], [0.86, -6, 34, 34, 0, 0, 2, 0.9, 1], [1, -6, 36, 42, 0, 0, 2, 0.9, 1]] },
      vars: { '--gracias': [[0.6, 0], [0.68, 1]] }, avance: function (p) { return suave(lim(p / 0.55)); } },

    /* --- Contenido: la mesa de edición --- */
    contenido: { ancho: 104, alto: 128, pasos: 5, html: function () { var s = ''; for (var i = 0; i < 6; i++) s += losa('v' + i, 46, 26, 1.4, 1.4, '<span class="toma">' + im('toma-' + i, 'cruda') + im('toma-' + i + 'b', 'final') + '<i class="tijera"></i></span>', 'clip3'); return losa('t', 52, 90, 6, 5, '<div class="panta panta-v"><img class="cua" src="img/reel-loza.jpg" alt=""><video class="reel2" muted loop playsinline preload="none" src="video/loza-reel.mp4"></video></div>', 'tele') + '<div class="pz pista3" data-p="k" style="--w:96;--h:34;--r:2"><i class="cabezal"></i><i class="onda"></i></div>' + s + losa('w0', 30, 14, 2, 1.8, '<b class="esp2">esto</b>', 'pal') + losa('w1', 26, 14, 2, 1.8, '<b class="esp2">era</b>', 'pal') + losa('w2', 34, 14, 2, 1.8, '<b class="esp2">barro</b>', 'pal'); },
      mundo: [[0, 10, -26, 0, 0.94, 0, 0], [0.22, 16, 18, 0, 0.94, 0, 0], [0.42, 30, -12, 0, 0.94, 0, 0], [0.62, 22, 14, 0, 0.94, 0, 0], [0.84, 0, -14, 0, 1.06, 0, 0], [1, 0, 10, 0, 1.08, 0, 0]],
      piezas: (function () { var P = { t: [[0.6, 0, -70, -60, 0, 0, 0, 0.6, 0], [0.7, 0, -30, -30, 0, 0, 0, 0.8, 1], [0.86, 0, 0, 0, 0, 0, 0, 1.12, 1]], k: [[0.16, 0, 70, 0, 0, 0, 0, 0.9, 0], [0.32, 0, 8, -2, 0, 0, 0, 1, 1], [0.64, 0, 14, -2, 0, 0, 0, 1, 1], [0.84, 0, 110, 10, 0, 0, 0, 1, 0]] }, q = [[-24, -40, 6, -9], [22, -26, 34, 7], [-20, -8, 50, 5], [24, 8, 14, -8], [-22, 28, 30, -5], [20, 42, 46, 9]]; q.forEach(function (c, i) { var x = -39 + i * 15.6; P['v' + i] = [[0, c[0], c[1], c[2], 0, 0, c[3], 1, 1], [0.12, c[0] * 0.95, c[1], c[2] + 6, 0, 0, c[3] * 0.6, 1, 1], [0.32 + i * 0.012, x, 8, 6, 0, 0, 0, 1, 1], [0.64, x, 14, 6, 0, 0, 0, 1, 1], [0.76 + i * 0.012, 0, -4 + i, 2, 0, 0, 0, 1.6, 0]]; }); [[-28, -34], [2, -44], [28, -30]].forEach(function (c, i) { P['w' + i] = [[0.44 + i * 0.03, c[0], -90, 60, 40, 0, 0, 0.6, 0], [0.56 + i * 0.03, c[0], c[1], 34, 0, 0, (i - 1) * 6, 1, 1], [0.7, c[0], c[1], 34, 0, 0, (i - 1) * 6, 1, 1], [0.8, 0, 4, 4, 0, 0, 0, 0.5, 0]]; }); return P; })(),
      vars: { '--corta': [[0.18, 0], [0.3, 1]], '--color': [[0.38, 0], [0.5, 1]], '--va': [[0.3, 0], [0.7, 1]] } }
  };

  function interp(K, p) { var n = K.length; if (p <= K[0][0]) return K[0]; if (p >= K[n - 1][0]) return K[n - 1]; for (var i = 1; i < n; i++) if (p < K[i][0]) { var a = K[i - 1], b = K[i], t = suave((p - a[0]) / (b[0] - a[0])); return a.map(function (v, j) { return v + (b[j] - v) * t; }); } }
  /* secuencia fotorrealista: cuadros ya iluminados que el scroll recorre, dibujados en un lienzo transparente */
  var SEC = { 'i-branding': { ruta: 'img/caja/m-', de: 0, a: 46, paso: 2, w: 720, h: 900 }, branding: { ruta: 'img/caja/m-', de: 0, a: 59, paso: 1, w: 720, h: 900 }, talud: { ruta: 'img/caja/t-', de: 0, a: 46, paso: 1, w: 720, h: 900 }, sobremesa: { ruta: 'img/caja/s-', de: 0, a: 46, paso: 1, w: 720, h: 900 }, envio: { ruta: 'img/caja/e-', de: 0, a: 20, paso: 1, w: 700, h: 700 } };
  function Cuadros(el, nombre) {
    var D = SEC[nombre], c = d.createElement('canvas'), x = c.getContext('2d'), F = [], meta = 0, pos = null, raf = 0, vis = false, ped = false, ult = -1, ti = '', tt = 0, puesto = false, foco = true, bm = typeof createImageBitmap === 'function', cerca = tactil ? 5 : 12, i;
    el.classList.add('esc-cuadros', 'e-' + nombre); c.width = D.w; c.height = D.h; c.setAttribute('aria-hidden', 'true'); var paso = D.paso * ((navigator.connection || {}).saveData ? 3 : 1); for (i = D.de; i <= D.a; i += paso) F.push({ n: i, b: null, m: null, va: false });
    function cargar() {
      if (ped) return; ped = true; var ord = F.map(function (f, k) { return k; }).sort(function (a, b) { return (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b; }), k = 0;
      function sig() {
        if (k >= ord.length) return; var f = F[ord[k++]], u = D.ruta + ('0' + f.n).slice(-2) + '.webp';
        if (bm) fetch(u).then(function (q) { if (!q.ok) throw new Error(u); return q.blob(); }).then(function (b) { f.b = b; ventana(); sig(); }).catch(sig);
        else { var im = new Image(); im.decoding = 'async'; im.onload = function () { f.m = im; ult = -1; pedir(); sig(); }; im.onerror = sig; im.src = u; }
      }
      sig(); sig(); sig();
    }
    function soltar(f) { if (f.m && f.m.close) f.m.close(); f.m = null; }
    function abrir(f) { f.va = true; createImageBitmap(f.b).then(function (m) { f.va = false; f.m = m; ult = -1; pedir(); }, function () { f.va = false; }); }
    /* abre los cuadros que rodean al actual y suelta los lejanos: poca memoria y ningún tirón */
    function ventana() {
      if (!bm) return; var a = Math.round((pos === null ? meta : pos) * (F.length - 1)), z = Math.round(meta * (F.length - 1)), k, f, e;
      for (k = 0; k < F.length; k++) { f = F[k]; e = Math.min(Math.abs(k - a), Math.abs(k - z)); if (e > cerca + 3) soltar(f); else if (vis && e <= cerca && f.b && !f.m && !f.va) abrir(f); }
    }
    function pinta(p) {
      var k = Math.round(p * (F.length - 1)), s = 0; while (s < F.length && !((F[k - s] || {}).m || (F[k + s] || {}).m)) s++; var f = (F[k - s] || {}).m ? k - s : k + s; if (!F[f] || f === ult) return; ult = f;
      x.clearRect(0, 0, D.w, D.h); x.drawImage(F[f].m, 0, 0, D.w, D.h); if (!puesto) { puesto = true; el.innerHTML = ''; el.appendChild(c); }
    }
    function cuadro(t) {
      raf = 0; if (!vis) { tt = 0; return; } if (pos === null) pos = meta; var q = quieto(), dt0 = Math.min(64, tt ? t - tt : 16), k = q ? 1 : 1 - Math.exp(-dt0 / 85), I = N.Inclinar(), s; tt = t; s = q ? 1 : dt0 / 950; pos += Math.max(-s, Math.min(s, (meta - pos) * k)); if (Math.abs(meta - pos) < 0.002) pos = meta; ventana(); pinta(pos);
      if (!q) { s = 'perspective(900px) rotateY(' + (I.x * 9).toFixed(1) + 'deg) rotateX(' + (-I.y * 6).toFixed(1) + 'deg)'; if (s !== ti) { ti = s; c.style.transform = s; } }
      if (pos !== meta || (!q && I.sensor && foco)) raf = requestAnimationFrame(cuadro); else tt = 0;
    }
    function pedir() { if (!raf && vis) raf = requestAnimationFrame(cuadro); }
    new IntersectionObserver(function (e) { if (e[e.length - 1].isIntersecting) cargar(); }, { rootMargin: '120% 0px' }).observe(el);
    new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; ult = -1; if (vis) pedir(); else if (bm) F.forEach(soltar); }, { rootMargin: '40% 0px' }).observe(el);
    return { ver: function (p) { p = lim(p); if (p !== meta || pos === null) { meta = p; pedir(); } }, foco: function (v) { if (v !== foco) { foco = v; pedir(); } }, el: el, video: null };
  }
  function Escena(el, nombre) {
    if (SEC[nombre]) return Cuadros(el, nombre);
    var D = DEF[nombre], m, mu, P = {}, vars = D.vars || {}, meta = 0, pos = null, vis = false, raf = 0, arr = null, gx = 0, vg = 0, u = 1, vid, foco = true, tt = 0, ultP = -1, tr = {}, vv = {}, corren;
    el.classList.add('esc3', 'e-' + nombre); if (!el.dataset.marca) el.dataset.marca = 1; m = d.createElement('div'); m.className = 'm3'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = '<div class="m3-mundo">' + D.html() + '</div>'; el.innerHTML = ''; el.appendChild(m); mu = m.firstElementChild; $$('[data-p]', mu).forEach(function (e) { P[e.dataset.p] = e; }); vid = $('video', m); corren = $$('.corre', m).map(function (e) { return { e: e, re: parseFloat(e.style.getPropertyValue('--re')) }; });
    function medir() { u = Math.min(el.clientWidth / D.ancho, el.clientHeight / D.alto); m.style.setProperty('--u', u.toFixed(3) + 'px'); m.style.perspective = Math.round(u * 260) + 'px'; ultP = -1; }
    function pon(n, k) { var e = P[n]; if (!e) return; var o = k[7], z = tr[n] || (tr[n] = { v: null, o: null, t: '' }), w = o < 0.02, s; if (w !== z.v) { z.v = w; e.style.visibility = w ? 'hidden' : ''; } if (w) return; s = o > 0.98 ? '' : o.toFixed(2); if (s !== z.o) { z.o = s; e.style.opacity = s; } s = 'translate3d(' + (k[0] * u).toFixed(1) + 'px,' + (k[1] * u).toFixed(1) + 'px,' + (k[2] * u).toFixed(1) + 'px) rotateX(' + k[3].toFixed(2) + 'deg) rotateY(' + k[4].toFixed(2) + 'deg) rotateZ(' + k[5].toFixed(2) + 'deg) scale(' + k[6].toFixed(3) + ')'; if (s !== z.t) { z.t = s; e.style.transform = s; } }
    function pinta(t) {
      var p = pos, q = quieto(), I = N.Inclinar(), w = interp(D.mundo, p).slice(1), k; if (!q) { w[1] += Math.sin(t * 0.0007) * 5 + I.x * 16 + gx; w[0] += Math.sin(t * 0.00053) * 1.6 - I.y * 9; }
      mu.style.transform = 'translate3d(' + (w[4] * u).toFixed(1) + 'px,' + (w[5] * u).toFixed(1) + 'px,0) scale(' + w[3].toFixed(3) + ') rotateX(' + w[0].toFixed(2) + 'deg) rotateY(' + w[1].toFixed(2) + 'deg) rotateZ(' + w[2].toFixed(2) + 'deg)';
      if (D.cada) D.cada(p, q ? 0 : t, pon); if (p === ultP) return; ultP = p; for (k in D.piezas) pon(k, interp(D.piezas[k], p).slice(1));
      for (k in vars) { var x = interp(vars[k], p)[1].toFixed(3); if (vv[k] !== x) { vv[k] = x; m.style.setProperty(k, x); } }
      if (D.avance) { var a = D.avance(p); corren.forEach(function (c) { var s = 'translate3d(0,' + (a * c.re).toFixed(2) + '%,0)'; if (s !== c.s) { c.s = s; c.e.style.transform = s; } }); }
    }
    function cuadro(t) {
      raf = 0; if (!vis) { tt = 0; return; } Nivel.cuadro(t); var q = quieto(), dt = Math.min(64, tt ? t - tt : 16), f = dt / 16.7; tt = t; if (pos === null) pos = meta; var tp = q ? 1 : dt / 950; pos += Math.max(-tp, Math.min(tp, (meta - pos) * (q ? 1 : 1 - Math.exp(-dt / (tactil ? 75 : 110))))); if (Math.abs(meta - pos) < 0.0004) pos = meta;
      if (!arr) { gx += vg * f; vg *= Math.pow(0.94, f); gx *= Math.pow(0.975, f); } pinta(t); if (pos !== meta || arr || Math.abs(vg) > 0.02 || Math.abs(gx) > 0.2 || (!q && foco && Nivel.n > 0)) raf = requestAnimationFrame(cuadro); else tt = 0;
    }
    function pedir() { if (!raf && vis) raf = requestAnimationFrame(cuadro); }
    /* arrastrar con el dedo o el mouse gira la escena */
    el.style.touchAction = 'pan-y'; el.addEventListener('pointerdown', function (e) { arr = { x: e.clientX, g: gx, m: 0 }; pedir(); }); addEventListener('pointermove', function (e) { if (!arr) return; var x = arr.g + (e.clientX - arr.x) * 0.5; vg = (x - gx) * 0.4; gx = x; arr.m = Math.max(arr.m, Math.abs(e.clientX - arr.x)); }, { passive: true }); ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { if (arr) { el.dataset.arrastro = arr.m > 8 ? '1' : ''; arr = null; } }); });
    /* solo existe en pantalla cuando está cerca: ahorra memoria y batería */
    m.style.display = 'none'; new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; m.style.display = vis ? '' : 'none'; if (vis) { medir(); pedir(); if (vid && !quieto()) vid.play().catch(function () {}); } else if (vid) vid.pause(); }, { rootMargin: '45% 0px' }).observe(el);
    new ResizeObserver(function () { medir(); pedir(); }).observe(el); medir();
    return { ver: function (p) { p = lim(p); if (p !== meta || pos === null) { meta = p; pedir(); } }, foco: function (v) { if (v !== foco) { foco = v; if (vid && vis && !quieto()) { if (v) vid.play().catch(function () {}); else vid.pause(); } pedir(); } }, el: el, video: vid };
  }
  window.Escena3 = Escena; window.Escena3.nombres = Object.keys(DEF);
})();
