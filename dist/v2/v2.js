/* Nodenda v2 · home en revisión. Los precios y planes salen de /js/datos.js (la misma fuente que la web real). */
(function () {
  'use strict';
  var D = window.DATOS || {}, O = D.ofertas || {};
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;
  raiz.classList.add('js');

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + Number(n).toLocaleString('es-AR'); }
  function planes(id) { return ((O[id] || {}).planes || []).slice().sort(function (a, b) { return a.precio - b.precio; }); }
  function desde(id) { var p = planes(id); return p.length ? p[0].precio : 0; }
  function wa(msg) { return 'https://wa.me/' + ((D.contacto || {}).whatsapp || '') + '?text=' + encodeURIComponent(msg); }
  function servicio(id) { return (D.servicios || []).filter(function (s) { return s.id === id; })[0] || {}; }

  /* WhatsApp con mensaje */
  [].forEach.call(document.querySelectorAll('[data-wa]'), function (a) { a.href = wa(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });
  document.getElementById('anio').textContent = new Date().getFullYear();
  var pp = document.getElementById('precio-portada');
  if (desde('web') && desde('redes')) pp.textContent = 'Webs desde ' + pesos(desde('web')) + ' · Contenido desde ' + pesos(desde('redes'));

  /* 03 servicios: cada uno con su composición (no tarjetas iguales) */
  var SV = [
    { id: 'web', img: '/img/web.jpg', corto: 'Sitios web', linea: 'Una web que trabaja por vos: clara, rápida y pensada para que te escriban o te compren.' },
    { id: 'tienda', img: '/img/proyectos/tienda-1.jpg', corto: 'Tiendas online', linea: 'Tu tienda en Tienda Negocio, Tiendanube o Shopify, diseñada para vender las 24 horas. Somos partners oficiales de Tiendanube y Shopify.' },
    { id: 'redes', img: '/img/proyectos/redes-1.jpg', corto: 'Contenido para redes', linea: 'Packs de piezas para Instagram y TikTok con coherencia visual y criterio comercial. Se pagan una sola vez.' }
  ];
  document.getElementById('lista-servicios').innerHTML = SV.map(function (x, i) {
    var s = servicio(x.id), P = planes(x.id), plazo = (O[x.id] || {}).plazo;
    return '<article class="sv sv-' + (i + 1) + '" data-entra="' + ['sube', 'izq', 'der'][i] + '">' +
      '<div class="sv-num" aria-hidden="true">0' + (i + 1) + '</div>' +
      '<div class="sv-texto"><h3>' + esc(x.corto) + '</h3><p class="sv-linea">' + esc(x.linea) + '</p>' +
      '<ul class="sv-planes">' + P.map(function (p) { return '<li><span>' + esc(p.nombre) + '</span><b>' + pesos(p.precio) + '</b></li>'; }).join('') +
      ((O[x.id] || {}).consulta ? '<li><span>' + esc(O[x.id].consulta.nombre) + '</span><b>A consultar</b></li>' : '') + '</ul>' +
      (plazo ? '<p class="sv-plazo">Entrega en ' + esc(plazo) + '</p>' : '') +
      '<a class="enlace" href="/' + esc((s.pagina || '').replace(/\.html$/, '')) + '#planes">Ver qué incluye cada plan</a></div>' +
      '<figure class="sv-foto"><div class="sv-inclina"><img src="' + x.img + '" alt="' + esc(x.corto) + ': ejemplo de trabajo" loading="lazy" decoding="async"></div></figure>' +
      '</article>';
  }).join('');

  /* 04 combos: lista tipográfica con el precio real */
  var marca = ((O.branding || {}).planes || [])[0];
  var precioMarca = marca ? marca.precio : 150000;
  var CB = [
    { n: 'Marca + Web', s: ['branding', 'web'], img: '/img/proyectos/branding-3.jpg' },
    { n: 'Marca + Tienda', s: ['branding', 'tienda'], img: '/img/proyectos/branding-1.jpg' },
    { n: 'Web + Contenido', s: ['web', 'redes'], img: '/img/proyectos/redes-2.jpg' },
    { n: 'Lanzamiento completo', s: ['branding', 'web', 'redes'], img: '/img/proyectos/branding-4.jpg' }
  ];
  var nombres = { branding: 'Identidad visual', web: 'Landing page', tienda: 'Diseño de tienda', redes: 'Pack Esencial' };
  document.getElementById('lista-combos').innerHTML = CB.map(function (c, i) {
    var total = c.s.reduce(function (t, id) { return t + (id === 'branding' ? precioMarca : desde(id)); }, 0);
    return '<li class="cb"><a href="' + wa('Hola, Nodenda. Quiero el combo ' + c.n + '.') + '" target="_blank" rel="noopener">' +
      '<span class="cb-n">0' + (i + 1) + '</span><span class="cb-nombre">' + esc(c.n) + '</span>' +
      '<span class="cb-partes">' + c.s.map(function (id) { return esc(nombres[id]); }).join(' + ') + '</span>' +
      '<span class="cb-precio"><small>desde</small>' + pesos(total) + '</span>' +
      '<img class="cb-img" src="' + c.img + '" alt="" loading="lazy" decoding="async"></a></li>';
  }).join('');

  /* 05 proyectos conceptuales: cada uno con su propio lenguaje */
  var PR = [
    { n: 'Koro Botanicals', img: '/img/proyectos/branding-4.jpg', hecho: ['Estrategia', 'Identidad', 'Packaging'], t: 'Un elixir botánico con carácter, incluso antes del primer sorbo.', fondo: '#1d140e', tinta: '#e9c48e', clase: 'pj-koro',
      pts: [['Reto', 'Destacar en una góndola donde todo lo natural se ve igual.'], ['Enfoque', 'Que el frasco transmita origen y potencia sin decir una palabra.'], ['Lenguaje', 'Ámbar profundo, tipografía espaciada y una etiqueta mínima.']] },
    { n: 'Cuque', img: '/img/proyectos/branding-1.jpg', img2: '/img/proyectos/tienda-1.jpg', hecho: ['Identidad', 'Packaging', 'Tienda online'], t: 'Galletitas de autor que se ven tan bien como saben, del packaging a la compra online.', fondo: '#efe3d3', tinta: '#8a3b22', clase: 'pj-cuque',
      pts: [['Reto', 'Pasar de vender por mensaje a una marca que se regala.'], ['Enfoque', 'Una caja que se luzca sola y una tienda para comprar en 3 pasos.'], ['Lenguaje', 'Terracota, serif cálida y fotos con luz de mañana.']] },
    { n: 'Estudio Calma', img: '/img/proyectos/branding-3.jpg', img2: '/img/proyectos/web-1.jpg', hecho: ['Identidad', 'Papelería', 'Diseño web'], t: 'Un estudio de arquitectura con una presencia tan serena como sus proyectos.', fondo: '#e4e0d8', tinta: '#2b2a27', clase: 'pj-calma',
      pts: [['Reto', 'Presentar arquitectura sin que la marca le robe protagonismo.'], ['Enfoque', 'Que la identidad respire como sus espacios.'], ['Lenguaje', 'Mucho aire, papel con relieve y una web de fotos grandes.']] },
    { n: 'Bate', img: '/img/proyectos/branding-2.jpg', img2: '/img/proyectos/redes-2.jpg', hecho: ['Identidad', 'Dirección de arte', 'Contenido para redes'], t: 'Matcha para todos los días, con una marca que invita a frenar un momento.', fondo: '#47593f', tinta: '#e8f0d8', clase: 'pj-bate',
      pts: [['Reto', 'Una categoría que mucha gente todavía no conoce.'], ['Enfoque', 'Explicar el ritual sin sonar a laboratorio.'], ['Lenguaje', 'Verde matcha, lata simple y un feed que enseña.']] }
  ];
  document.getElementById('lista-proyectos').innerHTML = PR.map(function (p, i) {
    return '<article class="pj ' + p.clase + '" data-fondo="' + p.fondo + '" data-tinta="' + p.tinta + '">' +
      '<p class="pj-tipo">Proyecto conceptual · 0' + (i + 1) + '</p>' +
      '<h3 class="pj-nombre">' + esc(p.n) + '</h3>' +
      '<p class="pj-hecho">' + p.hecho.map(esc).join('<i aria-hidden="true"></i>') + '</p>' +
      '<figure class="pj-foto"><img src="' + p.img + '" alt="' + esc(p.n) + ', proyecto conceptual" loading="lazy" decoding="async"></figure>' +
      (p.img2 ? '<figure class="pj-foto2"><img src="' + p.img2 + '" alt="" loading="lazy" decoding="async"></figure>' : '') +
      '<p class="pj-txt">' + esc(p.t) + '</p>' +
      '<dl class="pj-pts">' + p.pts.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '</article>';
  }).join('');

  /* 08 preguntas */
  var Q = (D.preguntas || []).filter(function (q) { return /precio|pag|tarda|revis|algo que no/i.test(q[0]); }).slice(0, 5);
  document.getElementById('lista-preguntas').innerHTML = Q.map(function (q) { return '<details><summary>' + esc(q[0]) + '<i aria-hidden="true"></i></summary><p>' + esc(q[1]) + '</p></details>'; }).join('');

  /* menú */
  var mb = document.querySelector('.menu-boton'), menu = document.getElementById('menu');
  function abrir(si) { mb.setAttribute('aria-expanded', si); raiz.classList.toggle('menu-abierto', si); if (si) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ve'); }); } else { menu.classList.remove('ve'); setTimeout(function () { if (!raiz.classList.contains('menu-abierto')) menu.hidden = true; }, 500); } }
  mb.addEventListener('click', function () { abrir(mb.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && raiz.classList.contains('menu-abierto')) { abrir(false); mb.focus(); } });

  /* manifiesto: palabras que se encienden al leerlas */
  var mt = document.querySelector('[data-encender]'), pal = [];
  if (mt && !quieto) {
    var txt = mt.textContent; mt.setAttribute('aria-label', txt);
    mt.innerHTML = txt.split(' ').map(function (w) { return '<span aria-hidden="true">' + esc(w) + '</span>'; }).join(' ');
    pal = [].slice.call(mt.children);
  }

  /* entradas con dirección propia */
  var ent = [].slice.call(document.querySelectorAll('[data-entra], .pj, .pc-lista li, .cb, .diag, .cierre h2'));
  ent.forEach(function (e) { e.classList.add('entra'); });
  if ('IntersectionObserver' in window && !quieto) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ya'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    ent.forEach(function (e) { io.observe(e); });
  } else ent.forEach(function (e) { e.classList.add('ya'); });

  /* scroll: barra, palabras, inclinación de los mockups, color de cada proyecto */
  var barra = document.querySelector('.barra'), fotos = [].slice.call(document.querySelectorAll('.sv-inclina')), pjs = [].slice.call(document.querySelectorAll('.pj')), sec = document.querySelector('.proyectos');
  var pedido = false;
  function cuadro() {
    pedido = false;
    var y = scrollY, h = innerHeight;
    barra.classList.toggle('bajo', y > 40);
    raiz.classList.toggle('pasada', y > h * 0.8 && y < document.body.scrollHeight - h * 1.6);
    if (pal.length) {
      var r = mt.getBoundingClientRect(), p = Math.max(0, Math.min(1, (h * 0.85 - r.top) / (r.height + h * 0.35)));
      var n = Math.round(p * pal.length);
      pal.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
    if (!quieto) fotos.forEach(function (f) {
      var r = f.getBoundingClientRect(), c = (r.top + r.height / 2 - h / 2) / h;
      f.style.transform = 'perspective(1400px) rotateX(' + (c * 10).toFixed(2) + 'deg) rotateY(' + (c * -6).toFixed(2) + 'deg) translateY(' + (c * 30).toFixed(1) + 'px)';
    });
    var activo = null;
    pjs.forEach(function (p) { var r = p.getBoundingClientRect(); if (r.top < h * 0.55 && r.bottom > h * 0.45) activo = p; });
    if (activo) { sec.style.setProperty('--pj-fondo', activo.dataset.fondo); sec.style.setProperty('--pj-tinta', activo.dataset.tinta); sec.classList.add('con-color'); }
    else sec.classList.remove('con-color');
  }
  addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } }, { passive: true });
  addEventListener('resize', cuadro);
  cuadro();
})();
