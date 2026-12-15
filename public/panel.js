(function () {
  'use strict';

  const MAX_BYTES = 8 * 1024 * 1024;
  const raiz = document.getElementById('contenido');
  const barraAcciones = document.getElementById('barra-acciones');
  const modalCapa = document.getElementById('modal-capa');
  const modalTitulo = document.getElementById('modal-titulo');
  const modalCuerpo = document.getElementById('modal-cuerpo');
  const modalCerrar = document.getElementById('modal-cerrar');
  const toastEl = document.getElementById('toast');

  const estadoApp = {
    autenticado: false,
    modoPrueba: false,
    almacenamiento: 'd1',
    whatsappEstudio: '5492644635321',
    usuario: null,
    csrfToken: null,
    proyectos: [],
    proyectoActualId: null,
    estadoProyecto: null,
    vistaAdmin: false,
    adminDatos: null,
    modoSoporte: false,
    tabMovil: 'editar', // 'editar' | 'preview'
    tabEditor: 'productos', // 'productos' | 'categorias' | 'historial' | 'conectar'
    previewMovil: false,
    busqueda: '',
    filtroCategoria: 'todas',
    mostrarPapelera: false,
    editandoProd: null, // null | { esNuevo: boolean, prod: obj, fotosPendientes: [] }
    guardadoEstado: 'Guardado',
    hayCambiosSinGuardarForm: false,
    timerAutoGuardado: null,
    timerToast: null,
    loginPaso: 'email', // 'email' | 'codigo'
    loginEmail: '',
    loginCodigoPrueba: null
  };

  function esc(val) {
    return String(val == null ? '' : val).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pesos(n) {
    const num = Math.round(Number(n || 0));
    return '$ ' + String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function fechaCorta(iso) {
    if (!iso) return '';
    try {
      return new Intl.DateTimeFormat('es-AR', {
        dateStyle: 'short',
        timeStyle: 'short'
      }).format(new Date(iso));
    } catch {
      return String(iso).slice(0, 16);
    }
  }

  function nodeSvg() {
    return (
      '<svg class="node" viewBox="0 0 140 130" aria-hidden="true" focusable="false">' +
      '<g class="brazo izq"><path d="M40 82C26 84 16 76 13 62"/><circle cx="13" cy="58" r="7" class="punta p-lila"/></g>' +
      '<g class="brazo der"><path d="M100 80C114 78 122 66 122 52"/><circle cx="122" cy="48" r="7" class="punta p-menta"/></g>' +
      '<path class="antena" d="M60 40V30a10 10 0 0 1 20 0v10"/><circle class="senal" cx="80" cy="22" r="5"/>' +
      '<circle class="cuerpo" cx="70" cy="80" r="40"/>' +
      '<ellipse class="cachete" cx="48" cy="92" rx="6" ry="3.5"/><ellipse class="cachete" cx="92" cy="92" rx="6" ry="3.5"/>' +
      '<g class="ojos"><ellipse cx="57" cy="76" rx="5" ry="6.5"/><ellipse cx="83" cy="76" rx="5" ry="6.5"/></g>' +
      '<path class="boca" d="M62 94q8 7 16 0"/></svg>'
    );
  }

  function mostrarToast(texto, esError = false) {
    toastEl.textContent = texto;
    toastEl.className = esError ? 'toast error' : 'toast';
    toastEl.hidden = false;
    clearTimeout(estadoApp.timerToast);
    estadoApp.timerToast = setTimeout(() => {
      toastEl.hidden = true;
    }, 3600);
  }

  function abrirModal(titulo, htmlContenido, onInit) {
    modalTitulo.textContent = titulo;
    modalCuerpo.innerHTML = htmlContenido;
    modalCapa.hidden = false;
    if (typeof onInit === 'function') onInit(modalCuerpo);
    const primerFoco = modalCuerpo.querySelector('input, select, textarea, button');
    if (primerFoco) primerFoco.focus();
  }

  function cerrarModal() {
    modalCapa.hidden = true;
    modalCuerpo.innerHTML = '';
  }

  modalCerrar.addEventListener('click', cerrarModal);
  modalCapa.addEventListener('click', (e) => {
    if (e.target === modalCapa) cerrarModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalCapa.hidden) cerrarModal();
  });

  window.addEventListener('beforeunload', (e) => {
    const pendientesPub = Boolean(estadoApp.estadoProyecto?.cambios?.hay_cambios);
    if (estadoApp.autenticado && (estadoApp.hayCambiosSinGuardarForm || pendientesPub)) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  async function api(url, opciones = {}) {
    const method = (opciones.method || 'GET').toUpperCase();
    const headers = new Headers(opciones.headers || {});
    if (method !== 'GET' && method !== 'HEAD' && estadoApp.csrfToken) {
      headers.set('X-CSRF-Token', estadoApp.csrfToken);
    }
    let body = opciones.body;
    if (body && !(body instanceof FormData) && typeof body === 'object') {
      headers.set('Content-Type', 'application/json; charset=utf-8');
      body = JSON.stringify(body);
    }
    const resp = await fetch(url, {
      method,
      headers,
      body,
      credentials: 'same-origin'
    });
    const ctype = resp.headers.get('content-type') || '';
    const data = ctype.includes('application/json') ? await resp.json() : await resp.text();
    if (!resp.ok) {
      const err = new Error((data && data.error) || `Error HTTP ${resp.status}`);
      err.status = resp.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function calcularProporcion(texto) {
    if (texto === '1:1') return 1;
    if (texto === '16:9') return 16 / 9;
    return 4 / 5;
  }

  async function procesarFotoEnCanvas(archivo, proporcionTexto) {
    if (!archivo) throw new Error('Elegí una imagen.');
    if (!archivo.type || !archivo.type.startsWith('image/')) {
      throw new Error('Ese archivo no es una imagen válida. Subí JPG, PNG o WebP.');
    }
    if (archivo.size > MAX_BYTES) {
      throw new Error('La imagen pesa más de 8 MB. Probá con una más liviana.');
    }

    let bitmap = null;
    if (typeof createImageBitmap === 'function') {
      try {
        bitmap = await createImageBitmap(archivo);
      } catch {
        bitmap = null;
      }
    }

    let imgEl = null;
    if (!bitmap) {
      imgEl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => reject(new Error('No pudimos abrir esa imagen.'));
          im.src = reader.result;
        };
        reader.onerror = () => reject(new Error('No pudimos leer el archivo.'));
        reader.readAsDataURL(archivo);
      });
    }

    const srcW = bitmap ? bitmap.width : imgEl.naturalWidth;
    const srcH = bitmap ? bitmap.height : imgEl.naturalHeight;
    if (!srcW || !srcH) throw new Error('La imagen está dañada.');

    const targetRatio = calcularProporcion(proporcionTexto);
    const srcRatio = srcW / srcH;
    let cropX = 0;
    let cropY = 0;
    let cropW = srcW;
    let cropH = srcH;

    if (srcRatio > targetRatio) {
      cropW = Math.round(srcH * targetRatio);
      cropX = Math.round((srcW - cropW) / 2);
    } else if (srcRatio < targetRatio) {
      cropH = Math.round(srcW / targetRatio);
      cropY = Math.round((srcH - cropH) / 2);
    }

    const maxLado = 1600;
    let outW = cropW;
    let outH = cropH;
    if (Math.max(outW, outH) > maxLado) {
      const escala = maxLado / Math.max(outW, outH);
      outW = Math.max(1, Math.round(outW * escala));
      outH = Math.max(1, Math.round(outH * escala));
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap || imgEl, cropX, cropY, cropW, cropH, 0, 0, outW, outH);
    if (bitmap && typeof bitmap.close === 'function') bitmap.close();

    const blob = await new Promise((resolve) => {
      canvas.toBlob(
        (b) => {
          if (b) return resolve(b);
          canvas.toBlob((jb) => resolve(jb), 'image/jpeg', 0.88);
        },
        'image/webp',
        0.84
      );
    });
    if (!blob) throw new Error('No pudimos comprimir la foto.');
    return { blob, ancho: outW, alto: outH };
  }

  function obtenerUrlIframe(proyecto) {
    const base = String(proyecto.direccion_sitio || '').trim();
    const origActual = window.location.origin.toLowerCase();
    try {
      const u = new URL(base.includes('://') ? base : `https://${base}`, window.location.origin);
      const path = u.pathname === '/' || u.pathname === '' ? (u.origin.toLowerCase() === origActual ? '/demo/index.html' : '/') : u.pathname;
      const finalUrl = new URL(path, u.origin);
      finalUrl.searchParams.set('clave', proyecto.clave_publica);
      finalUrl.searchParams.set('preview', '1');
      return finalUrl.toString();
    } catch {
      return `${window.location.origin}/demo/index.html?clave=${encodeURIComponent(proyecto.clave_publica)}&preview=1`;
    }
  }

  function iframeEsOrigenPermitido(proyecto, iframeUrl) {
    try {
      const orig = new URL(iframeUrl, window.location.origin).origin.toLowerCase();
      return (proyecto.origenes_permitidos || []).includes(orig);
    } catch {
      return false;
    }
  }

  function construirBorradorVivo() {
    const est = estadoApp.estadoProyecto;
    if (!est) return null;
    const base = est.borrador_preview;
    if (!base) return null;

    if (!estadoApp.editandoProd) return base;

    const edit = estadoApp.editandoProd;
    const formEl = document.getElementById('form-producto');
    if (!formEl) return base;

    const fd = new FormData(formEl);
    const catId = String(fd.get('categoria_id') || edit.prod.categoria_id || '');
    const catObj = est.categorias.find((c) => c.id === catId);
    const talles = String(fd.get('talles') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const colores = String(fd.get('colores') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const fotosForm = (edit.prod.fotos || []).map((f) => ({
      id: f.id,
      url: f.url_preview || f.url,
      ancho: f.ancho || 0,
      alto: f.alto || 0
    }));
    const fotosPendientes = (edit.fotosPendientes || []).map((fp, i) => ({
      id: `temp_${i}`,
      url: fp.dataUrl,
      ancho: fp.ancho,
      alto: fp.alto
    }));

    const prodVivo = {
      id: edit.prod.id || 'borrador_nuevo',
      categoria_id: catId,
      categoria_nombre: catObj ? catObj.nombre : '',
      nombre: String(fd.get('nombre') || 'Nuevo producto'),
      descripcion: String(fd.get('descripcion') || ''),
      precio: Number(fd.get('precio') || 0),
      precio_anterior: fd.get('precio_anterior') ? Number(fd.get('precio_anterior')) : null,
      talles,
      colores,
      disponible: formEl.querySelector('[name="disponible"]')?.checked !== false,
      visible: formEl.querySelector('[name="visible"]')?.checked !== false,
      destacado: Boolean(formEl.querySelector('[name="destacado"]')?.checked),
      orden: edit.prod.orden ?? base.productos.length,
      fotos: fotosForm.concat(fotosPendientes)
    };

    const lista = base.productos.slice();
    if (edit.esNuevo) {
      lista.push(prodVivo);
    } else {
      const idx = lista.findIndex((x) => x.id === prodVivo.id);
      if (idx >= 0) lista[idx] = prodVivo;
    }

    return {
      ...base,
      productos: lista
    };
  }

  function enviarVistaPrevia() {
    const est = estadoApp.estadoProyecto;
    if (!est) return;
    const iframe = document.getElementById('iframe-preview');
    if (!iframe || !iframe.contentWindow) return;
    const urlStr = iframe.getAttribute('src') || '';
    if (!iframeEsOrigenPermitido(est.proyecto, urlStr)) return;
    const targetOrigin = new URL(urlStr, window.location.origin).origin;
    const datos = construirBorradorVivo();
    if (!datos) return;
    iframe.contentWindow.postMessage(
      {
        tipo: 'nodenda:borrador',
        clave_publica: est.proyecto.clave_publica,
        datos
      },
      targetOrigin
    );
  }

  window.addEventListener('message', (event) => {
    const est = estadoApp.estadoProyecto;
    if (!est || !event.data || event.data.tipo !== 'nodenda:preview_lista') return;
    if (!(est.proyecto.origenes_permitidos || []).includes(String(event.origin || '').toLowerCase())) return;
    if (event.data.clave_publica !== est.proyecto.clave_publica) return;
    enviarVistaPrevia();
  });

  function renderBarraAcciones() {
    if (!estadoApp.autenticado) {
      barraAcciones.innerHTML =
        '<a class="enlace-sitio" href="/estudio/index.html">Sitio del estudio</a>' +
        '<a class="enlace-sitio" href="/demo/index.html" target="_blank" rel="noopener">Ver demo</a>';
      return;
    }

    let html = '';
    if (estadoApp.usuario?.es_admin) {
      html += `<button type="button" id="btn-toggle-admin" class="btn btn-chico ${estadoApp.vistaAdmin ? 'btn-tinta' : 'btn-menta'}">${
        estadoApp.vistaAdmin ? 'Volver al editor' : 'Administración'
      }</button>`;
    }
    html += '<a class="enlace-sitio" href="/demo/index.html" target="_blank" rel="noopener">Ver sitio demo</a>';
    html += '<button type="button" id="btn-cerrar-sesion" class="btn btn-chico">Salir</button>';
    html += '<button type="button" id="btn-cerrar-todas" class="btn btn-chico">Cerrar sesión en todos lados</button>';
    barraAcciones.innerHTML = html;

    const btnAdmin = document.getElementById('btn-toggle-admin');
    if (btnAdmin) {
      btnAdmin.addEventListener('click', async () => {
        estadoApp.vistaAdmin = !estadoApp.vistaAdmin;
        if (estadoApp.vistaAdmin) {
          await cargarAdmin();
        } else {
          render();
        }
      });
    }
    document.getElementById('btn-cerrar-sesion').addEventListener('click', async () => {
      await api('/api/auth/cerrar-sesion', { method: 'POST' });
      estadoApp.autenticado = false;
      estadoApp.usuario = null;
      estadoApp.csrfToken = null;
      estadoApp.estadoProyecto = null;
      estadoApp.vistaAdmin = false;
      estadoApp.loginPaso = 'email';
      render();
    });
    document.getElementById('btn-cerrar-todas').addEventListener('click', async () => {
      await api('/api/auth/cerrar-todas', { method: 'POST' });
      estadoApp.autenticado = false;
      estadoApp.usuario = null;
      estadoApp.csrfToken = null;
      estadoApp.estadoProyecto = null;
      estadoApp.vistaAdmin = false;
      estadoApp.loginPaso = 'email';
      mostrarToast('Cerraste sesión en todos tus dispositivos.');
      render();
    });
  }

  async function cargarEstadoProyecto(proyectoId) {
    estadoApp.proyectoActualId = proyectoId;
    estadoApp.estadoProyecto = await api(`/api/proyectos/${encodeURIComponent(proyectoId)}/estado`);
    estadoApp.guardadoEstado = 'Guardado';
    render();
    setTimeout(enviarVistaPrevia, 60);
  }

  async function cargarAdmin() {
    estadoApp.adminDatos = await api('/api/admin/proyectos');
    estadoApp.vistaAdmin = true;
    render();
  }

  async function iniciarApp() {
    try {
      const sesion = await api('/api/auth/sesion');
      estadoApp.modoPrueba = Boolean(sesion.modo_prueba);
      estadoApp.whatsappEstudio = sesion.whatsapp_estudio || '5492644635321';
      estadoApp.almacenamiento = sesion.almacenamiento || 'd1';
      if (!sesion.autenticado) {
        estadoApp.autenticado = false;
        render();
        return;
      }
      estadoApp.autenticado = true;
      estadoApp.usuario = sesion.usuario;
      estadoApp.csrfToken = sesion.csrf_token;
      estadoApp.proyectos = sesion.proyectos || [];
      estadoApp.modoSoporte = Boolean(sesion.modo_soporte_proyecto_id);

      if (sesion.usuario.es_admin && !sesion.modo_soporte_proyecto_id && !estadoApp.proyectoActualId) {
        await cargarAdmin();
        return;
      }

      const targetId = sesion.modo_soporte_proyecto_id || estadoApp.proyectoActualId || (estadoApp.proyectos[0] && estadoApp.proyectos[0].id);
      if (targetId) {
        await cargarEstadoProyecto(targetId);
      } else {
        render();
      }
    } catch (err) {
      raiz.innerHTML = `<section class="login-envoltura"><div class="aviso-caja rosa">${esc(err.message)}</div></section>`;
    }
  }

  function renderLogin() {
    renderBarraAcciones();
    const cuentasPruebaHtml = estadoApp.modoPrueba
      ? `<div class="cuentas-prueba">
          <p>Cuentas de prueba rápidas ([PRUEBA]):</p>
          <div class="chips-prueba">
            <button type="button" class="btn btn-chico" data-email-prueba="alfa@prueba.nodenda.shop">Panadería (3 fotos)</button>
            <button type="button" class="btn btn-chico" data-email-prueba="beta@prueba.nodenda.shop">Indumentaria (5 fotos)</button>
            <button type="button" class="btn btn-chico" data-email-prueba="pro@prueba.nodenda.shop">Cerámica Pro (10 fotos)</button>
            <button type="button" class="btn btn-chico btn-menta" data-email-prueba="admin@nodenda.shop">Administradora</button>
          </div>
        </div>`
      : '';

    const formularioHtml =
      estadoApp.loginPaso === 'email'
        ? `<form id="form-login-email" novalidate>
            <div class="campo">
              <label for="login-email">Tu correo electrónico</label>
              <input id="login-email" name="email" type="email" autocomplete="email" required placeholder="tunegocio@ejemplo.com" value="${esc(estadoApp.loginEmail)}">
              <span class="ayuda-campo">Te mandamos un código de 6 números. Sin contraseñas.</span>
              <span id="login-error" class="error-campo" role="alert" hidden></span>
            </div>
            <button type="submit" class="btn btn-fucsia">Enviarme código →</button>
            ${cuentasPruebaHtml}
          </form>`
        : `<form id="form-login-codigo" novalidate>
            <div class="aviso-caja menta">
              Te pedimos el código para <strong>${esc(estadoApp.loginEmail)}</strong>.
            </div>
            ${
              estadoApp.loginCodigoPrueba
                ? `<div class="aviso-caja manteca">
                    <strong>Modo prueba:</strong> Tu código es <strong id="codigo-prueba-valor">${esc(estadoApp.loginCodigoPrueba)}</strong>
                    <button type="button" id="btn-usar-codigo" class="btn btn-chico btn-tinta">Usar código</button>
                  </div>`
                : ''
            }
            <div class="campo">
              <label for="login-codigo">Código de 6 números</label>
              <input id="login-codigo" name="codigo" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required placeholder="123456">
              <span id="login-error" class="error-campo" role="alert" hidden></span>
            </div>
            <div class="barra-herramientas">
              <button type="button" id="btn-volver-email" class="btn">Cambiar correo</button>
              <button type="submit" class="btn btn-fucsia">Entrar al panel →</button>
            </div>
          </form>`;

    raiz.innerHTML = `
      <section class="login-envoltura">
        <div class="login-intro">
          <span class="etiqueta-pildora"><i aria-hidden="true"></i> Panel de autogestión</span>
          <div class="node-icono-wrap">${nodeSvg()}</div>
          <h1>Tu catálogo, actualizado en un minuto.</h1>
          <p>Entrás con tu correo, cambiás precios, sumás productos o subís fotos nuevas y ves cómo queda en vivo antes de publicar.</p>
          <ul class="lista-beneficios">
            <li>Solo editás tus productos, precios y fotos</li>
            <li>El diseño de tu sitio queda siempre prolijo y protegido</li>
            <li>Podés volver a una publicación anterior cuando quieras</li>
          </ul>
        </div>
        <div class="tarjeta">
          <h2 class="titulo-login">Ingresar</h2>
          <p class="ayuda-campo">Usá el correo que registró Studio Nodenda para tu proyecto.</p>
          <br>
          ${formularioHtml}
        </div>
      </section>
    `;

    raiz.querySelectorAll('[data-email-prueba]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById('login-email');
        if (inp) {
          inp.value = btn.dataset.emailPrueba;
          inp.focus();
        }
      });
    });

    const formEmail = document.getElementById('form-login-email');
    if (formEmail) {
      formEmail.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('login-error');
        errEl.hidden = true;
        const email = document.getElementById('login-email').value.trim();
        try {
          const res = await api('/api/auth/solicitar-codigo', { method: 'POST', body: { email } });
          estadoApp.loginEmail = email;
          estadoApp.loginCodigoPrueba = res.codigo_prueba || null;
          estadoApp.loginPaso = 'codigo';
          render();
        } catch (err) {
          errEl.textContent = err.message;
          errEl.hidden = false;
        }
      });
    }

    const formCodigo = document.getElementById('form-login-codigo');
    if (formCodigo) {
      const btnUsar = document.getElementById('btn-usar-codigo');
      if (btnUsar) {
        btnUsar.addEventListener('click', () => {
          document.getElementById('login-codigo').value = estadoApp.loginCodigoPrueba || '';
          formCodigo.requestSubmit();
        });
      }
      document.getElementById('btn-volver-email').addEventListener('click', () => {
        estadoApp.loginPaso = 'email';
        estadoApp.loginCodigoPrueba = null;
        render();
      });
      formCodigo.addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('login-error');
        errEl.hidden = true;
        const codigo = document.getElementById('login-codigo').value.trim();
        try {
          const res = await api('/api/auth/verificar-codigo', {
            method: 'POST',
            body: { email: estadoApp.loginEmail, codigo }
          });
          estadoApp.autenticado = true;
          estadoApp.usuario = res.usuario;
          estadoApp.csrfToken = res.csrf_token;
          estadoApp.proyectos = res.proyectos || [];
          estadoApp.loginPaso = 'email';
          estadoApp.loginCodigoPrueba = null;
          if (res.usuario.es_admin) {
            await cargarAdmin();
          } else if (estadoApp.proyectos[0]) {
            await cargarEstadoProyecto(estadoApp.proyectos[0].id);
          } else {
            render();
          }
        } catch (err) {
          errEl.textContent = err.message;
          errEl.hidden = false;
        }
      });
    }
  }

  function renderAdmin() {
    renderBarraAcciones();
    const datos = estadoApp.adminDatos;
    if (!datos) {
      raiz.innerHTML = '<section class="cargando-inicial"><p>Cargando administración...</p></section>';
      return;
    }

    const proyectosHtml = (datos.proyectos || [])
      .map(
        (p) => `
      <article class="tarjeta" data-admin-proyecto="${esc(p.id)}">
        <div class="barra-herramientas">
          <div>
            <h2>${esc(p.nombre)}</h2>
            <p class="ayuda-campo">Plan: <strong>${esc(p.plan)}</strong> · ${p.productos_activos}/${p.limite_productos} productos · hasta ${p.limite_fotos} fotos/prod · proporción ${esc(p.proporcion_fotos)}</p>
            <p class="ayuda-campo">Sitio: <a href="${esc(p.direccion_sitio)}" target="_blank" rel="noopener">${esc(p.direccion_sitio)}</a> · Clave: <code>${esc(p.clave_publica)}</code></p>
            <p class="ayuda-campo">Correos: ${p.correos.length ? esc(p.correos.join(', ')) : 'Sin correos asignados'}</p>
          </div>
          <span class="chip-estado ${p.estado === 'activo' ? 'menta' : 'rosa'}">${p.estado === 'activo' ? 'Activo' : 'Pausado'}</span>
        </div>
        <div class="item-acciones">
          <button type="button" class="btn btn-fucsia btn-chico" data-soporte="${esc(p.id)}">Entrar en modo soporte</button>
          <button type="button" class="btn btn-chico" data-editar-proy="${esc(p.id)}">Configuración y sitio</button>
          <button type="button" class="btn btn-chico" data-correos-proy="${esc(p.id)}">Correos (${p.correos.length})</button>
          <button type="button" class="btn btn-chico" data-estado-proy="${esc(p.id)}" data-estado-actual="${esc(p.estado)}">${p.estado === 'activo' ? 'Pausar' : 'Activar'}</button>
          <a class="btn btn-chico" href="/api/proyectos/${esc(p.id)}/exportar?formato=csv">Exportar CSV</a>
          <a class="btn btn-chico" href="/api/proyectos/${esc(p.id)}/exportar?formato=json">Exportar JSON</a>
          <button type="button" class="btn btn-chico btn-peligro" data-borrar-proy="${esc(p.id)}">Borrar</button>
        </div>
      </article>
    `
      )
      .join('');

    const auditHtml = (datos.auditoria || [])
      .slice(0, 15)
      .map(
        (a) => `
      <div class="fila-tarjeta">
        <div>
          <strong>${esc(a.accion)}</strong> ${a.modo_soporte ? '<span class="chip-estado fucsia">Soporte</span>' : ''}
          <p class="ayuda-campo">${esc(a.usuario_email)} · ${esc(a.detalle)}</p>
        </div>
        <small class="ayuda-campo">${esc(fechaCorta(a.creado_en))}</small>
      </div>
    `
      )
      .join('');

    raiz.innerHTML = `
      <section class="panel-top">
        <div class="panel-top-info">
          <h1>Administración · Studio Nodenda</h1>
          <span class="badge-plan">${(datos.proyectos || []).length} proyecto(s)</span>
        </div>
        <div class="panel-top-controles">
          <button type="button" id="btn-nuevo-proyecto" class="btn btn-fucsia">+ Crear proyecto</button>
        </div>
      </section>
      <div class="espacio-trabajo">
        <section>
          ${
            estadoApp.almacenamiento === 'memoria_demo'
              ? '<div class="aviso-caja manteca"><strong>Modo demostración en memoria:</strong> Todavía no hay una base D1 vinculada en Cloudflare. Al vincular D1 y R2 en wrangler.toml, todo se guarda de forma permanente.</div>'
              : ''
          }
          <div class="lista-productos">
            ${proyectosHtml || '<p class="ayuda-campo">No hay proyectos creados.</p>'}
          </div>
        </section>
        <aside class="tarjeta">
          <h2>Registro de auditoría</h2>
          <p class="ayuda-campo">Últimos movimientos y accesos en modo soporte.</p>
          <br>
          <div class="lista-simple">
            ${auditHtml || '<p class="ayuda-campo">Todavía no hay registros.</p>'}
          </div>
        </aside>
      </div>
    `;

    document.getElementById('btn-nuevo-proyecto').addEventListener('click', () => abrirModalNuevoProyecto());

    raiz.querySelectorAll('[data-soporte]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.soporte;
        await api(`/api/admin/proyectos/${encodeURIComponent(pid)}/soporte`, { method: 'POST' });
        estadoApp.vistaAdmin = false;
        estadoApp.modoSoporte = true;
        await cargarEstadoProyecto(pid);
        mostrarToast('Entraste en modo soporte. Tus cambios quedan en la auditoría.');
      });
    });

    raiz.querySelectorAll('[data-editar-proy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = datos.proyectos.find((x) => x.id === btn.dataset.editarProy);
        if (p) abrirModalEditarProyecto(p);
      });
    });

    raiz.querySelectorAll('[data-correos-proy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = datos.proyectos.find((x) => x.id === btn.dataset.correosProy);
        if (p) abrirModalCorreosProyecto(p);
      });
    });

    raiz.querySelectorAll('[data-estado-proy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const pid = btn.dataset.estadoProy;
        const nuevo = btn.dataset.estadoActual === 'activo' ? 'pausado' : 'activo';
        await api(`/api/admin/proyectos/${encodeURIComponent(pid)}/estado`, {
          method: 'POST',
          body: { estado: nuevo }
        });
        await cargarAdmin();
        mostrarToast(`Proyecto ${nuevo === 'pausado' ? 'pausado' : 'activado'}.`);
      });
    });

    raiz.querySelectorAll('[data-borrar-proy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = datos.proyectos.find((x) => x.id === btn.dataset.borrarProy);
        if (!p) return;
        abrirModal(
          'Borrar proyecto',
          `<p>¿Seguro que querés borrar el proyecto <strong>${esc(p.nombre)}</strong>? Esta acción borra sus productos, categorías y fotos.</p>
           <div class="modal-acciones">
             <button type="button" class="btn" id="cancelar-borrar-proy">Cancelar</button>
             <button type="button" class="btn btn-peligro" id="confirmar-borrar-proy">Sí, borrar proyecto</button>
           </div>`,
          (cuerpo) => {
            cuerpo.querySelector('#cancelar-borrar-proy').addEventListener('click', cerrarModal);
            cuerpo.querySelector('#confirmar-borrar-proy').addEventListener('click', async () => {
              await api(`/api/admin/proyectos/${encodeURIComponent(p.id)}`, { method: 'DELETE' });
              cerrarModal();
              await cargarAdmin();
              mostrarToast('Proyecto eliminado.');
            });
          }
        );
      });
    });
  }

  function abrirModalNuevoProyecto() {
    abrirModal(
      'Crear proyecto de cliente',
      `<form id="form-crear-proy">
        <div class="campo">
          <label for="np-nombre">Nombre del negocio</label>
          <input id="np-nombre" name="nombre" required placeholder="Ej: Panadería El Trigal">
        </div>
        <div class="campo">
          <label for="np-plan">Plan</label>
          <select id="np-plan" name="plan">
            <option value="Catálogo Básico">Catálogo Básico (30 prod · 3 fotos)</option>
            <option value="Catálogo Completo">Catálogo Completo (100 prod · 5 fotos)</option>
            <option value="Catálogo Pro">Catálogo Pro (150 prod · 10 fotos)</option>
            <option value="Landing">Landing (30 prod · 3 fotos)</option>
            <option value="Profesional">Profesional (100 prod · 5 fotos)</option>
            <option value="Premium">Premium (150 prod · 10 fotos)</option>
          </select>
        </div>
        <div class="filtros-fila">
          <div class="campo">
            <label for="np-lim-prod">Límite de productos</label>
            <input id="np-lim-prod" name="limite_productos" type="number" inputmode="numeric" value="30" min="1" max="2000">
          </div>
          <div class="campo">
            <label for="np-lim-fotos">Fotos por producto</label>
            <input id="np-lim-fotos" name="limite_fotos" type="number" inputmode="numeric" value="3" min="1" max="20">
          </div>
        </div>
        <div class="campo">
          <label for="np-prop">Proporción de fotos del diseño</label>
          <select id="np-prop" name="proporcion_fotos">
            <option value="4:5">4:5 (vertical catálogo)</option>
            <option value="1:1">1:1 (cuadrada)</option>
            <option value="16:9">16:9 (horizontal)</option>
          </select>
        </div>
        <div class="campo">
          <label for="np-sitio">Dirección del sitio del cliente</label>
          <input id="np-sitio" name="direccion_sitio" required value="https://cliente.nodenda.shop">
        </div>
        <div class="campo">
          <label for="np-correos">Correo(s) autorizados (separados por coma)</label>
          <input id="np-correos" name="correos" required placeholder="dueno@negocio.com">
        </div>
        <div class="campo">
          <label for="np-cats">Categorías iniciales (separadas por coma)</label>
          <input id="np-cats" name="categorias_iniciales" value="Destacados, Novedades">
        </div>
        <span id="np-err" class="error-campo" role="alert" hidden></span>
        <div class="modal-acciones">
          <button type="button" class="btn" id="np-cancelar">Cancelar</button>
          <button type="submit" class="btn btn-fucsia">Crear proyecto</button>
        </div>
      </form>`,
      (cuerpo) => {
        const planesMap = {
          'Catálogo Básico': [30, 3],
          'Catálogo Completo': [100, 5],
          'Catálogo Pro': [150, 10],
          'Landing': [30, 3],
          'Profesional': [100, 5],
          'Premium': [150, 10]
        };
        cuerpo.querySelector('#np-plan').addEventListener('change', (e) => {
          const vals = planesMap[e.target.value];
          if (vals) {
            cuerpo.querySelector('#np-lim-prod').value = vals[0];
            cuerpo.querySelector('#np-lim-fotos').value = vals[1];
          }
        });
        cuerpo.querySelector('#np-cancelar').addEventListener('click', cerrarModal);
        cuerpo.querySelector('#form-crear-proy').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = cuerpo.querySelector('#np-err');
          errEl.hidden = true;
          const fd = new FormData(e.target);
          try {
            await api('/api/admin/proyectos', {
              method: 'POST',
              body: {
                nombre: fd.get('nombre'),
                plan: fd.get('plan'),
                limite_productos: Number(fd.get('limite_productos')),
                limite_fotos: Number(fd.get('limite_fotos')),
                proporcion_fotos: fd.get('proporcion_fotos'),
                direccion_sitio: fd.get('direccion_sitio'),
                correos: fd.get('correos'),
                categorias_iniciales: fd.get('categorias_iniciales')
              }
            });
            cerrarModal();
            await cargarAdmin();
            mostrarToast('Proyecto creado con éxito.');
          } catch (err) {
            errEl.textContent = err.message;
            errEl.hidden = false;
          }
        });
      }
    );
  }

  function abrirModalEditarProyecto(p) {
    abrirModal(
      `Configurar: ${p.nombre}`,
      `<form id="form-edit-proy">
        <div class="campo">
          <label for="ep-nombre">Nombre</label>
          <input id="ep-nombre" name="nombre" required value="${esc(p.nombre)}">
        </div>
        <div class="campo">
          <label for="ep-plan">Plan</label>
          <select id="ep-plan" name="plan">
            ${['Catálogo Básico', 'Catálogo Completo', 'Catálogo Pro', 'Landing', 'Profesional', 'Premium']
              .map((pl) => `<option value="${esc(pl)}" ${p.plan === pl ? 'selected' : ''}>${esc(pl)}</option>`)
              .join('')}
          </select>
        </div>
        <div class="filtros-fila">
          <div class="campo">
            <label for="ep-lim-prod">Límite de productos</label>
            <input id="ep-lim-prod" name="limite_productos" type="number" inputmode="numeric" value="${p.limite_productos}">
          </div>
          <div class="campo">
            <label for="ep-lim-fotos">Fotos por producto</label>
            <input id="ep-lim-fotos" name="limite_fotos" type="number" inputmode="numeric" value="${p.limite_fotos}">
          </div>
        </div>
        <div class="campo">
          <label for="ep-prop">Proporción de fotos</label>
          <select id="ep-prop" name="proporcion_fotos">
            ${['4:5', '1:1', '16:9']
              .map((pr) => `<option value="${pr}" ${p.proporcion_fotos === pr ? 'selected' : ''}>${pr}</option>`)
              .join('')}
          </select>
        </div>
        <div class="campo">
          <label for="ep-sitio">Dirección principal del sitio</label>
          <input id="ep-sitio" name="direccion_sitio" required value="${esc(p.direccion_sitio)}">
          <span class="ayuda-campo">Podés cambiar del subdominio .nodenda.shop a un dominio propio sin perder productos.</span>
        </div>
        <div class="campo">
          <label for="ep-extra">Direcciones adicionales permitidas (CORS y vista previa)</label>
          <input id="ep-extra" name="direcciones_extra" value="${esc(p.direcciones_extra || '')}">
        </div>
        <span id="ep-err" class="error-campo" role="alert" hidden></span>
        <div class="modal-acciones">
          <button type="button" class="btn" id="ep-cancelar">Cancelar</button>
          <button type="submit" class="btn btn-fucsia">Guardar cambios</button>
        </div>
      </form>`,
      (cuerpo) => {
        cuerpo.querySelector('#ep-cancelar').addEventListener('click', cerrarModal);
        cuerpo.querySelector('#form-edit-proy').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = cuerpo.querySelector('#ep-err');
          errEl.hidden = true;
          const fd = new FormData(e.target);
          try {
            await api(`/api/admin/proyectos/${encodeURIComponent(p.id)}`, {
              method: 'PUT',
              body: {
                nombre: fd.get('nombre'),
                plan: fd.get('plan'),
                limite_productos: Number(fd.get('limite_productos')),
                limite_fotos: Number(fd.get('limite_fotos')),
                proporcion_fotos: fd.get('proporcion_fotos'),
                direccion_sitio: fd.get('direccion_sitio'),
                direcciones_extra: fd.get('direcciones_extra')
              }
            });
            cerrarModal();
            await cargarAdmin();
            mostrarToast('Proyecto actualizado sin perder productos.');
          } catch (err) {
            errEl.textContent = err.message;
            errEl.hidden = false;
          }
        });
      }
    );
  }

  function abrirModalCorreosProyecto(p) {
    abrirModal(
      `Correos con acceso a ${p.nombre}`,
      `<div>
        <div class="lista-simple" id="lista-correos-proy">
          ${p.correos
            .map(
              (c) => `<div class="fila-tarjeta">
                <span>${esc(c)}</span>
                <button type="button" class="btn btn-chico btn-peligro" data-quitar-correo="${esc(c)}">Quitar</button>
              </div>`
            )
            .join('') || '<p class="ayuda-campo">Sin correos asignados.</p>'}
        </div>
        <br>
        <form id="form-sumar-correo">
          <div class="campo">
            <label for="sc-email">Agregar correo</label>
            <input id="sc-email" name="email" type="email" required placeholder="cliente@ejemplo.com">
          </div>
          <div class="campo">
            <label for="sc-nombre">Nombre (opcional, Ley 25.326)</label>
            <input id="sc-nombre" name="nombre" placeholder="Nombre de la persona">
          </div>
          <span id="sc-err" class="error-campo" role="alert" hidden></span>
          <div class="modal-acciones">
            <button type="button" class="btn" id="sc-cerrar">Cerrar</button>
            <button type="submit" class="btn btn-fucsia">Dar acceso</button>
          </div>
        </form>
      </div>`,
      (cuerpo) => {
        cuerpo.querySelector('#sc-cerrar').addEventListener('click', cerrarModal);
        cuerpo.querySelectorAll('[data-quitar-correo]').forEach((b) => {
          b.addEventListener('click', async () => {
            await api(
              `/api/admin/proyectos/${encodeURIComponent(p.id)}/usuarios/${encodeURIComponent(b.dataset.quitarCorreo)}`,
              { method: 'DELETE' }
            );
            cerrarModal();
            await cargarAdmin();
            mostrarToast('Correo quitado del proyecto.');
          });
        });
        cuerpo.querySelector('#form-sumar-correo').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = cuerpo.querySelector('#sc-err');
          errEl.hidden = true;
          const fd = new FormData(e.target);
          try {
            await api(`/api/admin/proyectos/${encodeURIComponent(p.id)}/usuarios`, {
              method: 'POST',
              body: { email: fd.get('email'), nombre: fd.get('nombre') }
            });
            cerrarModal();
            await cargarAdmin();
            mostrarToast('Acceso asignado.');
          } catch (err) {
            errEl.textContent = err.message;
            errEl.hidden = false;
          }
        });
      }
    );
  }

  function renderPanelCliente() {
    renderBarraAcciones();
    const est = estadoApp.estadoProyecto;
    if (!est) {
      raiz.innerHTML = `<section class="login-envoltura"><div class="aviso-caja rosa">No tenés ningún proyecto asignado todavía. Escribile a Studio Nodenda.</div></section>`;
      return;
    }
    const p = est.proyecto;
    const hayCambios = Boolean(est.cambios?.hay_cambios);

    const selectorProyectos =
      estadoApp.proyectos.length > 1
        ? `<select id="select-proyecto" aria-label="Cambiar proyecto">
            ${estadoApp.proyectos
              .map((pr) => `<option value="${esc(pr.id)}" ${pr.id === p.id ? 'selected' : ''}>${esc(pr.nombre)}</option>`)
              .join('')}
          </select>`
        : '';

    const bannerSoporte =
      estadoApp.usuario?.es_admin
        ? `<div class="banner-soporte">
            <span>Estás editando "${esc(p.nombre)}" en modo soporte (queda registrado en auditoría).</span>
            <button type="button" id="btn-salir-soporte" class="btn btn-chico">Volver a administración</button>
          </div>`
        : '';

    const bannerDemoMem =
      estadoApp.almacenamiento === 'memoria_demo'
        ? `<div class="aviso-caja manteca">Modo demostración en memoria (sin base D1 vinculada aún).</div>`
        : '';

    const iframeUrl = obtenerUrlIframe(p);
    const origenPermitido = iframeEsOrigenPermitido(p, iframeUrl);

    raiz.innerHTML = `
      <section class="panel-top">
        <div class="panel-top-info">
          <h1>${esc(p.nombre)}</h1>
          <span class="badge-plan">${esc(p.plan)} · ${est.productos.length}/${p.limite_productos} prod · hasta ${p.limite_fotos} fotos/prod</span>
          <span id="badge-guardado" class="badge-guardado">${esc(estadoApp.guardadoEstado)}</span>
        </div>
        <div class="panel-top-controles">
          ${selectorProyectos}
          <button type="button" id="btn-publicar-top" class="btn btn-fucsia">
            ${hayCambios ? `Publicar cambios (${est.cambios.total_cambios})` : 'Publicar cambios'}
          </button>
        </div>
      </section>
      ${bannerSoporte}

      <div class="switch-movil" role="tablist" aria-label="Cambiar entre editar y vista previa">
        <button type="button" id="movil-tab-editar" class="btn ${estadoApp.tabMovil === 'editar' ? 'activo' : ''}">Editar</button>
        <button type="button" id="movil-tab-preview" class="btn ${estadoApp.tabMovil === 'preview' ? 'activo' : ''}">Ver cómo queda</button>
      </div>

      <div class="espacio-trabajo">
        <section id="columna-editor" class="${estadoApp.tabMovil === 'editar' ? '' : 'oculto-en-movil'}">
          ${bannerDemoMem}
          ${
            hayCambios
              ? `<div class="aviso-caja menta barra-herramientas">
                  <span><strong>Borrador sin publicar:</strong> ${esc(est.cambios.resumen_texto)}.</span>
                  <button type="button" id="btn-publicar-banner" class="btn btn-chico btn-fucsia">Publicar cambios</button>
                </div>`
              : ''
          }
          <nav class="tabs-editor" aria-label="Secciones del editor">
            <button type="button" class="tab-btn ${estadoApp.tabEditor === 'productos' ? 'activo' : ''}" data-tab-ed="productos">Productos</button>
            <button type="button" class="tab-btn ${estadoApp.tabEditor === 'categorias' ? 'activo' : ''}" data-tab-ed="categorias">Categorías (${est.categorias.length})</button>
            <button type="button" class="tab-btn ${estadoApp.tabEditor === 'historial' ? 'activo' : ''}" data-tab-ed="historial">Publicaciones (${est.publicaciones.length})</button>
            <button type="button" class="tab-btn ${estadoApp.tabEditor === 'conectar' ? 'activo' : ''}" data-tab-ed="conectar">Conectar y ayuda</button>
          </nav>

          <div id="contenido-tab-editor"></div>
        </section>

        <aside id="columna-preview" class="preview-panel ${estadoApp.tabMovil === 'preview' ? '' : 'oculto-en-movil'}" aria-label="Vista previa en vivo de tu sitio">
          <div class="preview-barra">
            <span>Vista previa en vivo (${esc(p.direccion_sitio)})</span>
            <button type="button" id="btn-toggle-preview-size" class="btn btn-chico">${estadoApp.previewMovil ? 'Ver en tamaño PC' : 'Simular celular'}</button>
          </div>
          ${
            origenPermitido
              ? `<iframe id="iframe-preview" class="preview-marco ${estadoApp.previewMovil ? 'modo-movil' : ''}" title="Vista previa en vivo de ${esc(p.nombre)}" src="${esc(iframeUrl)}"></iframe>`
              : `<div class="aviso-caja rosa">La vista previa solo se habilita para las direcciones guardadas en el proyecto (${esc((p.origenes_permitidos || []).join(', '))}).</div>`
          }
        </aside>
      </div>
    `;

    const selProy = document.getElementById('select-proyecto');
    if (selProy) {
      selProy.addEventListener('change', (e) => cargarEstadoProyecto(e.target.value));
    }

    const btnSalirSoporte = document.getElementById('btn-salir-soporte');
    if (btnSalirSoporte) {
      btnSalirSoporte.addEventListener('click', async () => {
        await api('/api/admin/soporte/salir', { method: 'POST' });
        estadoApp.modoSoporte = false;
        await cargarAdmin();
      });
    }

    const bindPublicar = (id) => {
      const b = document.getElementById(id);
      if (b) b.addEventListener('click', () => abrirModalPublicar());
    };
    bindPublicar('btn-publicar-top');
    bindPublicar('btn-publicar-banner');

    document.getElementById('movil-tab-editar').addEventListener('click', () => {
      estadoApp.tabMovil = 'editar';
      render();
    });
    document.getElementById('movil-tab-preview').addEventListener('click', () => {
      estadoApp.tabMovil = 'preview';
      render();
      setTimeout(enviarVistaPrevia, 60);
    });
    document.getElementById('btn-toggle-preview-size').addEventListener('click', () => {
      estadoApp.previewMovil = !estadoApp.previewMovil;
      const iframe = document.getElementById('iframe-preview');
      if (iframe) iframe.className = `preview-marco ${estadoApp.previewMovil ? 'modo-movil' : ''}`;
      document.getElementById('btn-toggle-preview-size').textContent = estadoApp.previewMovil ? 'Ver en tamaño PC' : 'Simular celular';
    });

    raiz.querySelectorAll('[data-tab-ed]').forEach((b) => {
      b.addEventListener('click', () => {
        estadoApp.tabEditor = b.dataset.tabEd;
        estadoApp.editandoProd = null;
        renderContenidoEditor();
        raiz.querySelectorAll('[data-tab-ed]').forEach((x) => {
          x.classList.toggle('activo', x.dataset.tabEd === estadoApp.tabEditor);
        });
      });
    });

    renderContenidoEditor();
  }

  function renderContenidoEditor() {
    const cont = document.getElementById('contenido-tab-editor');
    if (!cont) return;
    if (estadoApp.tabEditor === 'productos') {
      if (estadoApp.editandoProd) {
        renderFormularioProducto(cont);
      } else if (estadoApp.mostrarPapelera) {
        renderPapelera(cont);
      } else {
        renderListaProductos(cont);
      }
    } else if (estadoApp.tabEditor === 'categorias') {
      renderCategorias(cont);
    } else if (estadoApp.tabEditor === 'historial') {
      renderHistorial(cont);
    } else if (estadoApp.tabEditor === 'conectar') {
      renderConectar(cont);
    }
  }

  function renderListaProductos(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    const limiteAlcanzado = est.productos.length >= p.limite_productos;
    const catMap = new Map(est.categorias.map((c) => [c.id, c.nombre]));

    const filtrados = est.productos.filter((prod) => {
      const okCat = estadoApp.filtroCategoria === 'todas' || prod.categoria_id === estadoApp.filtroCategoria;
      const q = estadoApp.busqueda.trim().toLowerCase();
      const okQ = !q || prod.nombre.toLowerCase().includes(q) || (prod.descripcion || '').toLowerCase().includes(q);
      return okCat && okQ;
    });

    const avisoLimite = limiteAlcanzado
      ? `<div class="aviso-caja manteca barra-herramientas">
          <span>Llegaste al límite de <strong>${p.limite_productos} productos</strong> de tu plan (${esc(p.plan)}).</span>
          <a class="btn btn-chico btn-verde" href="${esc(est.whatsapp_ampliacion)}" target="_blank" rel="noopener">Escribir a Studio Nodenda por WhatsApp</a>
        </div>`
      : '';

    const loteBanner = est.ultimo_lote_precios
      ? `<div class="aviso-caja menta barra-herramientas">
          <span>Último ajuste en lote: <strong>${est.ultimo_lote_precios.porcentaje > 0 ? '+' : ''}${est.ultimo_lote_precios.porcentaje}%</strong></span>
          <button type="button" id="btn-deshacer-lote" class="btn btn-chico">Deshacer ajuste</button>
        </div>`
      : '';

    const listaHtml =
      est.productos.length === 0
        ? `<div class="estado-vacio">
            <div class="node-icono-wrap">${nodeSvg()}</div>
            <div>
              <h2>¡Tu catálogo está listo!</h2>
              <p>Todavía no cargaste productos. Agregá el primero con foto y precio en menos de un minuto.</p>
              <br>
              <button type="button" id="btn-vacio-agregar" class="btn btn-fucsia">+ Agregá tu primer producto</button>
            </div>
          </div>`
        : filtrados.length === 0
          ? '<p class="ayuda-campo">No encontramos productos con ese filtro.</p>'
          : filtrados
              .map((prod, idx) => {
                const fotoPrincipal = prod.fotos && prod.fotos[0];
                const thumbHtml = fotoPrincipal
                  ? `<img src="${esc(fotoPrincipal.url_preview || fotoPrincipal.url)}" alt="${esc(prod.nombre)}">`
                  : '<span>Sin foto</span>';

                return `<article class="item-producto" data-prod-id="${esc(prod.id)}">
                  <div class="item-prod-top">
                    <div class="item-thumb">${thumbHtml}</div>
                    <div class="item-info">
                      <h3>${esc(prod.nombre)}</h3>
                      <div class="item-precio-fila">
                        <span>${pesos(prod.precio)}</span>
                        ${prod.precio_anterior ? `<s>${pesos(prod.precio_anterior)}</s>` : ''}
                      </div>
                      <div class="item-meta">
                        <span class="chip-estado">${esc(catMap.get(prod.categoria_id) || 'Sin categoría')}</span>
                        <span class="chip-estado">${(prod.fotos || []).length} de ${p.limite_fotos} fotos</span>
                        <span class="chip-estado ${prod.disponible ? 'menta' : 'rosa'}">${prod.disponible ? 'Disponible' : 'Sin stock'}</span>
                        ${!prod.visible ? '<span class="chip-estado">Oculto</span>' : ''}
                        ${prod.destacado ? '<span class="chip-estado fucsia">Destacado</span>' : ''}
                      </div>
                    </div>
                  </div>
                  <div class="item-acciones">
                    <button type="button" class="btn btn-chico btn-tinta" data-editar-prod="${esc(prod.id)}">Editar</button>
                    <button type="button" class="btn btn-chico" data-toggle-stock="${esc(prod.id)}">${prod.disponible ? 'Marcar sin stock' : 'Marcar disponible'}</button>
                    <button type="button" class="btn btn-chico" data-toggle-visible="${esc(prod.id)}">${prod.visible ? 'Ocultar' : 'Mostrar'}</button>
                    <button type="button" class="btn btn-chico" data-duplicar-prod="${esc(prod.id)}" ${limiteAlcanzado ? 'disabled' : ''}>Duplicar</button>
                    <button type="button" class="btn-icono" aria-label="Subir orden de ${esc(prod.nombre)}" data-subir-prod="${esc(prod.id)}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                    <button type="button" class="btn-icono" aria-label="Bajar orden de ${esc(prod.nombre)}" data-bajar-prod="${esc(prod.id)}" ${idx === filtrados.length - 1 ? 'disabled' : ''}>↓</button>
                    <button type="button" class="btn btn-chico btn-peligro" data-borrar-prod="${esc(prod.id)}">Borrar</button>
                  </div>
                </article>`;
              })
              .join('');

    cont.innerHTML = `
      <div class="barra-herramientas">
        <span class="medidor-plan">${est.productos.length} de ${p.limite_productos} productos</span>
        <div class="barra-acciones">
          <button type="button" id="btn-precios-lote" class="btn btn-chico">Ajustar precios en %</button>
          <button type="button" id="btn-ver-papelera" class="btn btn-chico">Papelera (${est.papelera.length})</button>
          <button type="button" id="btn-agregar-producto" class="btn btn-fucsia" ${limiteAlcanzado ? 'disabled' : ''}>+ Agregá un producto</button>
        </div>
      </div>
      ${avisoLimite}
      ${loteBanner}
      <div class="filtros-fila">
        <label class="saltar" for="buscar-prod">Buscar productos</label>
        <input id="buscar-prod" type="search" placeholder="Buscar por nombre o descripción..." value="${esc(estadoApp.busqueda)}">
        <select id="filtrar-cat" aria-label="Filtrar por categoría">
          <option value="todas">Todas las categorías</option>
          ${est.categorias
            .map((c) => `<option value="${esc(c.id)}" ${estadoApp.filtroCategoria === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`)
            .join('')}
        </select>
      </div>
      <div class="lista-productos">${listaHtml}</div>
    `;

    const abrirNuevo = () => {
      estadoApp.editandoProd = {
        esNuevo: true,
        fotosPendientes: [],
        prod: {
          categoria_id: est.categorias[0]?.id || '',
          nombre: '',
          descripcion: '',
          precio: '',
          precio_anterior: '',
          talles: [],
          colores: [],
          disponible: true,
          visible: true,
          destacado: false,
          fotos: []
        }
      };
      renderContenidoEditor();
    };

    const btnAgregar = document.getElementById('btn-agregar-producto');
    if (btnAgregar) btnAgregar.addEventListener('click', abrirNuevo);
    const btnVacio = document.getElementById('btn-vacio-agregar');
    if (btnVacio) btnVacio.addEventListener('click', abrirNuevo);

    document.getElementById('btn-precios-lote').addEventListener('click', () => abrirModalPreciosLote());
    document.getElementById('btn-ver-papelera').addEventListener('click', () => {
      estadoApp.mostrarPapelera = true;
      renderContenidoEditor();
    });

    const btnDeshacer = document.getElementById('btn-deshacer-lote');
    if (btnDeshacer) {
      btnDeshacer.addEventListener('click', async () => {
        await api(`/api/proyectos/${encodeURIComponent(p.id)}/precios-lote/deshacer`, { method: 'POST' });
        await cargarEstadoProyecto(p.id);
        mostrarToast('Volvimos a los precios anteriores.');
      });
    }

    document.getElementById('buscar-prod').addEventListener('input', (e) => {
      estadoApp.busqueda = e.target.value;
      renderListaProductos(cont);
      const inp = document.getElementById('buscar-prod');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });
    document.getElementById('filtrar-cat').addEventListener('change', (e) => {
      estadoApp.filtroCategoria = e.target.value;
      renderListaProductos(cont);
    });

    cont.querySelectorAll('[data-editar-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = est.productos.find((x) => x.id === btn.dataset.editarProd);
        if (!prod) return;
        estadoApp.editandoProd = { esNuevo: false, prod: JSON.parse(JSON.stringify(prod)), fotosPendientes: [] };
        renderContenidoEditor();
      });
    });

    cont.querySelectorAll('[data-toggle-stock]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = est.productos.find((x) => x.id === btn.dataset.toggleStock);
        if (!prod) return;
        await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}`, {
          method: 'PUT',
          body: { disponible: !prod.disponible }
        });
        await cargarEstadoProyecto(p.id);
        mostrarToast('Guardado en borrador.');
      });
    });

    cont.querySelectorAll('[data-toggle-visible]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = est.productos.find((x) => x.id === btn.dataset.toggleVisible);
        if (!prod) return;
        await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}`, {
          method: 'PUT',
          body: { visible: !prod.visible }
        });
        await cargarEstadoProyecto(p.id);
        mostrarToast('Guardado en borrador.');
      });
    });

    cont.querySelectorAll('[data-duplicar-prod]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(btn.dataset.duplicarProd)}/duplicar`, {
            method: 'POST'
          });
          await cargarEstadoProyecto(p.id);
          mostrarToast('Producto duplicado.');
        } catch (err) {
          mostrarToast(err.message, true);
        }
      });
    });

    const moverOrden = async (prodId, delta) => {
      const ids = est.productos.map((x) => x.id);
      const pos = ids.indexOf(prodId);
      const dest = pos + delta;
      if (pos < 0 || dest < 0 || dest >= ids.length) return;
      [ids[pos], ids[dest]] = [ids[dest], ids[pos]];
      await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/reordenar`, { method: 'POST', body: { ids } });
      await cargarEstadoProyecto(p.id);
    };
    cont.querySelectorAll('[data-subir-prod]').forEach((b) => b.addEventListener('click', () => moverOrden(b.dataset.subirProd, -1)));
    cont.querySelectorAll('[data-bajar-prod]').forEach((b) => b.addEventListener('click', () => moverOrden(b.dataset.bajarProd, 1)));

    cont.querySelectorAll('[data-borrar-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = est.productos.find((x) => x.id === btn.dataset.borrarProd);
        if (!prod) return;
        abrirModal(
          'Mandar a papelera',
          `<p>¿Seguro que querés borrar <strong>${esc(prod.nombre)}</strong>? Queda guardado en la papelera por 30 días por si te arrepentís.</p>
           <div class="modal-acciones">
             <button type="button" class="btn" id="cancelar-borrar-prod">Cancelar</button>
             <button type="button" class="btn btn-peligro" id="confirmar-borrar-prod">Sí, borrar</button>
           </div>`,
          (cuerpo) => {
            cuerpo.querySelector('#cancelar-borrar-prod').addEventListener('click', cerrarModal);
            cuerpo.querySelector('#confirmar-borrar-prod').addEventListener('click', async () => {
              await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}`, {
                method: 'DELETE'
              });
              cerrarModal();
              await cargarEstadoProyecto(p.id);
              mostrarToast('Producto movido a la papelera.');
            });
          }
        );
      });
    });
  }

  function renderFormularioProducto(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    const edit = estadoApp.editandoProd;
    const prod = edit.prod;
    const fotosActuales = (prod.fotos || []).length + (edit.fotosPendientes || []).length;
    const topeFotos = p.limite_fotos;
    const fotosLlenas = fotosActuales >= topeFotos;

    const fotosCardsExistentes = (prod.fotos || [])
      .map(
        (f, i) => `
      <div class="foto-card" data-foto-id="${esc(f.id)}">
        ${i === 0 ? '<span class="foto-principal-tag">Principal</span>' : `<span class="ayuda-campo">Foto ${i + 1}</span>`}
        <img src="${esc(f.url_preview || f.url)}" alt="Foto ${i + 1} de ${esc(prod.nombre || 'producto')}">
        <div class="foto-card-acciones">
          <button type="button" class="btn" data-foto-izq="${esc(f.id)}" ${i === 0 ? 'disabled' : ''}>←</button>
          <button type="button" class="btn" data-foto-der="${esc(f.id)}" ${i === prod.fotos.length - 1 ? 'disabled' : ''}>→</button>
          <button type="button" class="btn" data-foto-reemplazar="${esc(f.id)}">Cambiar</button>
          <button type="button" class="btn btn-peligro" data-foto-borrar="${esc(f.id)}">Borrar</button>
        </div>
      </div>`
      )
      .join('');

    const fotosCardsPendientes = (edit.fotosPendientes || [])
      .map(
        (fp, i) => `
      <div class="foto-card">
        ${i === 0 && (prod.fotos || []).length === 0 ? '<span class="foto-principal-tag">Principal</span>' : ''}
        <img src="${esc(fp.dataUrl)}" alt="Foto nueva ${i + 1}">
        <button type="button" class="btn btn-peligro" data-quitar-pendiente="${i}">Quitar</button>
      </div>`
      )
      .join('');

    cont.innerHTML = `
      <div class="tarjeta">
        <div class="barra-herramientas">
          <h2>${edit.esNuevo ? 'Agregá un producto' : `Editando: ${esc(prod.nombre)}`}</h2>
          <button type="button" id="btn-volver-lista" class="btn btn-chico">← Volver</button>
        </div>

        <form id="form-producto" novalidate>
          <div class="campo">
            <label for="prod-nombre">Nombre del producto *</label>
            <input id="prod-nombre" name="nombre" required maxlength="120" value="${esc(prod.nombre || '')}" placeholder="Ej: Pan de campo integral">
          </div>

          <div class="campo">
            <label for="prod-desc">Descripción corta</label>
            <textarea id="prod-desc" name="descripcion" maxlength="400" placeholder="Contá brevemente qué tiene o de qué material es...">${esc(prod.descripcion || '')}</textarea>
          </div>

          <div class="filtros-fila">
            <div class="campo">
              <label for="prod-precio">Precio en pesos *</label>
              <input id="prod-precio" name="precio" type="number" inputmode="numeric" required min="0" step="1" value="${prod.precio !== '' && prod.precio != null ? esc(prod.precio) : ''}" placeholder="12500">
              <span class="ayuda-campo" id="hint-precio">${prod.precio ? 'Se ve como ' + pesos(prod.precio) : 'Escribí solo números, sin puntos (ej: 12500)'}</span>
            </div>
            <div class="campo">
              <label for="prod-precio-ant">Precio anterior (opcional)</label>
              <input id="prod-precio-ant" name="precio_anterior" type="number" inputmode="numeric" min="0" step="1" value="${prod.precio_anterior != null && prod.precio_anterior !== '' ? esc(prod.precio_anterior) : ''}" placeholder="15000">
              <span class="ayuda-campo">Si es mayor al precio actual, sale tachado.</span>
            </div>
          </div>

          <div class="campo">
            <label for="prod-cat">Categoría</label>
            <select id="prod-cat" name="categoria_id">
              ${est.categorias
                .map((c) => `<option value="${esc(c.id)}" ${prod.categoria_id === c.id ? 'selected' : ''}>${esc(c.nombre)}</option>`)
                .join('')}
            </select>
          </div>

          <div class="filtros-fila">
            <div class="campo">
              <label for="prod-talles">Talles o tamaños (separados por coma)</label>
              <input id="prod-talles" name="talles" value="${esc((prod.talles || []).join(', '))}" placeholder="S, M, L">
            </div>
            <div class="campo">
              <label for="prod-colores">Colores o sabores (separados por coma)</label>
              <input id="prod-colores" name="colores" value="${esc((prod.colores || []).join(', '))}" placeholder="Negro, Crudo">
            </div>
          </div>

          <div class="checks-fila">
            <label class="check-item"><input type="checkbox" name="disponible" ${prod.disponible !== false ? 'checked' : ''}> Disponible</label>
            <label class="check-item"><input type="checkbox" name="visible" ${prod.visible !== false ? 'checked' : ''}> Visible en el sitio</label>
            <label class="check-item"><input type="checkbox" name="destacado" ${prod.destacado ? 'checked' : ''}> Destacado</label>
          </div>

          <div class="fotos-caja">
            <div class="fotos-cabecera">
              <div>
                <strong>Fotos del producto: <span id="contador-fotos">${fotosActuales} de ${topeFotos} fotos</span></strong>
                <p class="ayuda-campo">Se recortan a ${esc(p.proporcion_fotos)} y se optimizan a WebP (máx. 8 MB). La primera es la principal.</p>
              </div>
              <label class="btn btn-chico ${fotosLlenas ? '' : 'btn-menta'}" for="input-subir-foto">
                ${fotosLlenas ? 'Límite alcanzado' : '+ Subir foto'}
              </label>
              <input id="input-subir-foto" type="file" accept="image/*" hidden ${fotosLlenas ? 'disabled' : ''}>
              <input id="input-reemplazar-foto" type="file" accept="image/*" hidden>
            </div>
            ${
              fotosLlenas
                ? `<div class="aviso-caja manteca">Ya usaste las ${topeFotos} fotos de tu plan. <a href="${esc(est.whatsapp_ampliacion)}" target="_blank" rel="noopener">Escribinos por WhatsApp</a> para ampliar el límite.</div>`
                : ''
            }
            <span id="foto-error" class="error-campo" role="alert" hidden></span>
            <div class="fotos-grilla">${fotosCardsExistentes}${fotosCardsPendientes}</div>
          </div>

          <span id="prod-error" class="error-campo" role="alert" hidden></span>
          <div class="barra-herramientas">
            <button type="button" id="btn-cancelar-prod" class="btn">Cancelar</button>
            <button type="submit" class="btn btn-fucsia">${edit.esNuevo ? 'Guardar producto' : 'Guardar cambios'}</button>
          </div>
        </form>
      </div>
    `;

    const volver = () => {
      clearTimeout(estadoApp.timerAutoGuardado);
      estadoApp.hayCambiosSinGuardarForm = false;
      estadoApp.editandoProd = null;
      renderContenidoEditor();
      setTimeout(enviarVistaPrevia, 40);
    };
    document.getElementById('btn-volver-lista').addEventListener('click', volver);
    document.getElementById('btn-cancelar-prod').addEventListener('click', volver);

    const formEl = document.getElementById('form-producto');
    const actualizarBadge = (texto) => {
      estadoApp.guardadoEstado = texto;
      const el = document.getElementById('badge-guardado');
      if (el) el.textContent = texto;
    };

    const leerCamposForm = () => {
      const fd = new FormData(formEl);
      return {
        nombre: String(fd.get('nombre') || ''),
        descripcion: String(fd.get('descripcion') || ''),
        precio: fd.get('precio') === '' ? '' : Number(fd.get('precio')),
        precio_anterior: fd.get('precio_anterior') === '' ? null : Number(fd.get('precio_anterior')),
        categoria_id: String(fd.get('categoria_id') || ''),
        talles: String(fd.get('talles') || '').split(',').map((s) => s.trim()).filter(Boolean),
        colores: String(fd.get('colores') || '').split(',').map((s) => s.trim()).filter(Boolean),
        disponible: formEl.querySelector('[name="disponible"]').checked,
        visible: formEl.querySelector('[name="visible"]').checked,
        destacado: formEl.querySelector('[name="destacado"]').checked
      };
    };

    const onCambioCampo = () => {
      estadoApp.hayCambiosSinGuardarForm = true;
      const valPrecio = document.getElementById('prod-precio').value;
      document.getElementById('hint-precio').textContent = valPrecio ? 'Se ve como ' + pesos(valPrecio) : 'Escribí solo números, sin puntos';
      enviarVistaPrevia();

      if (!edit.esNuevo) {
        actualizarBadge('Guardando...');
        clearTimeout(estadoApp.timerAutoGuardado);
        estadoApp.timerAutoGuardado = setTimeout(async () => {
          const datos = leerCamposForm();
          if (!datos.nombre.trim() || datos.precio === '' || Number.isNaN(datos.precio)) return;
          try {
            await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}`, {
              method: 'PUT',
              body: datos
            });
            estadoApp.hayCambiosSinGuardarForm = false;
            actualizarBadge('Guardado');
            // Actualizar copia local silenciosamente sin destruir el foco del formulario
            const nuevoEst = await api(`/api/proyectos/${encodeURIComponent(p.id)}/estado`);
            estadoApp.estadoProyecto = nuevoEst;
          } catch (err) {
            const errEl = document.getElementById('prod-error');
            if (errEl) {
              errEl.textContent = err.message;
              errEl.hidden = false;
            }
          }
        }, 500);
      }
    };

    formEl.addEventListener('input', onCambioCampo);
    formEl.addEventListener('change', onCambioCampo);

    formEl.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearTimeout(estadoApp.timerAutoGuardado);
      const errEl = document.getElementById('prod-error');
      errEl.hidden = true;
      const datos = leerCamposForm();
      if (!datos.nombre.trim()) {
        errEl.textContent = 'Escribí el nombre del producto.';
        errEl.hidden = false;
        return;
      }
      if (datos.precio === '' || Number.isNaN(datos.precio) || datos.precio < 0) {
        errEl.textContent = 'Ingresá un precio válido en pesos.';
        errEl.hidden = false;
        return;
      }
      try {
        if (edit.esNuevo) {
          const creado = await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos`, {
            method: 'POST',
            body: datos
          });
          for (const fp of edit.fotosPendientes) {
            const fdFoto = new FormData();
            fdFoto.append('archivo', fp.blob, 'foto.webp');
            fdFoto.append('ancho', String(fp.ancho));
            fdFoto.append('alto', String(fp.alto));
            await api(
              `/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(creado.producto.id)}/fotos`,
              { method: 'POST', body: fdFoto }
            );
          }
          mostrarToast('Producto agregado al borrador.');
        } else {
          await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}`, {
            method: 'PUT',
            body: datos
          });
          mostrarToast('Cambios guardados.');
        }
        estadoApp.hayCambiosSinGuardarForm = false;
        estadoApp.editandoProd = null;
        await cargarEstadoProyecto(p.id);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });

    // Subir nueva foto
    const inpSubir = document.getElementById('input-subir-foto');
    inpSubir.addEventListener('change', async (e) => {
      const archivo = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!archivo) return;
      const errFoto = document.getElementById('foto-error');
      errFoto.hidden = true;
      try {
        const proc = await procesarFotoEnCanvas(archivo, p.proporcion_fotos);
        if (edit.esNuevo) {
          if (fotosActuales >= p.limite_fotos) {
            throw new Error(`Llegaste al límite de ${p.limite_fotos} fotos de tu plan.`);
          }
          const dataUrl = await new Promise((resolve) => {
            const r = new FileReader();
            r.onload = () => resolve(r.result);
            r.readAsDataURL(proc.blob);
          });
          edit.fotosPendientes.push({ blob: proc.blob, ancho: proc.ancho, alto: proc.alto, dataUrl });
          // Conservar lo escrito en el form
          Object.assign(edit.prod, leerCamposForm());
          renderFormularioProducto(cont);
          enviarVistaPrevia();
        } else {
          const fdFoto = new FormData();
          fdFoto.append('archivo', proc.blob, 'foto.webp');
          fdFoto.append('ancho', String(proc.ancho));
          fdFoto.append('alto', String(proc.alto));
          const res = await api(
            `/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}/fotos`,
            { method: 'POST', body: fdFoto }
          );
          edit.prod.fotos.push(res.foto);
          Object.assign(edit.prod, leerCamposForm());
          estadoApp.estadoProyecto = await api(`/api/proyectos/${encodeURIComponent(p.id)}/estado`);
          renderFormularioProducto(cont);
          enviarVistaPrevia();
          mostrarToast('Foto optimizada y guardada.');
        }
      } catch (err) {
        errFoto.textContent = err.message;
        errFoto.hidden = false;
      }
    });

    // Reemplazar foto existente
    let fotoAReemplazar = null;
    const inpReemplazar = document.getElementById('input-reemplazar-foto');
    cont.querySelectorAll('[data-foto-reemplazar]').forEach((b) => {
      b.addEventListener('click', () => {
        fotoAReemplazar = b.dataset.fotoReemplazar;
        inpReemplazar.click();
      });
    });
    inpReemplazar.addEventListener('change', async (e) => {
      const archivo = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!archivo || !fotoAReemplazar) return;
      const errFoto = document.getElementById('foto-error');
      errFoto.hidden = true;
      try {
        const proc = await procesarFotoEnCanvas(archivo, p.proporcion_fotos);
        const fdFoto = new FormData();
        fdFoto.append('archivo', proc.blob, 'foto.webp');
        fdFoto.append('ancho', String(proc.ancho));
        fdFoto.append('alto', String(proc.alto));
        fdFoto.append('reemplazar_foto_id', fotoAReemplazar);
        const res = await api(
          `/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}/fotos`,
          { method: 'POST', body: fdFoto }
        );
        const idx = edit.prod.fotos.findIndex((f) => f.id === fotoAReemplazar);
        if (idx >= 0) edit.prod.fotos[idx] = res.foto;
        Object.assign(edit.prod, leerCamposForm());
        estadoApp.estadoProyecto = await api(`/api/proyectos/${encodeURIComponent(p.id)}/estado`);
        renderFormularioProducto(cont);
        enviarVistaPrevia();
        mostrarToast('Foto reemplazada en el borrador.');
      } catch (err) {
        errFoto.textContent = err.message;
        errFoto.hidden = false;
      }
    });

    cont.querySelectorAll('[data-quitar-pendiente]').forEach((b) => {
      b.addEventListener('click', () => {
        edit.fotosPendientes.splice(Number(b.dataset.quitarPendiente), 1);
        Object.assign(edit.prod, leerCamposForm());
        renderFormularioProducto(cont);
        enviarVistaPrevia();
      });
    });

    const moverFoto = async (fotoId, delta) => {
      const ids = edit.prod.fotos.map((f) => f.id);
      const pos = ids.indexOf(fotoId);
      const dest = pos + delta;
      if (pos < 0 || dest < 0 || dest >= ids.length) return;
      [ids[pos], ids[dest]] = [ids[dest], ids[pos]];
      const res = await api(
        `/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}/fotos/reordenar`,
        { method: 'POST', body: { ids } }
      );
      edit.prod.fotos = res.fotos;
      estadoApp.estadoProyecto = await api(`/api/proyectos/${encodeURIComponent(p.id)}/estado`);
      const actProd = estadoApp.estadoProyecto.productos.find((x) => x.id === prod.id);
      if (actProd) edit.prod.fotos = actProd.fotos;
      Object.assign(edit.prod, leerCamposForm());
      renderFormularioProducto(cont);
      enviarVistaPrevia();
    };
    cont.querySelectorAll('[data-foto-izq]').forEach((b) => b.addEventListener('click', () => moverFoto(b.dataset.fotoIzq, -1)));
    cont.querySelectorAll('[data-foto-der]').forEach((b) => b.addEventListener('click', () => moverFoto(b.dataset.fotoDer, 1)));

    cont.querySelectorAll('[data-foto-borrar]').forEach((b) => {
      b.addEventListener('click', async () => {
        const fid = b.dataset.fotoBorrar;
        await api(
          `/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(prod.id)}/fotos/${encodeURIComponent(fid)}`,
          { method: 'DELETE' }
        );
        edit.prod.fotos = edit.prod.fotos.filter((f) => f.id !== fid);
        estadoApp.estadoProyecto = await api(`/api/proyectos/${encodeURIComponent(p.id)}/estado`);
        Object.assign(edit.prod, leerCamposForm());
        renderFormularioProducto(cont);
        enviarVistaPrevia();
        mostrarToast('Foto quitada. Se elimina del servidor al publicar.');
      });
    });
  }

  function renderPapelera(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    cont.innerHTML = `
      <div class="tarjeta">
        <div class="barra-herramientas">
          <div>
            <h2>Papelera (30 días)</h2>
            <p class="ayuda-campo">Los productos borrados se guardan 30 días antes de eliminarse para siempre.</p>
          </div>
          <button type="button" id="btn-cerrar-papelera" class="btn btn-chico">← Volver a productos</button>
        </div>
        <br>
        <div class="lista-simple">
          ${
            est.papelera
              .map(
                (prod) => `
            <div class="fila-tarjeta">
              <div>
                <strong>${esc(prod.nombre)}</strong>
                <p class="ayuda-campo">${pesos(prod.precio)} · Borrado el ${esc(fechaCorta(prod.eliminado_en))}</p>
              </div>
              <div class="barra-acciones">
                <button type="button" class="btn btn-chico btn-menta" data-restaurar-prod="${esc(prod.id)}">Restaurar</button>
                <button type="button" class="btn btn-chico btn-peligro" data-definitivo-prod="${esc(prod.id)}">Borrar ya</button>
              </div>
            </div>`
              )
              .join('') || '<p class="ayuda-campo">La papelera está vacía.</p>'
          }
        </div>
      </div>
    `;
    document.getElementById('btn-cerrar-papelera').addEventListener('click', () => {
      estadoApp.mostrarPapelera = false;
      renderContenidoEditor();
    });
    cont.querySelectorAll('[data-restaurar-prod]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(b.dataset.restaurarProd)}/restaurar`, {
            method: 'POST'
          });
          await cargarEstadoProyecto(p.id);
          mostrarToast('Producto restaurado.');
        } catch (err) {
          mostrarToast(err.message, true);
        }
      });
    });
    cont.querySelectorAll('[data-definitivo-prod]').forEach((b) => {
      b.addEventListener('click', async () => {
        await api(`/api/proyectos/${encodeURIComponent(p.id)}/productos/${encodeURIComponent(b.dataset.definitivoProd)}/definitivo`, {
          method: 'DELETE'
        });
        await cargarEstadoProyecto(p.id);
        mostrarToast('Producto borrado definitivamente.');
      });
    });
  }

  function renderCategorias(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    const conteo = new Map();
    for (const prod of est.productos) {
      conteo.set(prod.categoria_id, (conteo.get(prod.categoria_id) || 0) + 1);
    }

    cont.innerHTML = `
      <div class="tarjeta">
        <h2>Categorías</h2>
        <p class="ayuda-campo">Ordenalas, renombralas o creá nuevas para organizar tu catálogo.</p>
        <br>
        <form id="form-nueva-cat" class="filtros-fila">
          <input id="nueva-cat-nombre" name="nombre" required maxlength="80" placeholder="Nombre de la categoría nueva">
          <button type="submit" class="btn btn-fucsia">+ Crear categoría</button>
        </form>
        <span id="cat-error" class="error-campo" role="alert" hidden></span>
        <div class="lista-simple">
          ${est.categorias
            .map(
              (c, idx) => `
            <div class="fila-tarjeta">
              <div>
                <strong>${esc(c.nombre)}</strong>
                <p class="ayuda-campo">${conteo.get(c.id) || 0} producto(s)</p>
              </div>
              <div class="barra-acciones">
                <button type="button" class="btn-icono" aria-label="Subir categoría" data-cat-subir="${esc(c.id)}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="btn-icono" aria-label="Bajar categoría" data-cat-bajar="${esc(c.id)}" ${idx === est.categorias.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="btn btn-chico" data-cat-renombrar="${esc(c.id)}">Renombrar</button>
                <button type="button" class="btn btn-chico btn-peligro" data-cat-borrar="${esc(c.id)}">Borrar</button>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    document.getElementById('form-nueva-cat').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('cat-error');
      errEl.hidden = true;
      const nombre = document.getElementById('nueva-cat-nombre').value.trim();
      try {
        await api(`/api/proyectos/${encodeURIComponent(p.id)}/categorias`, { method: 'POST', body: { nombre } });
        await cargarEstadoProyecto(p.id);
        mostrarToast('Categoría creada.');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });

    const moverCat = async (cid, delta) => {
      const ids = est.categorias.map((c) => c.id);
      const pos = ids.indexOf(cid);
      const dest = pos + delta;
      if (pos < 0 || dest < 0 || dest >= ids.length) return;
      [ids[pos], ids[dest]] = [ids[dest], ids[pos]];
      await api(`/api/proyectos/${encodeURIComponent(p.id)}/categorias/reordenar`, { method: 'POST', body: { ids } });
      await cargarEstadoProyecto(p.id);
    };
    cont.querySelectorAll('[data-cat-subir]').forEach((b) => b.addEventListener('click', () => moverCat(b.dataset.catSubir, -1)));
    cont.querySelectorAll('[data-cat-bajar]').forEach((b) => b.addEventListener('click', () => moverCat(b.dataset.catBajar, 1)));

    cont.querySelectorAll('[data-cat-renombrar]').forEach((b) => {
      b.addEventListener('click', () => {
        const cat = est.categorias.find((x) => x.id === b.dataset.catRenombrar);
        if (!cat) return;
        abrirModal(
          'Renombrar categoría',
          `<form id="form-renombrar-cat">
            <div class="campo">
              <label for="rc-nombre">Nuevo nombre</label>
              <input id="rc-nombre" required maxlength="80" value="${esc(cat.nombre)}">
            </div>
            <span id="rc-err" class="error-campo" role="alert" hidden></span>
            <div class="modal-acciones">
              <button type="button" class="btn" id="rc-cancelar">Cancelar</button>
              <button type="submit" class="btn btn-fucsia">Guardar</button>
            </div>
          </form>`,
          (cuerpo) => {
            cuerpo.querySelector('#rc-cancelar').addEventListener('click', cerrarModal);
            cuerpo.querySelector('#form-renombrar-cat').addEventListener('submit', async (e) => {
              e.preventDefault();
              try {
                await api(`/api/proyectos/${encodeURIComponent(p.id)}/categorias/${encodeURIComponent(cat.id)}`, {
                  method: 'PUT',
                  body: { nombre: cuerpo.querySelector('#rc-nombre').value }
                });
                cerrarModal();
                await cargarEstadoProyecto(p.id);
                mostrarToast('Categoría actualizada.');
              } catch (err) {
                const errEl = cuerpo.querySelector('#rc-err');
                errEl.textContent = err.message;
                errEl.hidden = false;
              }
            });
          }
        );
      });
    });

    cont.querySelectorAll('[data-cat-borrar]').forEach((b) => {
      b.addEventListener('click', () => {
        const cat = est.categorias.find((x) => x.id === b.dataset.catBorrar);
        if (!cat) return;
        const otras = est.categorias.filter((x) => x.id !== cat.id);
        const cant = conteo.get(cat.id) || 0;
        if (cant > 0 && otras.length === 0) {
          mostrarToast('Creá otra categoría antes de borrar la única que tiene productos.', true);
          return;
        }
        abrirModal(
          `Borrar "${cat.nombre}"`,
          cant > 0
            ? `<form id="form-del-cat">
                <p>Esta categoría tiene <strong>${cant} producto(s)</strong>. ¿A qué categoría los movemos antes de borrarla?</p>
                <br>
                <div class="campo">
                  <label for="dc-dest">Mover productos a</label>
                  <select id="dc-dest">${otras.map((o) => `<option value="${esc(o.id)}">${esc(o.nombre)}</option>`).join('')}</select>
                </div>
                <div class="modal-acciones">
                  <button type="button" class="btn" id="dc-cancelar">Cancelar</button>
                  <button type="submit" class="btn btn-peligro">Mover productos y borrar</button>
                </div>
              </form>`
            : `<p>¿Seguro que querés borrar la categoría <strong>${esc(cat.nombre)}</strong>?</p>
              <div class="modal-acciones">
                <button type="button" class="btn" id="dc-cancelar">Cancelar</button>
                <button type="button" class="btn btn-peligro" id="dc-confirmar">Sí, borrar</button>
              </div>`,
          (cuerpo) => {
            cuerpo.querySelector('#dc-cancelar').addEventListener('click', cerrarModal);
            const formDel = cuerpo.querySelector('#form-del-cat');
            if (formDel) {
              formDel.addEventListener('submit', async (e) => {
                e.preventDefault();
                await api(`/api/proyectos/${encodeURIComponent(p.id)}/categorias/${encodeURIComponent(cat.id)}`, {
                  method: 'DELETE',
                  body: { mover_a_categoria_id: cuerpo.querySelector('#dc-dest').value }
                });
                cerrarModal();
                await cargarEstadoProyecto(p.id);
                mostrarToast('Productos movidos y categoría borrada.');
              });
            } else {
              cuerpo.querySelector('#dc-confirmar').addEventListener('click', async () => {
                await api(`/api/proyectos/${encodeURIComponent(p.id)}/categorias/${encodeURIComponent(cat.id)}`, {
                  method: 'DELETE'
                });
                cerrarModal();
                await cargarEstadoProyecto(p.id);
                mostrarToast('Categoría borrada.');
              });
            }
          }
        );
      });
    });
  }

  function renderHistorial(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    cont.innerHTML = `
      <div class="tarjeta">
        <div class="barra-herramientas">
          <div>
            <h2>Historial de publicaciones (últimas 20)</h2>
            <p class="ayuda-campo">Si te equivocás, podés volver exactamente a cualquier versión anterior.</p>
          </div>
          <button type="button" id="btn-pub-desde-hist" class="btn btn-fucsia">Publicar cambios</button>
        </div>
        <br>
        <div class="lista-simple">
          ${
            est.publicaciones
              .map(
                (pub, idx) => `
            <div class="fila-tarjeta">
              <div>
                <strong>Versión v${pub.version}</strong> ${idx === 0 ? '<span class="chip-estado menta">Publicada ahora</span>' : ''}
                <p class="ayuda-campo">${esc(pub.resumen)}</p>
                <small class="ayuda-campo">${esc(fechaCorta(pub.creado_en))} · por ${esc(pub.autor_nombre || pub.autor_email)}</small>
              </div>
              ${
                idx > 0
                  ? `<button type="button" class="btn btn-chico" data-restaurar-pub="${pub.version}">Volver a esta versión</button>`
                  : ''
              }
            </div>`
              )
              .join('') || '<p class="ayuda-campo">Todavía no publicaste ninguna versión.</p>'
          }
        </div>
      </div>
    `;
    document.getElementById('btn-pub-desde-hist').addEventListener('click', () => abrirModalPublicar());
    cont.querySelectorAll('[data-restaurar-pub]').forEach((b) => {
      b.addEventListener('click', () => {
        const ver = Number(b.dataset.restaurarPub);
        abrirModal(
          `Volver a la versión v${ver}`,
          `<p>Tu sitio público y tu borrador volverán exactamente a los productos, precios y fotos de la publicación <strong>v${ver}</strong>.</p>
           <div class="modal-acciones">
             <button type="button" class="btn" id="rp-cancelar">Cancelar</button>
             <button type="button" class="btn btn-fucsia" id="rp-confirmar">Sí, restaurar v${ver}</button>
           </div>`,
          (cuerpo) => {
            cuerpo.querySelector('#rp-cancelar').addEventListener('click', cerrarModal);
            cuerpo.querySelector('#rp-confirmar').addEventListener('click', async () => {
              await api(`/api/proyectos/${encodeURIComponent(p.id)}/publicaciones/${ver}/restaurar`, {
                method: 'POST'
              });
              cerrarModal();
              await cargarEstadoProyecto(p.id);
              mostrarToast(`Sitio restaurado a la versión v${ver}.`);
            });
          }
        );
      });
    });
  }

  function renderConectar(cont) {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    const base = window.location.origin;
    const snippet = `<div id="catalogo" data-productos data-clave="${p.clave_publica}" data-respaldo="/productos-respaldo.json"></div>\n<script src="${base}/panel-productos.js" defer></script>`;

    cont.innerHTML = `
      <div class="tarjeta">
        <h2>Conectar tu sitio o catálogo</h2>
        <p class="ayuda-campo">Copiá y pegá este fragmento en la página HTML estática donde van los productos:</p>
        <pre class="codigo-bloque" id="snippet-codigo">${esc(snippet)}</pre>
        <div class="barra-acciones">
          <button type="button" id="btn-copiar-snippet" class="btn btn-chico btn-tinta">Copiar código</button>
          <a class="btn btn-chico" href="/api/publico/${esc(p.clave_publica)}/productos.json" target="_blank" rel="noopener">Ver JSON público</a>
          <a class="btn btn-chico" href="/api/proyectos/${esc(p.id)}/exportar?formato=csv">Exportar CSV</a>
          <a class="btn btn-chico" href="/api/proyectos/${esc(p.id)}/exportar?formato=json">Exportar JSON</a>
        </div>
        <br>
        <div class="aviso-caja manteca">
          <strong>Importante sobre catálogos en PDF:</strong> Los catálogos en PDF <strong>no se actualizan solos</strong> desde este panel. Si necesitás regenerar tu PDF con los precios nuevos, <a href="${esc(est.whatsapp_ampliacion)}" target="_blank" rel="noopener">escribile a Studio Nodenda por WhatsApp</a>.
        </div>
        <h3>Importar productos desde CSV o JSON</h3>
        <p class="ayuda-campo">Podés importar una lista respetando el límite de ${p.limite_productos} productos de tu plan.</p>
        <br>
        <form id="form-importar">
          <div class="campo">
            <label for="imp-archivo">Archivo CSV o JSON</label>
            <input id="imp-archivo" type="file" accept=".csv,.json,text/csv,application/json">
          </div>
          <span id="imp-err" class="error-campo" role="alert" hidden></span>
          <button type="submit" class="btn btn-chico btn-menta">Importar archivo</button>
        </form>
      </div>
    `;

    document.getElementById('btn-copiar-snippet').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(snippet);
        mostrarToast('Código copiado.');
      } catch {
        mostrarToast('Copiá el código desde el recuadro.', true);
      }
    });

    document.getElementById('form-importar').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('imp-err');
      errEl.hidden = true;
      const file = document.getElementById('imp-archivo').files?.[0];
      if (!file) {
        errEl.textContent = 'Elegí un archivo CSV o JSON.';
        errEl.hidden = false;
        return;
      }
      try {
        const contenido = await file.text();
        const formato = file.name.toLowerCase().endsWith('.csv') ? 'csv' : 'json';
        const res = await api(`/api/proyectos/${encodeURIComponent(p.id)}/importar`, {
          method: 'POST',
          body: { formato, contenido }
        });
        await cargarEstadoProyecto(p.id);
        mostrarToast(`Importamos ${res.importados} producto(s).`);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
  }

  function abrirModalPreciosLote() {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    abrirModal(
      'Subir o bajar precios en lote',
      `<form id="form-lote">
        <div class="campo">
          <label for="lote-pct">Porcentaje (ej: 15 para subir 15%, o -10 para bajar 10%)</label>
          <input id="lote-pct" name="porcentaje" type="number" inputmode="decimal" required step="1" min="-90" max="500" value="10">
        </div>
        <div class="campo">
          <label for="lote-cat">Aplicar a</label>
          <select id="lote-cat" name="categoria_id">
            <option value="">Todos los productos</option>
            ${est.categorias.map((c) => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join('')}
          </select>
        </div>
        <div id="lote-preview" class="aviso-caja">Tocá "Previsualizar" para ver cómo quedan los precios antes de aplicar.</div>
        <span id="lote-err" class="error-campo" role="alert" hidden></span>
        <div class="modal-acciones">
          <button type="button" class="btn" id="lote-cancelar">Cancelar</button>
          <button type="button" class="btn" id="lote-btn-prev">Previsualizar</button>
          <button type="submit" class="btn btn-fucsia">Aplicar cambios</button>
        </div>
      </form>`,
      (cuerpo) => {
        cuerpo.querySelector('#lote-cancelar').addEventListener('click', cerrarModal);
        cuerpo.querySelector('#lote-btn-prev').addEventListener('click', async () => {
          const errEl = cuerpo.querySelector('#lote-err');
          errEl.hidden = true;
          try {
            const res = await api(`/api/proyectos/${encodeURIComponent(p.id)}/precios-lote/previsualizar`, {
              method: 'POST',
              body: {
                porcentaje: Number(cuerpo.querySelector('#lote-pct').value),
                categoria_id: cuerpo.querySelector('#lote-cat').value || null
              }
            });
            const items = res.afectados
              .slice(0, 8)
              .map((a) => `<li>${esc(a.nombre)}: ${pesos(a.precio_actual)} → <strong>${pesos(a.precio_nuevo)}</strong></li>`)
              .join('');
            cuerpo.querySelector('#lote-preview').innerHTML =
              `<p>Se actualizan <strong>${res.afectados.length}</strong> producto(s):</p><ul>${items}</ul>`;
          } catch (err) {
            errEl.textContent = err.message;
            errEl.hidden = false;
          }
        });

        cuerpo.querySelector('#form-lote').addEventListener('submit', async (e) => {
          e.preventDefault();
          const errEl = cuerpo.querySelector('#lote-err');
          errEl.hidden = true;
          try {
            const res = await api(`/api/proyectos/${encodeURIComponent(p.id)}/precios-lote/aplicar`, {
              method: 'POST',
              body: {
                porcentaje: Number(cuerpo.querySelector('#lote-pct').value),
                categoria_id: cuerpo.querySelector('#lote-cat').value || null
              }
            });
            cerrarModal();
            await cargarEstadoProyecto(p.id);
            mostrarToast(`Actualizamos ${res.cantidad} precio(s). Podés deshacer si hace falta.`);
          } catch (err) {
            errEl.textContent = err.message;
            errEl.hidden = false;
          }
        });
      }
    );
  }

  async function abrirModalPublicar() {
    const est = estadoApp.estadoProyecto;
    const p = est.proyecto;
    const res = await api(`/api/proyectos/${encodeURIComponent(p.id)}/publicar/resumen`);
    const c = res.cambios;
    const detalles = [];
    if (c.agregados.length) detalles.push(`<li><strong>Nuevos:</strong> ${esc(c.agregados.join(', '))}</li>`);
    if (c.editados.length) detalles.push(`<li><strong>Editados:</strong> ${esc(c.editados.join(', '))}</li>`);
    if (c.eliminados.length) detalles.push(`<li><strong>Quitados:</strong> ${esc(c.eliminados.join(', '))}</li>`);

    abrirModal(
      'Publicar cambios en tu sitio',
      `<div class="aviso-caja menta">
        <p><strong>Resumen de lo que va a salir online:</strong></p>
        <p>${esc(c.resumen_texto)}</p>
        ${detalles.length ? `<ul>${detalles.join('')}</ul>` : ''}
      </div>
      <p class="ayuda-campo">Los cambios se ven en tu sitio público en menos de 60 segundos.</p>
      <div class="modal-acciones">
        <button type="button" class="btn" id="pub-cancelar">Seguir editando</button>
        <button type="button" class="btn btn-fucsia" id="pub-confirmar">Confirmar y publicar ahora</button>
      </div>`,
      (cuerpo) => {
        cuerpo.querySelector('#pub-cancelar').addEventListener('click', cerrarModal);
        cuerpo.querySelector('#pub-confirmar').addEventListener('click', async () => {
          const pub = await api(`/api/proyectos/${encodeURIComponent(p.id)}/publicar`, { method: 'POST' });
          cerrarModal();
          await cargarEstadoProyecto(p.id);
          mostrarToast(`¡Publicado! Versión v${pub.version} ya está online.`);
        });
      }
    );
  }

  function render() {
    if (!estadoApp.autenticado) {
      renderLogin();
    } else if (estadoApp.vistaAdmin && estadoApp.usuario?.es_admin) {
      renderAdmin();
    } else {
      renderPanelCliente();
    }
  }

  iniciarApp();
})();
