/* Nodenda v2 · en revisión. Precios y planes salen de /js/datos.js (la misma fuente que la web real). */
(function () {
  'use strict';
  var D = window.DATOS || {}, O = D.ofertas || {};
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raiz = document.documentElement;
  raiz.classList.add('js');
  /* paleta de prueba: ?paleta=lima|lila|naranja (queda guardada en la visita) */
  try {
    var pq = new URLSearchParams(location.search).get('paleta');
    if (pq) sessionStorage.setItem('nd-paleta', pq);
    var pg = sessionStorage.getItem('nd-paleta');
    if (pg && pg !== 'lima') raiz.setAttribute('data-paleta', pg);
  } catch (e) {}
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + Number(n).toLocaleString('es-AR'); }
  function planes(id) { return ((O[id] || {}).planes || []).slice().sort(function (a, b) { return a.precio - b.precio; }); }
  function desde(id) { var p = planes(id); return p.length ? p[0].precio : 0; }
  function wa(msg) { return 'https://wa.me/' + ((D.contacto || {}).whatsapp || '') + '?text=' + encodeURIComponent(msg); }

  var SV = [
    { id: 'web', ruta: '/v2/sitios-web/', img: '/img/web.jpg', corto: 'Sitios web', linea: 'Una web clara y rápida, pensada para que te escriban o te compren.' },
    { id: 'tienda', ruta: '/v2/tiendas/', img: '/img/proyectos/tienda-1.jpg', corto: 'Tiendas online', linea: 'Tu tienda en Tiendanube, Shopify o Tienda Negocio, lista para vender las 24 horas. Somos partners oficiales de Tiendanube y Shopify.' },
    { id: 'redes', ruta: '/v2/contenido/', img: '/img/proyectos/redes-1.jpg', corto: 'Contenido para redes', linea: 'Packs de piezas para Instagram y TikTok con coherencia visual. Se pagan una sola vez.' }
  ];

  /* WhatsApp con mensaje, año y precio de portada */
  function conWa(root) { [].forEach.call((root || document).querySelectorAll('[data-wa]'), function (a) { a.href = wa(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; }); }
  var anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();
  var pp = $('#precio-portada');
  if (pp && desde('web') && desde('redes')) pp.textContent = 'Webs desde ' + pesos(desde('web')) + ' · Contenido desde ' + pesos(desde('redes'));

  /* servicios: tarjetas que se apilan al bajar, cada una con su color */
  var TAG = { web: 'Una web que convierte', tienda: 'Tu tienda lista para vender', redes: 'Tu marca activa en redes' };
  var ls = $('#lista-servicios');
  if (ls) ls.innerHTML = SV.map(function (x, i) {
    var plazo = (O[x.id] || {}).plazo, P = planes(x.id);
    return '<li class="st st-' + (i + 1) + '" style="--k:' + i + '"><article class="st-card">' +
      '<div class="st-texto"><p class="st-tag"><b>0' + (i + 1) + '</b> · ' + esc(TAG[x.id]) + '</p>' +
      '<h3 class="st-nombre rodar">' + esc(x.corto) + '</h3><p class="st-linea">' + esc(x.linea) + '</p>' +
      '<ul class="st-planes">' + P.map(function (p) { return '<li><span>' + esc(p.nombre) + '</span><b>' + pesos(p.precio) + '</b></li>'; }).join('') + '</ul>' +
      '<div class="st-pie"><span class="st-plazo">' + (plazo ? 'Entrega en ' + esc(plazo) : '') + '</span><a class="boton" href="' + x.ruta + '"><span>Ver planes</span><i aria-hidden="true"></i></a></div></div>' +
      '<figure class="st-foto"><img src="' + x.img + '" alt="' + esc(x.corto) + ': ejemplo de trabajo" loading="lazy" decoding="async"></figure>' +
      '</article></li>';
  }).join('');

  /* proyectos conceptuales: grilla compacta, cada uno con su lenguaje */
  var PR = [
    { n: 'Koro Botanicals', img: '/img/proyectos/branding-4.jpg', hecho: ['Identidad', 'Packaging'], t: 'Un elixir botánico con carácter, incluso antes del primer sorbo.', fondo: '#1d140e', tinta: '#e9c48e', clase: 'pj-koro' },
    { n: 'Cuque', img: '/img/proyectos/branding-1.jpg', hecho: ['Identidad', 'Tienda online'], t: 'Galletitas de autor que se ven tan bien como saben.', fondo: '#efe3d3', tinta: '#8a3b22', clase: 'pj-cuque' },
    { n: 'Estudio Calma', img: '/img/proyectos/branding-3.jpg', hecho: ['Identidad', 'Diseño web'], t: 'Arquitectura con una presencia tan serena como sus proyectos.', fondo: '#e4e0d8', tinta: '#2b2a27', clase: 'pj-calma' },
    { n: 'Bate', img: '/img/proyectos/branding-2.jpg', hecho: ['Identidad', 'Contenido'], t: 'Matcha para todos los días, con una marca que invita a frenar.', fondo: '#47593f', tinta: '#e8f0d8', clase: 'pj-bate' }
  ];
  var lp = $('#lista-proyectos');
  if (lp) lp.innerHTML = PR.map(function (p, i) {
    return '<article class="pjc ' + p.clase + '" style="--f:' + p.fondo + ';--t:' + p.tinta + '">' +
      '<figure class="pjc-foto"><img src="' + p.img + '" alt="' + esc(p.n) + ', proyecto conceptual" loading="lazy" decoding="async"></figure>' +
      '<div class="pjc-txt"><p class="pjc-tipo">Concepto · 0' + (i + 1) + ' · ' + p.hecho.map(esc).join(' · ') + '</p>' +
      '<h3 class="pjc-nombre rodar">' + esc(p.n) + '</h3><p class="pjc-linea">' + esc(p.t) + '</p></div></article>';
  }).join('');

  /* combos con el precio real (suma de los planes de entrada) */
  var lc = $('#lista-combos');
  if (lc) {
    var marca = ((O.branding || {}).planes || [])[0], precioMarca = marca ? marca.precio : 150000;
    var CB = [
      { n: 'Marca + Web', s: ['branding', 'web'], img: '/img/proyectos/branding-3.jpg' },
      { n: 'Marca + Tienda', s: ['branding', 'tienda'], img: '/img/proyectos/branding-1.jpg' },
      { n: 'Web + Contenido', s: ['web', 'redes'], img: '/img/proyectos/redes-2.jpg' },
      { n: 'Lanzamiento completo', s: ['branding', 'web', 'redes'], img: '/img/proyectos/branding-4.jpg' }
    ];
    var nombres = { branding: 'Identidad visual', web: 'Landing page', tienda: 'Diseño de tienda', redes: 'Pack Esencial' };
    lc.innerHTML = CB.map(function (c, i) {
      var total = c.s.reduce(function (t, id) { return t + (id === 'branding' ? precioMarca : desde(id)); }, 0);
      return '<li class="cb"><a href="' + wa('Hola, Nodenda. Quiero el combo ' + c.n + '.') + '" target="_blank" rel="noopener">' +
        '<span class="cb-n">0' + (i + 1) + '</span><span class="cb-nombre">' + esc(c.n) + '</span>' +
        '<span class="cb-partes">' + c.s.map(function (id) { return esc(nombres[id]); }).join(' + ') + '</span>' +
        '<span class="cb-precio"><small>desde</small>' + pesos(total) + '</span>' +
        '<img class="cb-img" src="' + c.img + '" alt="" loading="lazy" decoding="async"></a></li>';
    }).join('');
  }

  /* página de un servicio: planes completos con lo que incluye y no incluye */
  var oferta = document.body.getAttribute('data-oferta');
  if (oferta && O[oferta]) {
    var of = O[oferta], P = planes(oferta), sv = SV.filter(function (x) { return x.id === oferta; })[0] || { corto: 'Identidad visual' };
    var desdeEl = $('#sv-desde'); if (desdeEl) desdeEl.textContent = 'Desde ' + pesos(desde(oferta)) + (of.plazo ? ' · Entrega en ' + of.plazo : '');
    var lista = P.map(function (p, i) {
      var ronda = P.length > 1 && oferta !== 'branding' ? (i === P.length - 1 ? '2 rondas de revisión' : '1 ronda de revisión') : '';
      var inc = (p.incluye || []).concat(ronda ? [ronda] : []);
      return '<article class="pl-card' + (p.destacado ? ' pl-dest' : '') + '">' +
        (p.destacado ? '<p class="pl-tag">' + esc(p.destacado) + '</p>' : '') +
        '<h3>' + esc(p.nombre) + '</h3><p class="pl-para">' + esc(p.para) + '</p>' +
        '<p class="pl-precio">' + pesos(p.precio) + '<small>pago único</small></p>' +
        '<ul class="pl-si">' + inc.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        ((p.noIncluye || []).length ? '<p class="pl-sub">No incluye</p><ul class="pl-no">' + p.noIncluye.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '<a class="boton' + (p.destacado ? '' : ' boton-borde') + '" data-wa="Hola, Nodenda. Quiero el plan ' + esc(p.nombre) + ' (' + pesos(p.precio) + ')." href="#"><span>Quiero este plan</span><i aria-hidden="true"></i></a>' +
        '</article>';
    });
    if (of.consulta) {
      var c = of.consulta;
      lista.push('<article class="pl-card pl-consulta"><h3>' + esc(c.nombre) + '</h3><p class="pl-para">' + esc(c.para) + '</p><p class="pl-precio">A consultar</p>' +
        '<ul class="pl-si">' + (c.incluye || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
        '<a class="boton boton-borde" data-wa="' + esc(c.whatsapp || 'Hola, Nodenda. Quiero consultar por un pack a medida.') + '" href="#"><span>Consultar</span><i aria-hidden="true"></i></a></article>');
    }
    $('#lista-planes').innerHTML = lista.join('');
    $('#lista-planes').style.setProperty('--n', lista.length);
    var nota = $('#sv-nota'); if (nota) { if (of.nota) nota.textContent = of.nota; else nota.remove(); }
  }

  /* preguntas */
  var lq = $('#lista-preguntas');
  if (lq) {
    var filtro = new RegExp(lq.getAttribute('data-filtro') || 'precio|pag|tarda|revis|algo que no|dominio|suscrip', 'i');
    lq.innerHTML = (D.preguntas || []).filter(function (q) { return filtro.test(q[0]); }).slice(0, 5)
      .map(function (q) { return '<details><summary>' + esc(q[0]) + '<i aria-hidden="true"></i></summary><p>' + esc(q[1]) + '</p></details>'; }).join('');
  }
  conWa();

  /* menú */
  var mb = $('.menu-boton'), menu = $('#menu');
  function abrir(si) { mb.setAttribute('aria-expanded', si); raiz.classList.toggle('menu-abierto', si); if (si) { menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ve'); }); } else { menu.classList.remove('ve'); setTimeout(function () { if (!raiz.classList.contains('menu-abierto')) menu.hidden = true; }, 500); } }
  if (mb && menu) {
    mb.addEventListener('click', function () { abrir(mb.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && raiz.classList.contains('menu-abierto')) { abrir(false); mb.focus(); } });
  }

  /* entradas */
  var ent = [].slice.call(document.querySelectorAll('[data-entra], .pjc, .pc-lista li, .cb, .pl-card, .diag, .cierre h2'));
  ent.forEach(function (e) { e.classList.add('entra'); });
  if ('IntersectionObserver' in window && !quieto) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('ya'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    ent.forEach(function (e) { io.observe(e); });
  } else ent.forEach(function (e) { e.classList.add('ya'); });

  /* barra y botones fijos del celu */
  var barra = $('.barra'), pedido = false;
  function cuadro() {
    pedido = false;
    var y = scrollY, h = innerHeight;
    barra.classList.toggle('bajo', y > 40);
    raiz.classList.toggle('pasada', y > h * 0.6 && y < document.body.scrollHeight - h * 1.4);
  }
  addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(cuadro); } }, { passive: true });
  addEventListener('resize', cuadro);
  cuadro();
})();
