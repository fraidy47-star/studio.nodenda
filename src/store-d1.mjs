import {
  ahoraISO,
  sumarMsISO,
  generarId,
  normalizarEmail,
  safeJsonArray,
  construirJsonPublico
} from './utils.mjs';

const TREINTA_DIAS_MS = 30 * 24 * 60 * 60 * 1000;

export function crearStoreD1(db, r2) {
  async function execAll(sql, params = []) {
    const stmt = params.length ? db.prepare(sql).bind(...params) : db.prepare(sql);
    const res = await stmt.all();
    return res.results || [];
  }

  async function execFirst(sql, params = []) {
    const stmt = params.length ? db.prepare(sql).bind(...params) : db.prepare(sql);
    return (await stmt.first()) || null;
  }

  async function execRun(sql, params = []) {
    const stmt = params.length ? db.prepare(sql).bind(...params) : db.prepare(sql);
    return await stmt.run();
  }

  async function eliminarObjetoR2(r2Key) {
    if (!r2 || !r2Key) return;
    try {
      await r2.delete(r2Key);
    } catch {
      // Ignora si el objeto ya no existía en R2
    }
  }

  async function verificarRateLimit(clave, maxPorVentana, ventanaMs) {
    const ahora = new Date();
    const ahoraStr = ahora.toISOString();
    const fila = await execFirst('SELECT clave, conteo, ventana_fin FROM rate_limits WHERE clave = ?', [clave]);

    if (!fila || fila.ventana_fin <= ahoraStr) {
      const nuevaFin = new Date(ahora.getTime() + ventanaMs).toISOString();
      await execRun(
        'INSERT INTO rate_limits (clave, conteo, ventana_fin) VALUES (?, 1, ?) ON CONFLICT(clave) DO UPDATE SET conteo = 1, ventana_fin = excluded.ventana_fin',
        [clave, nuevaFin]
      );
      return { permitido: true, restante: Math.max(0, maxPorVentana - 1), reintentarEnSeg: 0 };
    }

    if (fila.conteo >= maxPorVentana) {
      const diffMs = Math.max(1000, new Date(fila.ventana_fin).getTime() - ahora.getTime());
      return {
        permitido: false,
        restante: 0,
        reintentarEnSeg: Math.ceil(diffMs / 1000)
      };
    }

    const nuevoConteo = fila.conteo + 1;
    await execRun('UPDATE rate_limits SET conteo = ? WHERE clave = ?', [nuevoConteo, clave]);
    return {
      permitido: true,
      restante: Math.max(0, maxPorVentana - nuevoConteo),
      reintentarEnSeg: 0
    };
  }

  async function buscarUsuarioPorEmail(email) {
    return execFirst('SELECT * FROM usuarios WHERE email = ?', [normalizarEmail(email)]);
  }

  async function asegurarUsuarioParaEmail(email, nombrePorDefecto = null, { esAdmin = false } = {}) {
    const limpio = normalizarEmail(email);
    const existente = await buscarUsuarioPorEmail(limpio);
    if (existente) {
      if (esAdmin && !existente.es_admin) {
        await execRun('UPDATE usuarios SET es_admin = 1 WHERE email = ?', [limpio]);
        return buscarUsuarioPorEmail(limpio);
      }
      return existente;
    }
    const id = generarId('usr');
    const nombre = (nombrePorDefecto || limpio.split('@')[0] || 'Cliente').slice(0, 80);
    await execRun(
      'INSERT INTO usuarios (id, email, nombre, es_admin, password_hash, creado_en) VALUES (?, ?, ?, ?, NULL, ?)',
      [id, limpio, nombre, esAdmin ? 1 : 0, ahoraISO()]
    );
    return buscarUsuarioPorEmail(limpio);
  }

  async function actualizarPasswordUsuario(email, passwordHash) {
    const limpio = normalizarEmail(email);
    await execRun('UPDATE usuarios SET password_hash = ? WHERE email = ?', [passwordHash || null, limpio]);
    return buscarUsuarioPorEmail(limpio);
  }

  async function obtenerProyectosDeUsuario(email) {
    const limpio = normalizarEmail(email);
    const usr = await buscarUsuarioPorEmail(limpio);
    if (usr?.es_admin) {
      return execAll('SELECT * FROM proyectos ORDER BY creado_en ASC');
    }
    return execAll(
      `SELECT p.* FROM proyectos p
       INNER JOIN usuarios_proyecto up ON up.proyecto_id = p.id
       WHERE up.email = ?
       ORDER BY p.creado_en ASC`,
      [limpio]
    );
  }

  async function usuarioTieneAccesoAProyecto(email, proyectoId) {
    const limpio = normalizarEmail(email);
    const usr = await buscarUsuarioPorEmail(limpio);
    if (!usr) return false;
    if (usr.es_admin) return true;
    const rel = await execFirst(
      'SELECT proyecto_id FROM usuarios_proyecto WHERE proyecto_id = ? AND email = ?',
      [proyectoId, limpio]
    );
    return Boolean(rel);
  }

  async function crearCodigoAcceso({ email, codigo_hash, expira_en, ip }) {
    const limpio = normalizarEmail(email);
    await execRun('UPDATE codigos_acceso SET usado = 1 WHERE email = ? AND usado = 0', [limpio]);
    const id = generarId('otp');
    await execRun(
      'INSERT INTO codigos_acceso (id, email, codigo_hash, intentos, expira_en, usado, ip, creado_en) VALUES (?, ?, ?, 0, ?, 0, ?, ?)',
      [id, limpio, codigo_hash, expira_en, String(ip || ''), ahoraISO()]
    );
    return id;
  }

  async function obtenerUltimoCodigoAcceso(email) {
    return execFirst(
      'SELECT * FROM codigos_acceso WHERE email = ? AND usado = 0 ORDER BY creado_en DESC LIMIT 1',
      [normalizarEmail(email)]
    );
  }

  async function incrementarIntentoCodigo(id, marcarUsado) {
    await execRun('UPDATE codigos_acceso SET intentos = intentos + 1, usado = ? WHERE id = ?', [
      marcarUsado ? 1 : 0,
      id
    ]);
  }

  async function marcarCodigoUsado(id) {
    await execRun('UPDATE codigos_acceso SET usado = 1 WHERE id = ?', [id]);
  }

  async function crearSesion({ usuario_id, email, token_hash, csrf_token, modo_soporte_proyecto_id = null, expira_en }) {
    const id = generarId('ses');
    await execRun(
      'INSERT INTO sesiones (id, usuario_id, email, token_hash, csrf_token, modo_soporte_proyecto_id, expira_en, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, usuario_id, normalizarEmail(email), token_hash, csrf_token, modo_soporte_proyecto_id, expira_en, ahoraISO()]
    );
    return execFirst('SELECT * FROM sesiones WHERE id = ?', [id]);
  }

  async function obtenerSesionPorTokenHash(token_hash) {
    const sesion = await execFirst('SELECT * FROM sesiones WHERE token_hash = ?', [token_hash]);
    if (!sesion) return null;
    if (sesion.expira_en <= ahoraISO()) {
      await execRun('DELETE FROM sesiones WHERE id = ?', [sesion.id]);
      return null;
    }
    const usuario = await execFirst('SELECT * FROM usuarios WHERE id = ?', [sesion.usuario_id]);
    if (!usuario) return null;
    return { sesion, usuario };
  }

  async function actualizarModoSoporteSesion(sesionId, proyectoId) {
    await execRun('UPDATE sesiones SET modo_soporte_proyecto_id = ? WHERE id = ?', [proyectoId || null, sesionId]);
  }

  async function eliminarSesion(sesionId) {
    await execRun('DELETE FROM sesiones WHERE id = ?', [sesionId]);
  }

  async function eliminarTodasSesionesUsuario(email) {
    await execRun('DELETE FROM sesiones WHERE email = ?', [normalizarEmail(email)]);
  }

  async function registrarAuditoria({ proyecto_id = null, usuario_email, modo_soporte = false, accion, detalle = '', ip = '' }) {
    await execRun(
      'INSERT INTO auditoria (id, proyecto_id, usuario_email, modo_soporte, accion, detalle, ip, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [generarId('aud'), proyecto_id, normalizarEmail(usuario_email), modo_soporte ? 1 : 0, accion, String(detalle || ''), String(ip || ''), ahoraISO()]
    );
  }

  async function obtenerProyectoPorId(proyectoId) {
    return execFirst('SELECT * FROM proyectos WHERE id = ?', [proyectoId]);
  }

  async function obtenerProyectoPorClavePublica(clavePublica) {
    return execFirst('SELECT * FROM proyectos WHERE clave_publica = ?', [clavePublica]);
  }

  async function purgarPapeleraExpirada(proyectoId) {
    const corte = new Date(Date.now() - TREINTA_DIAS_MS).toISOString();
    const vencidos = await execAll(
      'SELECT id FROM productos WHERE proyecto_id = ? AND eliminado_en IS NOT NULL AND eliminado_en <= ?',
      [proyectoId, corte]
    );
    for (const prod of vencidos) {
      const fotos = await execAll('SELECT id, r2_key FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ?', [
        proyectoId,
        prod.id
      ]);
      for (const f of fotos) {
        await eliminarObjetoR2(f.r2_key);
      }
      await execRun('DELETE FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ?', [proyectoId, prod.id]);
      await execRun('DELETE FROM productos WHERE proyecto_id = ? AND id = ?', [proyectoId, prod.id]);
    }
  }

  async function obtenerCategorias(proyectoId) {
    return execAll('SELECT * FROM categorias WHERE proyecto_id = ? ORDER BY orden ASC, creado_en ASC', [proyectoId]);
  }

  async function obtenerProductosActivos(proyectoId) {
    return execAll(
      'SELECT * FROM productos WHERE proyecto_id = ? AND eliminado_en IS NULL ORDER BY orden ASC, creado_en ASC',
      [proyectoId]
    );
  }

  async function obtenerPapelera(proyectoId) {
    return execAll(
      'SELECT * FROM productos WHERE proyecto_id = ? AND eliminado_en IS NOT NULL ORDER BY eliminado_en DESC',
      [proyectoId]
    );
  }

  async function obtenerFotosProyecto(proyectoId) {
    return execAll(
      'SELECT * FROM fotos_producto WHERE proyecto_id = ? AND pendiente_borrar = 0 ORDER BY orden ASC, creado_en ASC',
      [proyectoId]
    );
  }

  async function obtenerEstadoProyecto(proyectoId) {
    await purgarPapeleraExpirada(proyectoId);
    const proyecto = await obtenerProyectoPorId(proyectoId);
    if (!proyecto) return null;

    const [categorias, productos, papelera, fotos, publicaciones, ultimoLote, correos] = await Promise.all([
      obtenerCategorias(proyectoId),
      obtenerProductosActivos(proyectoId),
      obtenerPapelera(proyectoId),
      obtenerFotosProyecto(proyectoId),
      execAll(
        'SELECT id, proyecto_id, version, autor_email, autor_nombre, resumen, datos_json, creado_en FROM publicaciones WHERE proyecto_id = ? ORDER BY version DESC LIMIT 20',
        [proyectoId]
      ),
      execFirst(
        'SELECT * FROM lotes_precios WHERE proyecto_id = ? AND revertido = 0 ORDER BY creado_en DESC LIMIT 1',
        [proyectoId]
      ),
      execAll('SELECT email FROM usuarios_proyecto WHERE proyecto_id = ? ORDER BY email ASC', [proyectoId])
    ]);

    return {
      proyecto,
      categorias,
      productos,
      papelera,
      fotos,
      publicaciones,
      ultimoLote,
      correos: correos.map((c) => c.email)
    };
  }

  async function crearCategoria(proyectoId, nombre) {
    const maxRow = await execFirst('SELECT COALESCE(MAX(orden), -1) AS max_orden FROM categorias WHERE proyecto_id = ?', [
      proyectoId
    ]);
    const id = generarId('cat');
    const orden = (maxRow?.max_orden ?? -1) + 1;
    await execRun('INSERT INTO categorias (id, proyecto_id, nombre, orden, creado_en) VALUES (?, ?, ?, ?, ?)', [
      id,
      proyectoId,
      nombre,
      orden,
      ahoraISO()
    ]);
    return execFirst('SELECT * FROM categorias WHERE id = ? AND proyecto_id = ?', [id, proyectoId]);
  }

  async function obtenerCategoriaPorId(catId) {
    return execFirst('SELECT * FROM categorias WHERE id = ?', [catId]);
  }

  async function renombrarCategoria(proyectoId, catId, nombre) {
    await execRun('UPDATE categorias SET nombre = ? WHERE id = ? AND proyecto_id = ?', [nombre, catId, proyectoId]);
    return execFirst('SELECT * FROM categorias WHERE id = ? AND proyecto_id = ?', [catId, proyectoId]);
  }

  async function reordenarCategorias(proyectoId, ids) {
    for (let i = 0; i < ids.length; i++) {
      await execRun('UPDATE categorias SET orden = ? WHERE id = ? AND proyecto_id = ?', [i, ids[i], proyectoId]);
    }
    return obtenerCategorias(proyectoId);
  }

  async function contarProductosEnCategoria(proyectoId, catId) {
    const row = await execFirst('SELECT COUNT(*) AS total FROM productos WHERE proyecto_id = ? AND categoria_id = ?', [
      proyectoId,
      catId
    ]);
    return Number(row?.total || 0);
  }

  async function eliminarCategoria(proyectoId, catId, moverACatId = null) {
    if (moverACatId) {
      await execRun('UPDATE productos SET categoria_id = ?, actualizado_en = ? WHERE proyecto_id = ? AND categoria_id = ?', [
        moverACatId,
        ahoraISO(),
        proyectoId,
        catId
      ]);
    }
    await execRun('DELETE FROM categorias WHERE id = ? AND proyecto_id = ?', [catId, proyectoId]);
  }

  async function contarProductosActivos(proyectoId) {
    const row = await execFirst(
      'SELECT COUNT(*) AS total FROM productos WHERE proyecto_id = ? AND eliminado_en IS NULL',
      [proyectoId]
    );
    return Number(row?.total || 0);
  }

  async function obtenerProductoPorId(prodId) {
    return execFirst('SELECT * FROM productos WHERE id = ?', [prodId]);
  }

  async function crearProducto(proyectoId, datos) {
    const maxRow = await execFirst(
      'SELECT COALESCE(MAX(orden), -1) AS max_orden FROM productos WHERE proyecto_id = ? AND eliminado_en IS NULL',
      [proyectoId]
    );
    const id = generarId('prod');
    const ahora = ahoraISO();
    const orden = datos.orden != null ? Number(datos.orden) : (maxRow?.max_orden ?? -1) + 1;
    await execRun(
      `INSERT INTO productos (
        id, proyecto_id, categoria_id, nombre, descripcion, precio, precio_anterior,
        talles_json, colores_json, disponible, visible, destacado, orden, eliminado_en, creado_en, actualizado_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
      [
        id,
        proyectoId,
        datos.categoria_id,
        datos.nombre,
        datos.descripcion || '',
        datos.precio,
        datos.precio_anterior ?? null,
        JSON.stringify(datos.talles || []),
        JSON.stringify(datos.colores || []),
        datos.disponible ? 1 : 0,
        datos.visible ? 1 : 0,
        datos.destacado ? 1 : 0,
        orden,
        ahora,
        ahora
      ]
    );
    return obtenerProductoPorId(id);
  }

  async function actualizarProducto(proyectoId, prodId, datos) {
    await execRun(
      `UPDATE productos SET
        categoria_id = ?, nombre = ?, descripcion = ?, precio = ?, precio_anterior = ?,
        talles_json = ?, colores_json = ?, disponible = ?, visible = ?, destacado = ?, actualizado_en = ?
       WHERE id = ? AND proyecto_id = ?`,
      [
        datos.categoria_id,
        datos.nombre,
        datos.descripcion || '',
        datos.precio,
        datos.precio_anterior ?? null,
        JSON.stringify(datos.talles || []),
        JSON.stringify(datos.colores || []),
        datos.disponible ? 1 : 0,
        datos.visible ? 1 : 0,
        datos.destacado ? 1 : 0,
        ahoraISO(),
        prodId,
        proyectoId
      ]
    );
    return obtenerProductoPorId(prodId);
  }

  async function duplicarProducto(proyectoId, prodOriginal) {
    const copia = await crearProducto(proyectoId, {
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
    const fotosOrig = await execAll(
      'SELECT * FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0 ORDER BY orden ASC',
      [proyectoId, prodOriginal.id]
    );
    for (const f of fotosOrig) {
      const nuevaFotoId = generarId('foto');
      const ext = f.r2_key.split('.').pop() || 'webp';
      const nuevaKey = `proyectos/${proyectoId}/productos/${copia.id}/${nuevaFotoId}.${ext}`;
      if (r2) {
        const obj = await r2.get(f.r2_key);
        if (obj) {
          const bytes = new Uint8Array(await obj.arrayBuffer());
          await r2.put(nuevaKey, bytes, { httpMetadata: obj.httpMetadata || { contentType: 'image/webp' } });
        }
      }
      await execRun(
        'INSERT INTO fotos_producto (id, proyecto_id, producto_id, r2_key, url, orden, ancho, alto, peso_bytes, pendiente_borrar, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
        [
          nuevaFotoId,
          proyectoId,
          copia.id,
          nuevaKey,
          `/api/proyectos/${proyectoId}/fotos/${nuevaFotoId}`,
          f.orden,
          f.ancho,
          f.alto,
          f.peso_bytes,
          ahoraISO()
        ]
      );
    }
    return copia;
  }

  async function reordenarProductos(proyectoId, ids) {
    for (let i = 0; i < ids.length; i++) {
      await execRun('UPDATE productos SET orden = ?, actualizado_en = ? WHERE id = ? AND proyecto_id = ?', [
        i,
        ahoraISO(),
        ids[i],
        proyectoId
      ]);
    }
  }

  async function enviarProductoAPapelera(proyectoId, prodId) {
    await execRun('UPDATE productos SET eliminado_en = ?, actualizado_en = ? WHERE id = ? AND proyecto_id = ?', [
      ahoraISO(),
      ahoraISO(),
      prodId,
      proyectoId
    ]);
  }

  async function restaurarProducto(proyectoId, prodId) {
    await execRun('UPDATE productos SET eliminado_en = NULL, actualizado_en = ? WHERE id = ? AND proyecto_id = ?', [
      ahoraISO(),
      prodId,
      proyectoId
    ]);
    return obtenerProductoPorId(prodId);
  }

  async function eliminarProductoDefinitivo(proyectoId, prodId) {
    const fotos = await execAll('SELECT id, r2_key FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ?', [
      proyectoId,
      prodId
    ]);
    for (const f of fotos) {
      await eliminarObjetoR2(f.r2_key);
    }
    await execRun('DELETE FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ?', [proyectoId, prodId]);
    await execRun('DELETE FROM productos WHERE id = ? AND proyecto_id = ?', [prodId, proyectoId]);
  }

  async function contarFotosActivasProducto(proyectoId, prodId) {
    const row = await execFirst(
      'SELECT COUNT(*) AS total FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0',
      [proyectoId, prodId]
    );
    return Number(row?.total || 0);
  }

  async function obtenerFotoPorId(fotoId) {
    return execFirst('SELECT * FROM fotos_producto WHERE id = ?', [fotoId]);
  }

  async function subirFoto({ fotoId, proyecto_id, producto_id, bytes, mime, ext, ancho, alto, reemplazar_foto_id = null }) {
    const r2Key = `proyectos/${proyecto_id}/productos/${producto_id}/${fotoId}.${ext}`;
    if (r2) {
      await r2.put(r2Key, bytes, { httpMetadata: { contentType: mime } });
    }
    let orden = 0;
    if (reemplazar_foto_id) {
      const vieja = await execFirst(
        'SELECT * FROM fotos_producto WHERE id = ? AND proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0',
        [reemplazar_foto_id, proyecto_id, producto_id]
      );
      if (vieja) {
        orden = vieja.orden;
        await execRun('UPDATE fotos_producto SET pendiente_borrar = 1 WHERE id = ? AND proyecto_id = ?', [
          vieja.id,
          proyecto_id
        ]);
      }
    } else {
      const maxRow = await execFirst(
        'SELECT COALESCE(MAX(orden), -1) AS max_orden FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0',
        [proyecto_id, producto_id]
      );
      orden = (maxRow?.max_orden ?? -1) + 1;
    }

    const url = `/api/proyectos/${proyecto_id}/fotos/${fotoId}`;
    await execRun(
      'INSERT INTO fotos_producto (id, proyecto_id, producto_id, r2_key, url, orden, ancho, alto, peso_bytes, pendiente_borrar, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
      [fotoId, proyecto_id, producto_id, r2Key, url, orden, Number(ancho || 0), Number(alto || 0), bytes.byteLength, ahoraISO()]
    );
    return obtenerFotoPorId(fotoId);
  }

  async function reordenarFotos(proyectoId, prodId, ids) {
    for (let i = 0; i < ids.length; i++) {
      await execRun(
        'UPDATE fotos_producto SET orden = ? WHERE id = ? AND proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0',
        [i, ids[i], proyectoId, prodId]
      );
    }
    return execAll(
      'SELECT * FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0 ORDER BY orden ASC',
      [proyectoId, prodId]
    );
  }

  async function marcarFotoParaBorrar(proyectoId, prodId, fotoId) {
    await execRun('UPDATE fotos_producto SET pendiente_borrar = 1 WHERE id = ? AND proyecto_id = ? AND producto_id = ?', [
      fotoId,
      proyectoId,
      prodId
    ]);
    const restantes = await execAll(
      'SELECT id FROM fotos_producto WHERE proyecto_id = ? AND producto_id = ? AND pendiente_borrar = 0 ORDER BY orden ASC',
      [proyectoId, prodId]
    );
    for (let i = 0; i < restantes.length; i++) {
      await execRun('UPDATE fotos_producto SET orden = ? WHERE id = ?', [i, restantes[i].id]);
    }
  }

  async function obtenerArchivoFoto(r2Key) {
    if (!r2) return null;
    const obj = await r2.get(r2Key);
    if (!obj) return null;
    const bytes = new Uint8Array(await obj.arrayBuffer());
    return {
      bytes,
      contentType: obj.httpMetadata?.contentType || 'image/webp'
    };
  }

  async function aplicarLotePrecios(proyectoId, { porcentaje, categoria_id = null }) {
    const prods = categoria_id
      ? await execAll(
          'SELECT id, nombre, precio FROM productos WHERE proyecto_id = ? AND categoria_id = ? AND eliminado_en IS NULL ORDER BY orden ASC',
          [proyectoId, categoria_id]
        )
      : await execAll(
          'SELECT id, nombre, precio FROM productos WHERE proyecto_id = ? AND eliminado_en IS NULL ORDER BY orden ASC',
          [proyectoId]
        );

    const snapshot = prods.map((p) => ({ id: p.id, precio: p.precio }));
    const ahora = ahoraISO();
    const cambios = [];
    for (const p of prods) {
      const nuevo = Math.max(0, Math.round(p.precio * (1 + porcentaje / 100)));
      await execRun('UPDATE productos SET precio = ?, actualizado_en = ? WHERE id = ? AND proyecto_id = ?', [
        nuevo,
        ahora,
        p.id,
        proyectoId
      ]);
      cambios.push({ id: p.id, nombre: p.nombre, precio_anterior: p.precio, precio_nuevo: nuevo });
    }

    const loteId = generarId('lote');
    await execRun(
      'INSERT INTO lotes_precios (id, proyecto_id, porcentaje, categoria_id, snapshot_precios_json, revertido, creado_en) VALUES (?, ?, ?, ?, ?, 0, ?)',
      [loteId, proyectoId, porcentaje, categoria_id || null, JSON.stringify(snapshot), ahora]
    );

    return { lote_id: loteId, porcentaje, cantidad: cambios.length, cambios };
  }

  async function deshacerLotePrecios(proyectoId, loteId = null) {
    const lote = loteId
      ? await execFirst('SELECT * FROM lotes_precios WHERE id = ? AND proyecto_id = ? AND revertido = 0', [
          loteId,
          proyectoId
        ])
      : await execFirst(
          'SELECT * FROM lotes_precios WHERE proyecto_id = ? AND revertido = 0 ORDER BY creado_en DESC LIMIT 1',
          [proyectoId]
        );
    if (!lote) return null;

    const snapshot = safeJsonArray(lote.snapshot_precios_json);
    const ahora = ahoraISO();
    for (const item of snapshot) {
      await execRun('UPDATE productos SET precio = ?, actualizado_en = ? WHERE id = ? AND proyecto_id = ?', [
        item.precio,
        ahora,
        item.id,
        proyectoId
      ]);
    }
    await execRun('UPDATE lotes_precios SET revertido = 1 WHERE id = ? AND proyecto_id = ?', [lote.id, proyectoId]);
    return { lote_id: lote.id, restaurados: snapshot.length };
  }

  async function publicarProyecto(proyectoId, { autor_email, autor_nombre, resumen }) {
    await purgarPapeleraExpirada(proyectoId);
    const proyecto = await obtenerProyectoPorId(proyectoId);
    if (!proyecto) return null;

    const categorias = await obtenerCategorias(proyectoId);
    const productosActivos = await obtenerProductosActivos(proyectoId);
    const fotos = await obtenerFotosProyecto(proyectoId);
    const fotosMap = new Map();
    for (const f of fotos) {
      if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
      fotosMap.get(f.producto_id).push(f);
    }

    const nuevaVersion = Number(proyecto.version_publicada || 0) + 1;
    const payloadPublico = construirJsonPublico(proyecto, categorias, productosActivos, fotosMap, nuevaVersion);
    const pubId = generarId('pub');
    const ahora = ahoraISO();

    await execRun(
      'INSERT INTO publicaciones (id, proyecto_id, version, autor_email, autor_nombre, resumen, datos_json, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [
        pubId,
        proyectoId,
        nuevaVersion,
        normalizarEmail(autor_email),
        autor_nombre,
        resumen,
        JSON.stringify(payloadPublico),
        ahora
      ]
    );

    await execRun('UPDATE proyectos SET version_publicada = ?, actualizado_en = ? WHERE id = ?', [
      nuevaVersion,
      ahora,
      proyectoId
    ]);

    // Eliminar de R2 y de la tabla fotos_producto las fotos reemplazadas o borradas
    const pendientes = await execAll(
      'SELECT id, r2_key FROM fotos_producto WHERE proyecto_id = ? AND pendiente_borrar = 1',
      [proyectoId]
    );
    const clavesBorradas = [];
    for (const f of pendientes) {
      await eliminarObjetoR2(f.r2_key);
      clavesBorradas.push(f.r2_key);
      await execRun('DELETE FROM fotos_producto WHERE id = ? AND proyecto_id = ?', [f.id, proyectoId]);
    }

    // Conservar solo las últimas 20 publicaciones por proyecto
    const todasPubs = await execAll(
      'SELECT id FROM publicaciones WHERE proyecto_id = ? ORDER BY version DESC',
      [proyectoId]
    );
    for (let i = 20; i < todasPubs.length; i++) {
      await execRun('DELETE FROM publicaciones WHERE id = ? AND proyecto_id = ?', [todasPubs[i].id, proyectoId]);
    }

    return {
      version: nuevaVersion,
      publicacion_id: pubId,
      resumen,
      payload: payloadPublico,
      claves_r2_borradas: clavesBorradas
    };
  }

  async function obtenerPublicacion(proyectoId, version) {
    return execFirst('SELECT * FROM publicaciones WHERE proyecto_id = ? AND version = ?', [proyectoId, Number(version)]);
  }

  async function obtenerUltimaPublicacion(proyectoId) {
    return execFirst('SELECT * FROM publicaciones WHERE proyecto_id = ? ORDER BY version DESC LIMIT 1', [proyectoId]);
  }

  async function restaurarPublicacion(proyectoId, pub, { autor_email, autor_nombre }) {
    const snap = JSON.parse(pub.datos_json);
    const proyecto = await obtenerProyectoPorId(proyectoId);
    if (!proyecto) return null;
    const ahora = ahoraISO();

    // Limpiar categorías y productos actuales del borrador y restaurar exactamente los del snapshot
    await execRun('DELETE FROM fotos_producto WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM productos WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM categorias WHERE proyecto_id = ?', [proyectoId]);

    for (let i = 0; i < (snap.categorias || []).length; i++) {
      const c = snap.categorias[i];
      await execRun('INSERT INTO categorias (id, proyecto_id, nombre, orden, creado_en) VALUES (?, ?, ?, ?, ?)', [
        c.id,
        proyectoId,
        c.nombre,
        c.orden ?? i,
        ahora
      ]);
    }

    for (let i = 0; i < (snap.productos || []).length; i++) {
      const p = snap.productos[i];
      await execRun(
        `INSERT INTO productos (
          id, proyecto_id, categoria_id, nombre, descripcion, precio, precio_anterior,
          talles_json, colores_json, disponible, visible, destacado, orden, eliminado_en, creado_en, actualizado_en
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`,
        [
          p.id,
          proyectoId,
          p.categoria_id,
          p.nombre,
          p.descripcion || '',
          p.precio,
          p.precio_anterior ?? null,
          JSON.stringify(p.talles || []),
          JSON.stringify(p.colores || []),
          p.disponible ? 1 : 0,
          p.visible !== false ? 1 : 0,
          p.destacado ? 1 : 0,
          p.orden ?? i,
          ahora,
          ahora
        ]
      );

      for (let j = 0; j < (p.fotos || []).length; j++) {
        const f = p.fotos[j];
        const r2Key = f.r2_key || `proyectos/${proyectoId}/productos/${p.id}/${f.id}.webp`;
        await execRun(
          'INSERT INTO fotos_producto (id, proyecto_id, producto_id, r2_key, url, orden, ancho, alto, peso_bytes, pendiente_borrar, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)',
          [
            f.id,
            proyectoId,
            p.id,
            r2Key,
            `/api/proyectos/${proyectoId}/fotos/${f.id}`,
            j,
            f.ancho || 0,
            f.alto || 0,
            f.peso_bytes || 0,
            ahora
          ]
        );
      }
    }

    return publicarProyecto(proyectoId, {
      autor_email,
      autor_nombre,
      resumen: `Restauró la publicación v${pub.version}`
    });
  }

  async function listarTodosProyectos() {
    const proyectos = await execAll('SELECT * FROM proyectos ORDER BY creado_en DESC');
    const out = [];
    for (const p of proyectos) {
      const [correos, prodCount, ultimaPub] = await Promise.all([
        execAll('SELECT email FROM usuarios_proyecto WHERE proyecto_id = ? ORDER BY email ASC', [p.id]),
        execFirst('SELECT COUNT(*) AS total FROM productos WHERE proyecto_id = ? AND eliminado_en IS NULL', [p.id]),
        execFirst('SELECT version, creado_en, autor_email FROM publicaciones WHERE proyecto_id = ? ORDER BY version DESC LIMIT 1', [p.id])
      ]);
      out.push({
        ...p,
        correos: correos.map((c) => c.email),
        productos_activos: Number(prodCount?.total || 0),
        ultima_publicacion: ultimaPub || null
      });
    }
    return out;
  }

  async function obtenerAuditoriaProyecto(proyectoId, limit = 40) {
    if (proyectoId) {
      return execAll('SELECT * FROM auditoria WHERE proyecto_id = ? ORDER BY creado_en DESC LIMIT ?', [
        proyectoId,
        limit
      ]);
    }
    return execAll('SELECT * FROM auditoria ORDER BY creado_en DESC LIMIT ?', [limit]);
  }

  async function crearProyectoAdmin(datos) {
    const id = generarId('proy');
    const clavePublica = `pub_${generarId('').replace('_', '')}`;
    const ahora = ahoraISO();
    await execRun(
      `INSERT INTO proyectos (
        id, nombre, slug, clave_publica, plan, limite_productos, limite_fotos, proporcion_fotos,
        direccion_sitio, direcciones_extra, estado, es_prueba, version_publicada, creado_en, actualizado_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo', ?, 0, ?, ?)`,
      [
        id,
        datos.nombre,
        datos.slug,
        clavePublica,
        datos.plan,
        datos.limite_productos,
        datos.limite_fotos,
        datos.proporcion_fotos,
        datos.direccion_sitio,
        datos.direcciones_extra || '',
        datos.es_prueba ? 1 : 0,
        ahora,
        ahora
      ]
    );

    const cats = datos.categorias_iniciales?.length ? datos.categorias_iniciales : ['General'];
    for (let i = 0; i < cats.length; i++) {
      await execRun('INSERT INTO categorias (id, proyecto_id, nombre, orden, creado_en) VALUES (?, ?, ?, ?, ?)', [
        generarId('cat'),
        id,
        cats[i],
        i,
        ahora
      ]);
    }

    for (const email of datos.correos || []) {
      const limpio = normalizarEmail(email);
      await asegurarUsuarioParaEmail(limpio);
      await execRun('INSERT OR IGNORE INTO usuarios_proyecto (proyecto_id, email, creado_en) VALUES (?, ?, ?)', [
        id,
        limpio,
        ahora
      ]);
    }

    return obtenerProyectoPorId(id);
  }

  async function actualizarProyectoAdmin(proyectoId, datos) {
    await execRun(
      `UPDATE proyectos SET
        nombre = ?, plan = ?, limite_productos = ?, limite_fotos = ?, proporcion_fotos = ?,
        direccion_sitio = ?, direcciones_extra = ?, actualizado_en = ?
       WHERE id = ?`,
      [
        datos.nombre,
        datos.plan,
        datos.limite_productos,
        datos.limite_fotos,
        datos.proporcion_fotos,
        datos.direccion_sitio,
        datos.direcciones_extra || '',
        ahoraISO(),
        proyectoId
      ]
    );
    return obtenerProyectoPorId(proyectoId);
  }

  async function cambiarEstadoProyectoAdmin(proyectoId, estado) {
    await execRun('UPDATE proyectos SET estado = ?, actualizado_en = ? WHERE id = ?', [estado, ahoraISO(), proyectoId]);
    return obtenerProyectoPorId(proyectoId);
  }

  async function eliminarProyectoAdmin(proyectoId) {
    const fotos = await execAll('SELECT r2_key FROM fotos_producto WHERE proyecto_id = ?', [proyectoId]);
    for (const f of fotos) {
      await eliminarObjetoR2(f.r2_key);
    }
    await execRun('DELETE FROM fotos_producto WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM productos WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM categorias WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM publicaciones WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM lotes_precios WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM usuarios_proyecto WHERE proyecto_id = ?', [proyectoId]);
    await execRun('DELETE FROM proyectos WHERE id = ?', [proyectoId]);
  }

  async function asignarUsuarioProyecto(proyectoId, email, nombre = null) {
    const limpio = normalizarEmail(email);
    await asegurarUsuarioParaEmail(limpio, nombre);
    if (nombre) {
      await execRun('UPDATE usuarios SET nombre = ? WHERE email = ? AND es_admin = 0', [nombre, limpio]);
    }
    await execRun('INSERT OR IGNORE INTO usuarios_proyecto (proyecto_id, email, creado_en) VALUES (?, ?, ?)', [
      proyectoId,
      limpio,
      ahoraISO()
    ]);
  }

  async function quitarUsuarioProyecto(proyectoId, email) {
    await execRun('DELETE FROM usuarios_proyecto WHERE proyecto_id = ? AND email = ?', [
      proyectoId,
      normalizarEmail(email)
    ]);
  }

  return {
    tipo: 'd1',
    verificarRateLimit,
    buscarUsuarioPorEmail,
    asegurarUsuarioParaEmail,
    actualizarPasswordUsuario,
    obtenerProyectosDeUsuario,
    usuarioTieneAccesoAProyecto,
    crearCodigoAcceso,
    obtenerUltimoCodigoAcceso,
    incrementarIntentoCodigo,
    marcarCodigoUsado,
    crearSesion,
    obtenerSesionPorTokenHash,
    actualizarModoSoporteSesion,
    eliminarSesion,
    eliminarTodasSesionesUsuario,
    registrarAuditoria,
    obtenerProyectoPorId,
    obtenerProyectoPorClavePublica,
    obtenerEstadoProyecto,
    crearCategoria,
    obtenerCategoriaPorId,
    renombrarCategoria,
    reordenarCategorias,
    contarProductosEnCategoria,
    eliminarCategoria,
    contarProductosActivos,
    obtenerProductoPorId,
    crearProducto,
    actualizarProducto,
    duplicarProducto,
    reordenarProductos,
    enviarProductoAPapelera,
    restaurarProducto,
    eliminarProductoDefinitivo,
    contarFotosActivasProducto,
    obtenerFotoPorId,
    subirFoto,
    reordenarFotos,
    marcarFotoParaBorrar,
    obtenerArchivoFoto,
    aplicarLotePrecios,
    deshacerLotePrecios,
    publicarProyecto,
    obtenerPublicacion,
    obtenerUltimaPublicacion,
    restaurarPublicacion,
    listarTodosProyectos,
    obtenerAuditoriaProyecto,
    crearProyectoAdmin,
    actualizarProyectoAdmin,
    cambiarEstadoProyectoAdmin,
    eliminarProyectoAdmin,
    asignarUsuarioProyecto,
    quitarUsuarioProyecto
  };
}
