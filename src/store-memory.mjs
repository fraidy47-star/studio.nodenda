import {
  ahoraISO,
  generarId,
  normalizarEmail,
  safeJsonArray,
  construirJsonPublico
} from './utils.mjs';

// Almacenamiento en memoria con la misma interfaz que store-d1.mjs.
// Solo se activa automáticamente en Cloudflare Workers cuando aún no se vincularon DB (D1) y FOTOS (R2).
export function crearStoreMemoria() {
  const usuarios = new Map();
  const proyectos = new Map();
  const usuariosProyecto = new Set(); // `${proyecto_id}::${email}`
  const codigosAcceso = [];
  const sesiones = new Map(); // id -> obj
  const categorias = new Map();
  const productos = new Map();
  const fotosProducto = new Map();
  const lotesPrecios = [];
  const publicaciones = [];
  const auditoria = [];
  const rateLimits = new Map();
  const archivosR2 = new Map();

  // Semilla inicial marcada explícitamente como [PRUEBA]
  const fechaSeed = '2026-12-01T00:00:00.000Z';
  for (const u of [
    { id: 'usr_creadora_nodenda', email: 'studionodenda@gmail.com', nombre: 'Creadora Studio Nodenda', es_admin: 1, password_hash: null },
    { id: 'usr_sistema_nodenda', email: 'sistemanodenda@gmail.com', nombre: 'Creadora Studio Nodenda', es_admin: 1, password_hash: null },
    { id: 'usr_admin_prueba', email: 'admin@nodenda.shop', nombre: 'Administradora Studio Nodenda [PRUEBA]', es_admin: 1, password_hash: null },
    { id: 'usr_alfa_prueba', email: 'alfa@prueba.nodenda.shop', nombre: 'Sofía Panadería [PRUEBA]', es_admin: 0, password_hash: null },
    { id: 'usr_beta_prueba', email: 'beta@prueba.nodenda.shop', nombre: 'Martín Indumentaria [PRUEBA]', es_admin: 0, password_hash: null },
    { id: 'usr_pro_prueba', email: 'pro@prueba.nodenda.shop', nombre: 'Lucía Cerámica [PRUEBA]', es_admin: 0, password_hash: null }
  ]) {
    usuarios.set(u.email, { ...u, creado_en: fechaSeed });
  }

  for (const p of [
    {
      id: 'proy_alfa_prueba', nombre: 'Panadería Masa Madre [PRUEBA]', slug: 'panaderia-prueba',
      clave_publica: 'pub_alfa_prueba', plan: 'Catálogo Básico', limite_productos: 30, limite_fotos: 3,
      proporcion_fotos: '4:5', direccion_sitio: 'http://127.0.0.1:8787', direcciones_extra: 'same-origin,http://localhost:8787',
      estado: 'activo', es_prueba: 1, version_publicada: 1
    },
    {
      id: 'proy_beta_prueba', nombre: 'Indumentaria Sur [PRUEBA]', slug: 'indumentaria-prueba',
      clave_publica: 'pub_beta_prueba', plan: 'Catálogo Completo', limite_productos: 100, limite_fotos: 5,
      proporcion_fotos: '1:1', direccion_sitio: 'http://127.0.0.1:8787', direcciones_extra: 'same-origin,http://localhost:8787',
      estado: 'activo', es_prueba: 1, version_publicada: 1
    },
    {
      id: 'proy_pro_prueba', nombre: 'Cerámica Andina [PRUEBA]', slug: 'ceramica-prueba',
      clave_publica: 'pub_pro_prueba', plan: 'Catálogo Premium', limite_productos: 150, limite_fotos: 10,
      proporcion_fotos: '4:5', direccion_sitio: 'http://127.0.0.1:8787', direcciones_extra: 'same-origin,http://localhost:8787',
      estado: 'activo', es_prueba: 1, version_publicada: 1
    }
  ]) {
    proyectos.set(p.id, { ...p, creado_en: fechaSeed, actualizado_en: fechaSeed });
  }

  usuariosProyecto.add('proy_alfa_prueba::alfa@prueba.nodenda.shop');
  usuariosProyecto.add('proy_beta_prueba::beta@prueba.nodenda.shop');
  usuariosProyecto.add('proy_pro_prueba::pro@prueba.nodenda.shop');

  for (const c of [
    { id: 'cat_alfa_1', proyecto_id: 'proy_alfa_prueba', nombre: 'Panes artesanales [PRUEBA]', orden: 0 },
    { id: 'cat_alfa_2', proyecto_id: 'proy_alfa_prueba', nombre: 'Facturas y budines [PRUEBA]', orden: 1 },
    { id: 'cat_beta_1', proyecto_id: 'proy_beta_prueba', nombre: 'Remeras y buzos [PRUEBA]', orden: 0 },
    { id: 'cat_beta_2', proyecto_id: 'proy_beta_prueba', nombre: 'Pantalones [PRUEBA]', orden: 1 },
    { id: 'cat_pro_1', proyecto_id: 'proy_pro_prueba', nombre: 'Tazas y bowls [PRUEBA]', orden: 0 }
  ]) {
    categorias.set(c.id, { ...c, creado_en: fechaSeed });
  }

  for (const pr of [
    {
      id: 'prod_alfa_1', proyecto_id: 'proy_alfa_prueba', categoria_id: 'cat_alfa_1',
      nombre: 'Hogaza de campo [PRUEBA]', descripcion: 'Fermentación natural de 24 horas con harina orgánica.',
      precio: 6500, precio_anterior: 7200, talles_json: '["750 g","1 kg"]', colores_json: '["Integral","Blanco"]',
      disponible: 1, visible: 1, destacado: 1, orden: 0, eliminado_en: null
    },
    {
      id: 'prod_alfa_2', proyecto_id: 'proy_alfa_prueba', categoria_id: 'cat_alfa_2',
      nombre: 'Medialunas de manteca x 6 [PRUEBA]', descripcion: 'Horneadas cada mañana con almíbar cítrico.',
      precio: 5400, precio_anterior: null, talles_json: '[]', colores_json: '["Dulces","Saladas"]',
      disponible: 1, visible: 1, destacado: 0, orden: 1, eliminado_en: null
    },
    {
      id: 'prod_beta_1', proyecto_id: 'proy_beta_prueba', categoria_id: 'cat_beta_1',
      nombre: 'Buzo Oversize Río [PRUEBA]', descripcion: 'Frisa peinada 100% algodón, corte amplio.',
      precio: 42900, precio_anterior: 48000, talles_json: '["S","M","L","XL"]', colores_json: '["Tinta","Arena"]',
      disponible: 1, visible: 1, destacado: 1, orden: 0, eliminado_en: null
    },
    {
      id: 'prod_pro_1', proyecto_id: 'proy_pro_prueba', categoria_id: 'cat_pro_1',
      nombre: 'Taza Greda 320 ml [PRUEBA]', descripcion: 'Cerámica artesanal esmaltada a mano, apta horno y lavavajillas.',
      precio: 14500, precio_anterior: null, talles_json: '[]', colores_json: '["Menta","Tinta","Papel"]',
      disponible: 1, visible: 1, destacado: 1, orden: 0, eliminado_en: null
    }
  ]) {
    productos.set(pr.id, { ...pr, creado_en: fechaSeed, actualizado_en: fechaSeed });
  }

  for (const proy of proyectos.values()) {
    const cats = Array.from(categorias.values()).filter((c) => c.proyecto_id === proy.id);
    const prods = Array.from(productos.values()).filter((p) => p.proyecto_id === proy.id);
    const pubJson = construirJsonPublico(proy, cats, prods, new Map(), 1);
    publicaciones.push({
      id: `pub_${proy.id}_v1`,
      proyecto_id: proy.id,
      version: 1,
      autor_email: 'admin@nodenda.shop',
      autor_nombre: 'Administradora Studio Nodenda [PRUEBA]',
      resumen: `Publicación inicial de prueba (${prods.length} productos)`,
      datos_json: JSON.stringify(pubJson),
      creado_en: fechaSeed
    });
  }

  return {
    tipo: 'memoria_demo',
    async verificarRateLimit(clave, maxPorVentana, ventanaMs) {
      const ahora = Date.now();
      const entry = rateLimits.get(clave);
      if (!entry || entry.ventanaFin <= ahora) {
        rateLimits.set(clave, { conteo: 1, ventanaFin: ahora + ventanaMs });
        return { permitido: true, restante: Math.max(0, maxPorVentana - 1), reintentarEnSeg: 0 };
      }
      if (entry.conteo >= maxPorVentana) {
        return { permitido: false, restante: 0, reintentarEnSeg: Math.ceil((entry.ventanaFin - ahora) / 1000) };
      }
      entry.conteo += 1;
      return { permitido: true, restante: Math.max(0, maxPorVentana - entry.conteo), reintentarEnSeg: 0 };
    },
    async buscarUsuarioPorEmail(email) {
      return usuarios.get(normalizarEmail(email)) || null;
    },
    async asegurarUsuarioParaEmail(email, nombrePorDefecto = null, { esAdmin = false } = {}) {
      const limpio = normalizarEmail(email);
      if (usuarios.has(limpio)) {
        const ex = usuarios.get(limpio);
        if (esAdmin && !ex.es_admin) ex.es_admin = 1;
        return ex;
      }
      const nuevo = {
        id: generarId('usr'),
        email: limpio,
        nombre: (nombrePorDefecto || limpio.split('@')[0] || 'Cliente').slice(0, 80),
        es_admin: esAdmin ? 1 : 0,
        password_hash: null,
        creado_en: ahoraISO()
      };
      usuarios.set(limpio, nuevo);
      return nuevo;
    },
    async actualizarPasswordUsuario(email, passwordHash) {
      const limpio = normalizarEmail(email);
      const u = usuarios.get(limpio);
      if (!u) return null;
      u.password_hash = passwordHash || null;
      return u;
    },
    async obtenerProyectosDeUsuario(email) {
      const limpio = normalizarEmail(email);
      const usr = usuarios.get(limpio);
      if (usr?.es_admin) return Array.from(proyectos.values());
      return Array.from(proyectos.values()).filter((p) => usuariosProyecto.has(`${p.id}::${limpio}`));
    },
    async usuarioTieneAccesoAProyecto(email, proyectoId) {
      const limpio = normalizarEmail(email);
      const usr = usuarios.get(limpio);
      if (!usr) return false;
      if (usr.es_admin) return true;
      return usuariosProyecto.has(`${proyectoId}::${limpio}`);
    },
    async crearCodigoAcceso({ email, codigo_hash, expira_en, ip }) {
      const limpio = normalizarEmail(email);
      for (const c of codigosAcceso) {
        if (c.email === limpio && !c.usado) c.usado = 1;
      }
      const id = generarId('otp');
      codigosAcceso.push({ id, email: limpio, codigo_hash, intentos: 0, expira_en, usado: 0, ip: ip || '', creado_en: ahoraISO() });
      return id;
    },
    async obtenerUltimoCodigoAcceso(email) {
      const limpio = normalizarEmail(email);
      return codigosAcceso.slice().reverse().find((c) => c.email === limpio && !c.usado) || null;
    },
    async incrementarIntentoCodigo(id, marcarUsado) {
      const c = codigosAcceso.find((x) => x.id === id);
      if (c) {
        c.intentos += 1;
        if (marcarUsado) c.usado = 1;
      }
    },
    async marcarCodigoUsado(id) {
      const c = codigosAcceso.find((x) => x.id === id);
      if (c) c.usado = 1;
    },
    async crearSesion({ usuario_id, email, token_hash, csrf_token, modo_soporte_proyecto_id = null, expira_en }) {
      const sesion = {
        id: generarId('ses'),
        usuario_id,
        email: normalizarEmail(email),
        token_hash,
        csrf_token,
        modo_soporte_proyecto_id,
        expira_en,
        creado_en: ahoraISO()
      };
      sesiones.set(sesion.id, sesion);
      return sesion;
    },
    async obtenerSesionPorTokenHash(token_hash) {
      for (const s of sesiones.values()) {
        if (s.token_hash === token_hash) {
          if (s.expira_en <= ahoraISO()) {
            sesiones.delete(s.id);
            return null;
          }
          const usr = usuarios.get(s.email);
          return usr ? { sesion: s, usuario: usr } : null;
        }
      }
      return null;
    },
    async actualizarModoSoporteSesion(sesionId, proyectoId) {
      const s = sesiones.get(sesionId);
      if (s) s.modo_soporte_proyecto_id = proyectoId || null;
    },
    async eliminarSesion(sesionId) {
      sesiones.delete(sesionId);
    },
    async eliminarTodasSesionesUsuario(email) {
      const limpio = normalizarEmail(email);
      for (const [id, s] of sesiones) {
        if (s.email === limpio) sesiones.delete(id);
      }
    },
    async registrarAuditoria({ proyecto_id = null, usuario_email, modo_soporte = false, accion, detalle = '', ip = '' }) {
      auditoria.unshift({
        id: generarId('aud'),
        proyecto_id,
        usuario_email: normalizarEmail(usuario_email),
        modo_soporte: modo_soporte ? 1 : 0,
        accion,
        detalle: String(detalle || ''),
        ip: String(ip || ''),
        creado_en: ahoraISO()
      });
    },
    async obtenerProyectoPorId(proyectoId) {
      return proyectos.get(proyectoId) || null;
    },
    async obtenerProyectoPorClavePublica(clavePublica) {
      return Array.from(proyectos.values()).find((p) => p.clave_publica === clavePublica) || null;
    },
    async obtenerEstadoProyecto(proyectoId) {
      const proyecto = proyectos.get(proyectoId);
      if (!proyecto) return null;
      return {
        proyecto: { ...proyecto },
        categorias: Array.from(categorias.values()).filter((c) => c.proyecto_id === proyectoId).sort((a, b) => a.orden - b.orden),
        productos: Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && !p.eliminado_en).sort((a, b) => a.orden - b.orden),
        papelera: Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && p.eliminado_en),
        fotos: Array.from(fotosProducto.values()).filter((f) => f.proyecto_id === proyectoId && !f.pendiente_borrar).sort((a, b) => a.orden - b.orden),
        publicaciones: publicaciones.filter((p) => p.proyecto_id === proyectoId).sort((a, b) => b.version - a.version).slice(0, 20),
        ultimoLote: lotesPrecios.slice().reverse().find((l) => l.proyecto_id === proyectoId && !l.revertido) || null,
        correos: Array.from(usuariosProyecto).filter((k) => k.startsWith(`${proyectoId}::`)).map((k) => k.split('::')[1])
      };
    },
    async crearCategoria(proyectoId, nombre) {
      const cats = Array.from(categorias.values()).filter((c) => c.proyecto_id === proyectoId);
      const cat = { id: generarId('cat'), proyecto_id: proyectoId, nombre, orden: cats.length, creado_en: ahoraISO() };
      categorias.set(cat.id, cat);
      return cat;
    },
    async obtenerCategoriaPorId(catId) {
      return categorias.get(catId) || null;
    },
    async renombrarCategoria(proyectoId, catId, nombre) {
      const c = categorias.get(catId);
      if (!c || c.proyecto_id !== proyectoId) return null;
      c.nombre = nombre;
      return c;
    },
    async reordenarCategorias(proyectoId, ids) {
      ids.forEach((id, i) => {
        const c = categorias.get(id);
        if (c && c.proyecto_id === proyectoId) c.orden = i;
      });
      return Array.from(categorias.values()).filter((c) => c.proyecto_id === proyectoId).sort((a, b) => a.orden - b.orden);
    },
    async contarProductosEnCategoria(proyectoId, catId) {
      return Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && p.categoria_id === catId).length;
    },
    async eliminarCategoria(proyectoId, catId, moverACatId = null) {
      if (moverACatId) {
        for (const p of productos.values()) {
          if (p.proyecto_id === proyectoId && p.categoria_id === catId) {
            p.categoria_id = moverACatId;
            p.actualizado_en = ahoraISO();
          }
        }
      }
      const c = categorias.get(catId);
      if (c && c.proyecto_id === proyectoId) categorias.delete(catId);
    },
    async contarProductosActivos(proyectoId) {
      return Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && !p.eliminado_en).length;
    },
    async obtenerProductoPorId(prodId) {
      return productos.get(prodId) || null;
    },
    async crearProducto(proyectoId, datos) {
      const activos = Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && !p.eliminado_en);
      const ahora = ahoraISO();
      const prod = {
        id: generarId('prod'),
        proyecto_id: proyectoId,
        categoria_id: datos.categoria_id,
        nombre: datos.nombre,
        descripcion: datos.descripcion || '',
        precio: datos.precio,
        precio_anterior: datos.precio_anterior ?? null,
        talles_json: JSON.stringify(datos.talles || []),
        colores_json: JSON.stringify(datos.colores || []),
        disponible: datos.disponible ? 1 : 0,
        visible: datos.visible ? 1 : 0,
        destacado: datos.destacado ? 1 : 0,
        orden: datos.orden != null ? Number(datos.orden) : activos.length,
        eliminado_en: null,
        creado_en: ahora,
        actualizado_en: ahora
      };
      productos.set(prod.id, prod);
      return prod;
    },
    async actualizarProducto(proyectoId, prodId, datos) {
      const p = productos.get(prodId);
      if (!p || p.proyecto_id !== proyectoId) return null;
      Object.assign(p, {
        categoria_id: datos.categoria_id,
        nombre: datos.nombre,
        descripcion: datos.descripcion || '',
        precio: datos.precio,
        precio_anterior: datos.precio_anterior ?? null,
        talles_json: JSON.stringify(datos.talles || []),
        colores_json: JSON.stringify(datos.colores || []),
        disponible: datos.disponible ? 1 : 0,
        visible: datos.visible ? 1 : 0,
        destacado: datos.destacado ? 1 : 0,
        actualizado_en: ahoraISO()
      });
      return p;
    },
    async duplicarProducto(proyectoId, prodOriginal) {
      const copia = await this.crearProducto(proyectoId, {
        categoria_id: prodOriginal.categoria_id,
        nombre: `${prodOriginal.nombre} (copia)`.slice(0, 120),
        descripcion: prodOriginal.descripcion,
        precio: prodOriginal.precio,
        precio_anterior: prodOriginal.precio_anterior,
        talles: safeJsonArray(prodOriginal.talles_json),
        colores: safeJsonArray(prodOriginal.colores_json),
        disponible: Boolean(prodOriginal.disponible),
        visible: Boolean(prodOriginal.visible),
        destacado: false
      });
      const fotosOrig = Array.from(fotosProducto.values())
        .filter((f) => f.proyecto_id === proyectoId && f.producto_id === prodOriginal.id && !f.pendiente_borrar)
        .sort((a, b) => a.orden - b.orden);
      for (const f of fotosOrig) {
        const nuevaId = generarId('foto');
        const ext = f.r2_key.split('.').pop() || 'webp';
        const nuevaKey = `proyectos/${proyectoId}/productos/${copia.id}/${nuevaId}.${ext}`;
        const origArch = archivosR2.get(f.r2_key);
        if (origArch) archivosR2.set(nuevaKey, { ...origArch });
        fotosProducto.set(nuevaId, {
          ...f,
          id: nuevaId,
          producto_id: copia.id,
          r2_key: nuevaKey,
          url: `/api/proyectos/${proyectoId}/fotos/${nuevaId}`,
          creado_en: ahoraISO()
        });
      }
      return copia;
    },
    async reordenarProductos(proyectoId, ids) {
      ids.forEach((id, i) => {
        const p = productos.get(id);
        if (p && p.proyecto_id === proyectoId) {
          p.orden = i;
          p.actualizado_en = ahoraISO();
        }
      });
    },
    async enviarProductoAPapelera(proyectoId, prodId) {
      const p = productos.get(prodId);
      if (p && p.proyecto_id === proyectoId) {
        p.eliminado_en = ahoraISO();
        p.actualizado_en = ahoraISO();
      }
    },
    async restaurarProducto(proyectoId, prodId) {
      const p = productos.get(prodId);
      if (!p || p.proyecto_id !== proyectoId) return null;
      p.eliminado_en = null;
      p.actualizado_en = ahoraISO();
      return p;
    },
    async eliminarProductoDefinitivo(proyectoId, prodId) {
      for (const [fid, f] of fotosProducto) {
        if (f.proyecto_id === proyectoId && f.producto_id === prodId) {
          archivosR2.delete(f.r2_key);
          fotosProducto.delete(fid);
        }
      }
      productos.delete(prodId);
    },
    async contarFotosActivasProducto(proyectoId, prodId) {
      return Array.from(fotosProducto.values()).filter(
        (f) => f.proyecto_id === proyectoId && f.producto_id === prodId && !f.pendiente_borrar
      ).length;
    },
    async obtenerFotoPorId(fotoId) {
      return fotosProducto.get(fotoId) || null;
    },
    async subirFoto({ fotoId, proyecto_id, producto_id, bytes, mime, ext, ancho, alto, reemplazar_foto_id = null }) {
      const r2Key = `proyectos/${proyecto_id}/productos/${producto_id}/${fotoId}.${ext}`;
      archivosR2.set(r2Key, { bytes, contentType: mime });
      let orden = 0;
      if (reemplazar_foto_id) {
        const vieja = fotosProducto.get(reemplazar_foto_id);
        if (vieja && vieja.proyecto_id === proyecto_id && vieja.producto_id === producto_id && !vieja.pendiente_borrar) {
          orden = vieja.orden;
          vieja.pendiente_borrar = 1;
        }
      } else {
        orden = Array.from(fotosProducto.values()).filter(
          (f) => f.proyecto_id === proyecto_id && f.producto_id === producto_id && !f.pendiente_borrar
        ).length;
      }
      const foto = {
        id: fotoId,
        proyecto_id,
        producto_id,
        r2_key: r2Key,
        url: `/api/proyectos/${proyecto_id}/fotos/${fotoId}`,
        orden,
        ancho: Number(ancho || 0),
        alto: Number(alto || 0),
        peso_bytes: bytes.byteLength,
        pendiente_borrar: 0,
        creado_en: ahoraISO()
      };
      fotosProducto.set(fotoId, foto);
      return foto;
    },
    async reordenarFotos(proyectoId, prodId, ids) {
      ids.forEach((id, i) => {
        const f = fotosProducto.get(id);
        if (f && f.proyecto_id === proyectoId && f.producto_id === prodId && !f.pendiente_borrar) {
          f.orden = i;
        }
      });
      return Array.from(fotosProducto.values())
        .filter((f) => f.proyecto_id === proyectoId && f.producto_id === prodId && !f.pendiente_borrar)
        .sort((a, b) => a.orden - b.orden);
    },
    async marcarFotoParaBorrar(proyectoId, prodId, fotoId) {
      const f = fotosProducto.get(fotoId);
      if (f && f.proyecto_id === proyectoId && f.producto_id === prodId) f.pendiente_borrar = 1;
      const restantes = Array.from(fotosProducto.values())
        .filter((x) => x.proyecto_id === proyectoId && x.producto_id === prodId && !x.pendiente_borrar)
        .sort((a, b) => a.orden - b.orden);
      restantes.forEach((x, i) => {
        x.orden = i;
      });
    },
    async obtenerArchivoFoto(r2Key) {
      return archivosR2.get(r2Key) || null;
    },
    async aplicarLotePrecios(proyectoId, { porcentaje, categoria_id = null }) {
      const prods = Array.from(productos.values()).filter(
        (p) => p.proyecto_id === proyectoId && !p.eliminado_en && (!categoria_id || p.categoria_id === categoria_id)
      );
      const snapshot = prods.map((p) => ({ id: p.id, precio: p.precio }));
      const ahora = ahoraISO();
      const cambios = [];
      for (const p of prods) {
        const nuevo = Math.max(0, Math.round(p.precio * (1 + porcentaje / 100)));
        cambios.push({ id: p.id, nombre: p.nombre, precio_anterior: p.precio, precio_nuevo: nuevo });
        p.precio = nuevo;
        p.actualizado_en = ahora;
      }
      const loteId = generarId('lote');
      lotesPrecios.push({
        id: loteId,
        proyecto_id: proyectoId,
        porcentaje,
        categoria_id: categoria_id || null,
        snapshot_precios_json: JSON.stringify(snapshot),
        revertido: 0,
        creado_en: ahora
      });
      return { lote_id: loteId, porcentaje, cantidad: cambios.length, cambios };
    },
    async deshacerLotePrecios(proyectoId, loteId = null) {
      const lote = loteId
        ? lotesPrecios.find((l) => l.id === loteId && l.proyecto_id === proyectoId && !l.revertido)
        : lotesPrecios.slice().reverse().find((l) => l.proyecto_id === proyectoId && !l.revertido);
      if (!lote) return null;
      const snapshot = safeJsonArray(lote.snapshot_precios_json);
      for (const item of snapshot) {
        const p = productos.get(item.id);
        if (p && p.proyecto_id === proyectoId) {
          p.precio = item.precio;
          p.actualizado_en = ahoraISO();
        }
      }
      lote.revertido = 1;
      return { lote_id: lote.id, restaurados: snapshot.length };
    },
    async publicarProyecto(proyectoId, { autor_email, autor_nombre, resumen }) {
      const proyecto = proyectos.get(proyectoId);
      if (!proyecto) return null;
      const cats = Array.from(categorias.values()).filter((c) => c.proyecto_id === proyectoId);
      const prods = Array.from(productos.values()).filter((p) => p.proyecto_id === proyectoId && !p.eliminado_en);
      const fotosMap = new Map();
      for (const f of fotosProducto.values()) {
        if (f.proyecto_id === proyectoId && !f.pendiente_borrar) {
          if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
          fotosMap.get(f.producto_id).push(f);
        }
      }
      const nuevaVersion = Number(proyecto.version_publicada || 0) + 1;
      const payload = construirJsonPublico(proyecto, cats, prods, fotosMap, nuevaVersion);
      const pubId = generarId('pub');
      publicaciones.push({
        id: pubId,
        proyecto_id: proyectoId,
        version: nuevaVersion,
        autor_email: normalizarEmail(autor_email),
        autor_nombre,
        resumen,
        datos_json: JSON.stringify(payload),
        creado_en: ahoraISO()
      });
      proyecto.version_publicada = nuevaVersion;
      proyecto.actualizado_en = ahoraISO();

      const clavesBorradas = [];
      for (const [fid, f] of fotosProducto) {
        if (f.proyecto_id === proyectoId && f.pendiente_borrar) {
          archivosR2.delete(f.r2_key);
          clavesBorradas.push(f.r2_key);
          fotosProducto.delete(fid);
        }
      }

      const pubsProy = publicaciones.filter((p) => p.proyecto_id === proyectoId).sort((a, b) => b.version - a.version);
      if (pubsProy.length > 20) {
        const descartar = new Set(pubsProy.slice(20).map((p) => p.id));
        for (let i = publicaciones.length - 1; i >= 0; i--) {
          if (descartar.has(publicaciones[i].id)) publicaciones.splice(i, 1);
        }
      }

      return { version: nuevaVersion, publicacion_id: pubId, resumen, payload, claves_r2_borradas: clavesBorradas };
    },
    async obtenerPublicacion(proyectoId, version) {
      return publicaciones.find((p) => p.proyecto_id === proyectoId && p.version === Number(version)) || null;
    },
    async obtenerUltimaPublicacion(proyectoId) {
      return publicaciones.filter((p) => p.proyecto_id === proyectoId).sort((a, b) => b.version - a.version)[0] || null;
    },
    async restaurarPublicacion(proyectoId, pub, { autor_email, autor_nombre }) {
      const snap = JSON.parse(pub.datos_json);
      const ahora = ahoraISO();
      for (const [fid, f] of fotosProducto) if (f.proyecto_id === proyectoId) fotosProducto.delete(fid);
      for (const [pid, p] of productos) if (p.proyecto_id === proyectoId) productos.delete(pid);
      for (const [cid, c] of categorias) if (c.proyecto_id === proyectoId) categorias.delete(cid);

      (snap.categorias || []).forEach((c, i) => {
        categorias.set(c.id, { id: c.id, proyecto_id: proyectoId, nombre: c.nombre, orden: c.orden ?? i, creado_en: ahora });
      });
      (snap.productos || []).forEach((p, i) => {
        productos.set(p.id, {
          id: p.id,
          proyecto_id: proyectoId,
          categoria_id: p.categoria_id,
          nombre: p.nombre,
          descripcion: p.descripcion || '',
          precio: p.precio,
          precio_anterior: p.precio_anterior ?? null,
          talles_json: JSON.stringify(p.talles || []),
          colores_json: JSON.stringify(p.colores || []),
          disponible: p.disponible ? 1 : 0,
          visible: p.visible !== false ? 1 : 0,
          destacado: p.destacado ? 1 : 0,
          orden: p.orden ?? i,
          eliminado_en: null,
          creado_en: ahora,
          actualizado_en: ahora
        });
        (p.fotos || []).forEach((f, j) => {
          fotosProducto.set(f.id, {
            id: f.id,
            proyecto_id: proyectoId,
            producto_id: p.id,
            r2_key: `proyectos/${proyectoId}/productos/${p.id}/${f.id}.webp`,
            url: `/api/proyectos/${proyectoId}/fotos/${f.id}`,
            orden: j,
            ancho: f.ancho || 0,
            alto: f.alto || 0,
            peso_bytes: 0,
            pendiente_borrar: 0,
            creado_en: ahora
          });
        });
      });

      return this.publicarProyecto(proyectoId, {
        autor_email,
        autor_nombre,
        resumen: `Restauró la publicación v${pub.version}`
      });
    },
    async listarTodosProyectos() {
      return Array.from(proyectos.values()).map((p) => ({
        ...p,
        correos: Array.from(usuariosProyecto).filter((k) => k.startsWith(`${p.id}::`)).map((k) => k.split('::')[1]),
        productos_activos: Array.from(productos.values()).filter((x) => x.proyecto_id === p.id && !x.eliminado_en).length,
        ultima_publicacion: publicaciones.filter((x) => x.proyecto_id === p.id).sort((a, b) => b.version - a.version)[0] || null
      }));
    },
    async obtenerAuditoriaProyecto(proyectoId, limit = 40) {
      const lista = proyectoId ? auditoria.filter((a) => a.proyecto_id === proyectoId) : auditoria;
      return lista.slice(0, limit);
    },
    async crearProyectoAdmin(datos) {
      const id = generarId('proy');
      const ahora = ahoraISO();
      const proy = {
        id,
        nombre: datos.nombre,
        slug: datos.slug,
        clave_publica: `pub_${generarId('').replace('_', '')}`,
        plan: datos.plan,
        limite_productos: datos.limite_productos,
        limite_fotos: datos.limite_fotos,
        proporcion_fotos: datos.proporcion_fotos,
        direccion_sitio: datos.direccion_sitio,
        direcciones_extra: datos.direcciones_extra || '',
        estado: 'activo',
        es_prueba: datos.es_prueba ? 1 : 0,
        version_publicada: 0,
        creado_en: ahora,
        actualizado_en: ahora
      };
      proyectos.set(id, proy);
      (datos.categorias_iniciales?.length ? datos.categorias_iniciales : ['General']).forEach((nombre, i) => {
        const cid = generarId('cat');
        categorias.set(cid, { id: cid, proyecto_id: id, nombre, orden: i, creado_en: ahora });
      });
      for (const correo of datos.correos || []) {
        await this.asignarUsuarioProyecto(id, correo);
      }
      return proy;
    },
    async actualizarProyectoAdmin(proyectoId, datos) {
      const p = proyectos.get(proyectoId);
      if (!p) return null;
      Object.assign(p, {
        nombre: datos.nombre,
        plan: datos.plan,
        limite_productos: datos.limite_productos,
        limite_fotos: datos.limite_fotos,
        proporcion_fotos: datos.proporcion_fotos,
        direccion_sitio: datos.direccion_sitio,
        direcciones_extra: datos.direcciones_extra || '',
        actualizado_en: ahoraISO()
      });
      return p;
    },
    async cambiarEstadoProyectoAdmin(proyectoId, estado) {
      const p = proyectos.get(proyectoId);
      if (!p) return null;
      p.estado = estado;
      p.actualizado_en = ahoraISO();
      return p;
    },
    async eliminarProyectoAdmin(proyectoId) {
      for (const [fid, f] of fotosProducto) {
        if (f.proyecto_id === proyectoId) {
          archivosR2.delete(f.r2_key);
          fotosProducto.delete(fid);
        }
      }
      for (const [pid, p] of productos) if (p.proyecto_id === proyectoId) productos.delete(pid);
      for (const [cid, c] of categorias) if (c.proyecto_id === proyectoId) categorias.delete(cid);
      for (const key of Array.from(usuariosProyecto)) {
        if (key.startsWith(`${proyectoId}::`)) usuariosProyecto.delete(key);
      }
      proyectos.delete(proyectoId);
    },
    async asignarUsuarioProyecto(proyectoId, email, nombre = null) {
      const limpio = normalizarEmail(email);
      await this.asegurarUsuarioParaEmail(limpio, nombre);
      usuariosProyecto.add(`${proyectoId}::${limpio}`);
    },
    async quitarUsuarioProyecto(proyectoId, email) {
      usuariosProyecto.delete(`${proyectoId}::${normalizarEmail(email)}`);
    }
  };
}
