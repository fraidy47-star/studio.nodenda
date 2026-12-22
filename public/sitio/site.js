/* Web institucional de Studio Nodenda */
(function () {
  if (!document.documentElement.classList.contains('con-js')) return; /* navegadores muy viejos: el sitio queda quieto y completo */
  'use strict';
  var N = window.Nodenda, d = document, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), quieto = function () { return mq.matches; }, chico = function () { return innerWidth <= 860; }, raiz = d.documentElement, MR = N.Marco, tactil = N.tactil;
  var L = N.logo, lim01 = function (x) { return Math.min(1, Math.max(0, x)); };
  /* publicado, cada página tiene su dirección (/branding) y las demás esperan en plantillas; adentro de un visor se usa #branding */
  var RUTAS = raiz.dataset.rutas ? JSON.parse(raiz.dataset.rutas) : null; $$('template[data-paginas]').forEach(function (t) { t.replaceWith(t.content); });
  $$('.boton').forEach(N.Boton); $$('[data-rodar]').forEach(N.Rodar); N.Cursor();

  /* ---------- Toques: solo cuenta el dedo apoyado y quieto, con la página detenida. Frenar o bajar no abre nada ---------- */
  (function () {
    var T = null, us = -1e9, ua = -1e9, ut = -1e9; addEventListener('scroll', function () { ua = us; us = performance.now(); }, { passive: true, capture: true });
    addEventListener('touchstart', function (e) { var p = e.touches[0], n = performance.now(), v = e.timeStamp > n - 5000 && e.timeStamp <= n ? e.timeStamp - us : n - us; T = { x: p.clientX, y: p.clientY, sy: scrollY, m: e.touches.length > 1 ? 99 : 0, iba: v < 160 && v > -60 && us - ua < 130 }; }, { passive: true, capture: true });
    addEventListener('touchmove', function (e) { if (!T) return; var p = e.touches[0]; T.m = Math.max(T.m, Math.hypot(p.clientX - T.x, p.clientY - T.y)); }, { passive: true, capture: true });
    function falso() { return T && (T.iba || T.m > 10 || Math.abs(scrollY - T.sy) > 3); }
    addEventListener('touchend', function () { ut = performance.now(); }, { passive: true, capture: true });
    addEventListener('mousedown', function (e) { if (T && performance.now() - ut < 700 && falso() && !(e.target.closest && e.target.closest('.mando-h')) && !(e.target.closest && e.target.closest('input[type=range]'))) e.preventDefault(); }, true);
    addEventListener('click', function (e) {
      if (!T || performance.now() - ut > 700 || (e.target.closest && e.target.closest('.mando-h'))) return; var q = e.target.closest ? e.target : null, tarjeta = q && q.closest('.ficha') && !q.closest('.ficha-pie .enlace');
      if (falso() || tarjeta) { e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
  })();

  /* ---------- Páginas: una a la vez, con dirección propia (#branding, #contacto…) ---------- */
  var pags = $$('[data-pagina]'), ids = pags.map(function (p) { return p.id; }), actual = 'inicio', pasando = false, alMostrar = [];
  function destino(a) { var h = a.getAttribute('href') || ''; if (h[0] === '#') return h.slice(1); if (RUTAS) for (var k in RUTAS) if (RUTAS[k] === h) return k; return ''; }
  function aca() { if (!RUTAS) return location.hash.slice(1) || 'inicio'; var p = location.pathname.replace(/\/+$/, '') || '/', k; for (k in RUTAS) if (RUTAS[k] === p) return k; return 'inicio'; }
  function anotar(id) { try { history.pushState(null, '', RUTAS ? RUTAS[id] : '#' + id); } catch (z) { location.hash = id; } }
  function mostrar(id, sinFoco) {
    actual = id; pags.forEach(function (p) { p.classList.toggle('activa', p.id === id); }); var p = d.getElementById(id);
    d.title = id === 'inicio' ? raiz.dataset.titulo || 'Studio Nodenda' : p.dataset.titulo + ' | Studio Nodenda';
    var lu = $('[data-lugar=' + (id === 'nosotros' ? 'nosotros' : 'inicio') + ']'), sn = $('.nombre'); if (lu && sn.parentNode !== lu) lu.appendChild(sn);
    $$('.barra-nav a,.menu a').forEach(function (a) { var si = destino(a) === id; if (si) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    scrollTo(0, 0); MR.avisar(); alMostrar.forEach(function (f) { f(id); });
    if (!sinFoco) { var t = $('h1', p); if (t) t.focus({ preventScroll: true }); }
  }
  /* el nodo crece desde donde tocaste, tapa la pantalla y abre la página siguiente */
  var telon = $('.paso-pagina');
  function ir(id, directo, x, y) {
    if (ids.indexOf(id) < 0) id = 'inicio'; if (id === actual && !directo) { scrollTo({ top: 0, behavior: quieto() ? 'auto' : 'smooth' }); return; } if (pasando) return;
    if (directo || quieto() || !telon.animate) { mostrar(id, directo); return; }
    pasando = true; if (x == null) { x = innerWidth / 2; y = innerHeight / 2; } var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10, tono = $('[data-tono]', d.getElementById(id)).dataset.tono, c = tono === 'fucsia' ? 'var(--lima)' : 'var(--fucsia)';
    telon.style.cssText = 'display:block;background:' + c; var k = function (r) { return 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'; };
    telon.animate([{ clipPath: k(7) }, { clipPath: k(R) }], { duration: 340, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).onfinish = function () {
      mostrar(id); setTimeout(function () { var f = telon.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 420, delay: 40, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' }); f.onfinish = function () { telon.getAnimations().forEach(function (q) { q.cancel(); }); telon.style.cssText = ''; pasando = false; }; }, 20);
    };
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return; var id = destino(a); if (ids.indexOf(id) < 0) return; e.preventDefault();
    var r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2; if (id !== actual) anotar(id); ir(id, false, x, y);
  });
  addEventListener('popstate', function vuelve() { if (pasando) { setTimeout(vuelve, 60); return; } var id = aca(); if (id !== actual) ir(id, true); }); if (!RUTAS) addEventListener('hashchange', function () { var h = location.hash.slice(1) || 'inicio'; if (h !== actual && ids.indexOf(h) >= 0 && !pasando) ir(h, true); });
  if (history.scrollRestoration) history.scrollRestoration = 'manual';

  /* ---------- Escena 3D: piezas en computadora, volumen macizo en celular ---------- */
  var V = '#0d2b21', PAL = {
    dia: { cara: '#ffffff', alto: '#efe9ff', tinta: V, acento: '--fucsia', izq: '--fucsia', der: '--lila', arr: '--lima' },
    lila: { cara: '--lila', alto: '#ddd0ff', tinta: V, acento: '--fucsia', izq: '--fucsia', der: '#ffffff', arr: '--lima', sombra: '#6a4fc2' },
    lima: { cara: '--lima', alto: '#e2ff7d', tinta: V, acento: '--fucsia', izq: '--fucsia', der: '--lila', arr: '#ffffff', sombra: '#5d7d12' },
    fucsia: { cara: '--fucsia', alto: '#ff74bb', tinta: V, acento: '--lima', izq: '--lima', der: '--lila', arr: '#ffffff', sombra: '#a01260' },
    noche: { cara: V, alto: '#1d4b3b', tinta: '#ffffff', acento: '--fucsia', izq: '--fucsia', der: '--lila', arr: '--lima' }
  };
  var der = { x: 0.51, y: 0.15, w: 0.42, h: 0.7 }, izq = { x: 0.07, y: 0.15, w: 0.42, h: 0.7 };
  var ESC = { /* figura, lugar en computadora, giro */
    identidad: ['simbolo', der, -0.34, 0.12], sitio: ['sitio', izq, 0.3, 0.1], tienda: ['tienda', der, -0.3, 0.12], contenido: ['contenido', izq, 0.3, 0.12], contacto: ['nombre', { x: 0.5, y: 0.2, w: 0.44, h: 0.6 }, -0.26, 0.1]
  };
  var esc = $('.escena');
  if (esc) esc.style.visibility = 'hidden'; var zonas = $$('[data-muro]'), act = null, ver = false, mejor = null, movil = null, M, elNombre = 'Tu negocio';
  function crear() {
    if (M) M.destruir(); movil = chico(); act = null; var o = { forma: 'plano', colores: PAL.dia, activo: function () { return ver; } };
    if (!movil) { o.altura = 9; o.calma = '.activa .calma,.activa .portada-acciones'; } M = (movil ? N.Relieve : N.Muro)(esc, o); M.texto(elNombre);
    raiz.classList.toggle('con-3d', !!M.con3d); raiz.classList.toggle('sin-3d', !M.con3d); if (/[?&]prueba/.test(location.search)) window.__M = M;
  }
  var hay3d = (function () { try { return !!d.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } })(); raiz.classList.add(hay3d ? 'con-3d' : 'sin-3d');
  /* en celular la figura ocupa el lugar que deja libre el texto, sea cual sea el alto de la pantalla */
  var GZ = zonas.map(function (z) { return { z: z, g: MR.geo(z), c: MR.geo($('.calma', z) || z) }; });
  function lugar(k) { return function (W, H) { var t = k.c.y - k.g.y, y = 78; return { x: 0.1, y: y / H, w: 0.78, h: Math.max(90, Math.min(H * 0.46, t - 26 - y)) / H }; }; }
  function escena() {
    var h = MR.alto, dist = 1e9, antes = ver, k = null; ver = false;
    GZ.forEach(function (c) { var a = c.g.y - MR.y, b = a + c.g.h, q; if (c.g.h && b > 0 && a < h) { ver = true; q = a <= h * 0.55 && b >= h * 0.55 ? 0 : Math.min(Math.abs(a - h * 0.55), Math.abs(b - h * 0.55)); if (q < dist) { dist = q; k = c; } } });
    if (ver !== antes) esc.style.visibility = ver ? '' : 'hidden'; mejor = k && k.z; if (!k) return; if (!M || movil !== chico()) crear(); var n = mejor.dataset.muro, e = ESC[n], a = k.g.y - MR.y, t = Math.max(-1, Math.min(1, (a + k.g.h / 2 - h / 2) / h)), f = e[0];
    if (movil) M.linea(k.c.y - MR.y - 14);
    M.girar((movil ? 0.7 : 1) * e[2] + t * (e[2] < 0 ? 0.3 : -0.3), e[3] + t * 0.12);
    if (!movil && n === 'contacto' && a + k.g.h < h * 0.8) f = 'plano';
    var clave = n + f; if (clave !== act) { act = clave; M.color(PAL[mejor.dataset.tono]); M.forma(f, movil ? lugar(k) : e[1]); } if (M.pedir) M.pedir();
  }
  if (hay3d) { $('.contacto-panel h1').textContent = 'Poné tu nombre en 3D'; $('#negocio').placeholder = 'Escribilo y mirá'; }

  /* ---------- Cabecera: toma el tono de la sección que tiene debajo ---------- */
  var cab = $('.cabeza'), tonos = $$('[data-tono]').filter(function (e) { return e !== cab; }), GT = tonos.map(function (e) { return MR.geo(e, /^(LI)$/.test(e.tagName) && (e.classList.contains('ficha') || e.classList.contains('ps'))); }), ant = 0, FONDO = { dia: '#ffffff', lila: 'var(--lila)', lima: 'var(--lima)', fucsia: 'var(--fucsia)', noche: 'var(--verde)' }, menuAbierto = false;
  /* el nombre se dice una sola vez: si ya está en grande en la pantalla, la barra dice "n."; cuando se va, lo escribe */
  /* WhatsApp: el mensaje ya sale con la página desde donde escriben */
  var wsp = $('.wsp'), TEMA = { branding: 'Quiero consultar por branding.', 'sitios-web': 'Quiero consultar por un sitio web.', 'tiendas-online': 'Quiero consultar por una tienda online.', contenido: 'Quiero consultar por contenido para redes.', servicios: 'Quiero consultar por sus servicios.', trabajos: 'Vi sus trabajos y quiero contarles un proyecto.', diagnostico: 'Quiero mejorar mi Instagram.' };
  d.addEventListener('focusin', function (e) { wsp.classList.toggle('wsp-fuera', tactil && /^(INPUT|TEXTAREA)$/.test(e.target.tagName) && !/radio|checkbox/.test(e.target.type)); }); d.addEventListener('focusout', function () { wsp.classList.remove('wsp-fuera'); });
  if (raiz.classList.contains('viejo')) { var medirC = function (e) { e.style.setProperty('--cq', e.clientWidth / 100 + 'px'); }, roC = new ResizeObserver(function (l) { l.forEach(function (x) { medirC(x.target); }); }), verC = function () { $$('.capa3,.ventana-vista,.adapta-sitio,.corte-edit,.celu-vista').forEach(function (e) { if (!e.cqv) { e.cqv = 1; medirC(e); roC.observe(e); } }); }; verC(); new MutationObserver(verC).observe(d.getElementById('principal') || d.body, { childList: true, subtree: true }); }
  alMostrar.push(function (id) { wsp.href = 'https://wa.me/5492644635321?text=' + encodeURIComponent('Hola, Nodenda. ' + (TEMA[id] || 'Quiero contarles un proyecto.')); });
  var nodoC = $('.nodo-cursor'), firma = N.Escribir($('.barra-logo')), rn = 0, nA = -1, tbA = null;
  /* portada: las letras vuelan a la barra a medida que bajás y ahí quedan escritas */
  var gHl = MR.geo($('.portada-letras')), gPie = MR.geo($('.pie-logo')), gNube = MR.geo($('.nombre')), caLogo = null; MR.alCambiar(function () { caLogo = null; });
  var hl = $('.portada-letras'), LH = null, kv = 0, kvA = -1, pidio = false, IL = [0, 0, 0, 0, 0, 0, 0, 0];
  if (hay3d) { try { LH = N.Letras(hl, { logo: true, ancho: 0.88, alto: 0.74, grosor: 0.34, alTocar: function () { if (!pidio && N.Inclinar.pide) { pidio = true; N.Inclinar.pedir().catch(function () {}); } } }); if (!LH.con3d) { LH.destruir(); LH = null; } } catch (e) { LH = null; } }
  if (!LH) { raiz.classList.add('sin-letras'); $('.portada-logo').src = 'img/logotipo-dia.svg'; }
  function llega(i) { return lim01((kv * 1.5 - i * 0.075) / 0.62); }
  function vuela() {
    if (!LH || actual !== 'inicio') return; kv = quieto() ? 0 : lim01(MR.y / (MR.alto * 0.72)); if (!kv) { if (kv !== kvA) LH.volar(null); kvA = kv; return; } if (kv === kvA && kv === 1) return; kvA = kv;
    if (!caLogo) { var q = $('.barra-logo svg').getBoundingClientRect(), c0 = cab.getBoundingClientRect().top; caLogo = { left: q.left, top: q.top - c0, height: q.height }; } var s = caLogo, b = { left: gHl.x, top: gHl.y - MR.y }, k = s.height / L.palabra.h; LH.volar(function (i) { var c = LH.cajas[i]; return { k: llega(i), x: s.left - b.left + (c[0] + c[2]) / 2 * k, y: s.top - b.top + (c[1] + c[3]) / 2 * k, h: (c[3] - c[1] + 76) * k }; });
  }
  function nombre(directo) {
    clearTimeout(rn); if (pasando) { rn = setTimeout(nombre, 500); return; } var n = 7, h = MR.alto, a;
    if (!menuAbierto) {
      if (gPie.y - MR.y < h - 40) n = 1;
      else if (actual === 'inicio') { n = 1; if (LH && !quieto()) { for (a = 1; a < 7; a++) if (llega(a) > 0.96) n = a + 1; } else n = 1 + lim01(MR.y / (h * 0.7)) * 6; }
      if ((actual === 'nosotros' || actual === 'inicio') && ult > 1.55 && (!chico() || !hay3d)) { a = gNube.y - MR.y; if (a + gNube.h > 80 && a < h) n = 1; }
    }
    if (n !== nA || directo === true) firma.ver(n, directo === true); nA = n;
  }
  function cabecera() {
    var y = MR.y, t = null, f = '', yb = MR.alto - 46, tb = ''; GT.forEach(function (g) { if (!g.h) return; var a = g.arriba(); if (a <= 44 && a + g.h > 44) { t = g.e.dataset.tono; f = g.e.dataset.color || ''; } if (a <= yb && a + g.h > yb) tb = g.e.dataset.tono; }); if (tb !== tbA) { tbA = tb; wsp.style.setProperty('--nodo', tb === 'fucsia' ? 'var(--lima)' : 'var(--fucsia)'); }
    if (menuAbierto) { t = 'noche'; f = ''; } if (t && t + f !== cab.dataset.t) { cab.dataset.t = t + f; cab.dataset.theme = t === 'noche' ? 'noche' : 'dia'; cab.style.setProperty('--fondo-tono', f && f.indexOf('gradient') < 0 ? f : f ? '#1c0508' : FONDO[t]); cab.style.setProperty('--punto', t === 'fucsia' ? '#fff' : 'var(--fucsia)'); if (nodoC) nodoC.style.setProperty('--nodo', t === 'fucsia' ? 'var(--lima)' : 'var(--fucsia)'); }
    if (Math.abs(y - ant) > 6 || y < 40) { cab.classList.toggle('cabeza-oculta', !menuAbierto && y > ant && y > 120 && !(actual === 'inicio' && y < MR.alto * 0.96)); cab.classList.toggle('cabeza-solida', !menuAbierto && y > 120 && !(actual === 'inicio' && y < MR.alto * 0.8)); ant = y; }
    vuela(); nombre();
  }
  /* un solo reloj: todo lo que depende del scroll se calcula junto, una vez por cuadro */
  var PASOS = [escena, cabecera], pend = false; function dar() { pend = false; for (var i = 0; i < PASOS.length; i++) PASOS[i](); }
  function alScroll() { if (!pend) { pend = true; requestAnimationFrame(dar); } }
  addEventListener('scroll', alScroll, { passive: true }); MR.alCambiar(alScroll); alMostrar.push(function () { ant = 0; dar(); });

  /* ---------- Menú en celular ---------- */
  var menu = $('.menu'), bm = $('.barra-menu'); function abrir(v) { menuAbierto = v; menu.hidden = !v; bm.textContent = v ? 'Cerrar' : 'Menú'; bm.setAttribute('aria-expanded', v); d.body.style.overflow = v ? 'hidden' : ''; cab.dataset.t = ''; cabecera(); }
  bm.addEventListener('click', function () { abrir(!menuAbierto); }); menu.addEventListener('click', function (e) { if (e.target.closest('a')) setTimeout(function () { abrir(false); }, quieto() ? 0 : 330); }); d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuAbierto) { abrir(false); bm.focus(); } }); MR.alCambiar(function () { if (menuAbierto && !chico()) abrir(false); });

  /* ---------- Video de portada: se abre mientras llega, sin frenar el scroll ---------- */
  var film = $('.film'), marco = $('.film-marco'), vid = $('.film-video'), rb = $('.film-boton'), pausado = quieto();
  if (innerWidth < innerHeight) { vid.poster = vid.dataset.tapa; vid.src = vid.dataset.vertical; }
  function rotulo() { rb.classList.toggle('pausado', vid.paused); rb.setAttribute('aria-label', vid.paused ? 'Reproducir video' : 'Pausar video'); } function alternar() { if (vid.paused) { pausado = false; vid.play().catch(rotulo); } else { pausado = true; vid.pause(); } }
  vid.addEventListener('play', rotulo); vid.addEventListener('pause', rotulo); rb.addEventListener('click', alternar); rotulo();
  new IntersectionObserver(function (e) { if (e[0].isIntersecting) { if (!pausado) vid.play().catch(rotulo); } else vid.pause(); }, { rootMargin: '60% 0px' }).observe(film);

  /* ---------- Qué hacemos: cada tarjeta es una escena que avanza con el scroll ---------- */
  var fic = $$('.ficha').map(function (f) { var e = $('[data-esc]', f), x = null; if (hay3d || !e) { try { x = window.Escena3(e, e.dataset.esc); } catch (z) { x = null; } } return { f: f, x: x, e: e }; });
  fic.forEach(function (c) { c.g = MR.geo(c.f, true); }); var gPila = fic.length ? MR.geo(fic[0].f.parentNode) : null;
  /* solo se mueve la tarjeta que se está mirando: las tapadas duermen */
  function fichas() {
    if (actual !== 'inicio') return; var h = MR.alto; fic.forEach(function (c, i) {
      if (!c.x) return; if (quieto()) { c.x.ver(0.6); return; } var a = c.g.y - MR.y, s = fic[i + 1] ? fic[i + 1].g.y - MR.y : gPila.y + gPila.h - MR.y, cerca = a < h * 1.25 && s > h * 0.1; if (c.x.foco) c.x.foco(a < h * 0.7 && s > h * 0.42); if (!cerca) return;
      c.x.ver(0.45 * lim01((h - a) / (h * 0.86)) + 0.55 * lim01((h * 1.05 - (fic[i + 1] ? s : s - h * 0.8)) / (h * 0.82)));
    });
  }
  PASOS.push(fichas); fichas();
  d.addEventListener('click', function (e) { var x = e.target.closest && e.target.closest('.ficha [data-esc]'); if (x && x.dataset.arrastro === '1') { x.dataset.arrastro = ''; e.preventDefault(); e.stopPropagation(); } }, true);

  /* videos chicos: andan solo cuando se ven */
  $$('.mundo video,.fo video').forEach(function (v) { new IntersectionObserver(function (e) { if (e[0].isIntersecting && !quieto()) v.play().catch(function () {}); else v.pause(); }, { threshold: 0.1 }).observe(v); });
  /* fotos y proceso: se activan una vez, al verse */
  $$('.foto,.camino li').forEach(function (e) { new IntersectionObserver(function (x, io) { if (x[0].isIntersecting) { e.classList.add('visto'); io.disconnect(); } }, { threshold: 0.3, rootMargin: '0px 0px -8% 0px' }).observe(e); });
  $$('.camino').forEach(function (c) { if (!quieto()) N.Recorrido(c, function (p, r) { c.style.setProperty('--p', lim01((MR.alto * 0.62 - r.top) / r.height).toFixed(3)); }); });

  /* ---------- Títulos: cada letra sube desde su línea la primera vez que se ve ---------- */
  $$('.sube').forEach(function (e) {
    var t = e.textContent.trim(), n = 0, o = d.createElement('span'), v = d.createElement('span'); e.textContent = ''; o.className = 'oculto'; o.textContent = t; v.setAttribute('aria-hidden', 'true'); e.appendChild(o); e.appendChild(v);
    t.split(' ').forEach(function (p, i) { if (i) v.appendChild(d.createTextNode(' ')); var w = d.createElement('span'); w.className = 'sube-palabra'; Array.from(p).forEach(function (c) { var s = d.createElement('span'); s.className = 'sube-letra'; s.style.setProperty('--i', n++); s.textContent = c; w.appendChild(s); }); v.appendChild(w); });
    new IntersectionObserver(function (x, io) { if (x[0].isIntersecting) { e.classList.add('sube-ya'); io.disconnect(); } }, { threshold: 0.35 }).observe(e);
  });

  /* ---------- Páginas de servicio: el nombre en 3D, con las mismas letras de la portada ---------- */
  var TITULO = { lila: { fondo: '--lila', tinta: '--verde', izq: '--fucsia', der: '#ffffff', arr: '--lima', sombra: '#6a4fc2' }, lima: { fondo: '--lima', tinta: '--verde', izq: '--fucsia', der: '#ffffff', arr: '--lila', sombra: '#5d7d12' }, fucsia: { fondo: '--fucsia', tinta: '--verde', izq: '--lima', der: '--lila', arr: '#ffffff', sombra: '#a01260' } }, titulos = $$('.letras-s').map(function (e) { return { e: e, l: null, id: e.closest('[data-pagina]').id }; });
  /* cada página enciende sus letras al abrirse y las apaga al salir: un solo lienzo de títulos por vez */
  function letrasS(id) {
    titulos.forEach(function (t) {
      if (t.id !== id && t.l) { t.l.destruir(); t.l = null; t.e.innerHTML = ''; }
      if (t.id === id && !t.l && hay3d) try { var o = { texto: t.e.dataset.letras, ancho: 0.9, alto: 0.8, grosor: 0.36 }; if (TITULO[t.e.dataset.t3]) o.colores = TITULO[t.e.dataset.t3]; t.l = N.Letras(t.e, o); } catch (z) { t.l = null; }
      if (t.id === id) t.e.parentNode.classList.toggle('con-titulo', !!t.l);
    });
  }
  letrasS(actual); alMostrar.push(letrasS);

  /* ---------- Guiones: la escena queda fija y el scroll cuenta la historia ---------- */
  var gui = $$('.guion').map(function (g) { var e = $('.guion-esc', g), x = null; try { x = window.Escena3(e, g.dataset.guion); } catch (z) { x = null; } var a = $$('article', g); return { g: g, x: x, a: a, en: a.map(function (n) { return +n.dataset.en; }), k: 0, p: g.closest('[data-pagina]').id, geo: MR.geo(g) }; });
  function guiones() {
    var h = MR.alto; gui.forEach(function (c) {
      if (c.p !== actual) return; var a = c.geo.y - MR.y, b = a + c.geo.h; if (c.x && c.x.foco) c.x.foco(a < h * 0.6 && b > h * 0.4); if (b < -h || a > h * 2) return; if (quieto()) { if (c.x) c.x.ver(0.92); return; }
      var p = lim01(-a / Math.max(1, c.geo.h - h)), q = lim01(p / 0.94), k = 0; c.en.forEach(function (v, i) { if (q >= v) k = i; }); if (c.x) c.x.ver(q); if (c.g.dataset.guion === 'contenido') c.x.el.classList.toggle('lista', q > 0.7);
      if (k !== c.k) { c.k = k; c.a.forEach(function (n, i) { n.classList.toggle('visto', i === k); }); }
    });
  }
  PASOS.push(guiones); guiones();

  /* sitios publicados: la pantalla corre mientras la tarjeta pasa */
  var pil = $$('.ps').map(function (e) { return { e: e, u: MR.geo(e.parentNode), g: MR.geo(e, true), p: e.closest('[data-pagina]').id, v: '' }; });
  function sitiosP() { if (quieto()) return; var h = MR.alto; pil.forEach(function (c) { if (c.p !== actual) return; var y = c.g.y - MR.y; if (y > h * 1.2 || y < -c.g.h * 2.2) return; var v = lim01((h * 0.7 - y) / (h * 1.25)).toFixed(3); if (v !== c.v) { c.v = v; c.e.style.setProperty('--av', v); } }); }
  PASOS.push(sitiosP);

  /* manual: carrusel que avanza solo, se puede pausar y tiene flechas */
  $$('.hojas').forEach(function (c) {
    var F = $$('figure', c), n = F.length, i = 0, reloj = 0, fin = 0, pausa = quieto(), encima = false, visible = false;
    var m = d.createElement('div'); m.className = 'mando-h';
    m.innerHTML = '<button type="button" data-d="-1" aria-label="Hoja anterior">&#8592;</button><button type="button" class="mando-p"></button><button type="button" data-d="1" aria-label="Hoja siguiente">&#8594;</button><span></span>';
    c.classList.add('carru'); c.parentNode.insertBefore(m, c.nextSibling);
    var bp = m.querySelector('.mando-p'), cuenta = m.querySelector('span');
    function pinta() { cuenta.textContent = (i + 1) + ' de ' + n; bp.textContent = pausa ? 'Reproducir' : 'Pausar'; }
    function arranca() { clearInterval(reloj); reloj = 0; if (!pausa && !encima && visible) reloj = setInterval(function () { if (!d.hidden) ir(i + 1); }, 4500); }
    function donde(k) { return F[k].offsetLeft - F[0].offsetLeft; }
    var ultimo = 0; function ir(k) { var t = Date.now(), seguido = t - ultimo < 700; ultimo = t; i = (k + n) % n; c.scrollTo({ left: donde(i), behavior: quieto() || seguido ? 'auto' : 'smooth' }); pinta(); }
    m.addEventListener('click', function (e) { var x = e.target.closest('button'); if (!x) return; if (x === bp) { pausa = !pausa; pinta(); } else ir(i + +x.dataset.d); arranca(); });
    c.addEventListener('scroll', function () { clearTimeout(fin); fin = setTimeout(function () { if (Date.now() - ultimo < 900) return; var x = c.scrollLeft, mejor = 0; F.forEach(function (f, k) { if (Math.abs(donde(k) - x) < Math.abs(donde(mejor) - x)) mejor = k; }); if (mejor !== i) { i = mejor; pinta(); } }, 140); }, { passive: true });
    function frena(v) { encima = v; arranca(); }
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') frena(true); }); c.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') frena(false); });
    c.addEventListener('touchstart', function () { ultimo = 0; frena(true); }, { passive: true }); c.addEventListener('touchend', function () { frena(false); }, { passive: true }); c.addEventListener('touchcancel', function () { frena(false); }, { passive: true });
    c.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ir(i + (e.key === 'ArrowRight' ? 1 : -1)); arranca(); } });
    new IntersectionObserver(function (l) { visible = l[l.length - 1].isIntersecting; arranca(); }, { threshold: 0.35 }).observe(c);
    MR.alCambiar(function () { c.scrollLeft = donde(i); }); pinta();
  });
  /* trabajos: cada tarjeta va cambiando de foto, de a una */
  (function () {
    var V = $$('.vista[data-fotos]'); if (!V.length || quieto()) return;
    var cajas = V.map(function (a) { var img = a.querySelector('img'), s = d.createElement('span'); s.className = 'vista-fotos'; a.insertBefore(s, img); s.appendChild(img); img.classList.add('ve'); return { a: a, s: s, k: 0 }; });
    var visible = false, turno = 0, cargadas = false;
    function carga() { cargadas = true; cajas.forEach(function (c) { c.a.dataset.fotos.split(',').forEach(function (u) { var x = new Image(); x.alt = ''; if (u.slice(-1) === '*') { x.dataset.sin = '1'; u = u.slice(0, -1); } x.src = u; c.s.appendChild(x); }); }); }
    new IntersectionObserver(function (l) { visible = l[l.length - 1].isIntersecting; if (visible && !cargadas) carga(); }, { rootMargin: '200px' }).observe(V[0].parentNode);
    setInterval(function () {
      if (!visible || d.hidden) return; var c = cajas[turno++ % cajas.length], L = c.s.children, sig = L[(c.k + 1) % L.length];
      if (!sig.complete || !sig.naturalWidth) return; L[c.k].classList.remove('ve'); c.k = (c.k + 1) % L.length; sig.classList.add('ve'); c.a.classList.toggle('sin-marca', sig.dataset.sin === '1');
    }, 1500);
  })();

  /* ---------- Sitios web: el mismo sitio, de computadora a celular ---------- */
  (function () {
    var s = $('.demo-web'), a = $('.adapta', s), m = $('.adapta-marco', s), st = $('.adapta-sitio', s), r = $('input', s), toco = false;
    function medir() { var v = r.value / 100, e = v * v * (3 - 2 * v), W = 1180 + (356 - 1180) * e, H = 740 + (720 - 740) * e, k = Math.min(a.clientWidth / W, a.clientHeight / H); if (!a.clientWidth) return; m.style.width = W * k + 'px'; m.style.height = H * k + 'px'; m.style.borderRadius = 6 + 20 * e + 'px'; st.style.width = W + 'px'; st.style.height = H + 'px'; st.style.transform = 'scale(' + k + ')'; s.style.setProperty('--v', r.value); }
    r.addEventListener('input', function () { toco = true; medir(); }); MR.alCambiar(medir); medir();
    new IntersectionObserver(function (e, io) { if (!e[0].isIntersecting || quieto()) return; io.disconnect(); var t0 = performance.now() + 500; (function va(t) { if (toco) return; var u = lim01((t - t0) / 2200); r.value = u * 100; medir(); if (u < 1) requestAnimationFrame(va); })(t0); }, { threshold: 0.6 }).observe(a);
  })();

  /* ---------- Tiendas: una compra completa ---------- */
  (function () {
    var s = $('.demo-tienda'), sh = $('.shop', s), bol = $('.shop-bolsa', s), nb = $('b', bol), pg = $('.shop-pagar', s), av = $('.aviso', s), lista = [], pesos = function (n) { return '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.'); };
    function total() { return lista.reduce(function (a, b) { return a + b.p; }, 0); }
    function pinta() { nb.textContent = lista.length; bol.setAttribute('aria-label', lista.length ? 'Bolsa, ' + lista.length + (lista.length > 1 ? ' piezas' : ' pieza') : 'Bolsa vacía'); pg.disabled = !lista.length; pg.textContent = lista.length ? 'Pagar ' + pesos(total()) : 'Tu bolsa está vacía'; }
    $$('[data-precio]', s).forEach(function (b) { b.addEventListener('click', function () {
      lista.push({ p: +b.dataset.precio, n: b.dataset.pieza }); b.textContent = 'Agregado'; setTimeout(function () { b.textContent = 'Agregar'; }, 1100); if (quieto() || !b.animate) { pinta(); return; }
      var v = $('.celu-vista', s).getBoundingClientRect(), a = b.getBoundingClientRect(), z = nb.getBoundingClientRect(), o = d.createElement('i'); o.className = 'shop-nodo'; $('.celu-vista', s).appendChild(o); var x0 = a.left + a.width / 2 - v.left, y0 = a.top + a.height / 2 - v.top, x1 = z.left + z.width / 2 - v.left, y1 = z.top + z.height / 2 - v.top;
      o.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(.6)' }, { transform: 'translate(' + (x0 + x1) / 2 + 'px,' + (Math.min(y0, y1) + (y0 - y1) * 0.25) + 'px) scale(1.5)', offset: 0.5 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) scale(.8)' }], { duration: 520, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { o.remove(); pinta(); nb.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 300 }); };
    }); });
    pg.addEventListener('click', function () { var n = lista.length, t = total(); $('.shop-listo p', s).textContent = (n > 1 ? n + ' piezas' : lista[0].n) + ', ' + pesos(t) + '. Te avisamos por mail cuando salga.'; sh.dataset.paso = 1; setTimeout(function () { $('b', av).textContent = 'Nueva venta en tu tienda'; $('span', av).textContent = (n > 1 ? n + ' productos' : lista[0].n) + ' por ' + pesos(t) + '. Pago recibido, listo para preparar.'; av.classList.add('llega'); }, quieto() ? 0 : 700); $('.shop-otra', s).focus({ preventScroll: true }); });
    bol.addEventListener('click', function () { if (lista.length) pg.focus({ preventScroll: true }); pg.classList.remove('late'); void pg.offsetWidth; pg.classList.add('late'); });
    $('.shop-otra', s).addEventListener('click', function () { lista = []; pinta(); sh.dataset.paso = 0; av.classList.remove('llega'); $('b', av).textContent = 'Acá te llega la venta'; $('span', av).textContent = 'Hacé una compra y mirá.'; });
  })();

  /* ---------- Edición de video: el mismo segundo, sin editar y editado ---------- */
  (function () {
    var c = $('.corte'), r = $('input', c), v = $('video', c), cv = $('canvas', c), x = cv.getContext('2d'), toco = false, vis = false, raf = 0, listo = false;
    function p() { c.style.setProperty('--v', r.value); if (listo) dibuja(); }
    function dibuja() { var w = v.videoWidth, h = v.videoHeight / 2, k = r.value / 100, W = cv.width, H = cv.height; if (!w) return; x.drawImage(v, 0, h, w, h, 0, 0, W, H); if (k > 0.002) x.drawImage(v, 0, 0, w * k, h, 0, 0, W * k, H); }
    function cuadro() { raf = 0; if (!vis) return; if (v.readyState > 1) { listo = true; c.classList.add('anda'); dibuja(); } raf = requestAnimationFrame(cuadro); }
    r.addEventListener('input', function () { toco = true; p(); });
    new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; if (vis) { v.preload = 'auto'; if (quieto()) { v.currentTime = 6; } else v.play().catch(function () {}); if (!raf) raf = requestAnimationFrame(cuadro); } else v.pause(); }, { threshold: 0.1 }).observe(c);
    new IntersectionObserver(function (e, io) { if (!e[0].isIntersecting || quieto()) return; io.disconnect(); var t0 = performance.now() + 300; (function va(t) { if (toco) return; var u = lim01((t - t0) / 2600); r.value = 50 + Math.sin(u * Math.PI * 2) * 34 * (1 - u * 0.4); p(); if (u < 1) requestAnimationFrame(va); })(t0); }, { threshold: 0.6 }).observe(c);
  })();

  /* ---------- Inicio: tu nombre en 3D mientras lo escribís; después viaja a Contacto ---------- */
  var pl3 = $('.prueba-letras'), LP = null; if (hay3d) new IntersectionObserver(function (e, io) { if (!e[0].isIntersecting) return; io.disconnect(); try { LP = N.Letras(pl3, { texto: $('#prueba').value || 'Tu negocio', ancho: 0.9, alto: 0.72, grosor: 0.4, colores: { fondo: '--lima', tinta: '--verde', izq: '--fucsia', der: '#ffffff', arr: '--lila', sombra: '#5d7d12' } }); } catch (z) { pl3.hidden = true; } }, { rootMargin: '40% 0px' }).observe(pl3); else pl3.hidden = true;
  $('#prueba').addEventListener('input', function () { if (LP) LP.texto(this.value.trim() || 'Tu negocio'); });
  $('.prueba-form').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#prueba').value.trim(), r = $('.prueba-form .boton').getBoundingClientRect(); if (!v) { $('#prueba').focus(); return; } neg.value = v; elNombre = v; if (M) M.texto(v); mensaje(); anotar('contacto'); ir('contacto', false, r.left + r.width / 2, r.top + r.height / 2); });

  /* tramos: convierte el avance del scroll en pasos con descanso, para que cada momento se pueda leer */
  function pasos(p) { var a = [0.1, 0.42, 0.56, 0.88], s = function (x) { return Math.min(1, Math.max(0, x)); }; return s((p - a[0]) / (a[1] - a[0])) + s((p - a[2]) / (a[3] - a[2])); }

  /* ---------- Nodo + tienda: la red se vuelve tienda y la tienda, nombre ---------- */
  var nube = null, ult = 0, ec = $('.ecuacion').children, fr = $$('.nombre-frases p');
  function frase(v) { var k = v < 0.62 ? 0 : v < 1.62 ? 1 : 2; fr.forEach(function (f, i) { f.classList.toggle('visto', i === k); }); [].forEach.call(ec, function (e, i) { e.classList.toggle('falta', Math.ceil(i / 2) > k); }); }
  new IntersectionObserver(function (e, io) { if (e[0].isIntersecting) { io.disconnect(); nube = N.Nube($('.nombre-nube'), {}); if (!nube.con3d) { var pl = d.createElement('div'); pl.className = 'nombre-plano'; $('.nombre-nube').appendChild(pl); var un = N.Union(pl); nube = { ver: function (v) { un.ver(Math.max(0, v - 0.4) / 1.6); } }; } nube.ver(ult); } }, { rootMargin: '90% 0px' }).observe($('.nombre'));
  if (quieto()) ult = 1; else N.Recorrido($('.nombre'), function (p) { ult = pasos(p); if (nube) nube.ver(ult); frase(ult); });

  /* ---------- Trabajos: cada marca es una pantalla que tapa a la anterior. Siempre hacia abajo ---------- */
  var mun = $$('.mundo').map(function (e) { return { e: e, g: MR.geo(e.parentNode), x: null, ab: ['.abanico-1', '.abanico-2', '.abanico-3'].map(function (s, i) { var c = $(s, e); return c && { e: c, i: [1, 0, 2][i] }; }).filter(Boolean) }; }), ram = 0, tMun = 0;
  function mundos(t) {
    ram = 0; if (actual !== 'trabajos') { tMun = 0; return; } var sigue = false, h = MR.alto, k = 1 - Math.exp(-Math.min(64, tMun ? t - tMun : 16) / 85); tMun = t;
    mun.forEach(function (m, i) {
      var a = m.g.y - MR.y, v = a > 0 ? Math.min(1, a / h) : -Math.min(1, -a / Math.max(1, m.g.h - h)); if (quieto()) v = i === 1 ? -1 : 0;
      if (m.x !== null && (a > h * 1.3 || a + m.g.h < -h * 0.3)) { if (m.x === v) return; m.x = v; } else { if (m.x === null) m.x = v; m.x += (v - m.x) * k; if (Math.abs(v - m.x) < 0.001) m.x = v; else sigue = true; }
      m.e.style.setProperty('--px', m.x.toFixed(4)); m.e.style.setProperty('--t', ((1 - m.x) / 2).toFixed(4)); var av = chico() ? Math.max(0, -m.x) : (1 - m.x) / 2; m.ab.forEach(function (c) { var g = (c.i * 120 - av * 240 + Math.max(0, m.x) * 70) * Math.PI / 180, s = Math.sin(g), co = Math.cos(g); c.e.style.transform = 'translate3d(' + (s * 62).toFixed(2) + '%,0,' + ((co - 1) * 170).toFixed(1) + 'px) rotateY(' + (s * -30).toFixed(2) + 'deg) rotateZ(' + (s * 5).toFixed(2) + 'deg)'; if (!chico()) c.e.style.filter = 'brightness(' + (0.62 + (co + 1) * 0.19).toFixed(2) + ')'; });
    }); if (sigue) ram = requestAnimationFrame(mundos); else tMun = 0;
  }
  PASOS.push(function () { if (!ram && actual === 'trabajos') ram = requestAnimationFrame(mundos); });

  /* ---------- Cómo trabajamos: suelto, por capas, terminado ---------- */
  var met = $('.metodo'), des = N.Despiece($('.despiece')), ar = $$('.metodo-textos article'), lim = $('.metodo-lima'), fuc = $('.metodo-fucsia'), cur = function (x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  if (quieto()) des.ver(2); else N.Recorrido(met, function (p) {
    var v = pasos(p), k = v < 0.5 ? 0 : v < 1.5 ? 1 : 2; des.ver(v); ar.forEach(function (a, i) { a.classList.toggle('visto', i === k); }); lim.style.setProperty('--r', cur((v - 0.3) / 0.5) * 125 + '%'); fuc.style.setProperty('--r', cur((v - 1.3) / 0.5) * 125 + '%');
    var t = ['lila', 'lima', 'fucsia'][k]; if (met.dataset.tono !== t) { met.dataset.tono = t; cabecera(); }
  });

  /* ---------- Pie: las letras del nombre suben con el scroll y responden al dedo ---------- */
  (function () {
    var pl = $('.pie-logo'), sv = $('svg', pl); if (quieto()) return; $('.l-t', sv).remove(); var pr = $('.l-a', sv); L.palabra.t.forEach(function (p) { var e = d.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', p); e.setAttribute('fill', 'currentColor'); sv.insertBefore(e, pr); });
    var K = $$('path', sv).map(function (e, i) { var b = e.getBBox(); return { e: e, x: (b.x + b.width / 2) / L.palabra.w, y: 1.25, v: 0, i: i, t: 0 }; }), raf = 0, vis = false, px = -9;
    function cuadro() { raf = 0; if (!vis) return; var a = (MR.alto - gPie.y + MR.y) / (gPie.h * 1.1), quietas = true; K.forEach(function (k) { var m = Math.min(1, Math.max(0, (a - k.i * 0.07) / 0.55)), meta = 1.25 * (1 - m) * (1 - m) - 0.2 * Math.exp(-Math.pow((k.x - px) / 0.09, 2)); k.v = (k.v + (meta - k.y) * 0.09) * 0.8; k.y += k.v; if (Math.abs(k.v) + Math.abs(meta - k.y) > 0.0008) quietas = false; k.e.setAttribute('transform', 'translate(0 ' + (k.y * L.palabra.h).toFixed(1) + ')'); }); if (!quietas) raf = requestAnimationFrame(cuadro); }
    function pedir() { if (vis && !raf) raf = requestAnimationFrame(cuadro); } PASOS.push(pedir);
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(cuadro); }, { rootMargin: '20%' }).observe(pl);
    ['pointermove', 'pointerdown'].forEach(function (n) { pl.addEventListener(n, function (e) { var r = pl.getBoundingClientRect(); px = (e.clientX - r.left) / r.width; pedir(); }); }); ['pointerleave', 'pointerup', 'pointercancel'].forEach(function (n) { pl.addEventListener(n, function (e) { if (n !== 'pointerup' || e.pointerType === 'touch') px = -9; pedir(); }); });
  })();

  /* ---------- Contacto ---------- */
  var neg = $('#negocio'), env = $('#enviar'), err = $('#error-negocio'), espera;
  function mensaje() { var n = neg.value.trim(), s = $('input[name=servicio]:checked'); env.href = 'https://wa.me/5492644635321?text=' + encodeURIComponent('Hola, Nodenda.' + (n ? ' Mi negocio se llama ' + n + '.' : '') + (s ? ' Me interesa ' + s.value + '.' : ' Quiero contarles un proyecto.')); }
  neg.addEventListener('input', function () { err.textContent = ''; neg.removeAttribute('aria-invalid'); mensaje(); clearTimeout(espera); espera = setTimeout(function () { elNombre = neg.value.trim() || 'Tu negocio'; if (M) M.texto(elNombre); }, 180); });
  $$('input[name=servicio]').forEach(function (i) { i.addEventListener('change', mensaje); });
  env.addEventListener('click', function (e) { if (!neg.value.trim()) { e.preventDefault(); err.textContent = 'Escribí el nombre de tu negocio para armar el mensaje.'; neg.setAttribute('aria-invalid', 'true'); neg.focus(); } });
  $('.contacto-panel').addEventListener('submit', function (e) { e.preventDefault(); env.click(); }); mensaje();
  var hot = window.claude && window.claude.hot; if (hot && hot.snapshot) { try { hot.snapshot(function () { return { n: neg.value, y: scrollY, p: actual }; }); if (hot.ready) hot.ready(function (s) { if (s && s.p) ir(s.p, true); if (s && s.n) { neg.value = elNombre = s.n; mensaje(); if (M) M.texto(s.n); } }); } catch (e) { /* sin estado previo */ } }

  N.sitio = { ir: function (id, x, y) { anotar(id); ir(id, false, x, y); }, actual: function () { return actual; }, ruta: function (id) { return RUTAS ? RUTAS[id] : '#' + id; }, alMostrar: function (f) { alMostrar.push(f); }, avisar: function () { MR.avisar(); } };
  /* ---------- Intro: el nodo recorre el nombre, prende cada letra y abre la página ---------- */
  function intro() {
    var visto = false; try { visto = sessionStorage.getItem('nodenda-intro'); sessionStorage.setItem('nodenda-intro', '1'); } catch (e) { /* sin almacenamiento */ }
    if (quieto() || visto || actual !== 'inicio' || scrollY > 10) return false; var c = $('.intro'), l = L.palabra, box = $('.intro-palabra', c), W = l.w, H = l.h, fin = false; c.hidden = false;
    box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '"><defs><clipPath id="ic"><rect x="-200" y="-120" width="' + (W + 400) + '" height="' + (H * 1.12) + '"/></clipPath></defs><g clip-path="url(#ic)">' + l.t.map(function (p) { return '<path class="intro-letra" d="' + p + '"/>'; }).join('') + '</g><circle class="intro-nodo" r="' + 75 + '"/></svg>';
    var le = $$('.intro-letra', c), no = $('.intro-nodo', c), cen = le.map(function (p) { var b = p.getBBox(); return b.x + b.width / 2; }), xf = W - 75, base = H * 0.965 - 75, sale = cen.map(function () { return 0; }), t0 = 0;
    le.forEach(function (p) { p.setAttribute('transform', 'translate(0 ' + H * 1.3 + ')'); });
    function cerrar() { if (fin) return; fin = true; removeEventListener('keydown', saltar); var a = c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); a.onfinish = function () { c.remove(); }; }
    function saltar() { cerrar(); } addEventListener('keydown', saltar); $('.intro-saltar', c).addEventListener('click', saltar); setTimeout(cerrar, 8000); var y0 = null, prisa = false; function apura() { prisa = true; } c.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true }); c.addEventListener('touchmove', function (e) { if (y0 !== null && Math.abs(e.touches[0].clientY - y0) > 70) { y0 = null; apura(); } }, { passive: true }); addEventListener('wheel', apura, { passive: true, once: true });
    function abre() {
      if (fin) return; var r = no.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, o = d.createElement('i'); o.className = 'intro-onda'; o.style.cssText = 'width:' + r.width + 'px;height:' + r.width + 'px;transform:translate(' + r.left + 'px,' + r.top + 'px)'; c.appendChild(o);
      var tr = 'translate(' + r.left + 'px,' + r.top + 'px) '; o.animate([{ transform: tr + 'scale(1)' }, { transform: tr + 'scale(' + R * 2 / r.width + ')' }], { duration: 820, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' });
      c.style.setProperty('--hx', x + 'px'); c.style.setProperty('--hy', y + 'px'); c.classList.add('intro-abre'); var h = c.animate([{ '--hueco': '0px' }, { '--hueco': R + 'px' }], { duration: 820, delay: 260, easing: 'cubic-bezier(.7,0,.25,1)', fill: 'forwards' }); h.onfinish = function () { fin = true; c.remove(); };
    }
    var ta = 0, tp = 0; function sube(t, tau) { var k = 1 - Math.exp(-Math.min(50, ta ? t - ta : 16) / tau); ta = t; return k; }
    function cuadro(t) {
      if (fin) return; if (!t0) t0 = t; var ks = sube(t, prisa ? 45 : 95); if (tp && prisa) t0 -= (t - tp) * 1.8; tp = t; var u = Math.min(1, (t - t0 - 160) / 2100); if (u < 0) u = 0; var k = u * 7, i = Math.min(6, Math.floor(k)), f = k - i, x0 = i ? cen[i - 1] : -500, x1 = i < 6 ? cen[i] : xf; if (i === 6) x0 = cen[5];
      var x = x0 + (x1 - x0) * f, alto = i === 6 ? 380 : 210, y = (i < 6 || f < 1 ? -120 : base) - Math.sin(f * Math.PI) * alto; if (i === 6) y = -120 + (base + 120) * f * f - Math.sin(f * Math.PI) * 160; if (u >= 1) { x = xf; y = base; }
      no.setAttribute('cx', x); no.setAttribute('cy', y); le.forEach(function (p, j) { var g = j < 6 ? k > j + 0.85 : k > 6.45; if (g || sale[j] > 0) { sale[j] += (1 - sale[j]) * ks; p.setAttribute('transform', 'translate(0 ' + (H * 1.3 * (1 - sale[j])).toFixed(1) + ')'); } });
      if (u < 1) requestAnimationFrame(cuadro); else { var tf = t; no.setAttribute('cx', xf); no.setAttribute('cy', base); requestAnimationFrame(function sigue(t2) { if (fin) return; var k2 = sube(t2, 80), q = Math.min(1, (t2 - tf) / 420), g = Math.sin(q * Math.PI * 2) * (1 - q) * 0.16; no.setAttribute('transform', 'translate(' + xf + ' ' + base + ') scale(' + (1 + g) + ' ' + (1 - g) + ') translate(' + -xf + ' ' + -base + ')'); le.forEach(function (p, j) { sale[j] += (1 - sale[j]) * k2; p.setAttribute('transform', 'translate(0 ' + (H * 1.3 * (1 - sale[j])).toFixed(1) + ')'); }); if (t2 - tf < (prisa ? 320 : 1000)) requestAnimationFrame(sigue); else { no.removeAttribute('transform'); abre(); } }); }
    } requestAnimationFrame(cuadro); return true;
  }
  var h0 = aca(); if (ids.indexOf(h0) >= 0) mostrar(h0, true); else mostrar('inicio', true); nombre(true);
  if (!intro()) { var ic = $('.intro'); if (ic) ic.remove(); }
})();
