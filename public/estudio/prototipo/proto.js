/* STUDIO NODENDA · Prototipo del rediseño. Precios y textos salen de /js/datos.js (los reales). */
(function () {
  var D = window.DATOS, O = D.ofertas, C = D.contacto, P = D.propuesta;
  var pagina = document.body.getAttribute('data-proto');
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pesos = function (n) { return '$' + Number(n).toLocaleString('es-AR'); };
  var wa = function (t) { return 'https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(t); };
  var LOGO = '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z"/><circle cx="80" cy="80" r="13" fill="#ff2e7e"/></svg>';
  var WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>';

  /* Los 3 servicios principales. Branding pasa a "otros proyectos". */
  var S = {
    web: { clave: 'web', clase: 't-web', archivo: 'sitios-web.html', nombre: 'Sitios web', corto: 'Landing pages y sitios institucionales',
      titulo: 'Una web que trabaja <span class="serif">por vos</span>', bajada: 'Landing pages y sitios institucionales pensados para que te escriban o te compren desde el celular.',
      img: '/img/web.jpg', galeria: [['/img/proyectos/web-1.jpg', 'Sitio institucional'], ['/img/banner.jpg', 'Portada de temporada'], ['/img/equipos/web.jpg', 'Vista en computadora']],
      chip: ['🔒', 'Dominio y hosting', 'incluidos el 1er año'],
      beneficios: [['Diseñada para tu negocio', 'Nada de plantillas genéricas: armamos la estructura según lo que vendés y a quién.'], ['Te escriben directo', 'WhatsApp, formulario y redes conectados para que la consulta llegue sin vueltas.'], ['Lista para Google', 'SEO técnico básico, carga rápida y adaptada a celular desde el primer día.']] },
    tienda: { clave: 'tienda', clase: 't-tienda', archivo: 'tiendas.html', nombre: 'Tiendas online', corto: 'Diseño y armado en Tiendanube o Shopify',
      titulo: 'Tu tienda lista <span class="serif">para vender</span>', bajada: 'Diseñamos tu tienda en Tiendanube o Shopify, o la dejamos armada y configurada con tus primeros productos.',
      img: '/img/tienda.jpg', galeria: [['/img/proyectos/tienda-1.jpg', 'Tienda de pastelería'], ['/img/catalogo.jpg', 'Catálogo en celular'], ['/img/proyectos/tienda-compra.jpg', 'Experiencia de compra']],
      chip: ['🛒', 'Hasta 10 productos', 'cargados en el plan completo'],
      beneficios: [['Con tu identidad', 'Colores, tipografías y fotos con el estilo de tu marca, no el de la plantilla.'], ['Compra simple', 'Categorías claras y un recorrido corto para que el cliente llegue al pago.'], ['Lista para usar', 'En el plan completo te la entregamos configurada y con productos cargados.']] },
    redes: { clave: 'redes', clase: 't-redes', archivo: 'contenido.html', nombre: 'Contenido para redes', corto: 'Historias, publicaciones, carruseles y videos',
      titulo: 'Contenido que <span class="serif">se nota</span>', bajada: 'Packs de historias, publicaciones, carruseles y videos de hasta 20 segundos, con pago único y listos para publicar.',
      img: '/img/redes.jpg', galeria: [['/img/proyectos/redes-1.jpg', 'Grilla de Instagram'], ['/img/historia.jpg', 'Historia'], ['/img/carrusel.jpg', 'Carrusel']],
      chip: ['✦', 'Pago único', 'sin suscripción mensual'],
      beneficios: [['Diseño con tu marca', 'Cada pieza mantiene tus colores y tu estilo para que tu cuenta se vea coherente.'], ['Videos incluidos', 'Los hacemos nosotros, de hasta 20 segundos. También editamos el material que nos mandes.'], ['Sin atarte', 'Pagás una vez. Si querés más contenido, sumás otro pack cuando lo necesites.']] }
  };
  var ORDEN = ['web', 'tienda', 'redes'];
  var desde = function (k) { return Math.min.apply(null, O[k].planes.map(function (p) { return p.precio; })); };
  var top = function (k) { var l = O[k].planes; return l.filter(function (p) { return p.destacado; })[0] || l[l.length - 1]; };

  function barra() {
    var items = [['servicios.html', 'Servicios'], ['como-trabajamos.html', 'Cómo trabajamos'], ['preguntas.html', 'Preguntas']];
    return '<header class="barra"><div class="caja"><a class="logo" href="index.html">' + LOGO + '<span>studio <b>nodenda</b></span></a>' +
      '<nav class="menu">' + items.map(function (i) { return '<a href="' + i[0] + '"' + (pagina + '.html' === i[0] ? ' aria-current="page"' : '') + '>' + i[1] + '</a>'; }).join('') + '</nav>' +
      '<a class="btn rosa" href="/diagnostico">Diagnóstico gratis</a><button class="hamb" aria-label="Menú">☰</button></div></header>';
  }
  function pie() {
    return '<section class="cierre"><div class="caja"><span class="rotulo mono"><i></i>Empezá hoy</span><h2 style="margin-top:20px">¿Arrancamos con <span class="serif">tu marca</span>?</h2>' +
      '<p class="bajada">Hacé el diagnóstico gratis y te decimos qué te conviene, o escribinos directo y te respondemos en 48 horas.</p>' +
      '<div class="btns"><a class="btn rosa" href="/diagnostico">Hacer diagnóstico gratis →</a><a class="btn borde" href="' + wa('Hola, Nodenda. Quiero consultar por un proyecto.') + '">Escribir por WhatsApp</a></div></div></section>' +
      '<footer class="pie"><div class="caja"><div><div><a class="logo" href="index.html">' + LOGO + '<span>studio <b>nodenda</b></span></a><p style="max-width:300px;margin-top:14px">Estudio de diseño digital. Webs, tiendas y contenido para redes con precio cerrado.</p></div>' +
      '<div><h4>Servicios</h4>' + ORDEN.map(function (k) { return '<a href="' + S[k].archivo + '">' + S[k].nombre + '</a>'; }).join('') + '<a href="servicios.html#otros">Otros proyectos</a></div>' +
      '<div><h4>Estudio</h4><a href="como-trabajamos.html">Cómo trabajamos</a><a href="preguntas.html">Preguntas</a><a href="/diagnostico">Diagnóstico gratis</a></div>' +
      '<div><h4>Contacto</h4><a href="' + wa('Hola, Nodenda.') + '">WhatsApp</a><a href="mailto:' + C.email + '">' + C.email + '</a><a href="https://instagram.com/' + C.instagram + '">@' + C.instagram + '</a></div></div>' +
      '<div class="legal"><span>© 2026 Studio Nodenda</span><span><a style="display:inline" href="/privacidad">Privacidad</a> · <a style="display:inline" href="/terminos">Términos</a></span></div></div></footer>' +
      '<a class="wa" href="' + wa('Hola, Nodenda.') + '" aria-label="WhatsApp">' + WA + '</a>';
  }
  function bandaProto() {
    var l = [['index', 'Inicio'], ['sitios-web', 'Web'], ['tiendas', 'Tiendas'], ['contenido', 'Contenido'], ['servicios', 'Servicios'], ['como-trabajamos', 'Cómo trabajamos'], ['preguntas', 'Preguntas']];
    return '<nav class="banda-proto" aria-label="Páginas del prototipo"><span>Prototipo</span>' + l.map(function (x) { return '<a href="' + x[0] + '.html"' + (x[0] === pagina ? ' aria-current="page"' : '') + '>' + x[1] + '</a>'; }).join('') + '<a href="/diagnostico">Diagnóstico</a></nav>';
  }
  function tituloSec(rot, h, b, centro) {
    return '<div class="titulo-sec' + (centro ? ' centro' : '') + '"><span class="rotulo mono"><i></i>' + rot + '</span><h2>' + h + '</h2>' + (b ? '<p class="bajada">' + b + '</p>' : '') + '</div>';
  }
  function tarjetas() {
    return '<div class="servs">' + ORDEN.map(function (k, i) {
      var s = S[k], t = top(k);
      var tildes = k === 'redes' ? O.redes.inicio : t.incluye.slice(0, 4);
      return '<a class="serv ' + s.clase + '" href="' + s.archivo + '"><div class="img"><img src="' + s.img + '" alt=""></div><div class="txt">' +
        '<span class="num mono">0' + (i + 1) + ' · ' + O[k].plazo + '</span><h3>' + s.nombre + '</h3><p>' + s.corto + '</p>' +
        '<ul>' + tildes.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<div class="spie"><div class="desde"><small>Desde</small><b>' + pesos(desde(k)) + '</b></div><span class="flecha">→</span></div></div></a>';
    }).join('') + '</div>';
  }
  function diagnostico() {
    return '<section class="sec" style="padding-top:0"><div class="caja"><div class="diag"><div><span class="rotulo mono"><i></i>Gratis · 1 minuto</span><h2 style="margin-top:18px">¿No sabés por dónde <span class="serif">empezar</span>?</h2>' +
      '<p class="bajada">Dejanos tu Instagram o tu web. La analizamos en vivo y te llevás un puntaje, 3 mejoras concretas, un creativo de regalo y el plan que más te conviene.</p>' +
      '<ol><li><b>1</b>Nos contás de tu marca</li><li><b>2</b>La analizamos frente a tus ojos</li><li><b>3</b>Te llevás tu plan y tu creativo</li></ol>' +
      '<div class="btns"><a class="btn rosa" href="/diagnostico">Hacer diagnóstico gratis →</a></div></div>' +
      '<div class="demo" aria-hidden="true"><div class="anillo"><svg viewBox="0 0 120 120"><circle class="p1" cx="60" cy="60" r="52"/><circle class="p2" cx="60" cy="60" r="52"/></svg><b>0–100</b></div>' +
      '<div class="linea">Tu web en el celular <span>✓</span></div><div class="linea">Botón de WhatsApp <span>✓</span></div><div class="linea">Tu paleta de colores <span>✓</span></div></div></div></div></section>';
  }
  function pasos() {
    return '<section class="sec"><div class="caja">' + tituloSec('Cómo trabajamos', 'Así de <span class="serif">simple</span>', 'Precio y alcance claros desde el principio. Sin reuniones eternas ni presupuestos que cambian.') +
      '<div class="pasos">' + P.pasos.lista.map(function (p, i) { return '<div class="paso"><span class="mono">Paso 0' + (i + 1) + '</span><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></div>'; }).join('') + '</div></div></section>';
  }
  function precios() {
    return '<section class="sec" style="background:var(--blanco)"><div class="caja">' + tituloSec('Precios', 'Precios cerrados, <span class="serif">a la vista</span>', 'En pesos argentinos, sin letra chica. Elegí el plan y lo ves completo en cada servicio.') +
      '<div class="tabla">' + ORDEN.map(function (k) {
        var s = S[k], l = O[k].planes.slice();
        return '<div class="col"><header><h3>' + s.nombre + '</h3><span class="mono">' + O[k].plazo + '</span></header>' + l.map(function (p) {
          return '<a class="fila" href="' + s.archivo + '#planes"><span>' + esc(p.nombre) + (p.destacado ? '<em>Más completo</em>' : '') + '</span><b>' + pesos(p.precio) + '</b></a>';
        }).join('') + (k === 'redes' ? '<a class="fila" href="contenido.html#planes"><span>' + esc(O.redes.consulta.nombre) + '</span><b style="font-size:15px">A consultar</b></a>' : '') + '</div>';
      }).join('') + '</div><p class="nota">Pagás 50% para empezar y 50% al terminar, por transferencia.</p></div></section>';
  }
  var ICONOS = ['🏷️', '½', '🔁', '⚡', '💬'];
  function confianza() {
    return '<section class="sec"><div class="caja">' + tituloSec('Por qué Nodenda', 'Lo que te <span class="serif">aseguramos</span>', '', true) +
      '<div class="confi">' + P.confianza.map(function (c, i) { return '<div><span class="ic">' + ICONOS[i % 5] + '</span><b>' + esc(c) + '</b></div>'; }).join('') + '</div></div></section>';
  }
  function faq(lista) {
    return '<div class="faq">' + lista.map(function (q) { return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>';
  }
  function otros() {
    var o = D.otros;
    return '<section class="sec" id="otros" style="padding-top:0"><div class="caja"><div class="otros"><div><span class="mono" style="color:var(--suave)">' + esc(o.rotulo) + '</span><h3 style="font-size:clamp(24px,3vw,34px);margin-top:10px">¿Necesitás algo distinto?</h3>' +
      '<p class="bajada" style="font-size:16px">' + esc(o.texto) + '</p><div class="etiquetas"><span>Identidad visual y branding</span>' + o.ejemplos.map(function (e) { return '<span>' + esc(e) + '</span>'; }).join('') + '</div></div>' +
      '<a class="btn tinta" href="' + wa(o.wa) + '">' + esc(o.boton) + '</a></div></div></section>';
  }
  var preguntas = (D.preguntas.lista || D.preguntas).filter(function (q) { return Array.isArray(q); }).map(function (q) { return [q[0].replace('los 4 servicios', 'los 3 servicios'), q[1].replace(/ y el branding/, '')]; });

  /* ---------- páginas ---------- */
  function inicio() {
    var rubros = ['Estéticas', 'Cafeterías', 'Indumentaria', 'Pastelerías', 'Estudios', 'Deco y diseño', 'Gastronomía', 'Profesionales', 'Emprendimientos'];
    return '<section class="hero"><div class="caja"><div>' +
      '<span class="rotulo mono"><i></i>Estudio de diseño digital</span>' +
      '<h1 style="margin-top:22px">Tu negocio, listo para <span class="serif">vender online</span></h1>' +
      '<p class="bajada">Webs, tiendas y contenido para redes con precio cerrado y entrega en días, no meses.</p>' +
      '<div class="btns"><a class="btn rosa" href="/diagnostico">Hacer diagnóstico gratis →</a><a class="btn borde" href="#servicios">Ver servicios y precios</a></div>' +
      '<ul class="sellos"><li>Precio cerrado</li><li>Entrega en 3 a 15 días</li><li>50% al empezar, 50% al terminar</li></ul></div>' +
      '<div class="escena" aria-hidden="true"><div class="foto f1"><img src="/img/web.jpg" alt=""></div><div class="foto f2"><img src="/img/redes.jpg" alt=""></div><div class="foto f3"><img src="/img/tienda.jpg" alt=""></div>' +
      '<div class="chip c1"><span class="ic" style="background:var(--cielo)">🌐</span><div><b>Sitio web</b><small>desde ' + pesos(desde('web')) + '</small></div></div>' +
      '<div class="chip c2"><span class="ic" style="background:var(--lavanda)">✦</span><div><b>Pack de contenido</b><small>14 piezas listas</small></div></div>' +
      '<div class="chip c3"><span class="ic" style="background:var(--crema)">🛒</span><div><b>Tienda online</b><small>lista para vender</small></div></div>' +
      '<div class="nodo-slot">' + LOGO + '<span>Hola, soy Nodo 👋</span></div></div></div></section>' +
      '<div class="cinta" aria-hidden="true"><div><span>' + rubros.join('</span><span>') + '</span><span>' + rubros.join('</span><span>') + '</span></div></div>' +
      '<section class="sec" id="servicios"><div class="caja">' + tituloSec('Servicios', 'Todo lo que tu marca necesita <span class="serif">online</span>', 'Tres servicios, cada uno con planes y precio cerrado. Podés combinarlos.') + tarjetas() + '</div></section>' +
      diagnostico() + pasos() + precios() + confianza() +
      '<section class="sec" style="padding-top:0"><div class="caja">' + tituloSec('Preguntas', 'Lo que más nos <span class="serif">preguntan</span>', '', true) + faq(preguntas.slice(0, 5)) +
      '<p class="nota"><a href="preguntas.html">Ver todas las preguntas →</a></p></div></section>' + otros();
  }
  function servicio(k) {
    var s = S[k], o = O[k], planes = o.planes, mas = planes.length - 1;
    var cards = planes.map(function (p, i) {
      var esTop = !!p.destacado;
      return '<div class="plan' + (esTop ? ' top' : '') + '"><div class="cab"><h3>' + esc(p.nombre) + '</h3>' + (esTop ? '<span class="badge">' + esc(p.destacado) + '</span>' : '') + '</div>' +
        '<p class="para">' + esc(p.para) + '</p><div class="precio">' + pesos(p.precio) + '<small>pago único</small></div>' +
        '<div class="meta"><span>⏱ ' + o.plazo + '</span><span>🔁 ' + (i === mas ? '2 rondas' : '1 ronda') + ' de revisión</span></div>' +
        '<ul>' + p.incluye.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + (p.noIncluye || []).map(function (x) { return '<li class="no">' + esc(x) + '</li>'; }).join('') + '</ul>' +
        '<a class="btn ' + (esTop ? 'tinta' : 'rosa') + '" href="' + wa('Hola, Nodenda. Quiero el plan ' + p.nombre + ' de ' + s.nombre + ' (' + pesos(p.precio) + ').') + '">Elegir este plan →</a></div>';
    });
    if (k === 'redes') { var c = o.consulta; cards.push('<div class="plan"><div class="cab"><h3>' + esc(c.nombre) + '</h3></div><p class="para">' + esc(c.para) + '</p><div class="precio" style="font-size:30px">A consultar</div><div class="meta"><span>⏱ ' + o.plazo + '</span></div><ul>' + c.incluye.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><a class="btn borde" href="' + wa(c.whatsapp) + '">Consultar por WhatsApp</a></div>'); }
    var otrosS = ORDEN.filter(function (x) { return x !== k; });
    var faqS = preguntas.filter(function (q) { return k === 'web' ? /dominio|cambios|tarda|pag/i.test(q[0]) : k === 'tienda' ? /tienda|cambios|tarda|pag/i.test(q[0]) : /cambios|tarda|pag|precios/i.test(q[0]); }).slice(0, 4);
    return '<section class="tapa ' + s.clase + '"><div class="caja"><div><p class="miga"><a href="index.html">Inicio</a> / <a href="servicios.html">Servicios</a> / ' + s.nombre + '</p>' +
      '<h1>' + s.titulo + '</h1><p class="bajada">' + s.bajada + '</p>' +
      '<div class="datos"><div><small>Desde</small><b>' + pesos(desde(k)) + '</b></div><div><small>Entrega</small><b>' + o.plazo + '</b></div><div><small>Pago</small><b>50% y 50%</b></div></div>' +
      '<div class="btns"><a class="btn rosa" href="#planes">Ver planes →</a><a class="btn borde" href="/diagnostico">¿Cuál me conviene?</a></div></div>' +
      '<div class="visual"><div class="foto"><img src="' + s.img + '" alt=""></div><div class="chip"><span class="ic" style="background:var(--papel)">' + s.chip[0] + '</span><div><b>' + s.chip[1] + '</b><small>' + s.chip[2] + '</small></div></div></div></div></section>' +
      '<div class="svc ' + s.clase + '">' +
      '<section class="sec"><div class="caja">' + tituloSec('Qué ganás', 'Pensado para que <span class="serif">vendas</span>', '') + '<div class="beneficios">' + s.beneficios.map(function (b, i) { return '<div><span class="n">0' + (i + 1) + '</span><h3>' + b[0] + '</h3><p>' + b[1] + '</p></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec" id="planes" style="background:var(--blanco)"><div class="caja">' + tituloSec('Planes', esc(o.titulo), 'Precio cerrado en pesos. Elegí uno y te escribimos para arrancar.', true) + '<div class="planes">' + cards.join('') + '</div>' + (o.nota ? '<p class="nota">' + esc(o.nota) + '</p>' : '') + '</div></section>' +
      '<section class="sec"><div class="caja">' + tituloSec('Estilo', 'Así se puede ver <span class="serif">lo tuyo</span>', '') + '<div class="galeria">' + s.galeria.map(function (g) { return '<figure><img src="' + g[0] + '" alt="' + esc(g[1]) + '"><figcaption>' + esc(g[1]) + '</figcaption></figure>'; }).join('') + '</div><p class="aviso-ej">Imágenes de referencia de estilo. Cuando sumemos trabajos de clientes, van acá.</p></div></section>' +
      '<section class="sec" style="padding-top:0"><div class="caja">' + tituloSec('Preguntas', 'Antes de <span class="serif">arrancar</span>', '', true) + faq(faqS) + '</div></section>' +
      '<section class="sec" style="padding-top:0"><div class="caja"><h3 style="margin-bottom:18px">Combinalo con</h3><div class="cruz">' + otrosS.map(function (x) { return '<a href="' + S[x].archivo + '"><img src="' + S[x].img + '" alt=""><div><b>' + S[x].nombre + '</b><small>Desde ' + pesos(desde(x)) + ' · ' + O[x].plazo + '</small></div></a>'; }).join('') + '</div></div></section></div>';
  }
  function servicios() {
    return '<section class="hero" style="padding-bottom:20px"><div class="caja" style="grid-template-columns:1fr"><div class="centro" style="text-align:center"><span class="rotulo mono"><i></i>Servicios</span><h1 style="margin-top:22px">Elegí por dónde <span class="serif">empezar</span></h1><p class="bajada">Tres servicios con planes y precio cerrado. Si no sabés cuál, el diagnóstico gratis te lo dice en un minuto.</p><div class="btns" style="justify-content:center"><a class="btn rosa" href="/diagnostico">Hacer diagnóstico gratis →</a></div></div></div></section>' +
      '<section class="sec" style="padding-top:30px"><div class="caja">' + tarjetas() + '</div></section>' + precios() + '<section class="sec" style="padding-bottom:0"></section>' + otros();
  }
  function como() {
    var datos3 = [['Entrega', '3 a 15 días', 'Contenido en 3 a 7 días. Landing, sitios y tiendas en 5 a 15. Corre desde el anticipo y tu material.'], ['Pago', '50% y 50%', 'La mitad para arrancar y la otra mitad cuando está terminado. Por transferencia.'], ['Revisiones', '1 o 2 rondas', 'El plan más simple trae 1 ronda y el más completo, 2. Lo que se pase se cotiza antes.']];
    return '<section class="hero" style="padding-bottom:20px"><div class="caja" style="grid-template-columns:1fr"><div style="text-align:center" class="centro"><span class="rotulo mono"><i></i>Cómo trabajamos</span><h1 style="margin-top:22px">Claro desde el <span class="serif">primer mensaje</span></h1><p class="bajada">Sabés qué pagás, qué recibís y cuándo, antes de empezar.</p></div></div></section>' +
      '<section class="sec" style="padding-top:40px"><div class="caja"><div class="datos3">' + datos3.map(function (d) { return '<div><span class="mono" style="color:var(--fucsia)">' + d[0] + '</span><b>' + d[1] + '</b><p>' + d[2] + '</p></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec" style="padding-top:0"><div class="caja">' + tituloSec('Paso a paso', 'De la idea a <span class="serif">publicado</span>', '', true) +
      '<div class="linea-t">' + P.pasos.lista.map(function (p, i) { return '<div><span class="n">' + (i + 1) + '</span><div><h3>' + esc(p[0]) + '</h3><p>' + esc(p[1]) + '</p></div></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec" style="padding-top:0"><div class="caja">' + tituloSec('Qué necesitamos de vos', 'Tu parte es <span class="serif">corta</span>', '', true) +
      '<div class="beneficios svc"><div><span class="n">01</span><h3>Tu marca</h3><p>Logo, colores o referencias que te gusten. Si no tenés, lo resolvemos juntos.</p></div><div><span class="n">02</span><h3>Tu material</h3><p>Textos, fotos o videos de tus productos. No hacemos grabaciones presenciales.</p></div><div><span class="n">03</span><h3>Tu OK</h3><p>Revisás la propuesta, pedís los cambios de tu ronda y aprobás.</p></div></div></div></section>';
  }
  function pregs() {
    var grupos = [['Precios y pagos', /precio|paga|presupuesto|planes/i], ['Plazos y cambios', /tarda|cambios/i], ['Webs y tiendas', /dominio|tienda|suscripci/i], ['Otros', /./]];
    var usadas = {};
    return '<section class="hero" style="padding-bottom:20px"><div class="caja" style="grid-template-columns:1fr"><div style="text-align:center" class="centro"><span class="rotulo mono"><i></i>Preguntas frecuentes</span><h1 style="margin-top:22px">Todo lo que querés <span class="serif">saber</span></h1><p class="bajada">Y si te queda alguna duda, Nodo o nuestro WhatsApp te responden.</p></div></div></section>' +
      '<section class="sec" style="padding-top:40px"><div class="caja">' + grupos.map(function (g) {
        var l = preguntas.filter(function (q) { if (usadas[q[0]] || !g[1].test(q[0])) return false; usadas[q[0]] = 1; return true; });
        return l.length ? '<h3 class="faq-grupo">' + g[0] + '</h3>' + faq(l) : '';
      }).join('') + '</div></section>';
  }

  var cuerpo = pagina === 'index' ? inicio() : pagina === 'sitios-web' ? servicio('web') : pagina === 'tiendas' ? servicio('tienda') : pagina === 'contenido' ? servicio('redes') : pagina === 'servicios' ? servicios() : pagina === 'como-trabajamos' ? como() : pregs();
  document.body.innerHTML = barra() + '<main>' + cuerpo + '</main>' + pie() + bandaProto();
})();
