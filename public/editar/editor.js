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
  var pestanas = $('pestanas'), bandeja = $('pedidos'), tablero = $('embudo'), cobrosCaja = $('cobros'), pestanaActual = 'pedidos', editorCargado = false;
  function mostrar(dentro) {
    ingreso.hidden = dentro; pestanas.hidden = !dentro;
    if (!dentro) { editor.hidden = true; bandeja.hidden = true; tablero.hidden = true; cobrosCaja.hidden = true; return; }
    abrirPestana(pestanaActual);
  }
  function abrirPestana(nombre) {
    pestanaActual = nombre;
    pestanas.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-pestana') === nombre)); });
    bandeja.hidden = nombre !== 'pedidos'; editor.hidden = nombre !== 'editor'; tablero.hidden = nombre !== 'embudo'; cobrosCaja.hidden = nombre !== 'cobros';
    if (nombre === 'pedidos') cargarPedidos();
    else if (nombre === 'cobros') cargarCobros();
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
  /* ---- Cobros con Stripe ---- */
  var ESTADOS_COBRO = { preparando: 'Sin enviar', pendiente: 'Pendiente', procesando: 'En proceso', pagado: 'Pagado', activa: 'Activa', con_deuda: 'Con deuda', fallido: 'Pago fallido', cancelado: 'Cancelado', terminada: 'Terminada', incobrable: 'Incobrable', devuelto: 'Devuelto', devuelto_parte: 'Devuelto en parte', disputa: 'Contracargo abierto', disputa_perdida: 'Contracargo perdido', revisar: 'No coincide con Stripe: revisar' };
  var TIPOS_COBRO = { pago: 'Pago único', factura: 'Factura', suscripcion: 'Suscripción mensual' };
  var cobros = [], nuevo = $('nuevo-cobro'), pedidoCobro = '';
  function avisoCobros(t) { cobrosCaja.querySelector('.cobros-aviso').textContent = t || ''; }
  function usd(c) { return 'USD ' + (c / 100).toLocaleString('es-AR', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 }); }
  function dia(f) { return f ? new Date(f).toLocaleDateString('es-AR', { dateStyle: 'medium' }) : ''; }
  function boton(accion, id, texto) { return '<button type="button" data-cobro="' + accion + '" data-id="' + esc(id) + '">' + texto + '</button>'; }
  function pintarCobros() {
    $('lista-cobros').innerHTML = cobros.map(function (c) {
      var abierto = c.estado === 'pendiente' || c.estado === 'fallido', b = '';
      var vencida = c.tipo === 'factura' && c.estado === 'pendiente' && c.vence && new Date(c.vence) < new Date();
      if (abierto && (c.tipo !== 'factura' || c.linkFactura)) b += boton('copiar', c.id, 'Copiar link');
      if (c.estado === 'preparando') b += boton('reintentar', c.id, 'Terminar y enviar');
      if (c.parte === 'anticipo' && c.estado === 'pagado' && !c.saldo) b += boton('saldo', c.id, 'Crear link del 50% final');
      if (c.tipo === 'suscripcion' && (c.estado === 'activa' || c.estado === 'con_deuda')) b += boton('portal', c.id, 'Link para que gestione su suscripción') + (c.terminaEl ? '' : boton('cancelar', c.id, 'Cancelar al fin del mes pago'));
      if (abierto || c.estado === 'preparando' || c.estado === 'incobrable') b += boton('cancelar', c.id, 'Cancelar');
      b += boton('actualizar', c.id, 'Consultar en Stripe');
      return '<article class="pedido cobro-' + esc(c.estado) + '"><h2>' + esc(c.cliente) + ' · ' + usd(c.centavos) + (c.tipo === 'suscripcion' ? ' por mes' : '') + '</h2>' +
        '<div class="meta"><span class="total">' + (vencida ? 'Vencida' : esc(ESTADOS_COBRO[c.estado] || c.estado)) + '</span><span>' + TIPOS_COBRO[c.tipo] + (c.parte ? ' (' + (c.parte === 'anticipo' ? 'anticipo' : 'saldo') + ' de ' + usd(c.centavosProyecto) + ')' : '') + '</span><span>' + dia(c.fecha) + '</span>' + (c.real ? '' : '<span class="de-prueba">Prueba</span>') + '</div>' +
        (c.alerta ? '<p class="aviso">' + esc(c.alerta) + '</p>' : '') +
        '<dl>' + fila('Concepto', esc(c.concepto)) + fila('Mail', esc(c.email)) + fila('Factura', esc(c.numeroFactura)) + fila('Vence', dia(c.vence)) + fila('Pagado', dia(c.pagadoEl)) + fila('Devuelto', c.devuelto ? usd(c.devuelto) : '') + fila('Último pago', dia(c.ultimoPago)) + fila('Próximo cobro', dia(c.proximoCobro)) + fila('Termina', dia(c.terminaEl)) + '</dl>' +
        '<div class="acciones">' + b + '</div></article>';
    }).join('') || '<p class="vacio">Todavía no creaste ningún cobro.</p>';
  }
  function cargarCobros(mensaje) {
    if (!mensaje) avisoCobros('Cargando cobros…');
    return pedir('cobros').then(function (d) {
      cobros = d.cobros || []; pintarCobros(); nuevo.hidden = !d.stripe;
      $('cobros-modo').textContent = !d.stripe ? '' : d.real ? 'Modo real: mueve dinero.' : 'Modo prueba: no mueve dinero.';
      avisoCobros(mensaje || (!d.stripe ? 'Faltan las claves de Stripe en Cloudflare (STRIPE_SECRET_KEY y STRIPE_PUBLISHABLE_KEY).' : !d.avisos ? 'Falta STRIPE_WEBHOOK_SECRET en Cloudflare: el estado no se actualiza solo. Usá "Consultar en Stripe".' : ''));
    }).catch(function (err) { avisoCobros(err.message); });
  }
  function copiar(texto, listo) {
    return navigator.clipboard.writeText(texto).then(function () { avisoCobros(listo); }, function () { avisoCobros('Copiá este link: ' + texto); });
  }
  function ajustarFormulario() {
    nuevo.querySelectorAll('[data-solo]').forEach(function (e) { e.hidden = e.getAttribute('data-solo') !== nuevo.tipo.value; });
  }
  nuevo.tipo.addEventListener('change', ajustarFormulario);
  nuevo.addEventListener('input', function () { pedidoCobro = ''; });
  nuevo.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = nuevo.querySelector('button'), tipo = nuevo.tipo.value;
    pedidoCobro = pedidoCobro || crypto.randomUUID(); // el mismo si se reintenta: no crea dos cobros
    b.disabled = true; avisoCobros('Creando…');
    pedir('cobros', { pedido: pedidoCobro, tipo: tipo, cliente: nuevo.cliente.value, email: nuevo.email.value, concepto: nuevo.concepto.value, monto: Number(nuevo.monto.value), idioma: nuevo.idioma.value, dias: Number(nuevo.dias.value), dividir: nuevo.dividir.checked })
      .then(function () { nuevo.reset(); pedidoCobro = ''; ajustarFormulario(); return cargarCobros(tipo === 'factura' ? 'Factura enviada a Stripe para que la mande por mail.' : 'Cobro creado. Copiá el link y mandáselo a tu cliente.'); })
      .catch(function (err) { return cargarCobros(err.message); })
      .then(function () { b.disabled = false; });
  });
  $('recargar-cobros').addEventListener('click', function () { cargarCobros(); });
  $('lista-cobros').addEventListener('click', function (e) {
    var accion = e.target.getAttribute('data-cobro'), id = e.target.getAttribute('data-id');
    if (!accion) return;
    var c = cobros.filter(function (x) { return x.id === id; })[0];
    if (accion === 'copiar') { copiar(c.tipo === 'factura' ? c.linkFactura : c.link, 'Link copiado.'); return; }
    if (accion === 'cancelar' && !confirm(c.estado === 'activa' || c.estado === 'con_deuda' ? '¿Cancelar la suscripción? Sigue activa hasta el fin del período ya pagado.' : '¿Cancelar este cobro? El link deja de funcionar.')) return;
    e.target.disabled = true; avisoCobros('Un momento…');
    pedir('cobros/' + accion, { id: id }).then(function (d) {
      if (accion === 'portal') { e.target.disabled = false; return copiar(d.url, 'Link copiado. Dura poco: mandáselo ahora.'); }
      return cargarCobros(accion === 'saldo' ? 'Link del 50% final creado, está arriba de todo. Copialo y mandáselo a tu cliente para que pague.' : 'Listo.');
    }).catch(function (err) { return cargarCobros(err.message); });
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
