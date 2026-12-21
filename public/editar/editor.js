(function () {
  'use strict';
  var PAGINAS = [
    ['inicio', 'index.html', 'Inicio'], ['servicios', 'servicios.html', 'Servicios'], ['web', 'sitios-web.html', 'Sitios web'],
    ['catalogo', 'catalogos.html', 'Catálogos'], ['tienda', 'tiendas.html', 'Tiendas'], ['redes', 'contenido.html', 'Contenido para redes'],
    ['branding', 'branding.html', 'Branding'], ['mantenimiento', 'mantenimiento.html', 'Mantenimiento'], ['proceso', 'como-trabajamos.html', 'Cómo trabajamos'], ['preguntas', 'preguntas.html', 'Preguntas'],
    ['contacto', 'contacto.html', 'Contacto'], ['privacidad', 'privacidad.html', 'Privacidad'], ['terminos', 'terminos.html', 'Términos']
  ];
  var $ = function (id) { return document.getElementById(id); };
  var ingreso = $('ingreso'), editor = $('editor'), pagina = $('pagina'), seccion = $('seccion'), html = $('html'), vista = $('vista'), guardar = $('guardar');
  var secciones = [];

  function aviso(texto) { document.querySelectorAll('.aviso').forEach(function (a) { a.textContent = texto || ''; }); }
  function pedir(ruta, cuerpo) {
    return fetch('/api/editor/' + ruta, cuerpo === undefined ? {} : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (r.status === 401 && ruta !== 'ingresar') mostrar(false);
        if (!r.ok) throw new Error(d.error || 'No se pudo completar.');
        return d;
      });
    });
  }
  var pestanas = $('pestanas'), bandeja = $('pedidos'), tablero = $('embudo'), pestanaActual = 'pedidos', editorCargado = false;
  function mostrar(dentro) {
    ingreso.hidden = dentro; pestanas.hidden = !dentro;
    if (!dentro) { editor.hidden = true; bandeja.hidden = true; tablero.hidden = true; return; }
    abrirPestana(pestanaActual);
  }
  function abrirPestana(nombre) {
    pestanaActual = nombre;
    pestanas.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pestana') === nombre)); });
    bandeja.hidden = nombre !== 'pedidos'; editor.hidden = nombre !== 'editor'; tablero.hidden = nombre !== 'embudo';
    if (nombre === 'pedidos') cargarPedidos();
    else if (nombre === 'embudo') cargarEmbudo();
    else if (!editorCargado) { editorCargado = true; abrirPagina(); }
  }

  /* ---- Pedidos de los packs ---- */
  var ESTADOS = [['nuevo', 'Nuevo'], ['contactado', 'Contactado'], ['pagado', 'Pagado'], ['descartado', 'Descartado']];
  var pedidos = [];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pesos(n) { return '$' + String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function enlace(u) { return /^https?:\/\//i.test(u) ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + '</a>' : esc(u); }
  function avisoPedidos(t) { bandeja.querySelector('.pedidos-aviso').textContent = t || ''; }
  function fila(nombre, valor) { return valor ? '<div><dt>' + nombre + '</dt><dd>' + valor + '</dd></div>' : ''; }
  function pintarPedidos() {
    var f = $('filtro').value, caja = $('lista-pedidos');
    var nuevos = pedidos.filter(function (p) { return p.estado === 'nuevo'; }).length;
    $('nuevos').textContent = nuevos ? String(nuevos) : '';
    var vistos = pedidos.filter(function (p) { return !f || p.estado === f; });
    if (!vistos.length) { caja.innerHTML = '<p class="vacio">' + (pedidos.length ? 'No hay pedidos con ese estado.' : 'Todavía no llegó ningún pedido. Cuando alguien complete el formulario de Packs, aparece acá.') + '</p>'; return; }
    caja.innerHTML = vistos.map(function (p) {
      var fecha = new Date(p.fecha).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' });
      var limite = new Date(new Date(p.fecha).getTime() + 48 * 3600 * 1000).toLocaleString('es-AR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      var que = (p.planNombre ? p.planNombre : (p.servicioNombre || p.packNombre || 'tu proyecto')) + (p.adicionalNombre ? ' + ' + p.adicionalNombre : '');
      var saludo = 'Hola ' + p.nombre.split(' ')[0] + ', te escribimos de Studio Nodenda por tu solicitud de ' + que + '. ¿Seguís con ganas de arrancar?';
      var fotos = '';
      for (var i = 0; i < (p.fotos || 0); i++) {
        var u = '/api/editor/pedido-foto?id=' + encodeURIComponent(p.id) + '&n=' + i;
        fotos += '<a href="' + u + '" target="_blank" rel="noopener"><img src="' + u + '" alt="Archivo ' + (i + 1) + ' de ' + esc(p.nombre) + ' (si es un PDF, tocá para abrirlo)" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'Abrir PDF \' + ' + (i + 1) + '))"></a>';
      }
      return '<article class="pedido ' + esc(p.estado) + '"><h2>' + esc(p.nombre) + (p.negocio ? ' (' + esc(p.negocio) + ')' : '') + ' · ' + esc(p.servicioNombre || '') + '</h2>' +
        '<div class="meta"><span class="total">' + (p.total ? pesos(p.total) : 'Sin plan elegido') + '</span><span>' + esc(fecha) + '</span>' + (p.estado === 'nuevo' ? '<span>Escribirle antes del ' + esc(limite) + '</span>' : '') + '<span>N.º ' + esc(p.id) + '</span></div>' +
        '<dl>' + fila('Plan', p.planNombre ? esc(p.planNombre) + (p.precioPlan ? ' · ' + pesos(p.precioPlan) : '') : '') + fila('Adicional', p.adicionalNombre ? esc(p.adicionalNombre) + ' · ' + pesos(p.precioAdicional) : '') + fila('WhatsApp', esc(p.whatsapp)) + fila('Mail', p.email ? '<a href="mailto:' + esc(p.email) + '">' + esc(p.email) + '</a>' : '') +
        fila('Qué necesita', esc(p.quiere)) + fila('Funcionalidades especiales', esc(p.especial)) +
        fila('Referencias', (p.referencias || []).map(enlace).join('<br>')) + fila('Instagram o web actual', p.instagram ? enlace(p.instagram) : '') +
        fila('Web actual (rediseño)', p.webActual ? enlace(p.webActual) : '') + (fotos ? '<div><dt>Archivos</dt><dd class="fotos">' + fotos + '</dd></div>' : '') + '</dl>' +
        '<div class="acciones"><a class="wa" href="https://wa.me/' + esc(p.whatsapp) + '?text=' + encodeURIComponent(saludo) + '" target="_blank" rel="noopener">Escribirle por WhatsApp</a>' +
        '<label>Estado<select data-estado="' + esc(p.id) + '">' + ESTADOS.map(function (e) { return '<option value="' + e[0] + '"' + (e[0] === p.estado ? ' selected' : '') + '>' + e[1] + '</option>'; }).join('') + '</select></label>' +
        '<button type="button" data-borrar="' + esc(p.id) + '">Borrar</button></div></article>';
    }).join('');
  }
  function cargarPedidos() {
    avisoPedidos('Cargando pedidos…');
    return pedir('pedidos').then(function (d) { pedidos = d.pedidos || []; pintarPedidos(); avisoPedidos(''); })
      .catch(function (err) { avisoPedidos(err.message); });
  }
  $('filtro').addEventListener('change', pintarPedidos);
  $('recargar').addEventListener('click', cargarPedidos);
  $('lista-pedidos').addEventListener('change', function (e) {
    var id = e.target.getAttribute('data-estado');
    if (!id) return;
    pedir('pedido-estado', { id: id, estado: e.target.value }).then(function () {
      pedidos.forEach(function (p) { if (p.id === id) p.estado = e.target.value; });
      pintarPedidos(); avisoPedidos('Estado guardado.');
    }).catch(function (err) { avisoPedidos(err.message); });
  });
  $('lista-pedidos').addEventListener('click', function (e) {
    var id = e.target.getAttribute('data-borrar');
    if (!id || !confirm('¿Borrar este pedido y sus fotos? No se puede deshacer.')) return;
    pedir('pedido-borrar', { id: id }).then(function () {
      pedidos = pedidos.filter(function (p) { return p.id !== id; });
      pintarPedidos(); avisoPedidos('Pedido borrado.');
    }).catch(function (err) { avisoPedidos(err.message); });
  });
  /* ---- Embudo: contadores anónimos ---- */
  var NOMBRES = [['visita_servicio', 'Visitas a cada servicio'], ['ver_planes', 'Clics en Ver planes (inicio)'], ['plan_elegido', 'Planes elegidos'], ['recomendacion_mostrada', 'Recomendaciones mostradas'],
    ['adicional_aceptado', 'Adicionales aceptados'], ['adicional_rechazado', 'Adicionales rechazados'], ['resumen_mostrado', 'Resúmenes mostrados'], ['whatsapp', 'Clics en WhatsApp'],
    ['formulario_enviado', 'Formularios enviados'], ['abandono', 'Abandonos del pedido (cerró la ventana)'], ['salida_mostrada', 'Cartel de salida mostrado'], ['salida_aceptada', 'Cartel de salida: Quiero asesorarme']];
  function suma(o) { var n = 0; for (var k in o) n += o[k]; return n; }
  function cargarEmbudo() {
    var aviso = tablero.querySelector('.embudo-aviso');
    aviso.textContent = 'Cargando…';
    pedir('embudo').then(function (d) {
      var E = d.eventos || {};
      $('embudo-desde').textContent = d.desde ? 'Midiendo desde el ' + new Date(d.desde).toLocaleDateString('es-AR') + '.' : 'Todavía no hay datos.';
      var cif = [['plan_elegido', 'planes elegidos'], ['adicional_aceptado', 'adicionales aceptados'], ['whatsapp', 'clics en WhatsApp'], ['formulario_enviado', 'formularios enviados']];
      var h = '<div class="cifras">' + cif.map(function (c) { return '<div class="cifra"><b>' + suma(E[c[0]] || {}) + '</b><span>' + c[1] + '</span></div>'; }).join('') + '</div>';
      var ac = suma(E.adicional_aceptado || {}), re = suma(E.adicional_rechazado || {});
      if (ac + re) h += '<p>Aceptación de adicionales: <b>' + Math.round(ac * 100 / (ac + re)) + ' %</b> (' + ac + ' de ' + (ac + re) + ').</p>';
      NOMBRES.forEach(function (n) {
        var o = E[n[0]]; if (!o) return;
        var filas = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; });
        h += '<h2>' + n[1] + '</h2><table><tbody>' + filas.map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + o[k] + '</td></tr>'; }).join('') + '</tbody></table>';
      });
      $('tablero').innerHTML = h;
      aviso.textContent = '';
    }).catch(function (err) { aviso.textContent = err.message; });
  }
  $('recargar-embudo').addEventListener('click', cargarEmbudo);
  pestanas.addEventListener('click', function (e) { var b = e.target.closest('[data-pestana]'); if (b) abrirPestana(b.getAttribute('data-pestana')); });

  /* Carga la página en el marco; con borrador muestra el cambio sin publicarlo. */
  function cargar(borrador) {
    var p = PAGINAS[pagina.selectedIndex];
    if (borrador) sessionStorage.setItem('borrador', JSON.stringify(borrador));
    return new Promise(function (listo) {
      vista.onload = function () { setTimeout(listo, 700); };
      vista.src = '/' + (p[1] === 'index.html' ? '' : p[1]) + '?' + (borrador ? 'borrador=1&' : '') + 't=' + Date.now();
    });
  }
  function irASeccion() {
    var i = seccion.selectedIndex, doc = vista.contentDocument;
    var el = doc && doc.querySelector('[data-editor="' + i + '"]');
    if (el) el.scrollIntoView();
  }
  function elegir() {
    var s = secciones[seccion.selectedIndex];
    html.value = s ? s.actual : '';
    guardar.disabled = true;
    irASeccion();
  }
  function abrirPagina(indiceSeccion) {
    aviso('Cargando…');
    return cargar().then(function () {
      secciones = vista.contentWindow.SECCIONES || [];
      seccion.textContent = '';
      secciones.forEach(function (s, i) {
        var caja = document.createElement('template');
        caja.innerHTML = s.actual;
        var t = caja.content.querySelector('h1,h2,h3');
        var nombre = t ? t.textContent.trim().slice(0, 40) : s.clave.split(':')[1];
        seccion.add(new Option((i + 1) + '. ' + nombre, s.clave));
      });
      seccion.selectedIndex = Math.min(indiceSeccion || 0, secciones.length - 1);
      elegir();
      aviso(secciones.length ? '' : 'Esta página no tiene secciones editables.');
    });
  }

  ingreso.addEventListener('submit', function (e) {
    e.preventDefault();
    pedir('ingresar', { password: ingreso.password.value }).then(function () {
      ingreso.reset(); aviso(''); mostrar(true);
    }).catch(function (err) { aviso(err.message); });
  });
  document.querySelectorAll('.salir').forEach(function (b) { b.addEventListener('click', function () { pedir('salir', {}).then(function () { editorCargado = false; mostrar(false); }); }); });
  PAGINAS.forEach(function (p) { pagina.add(new Option(p[2], p[0])); });
  pagina.addEventListener('change', function () { abrirPagina(); });
  seccion.addEventListener('change', elegir);
  html.addEventListener('input', function () { guardar.disabled = true; });

  $('previa').addEventListener('click', function () {
    var probado = html.value;
    aviso('Armando vista previa…');
    cargar({ pagina: pagina.value, clave: seccion.value, html: probado }).then(function () {
      irASeccion();
      var errores = vista.contentWindow.ERRORES || [];
      guardar.disabled = errores.length > 0 || probado !== html.value;
      aviso(errores.length ? 'Ese cambio rompe la página. Revisá que no falten etiquetas ni clases.' : 'Revisá la vista previa. Si está bien, guardá.');
    });
  });
  function publicar(contenido, mensaje) {
    var indice = seccion.selectedIndex;
    pedir('guardar', { pagina: pagina.value, clave: seccion.value, html: contenido }).then(function () {
      return abrirPagina(indice);
    }).then(function () { aviso(mensaje); }).catch(function (err) { aviso(err.message); });
  }
  guardar.addEventListener('click', function () { publicar(html.value, 'Guardado. Ya está publicado.'); });
  $('restaurar').addEventListener('click', function () {
    if (confirm('¿Borrar tus cambios de esta sección y volver al original?')) publicar(null, 'Volvió al original.');
  });

  pedir('sesion').then(function () { mostrar(true); }).catch(function (err) {
    mostrar(false);
    if (!/Iniciá sesión/.test(err.message)) aviso(err.message);
  });
})();
