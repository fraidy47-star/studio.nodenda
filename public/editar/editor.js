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
  function mostrar(dentro) { ingreso.hidden = dentro; editor.hidden = !dentro; }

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
      ingreso.reset(); aviso(''); mostrar(true); abrirPagina();
    }).catch(function (err) { aviso(err.message); });
  });
  $('salir').addEventListener('click', function () { pedir('salir', {}).then(function () { mostrar(false); }); });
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

  pedir('sesion').then(function () { mostrar(true); abrirPagina(); }).catch(function (err) {
    mostrar(false);
    if (!/Iniciá sesión/.test(err.message)) aviso(err.message);
  });
})();
