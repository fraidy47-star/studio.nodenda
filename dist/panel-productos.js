/* Studio Nodenda · panel-productos.js
 * Conector liviano para sitios estáticos y catálogos online.
 * - Lee GET /api/publico/{clave}/productos.json (caché de borde 60 s).
 * - Si la API falla, carga el respaldo local (productos-respaldo.json).
 * - Escucha postMessage desde el panel verificando el origen y la clave pública
 *   para mostrar borradores en vivo sin recargar la página.
 * - Escapa todo texto plano (sin HTML libre).
 */
(function () {
  'use strict';

  var scriptActual = document.currentScript;
  var scriptOrigin = '';
  try {
    if (scriptActual && scriptActual.src) {
      scriptOrigin = new URL(scriptActual.src, window.location.href).origin;
    }
  } catch (e) {
    scriptOrigin = window.location.origin;
  }

  function esc(valor) {
    return String(valor == null ? '' : valor).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pesos(n) {
    var num = Math.round(Number(n || 0));
    return '$ ' + String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function resolverUrlFoto(url, apiBase) {
    if (!url) return '';
    if (/^(https?:|data:|blob:)/i.test(url)) return url;
    if (url.startsWith('/')) return (apiBase || window.location.origin) + url;
    return url;
  }

  function crearElemento(tag, clase, texto) {
    var el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto !== undefined && texto !== null) el.textContent = String(texto);
    return el;
  }

  function renderCatalogo(contenedor, datos, opciones) {
    if (typeof window.NODENDA_RENDER_CATALOGO === 'function') {
      window.NODENDA_RENDER_CATALOGO(contenedor, datos, opciones);
      return;
    }

    var categorias = Array.isArray(datos && datos.categorias) ? datos.categorias : [];
    var productos = Array.isArray(datos && datos.productos) ? datos.productos : [];
    var visibles = productos.filter(function (p) {
      return p && p.visible !== false;
    });

    var catActiva = contenedor.dataset.catActiva || 'todas';
    contenedor.innerHTML = '';
    contenedor.dataset.fuente = opciones.esPreview ? 'preview' : opciones.esRespaldo ? 'respaldo' : 'api';
    contenedor.dataset.version = String((datos && datos.version) || 0);

    if (opciones.esPreview) {
      var cinta = crearElemento(
        'div',
        'nd-aviso-preview',
        'Vista previa en vivo — Estos cambios todavía están en borrador'
      );
      contenedor.appendChild(cinta);
    } else if (opciones.esRespaldo) {
      var cintaResp = crearElemento(
        'div',
        'nd-aviso-respaldo',
        'Mostrando copia de respaldo local del catálogo'
      );
      contenedor.appendChild(cintaResp);
    }

    // Barra de categorías
    if (categorias.length > 0) {
      var nav = crearElemento('div', 'nd-categorias');
      nav.setAttribute('role', 'tablist');
      nav.setAttribute('aria-label', 'Categorías');

      var btnTodas = crearElemento('button', catActiva === 'todas' ? 'nd-cat activa' : 'nd-cat', 'Todos');
      btnTodas.type = 'button';
      btnTodas.addEventListener('click', function () {
        contenedor.dataset.catActiva = 'todas';
        renderCatalogo(contenedor, datos, opciones);
      });
      nav.appendChild(btnTodas);

      categorias
        .slice()
        .sort(function (a, b) { return (a.orden || 0) - (b.orden || 0); })
        .forEach(function (c) {
          var btn = crearElemento('button', catActiva === c.id ? 'nd-cat activa' : 'nd-cat', c.nombre);
          btn.type = 'button';
          btn.addEventListener('click', function () {
            contenedor.dataset.catActiva = c.id;
            renderCatalogo(contenedor, datos, opciones);
          });
          nav.appendChild(btn);
        });

      contenedor.appendChild(nav);
    }

    var filtrados = visibles.filter(function (p) {
      return catActiva === 'todas' || p.categoria_id === catActiva;
    });

    if (filtrados.length === 0) {
      contenedor.appendChild(
        crearElemento('p', 'nd-vacio', 'No hay productos disponibles en esta categoría.')
      );
      return;
    }

    var grilla = crearElemento('div', 'nd-grilla');
    var proporcion = (datos && datos.proyecto && datos.proyecto.proporcion_fotos) || '4:5';
    grilla.dataset.proporcion = proporcion;

    filtrados
      .slice()
      .sort(function (a, b) {
        if (Boolean(b.destacado) !== Boolean(a.destacado)) return b.destacado ? 1 : -1;
        return (a.orden || 0) - (b.orden || 0);
      })
      .forEach(function (prod) {
        var card = crearElemento('article', 'nd-card' + (prod.disponible === false ? ' sin-stock' : ''));
        card.dataset.productoId = prod.id;

        var marco = crearElemento('div', 'nd-foto');
        var fotos = Array.isArray(prod.fotos) ? prod.fotos : [];
        if (fotos.length > 0 && fotos[0].url) {
          var img = document.createElement('img');
          img.src = resolverUrlFoto(fotos[0].url, opciones.apiBase);
          img.alt = prod.nombre || '';
          img.loading = 'lazy';
          marco.appendChild(img);
        } else {
          marco.appendChild(crearElemento('div', 'nd-sin-foto', 'Sin foto'));
        }
        if (prod.destacado) {
          marco.appendChild(crearElemento('span', 'nd-badge nd-badge-destacado', 'Destacado'));
        }
        if (prod.disponible === false) {
          marco.appendChild(crearElemento('span', 'nd-badge nd-badge-stock', 'Sin stock'));
        }
        card.appendChild(marco);

        var cuerpo = crearElemento('div', 'nd-cuerpo');
        if (prod.categoria_nombre) {
          cuerpo.appendChild(crearElemento('small', 'nd-cat-nombre', prod.categoria_nombre));
        }
        cuerpo.appendChild(crearElemento('h3', 'nd-nombre', prod.nombre));
        if (prod.descripcion) {
          cuerpo.appendChild(crearElemento('p', 'nd-desc', prod.descripcion));
        }

        var precioBox = crearElemento('div', 'nd-precios');
        if (prod.precio_anterior && Number(prod.precio_anterior) > Number(prod.precio)) {
          var tachado = crearElemento('s', 'nd-precio-anterior', pesos(prod.precio_anterior));
          precioBox.appendChild(tachado);
        }
        precioBox.appendChild(crearElemento('strong', 'nd-precio', pesos(prod.precio)));
        cuerpo.appendChild(precioBox);

        var talles = Array.isArray(prod.talles) ? prod.talles : [];
        var colores = Array.isArray(prod.colores) ? prod.colores : [];
        if (talles.length || colores.length) {
          var vars = crearElemento('div', 'nd-variantes');
          talles.forEach(function (t) {
            vars.appendChild(crearElemento('span', 'nd-chip', t));
          });
          colores.forEach(function (col) {
            vars.appendChild(crearElemento('span', 'nd-chip nd-chip-color', col));
          });
          cuerpo.appendChild(vars);
        }

        if (opciones.whatsapp && prod.disponible !== false) {
          var wa = document.createElement('a');
          wa.className = 'nd-boton-wa';
          wa.target = '_blank';
          wa.rel = 'noopener noreferrer';
          wa.href =
            'https://wa.me/' +
            String(opciones.whatsapp).replace(/\D/g, '') +
            '?text=' +
            encodeURIComponent('Hola! Me interesa: ' + prod.nombre + ' (' + pesos(prod.precio) + ')');
          wa.textContent = 'Pedir por WhatsApp';
          cuerpo.appendChild(wa);
        }

        card.appendChild(cuerpo);
        grilla.appendChild(card);
      });

    contenedor.appendChild(grilla);
  }

  function inicializarContenedor(contenedor) {
    var params = new URLSearchParams(window.location.search);
    var clave = params.get('clave') || contenedor.dataset.clave || '';
    var apiBase = contenedor.dataset.api || scriptOrigin || window.location.origin;
    var panelOrigen = (contenedor.dataset.panelOrigen || apiBase || window.location.origin).toLowerCase();
    var respaldoUrl = contenedor.dataset.respaldo || 'productos-respaldo.json';
    var whatsapp = contenedor.dataset.whatsapp || '';
    var modoPreview = params.get('preview') === '1';

    if (!clave) {
      contenedor.textContent = 'Falta configurar data-clave del proyecto.';
      return;
    }

    var opciones = {
      apiBase: apiBase,
      panelOrigen: panelOrigen,
      whatsapp: whatsapp,
      esPreview: false,
      esRespaldo: false
    };

    window.addEventListener('message', function (event) {
      if (!event || !event.data || event.data.tipo !== 'nodenda:borrador') return;
      if (String(event.origin || '').toLowerCase() !== opciones.panelOrigen) return;
      if (event.data.clave_publica !== clave) return;
      opciones.esPreview = true;
      opciones.esRespaldo = false;
      renderCatalogo(contenedor, event.data.datos, opciones);
    });

    if (modoPreview && window.parent && window.parent !== window) {
      window.parent.postMessage(
        { tipo: 'nodenda:preview_lista', clave_publica: clave },
        opciones.panelOrigen
      );
    }

    var urlApi = apiBase + '/api/publico/' + encodeURIComponent(clave) + '/productos.json';
    fetch(urlApi, { method: 'GET', mode: 'cors' })
      .then(function (resp) {
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        return resp.json();
      })
      .then(function (datos) {
        if (opciones.esPreview) return; // No pisar borrador en vivo si ya llegó por postMessage
        opciones.esRespaldo = false;
        renderCatalogo(contenedor, datos, opciones);
      })
      .catch(function () {
        if (opciones.esPreview) return;
        return fetch(respaldoUrl)
          .then(function (r) {
            if (!r.ok) throw new Error('Sin respaldo');
            return r.json();
          })
          .then(function (datosResp) {
            opciones.esRespaldo = true;
            renderCatalogo(contenedor, datosResp, opciones);
          })
          .catch(function () {
            contenedor.textContent = 'No pudimos cargar el catálogo en este momento.';
          });
      });
  }

  function iniciar() {
    var lista = document.querySelectorAll('[data-productos]');
    for (var i = 0; i < lista.length; i++) {
      inicializarContenedor(lista[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
