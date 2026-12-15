import { responderNodo } from './nodo-ia.mjs';
import { esRutaEditor, manejarEditor } from './ediciones.mjs';

const datosEditor = new Map();
const memoriaEditor = {
  get: async (k) => datosEditor.get(k),
  put: async (k, v) => { datosEditor.set(k, v); },
  delete: async (k) => datosEditor.delete(k)
};
import {
  PLANES,
  nombrePlan,
  obtenerServicioDePlan,
  PROPORCIONES_VALIDAS,
  MAX_BYTES_FOTO,
  WHATSAPP_ESTUDIO_DEFAULT,
  ahoraISO,
  sumarMsISO,
  randomHex,
  generarId,
  generarCodigoOtp,
  sha256Hex,
  firmarHmac,
  comparacionConstante,
  validarPassword,
  hashPassword,
  verificarPassword,
  normalizarEmail,
  esEmailValido,
  crearSlug,
  validarTextoPlano,
  validarListaVariantes,
  validarPrecio,
  detectarTipoImagen,
  normalizarUrlSitio,
  obtenerOrigenesPermitidos,
  parsearCookies,
  construirJsonPublico,
  calcularResumenCambios,
  generarCsvProductos,
  parsearCsv,
  linkWhatsApp,
  safeJsonArray
} from './utils.mjs';

const TREINTA_DIAS_SEG = 30 * 24 * 60 * 60;
const TREINTA_DIAS_MS = TREINTA_DIAS_SEG * 1000;
const DIEZ_MIN_MS = 10 * 60 * 1000;
const DOS_HORAS_MS = 2 * 60 * 60 * 1000;

export const PANEL_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "frame-src 'self' https: http:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'"
].join('; ');

function obtenerIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '127.0.0.1'
  );
}

function obtenerSecreto(env) {
  return env?.SESSION_SECRET || env?.HMAC_SECRET || 'nodenda-clave-desarrollo-local-2026';
}

function respuestaJson(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

async function leerJson(request) {
  try {
    const txt = await request.text();
    if (!txt) return {};
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

function headersCorsParaPublico(proyecto, request) {
  const origin = request.headers.get('origin');
  const reqOrigin = new URL(request.url).origin.toLowerCase();
  const permitidos = obtenerOrigenesPermitidos(proyecto, reqOrigin);
  if (!origin) {
    return { autorizado: true, headers: { Vary: 'Origin' }, permitidos };
  }
  const origNorm = origin.toLowerCase();
  if (permitidos.includes(origNorm)) {
    return {
      autorizado: true,
      permitidos,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '3600',
        Vary: 'Origin'
      }
    };
  }
  return { autorizado: false, headers: { Vary: 'Origin' }, permitidos };
}

async function enviarCorreoOtpSiCorresponde({ env, email, codigo }) {
  const resendKey = env?.RESEND_API_KEY;
  const modoPrueba = String(env?.MODO_PRUEBA || 'true').toLowerCase() === 'true';
  if (!resendKey || modoPrueba) {
    return { enviadoPorCorreo: false, codigoPrueba: codigo };
  }
  const remitente = env?.REMITENTE_CORREO || 'Studio Nodenda <no-responder@nodenda.shop>';
  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: remitente,
      to: [email],
      subject: `Tu código para entrar al panel de Studio Nodenda: ${codigo}`,
      text: `Hola,\n\nTu código de ingreso de un solo uso es: ${codigo}\nVence en 10 minutos.\n\nSi no pediste este código, ignorá este correo.\nStudio Nodenda`
    })
  });
  if (!resp.ok) {
    throw new Error(`No pudimos enviar el correo (${resp.status}).`);
  }
  return { enviadoPorCorreo: true, codigoPrueba: null };
}

async function generarUrlPreviewFoto(proyecto, fotoId, env) {
  const exp = String(Date.now() + DOS_HORAS_MS);
  const sig = await firmarHmac(`${proyecto.id}:${fotoId}:${exp}`, obtenerSecreto(env));
  return `/api/publico/${proyecto.clave_publica}/fotos/${fotoId}?vp=${sig}&exp=${exp}`;
}

async function invalidarCachePublico(cache, clavePublica, baseOrigin) {
  if (!cache || !clavePublica) return;
  const claves = [
    `https://cache.nodenda.internal/publico/${clavePublica}/productos.json`,
    `${baseOrigin}/api/publico/${clavePublica}/productos.json`
  ];
  for (const k of claves) {
    try {
      await cache.delete(new Request(k));
    } catch {
      // ignore
    }
  }
}

export async function manejarPeticion(request, { store, env = {}, cache = null, serveAsset = null } = {}) {
  const url = new URL(request.url);
  const pathname = url.pathname;
  const method = request.method.toUpperCase();

  // Las contraseñas se calculan en el Durable Object para no superar los 10 ms del plan gratis.
  const derivar = env?.EDICIONES
    ? async (password, salt, iteraciones) => {
        const objeto = env.EDICIONES.get(env.EDICIONES.idFromName('claves'));
        const r = await objeto.fetch('https://interno/interno/derivar', {
          method: 'POST',
          body: JSON.stringify({ password, salt, iteraciones })
        });
        if (!r.ok) throw new Error('No se pudo comprobar la contraseña.');
        return (await r.json()).hash;
      }
    : undefined;

  // 0. Editor del sitio institucional (contraseña propia, guardado en un Durable Object)
  if (esRutaEditor(pathname)) {
    if (env?.EDICIONES) return env.EDICIONES.get(env.EDICIONES.idFromName('sitio')).fetch(request);
    if (env?.ENTORNO === 'desarrollo') return manejarEditor(request, env, memoriaEditor);
    return new Response('window.EDICIONES={};', { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
  }

  const whatsappEstudio = env?.WHATSAPP_ESTUDIO || WHATSAPP_ESTUDIO_DEFAULT;
  const correosCreadora = new Set([
    'studionodenda@gmail.com',
    'sistemanodenda@gmail.com',
    ...String(env?.EMAIL_ESTUDIO || '')
      .split(',')
      .map(normalizarEmail)
      .filter(Boolean),
    ...String(env?.ADMIN_EMAILS || '')
      .split(',')
      .map(normalizarEmail)
      .filter(Boolean)
  ]);
  const esEmailCreadora = (correo) => correosCreadora.has(normalizarEmail(correo));
  // Las cuentas de prueba solo sirven en desarrollo local.
  const esCuentaDePrueba = (correo) =>
    env?.ENTORNO !== 'desarrollo' && (correo.endsWith('@prueba.nodenda.shop') || correo === 'admin@nodenda.shop');

  // 1. Salud / diagnóstico rápido (sin exponer secretos)
  if (pathname === '/api/salud' && method === 'GET') {
    return respuestaJson({
      ok: true,
      servicio: 'studio-nodenda-panel',
      almacenamiento: store.tipo,
      modo_prueba: String(env?.MODO_PRUEBA || 'true').toLowerCase() === 'true'
    });
  }

  // Nodo con IA (Gemini). La clave es un secreto del Worker, nunca va al navegador.
  if (pathname === '/api/nodo') return responderNodo(request, env);

  // 2. Endpoint público de productos y fotos (CORS restringido por proyecto, caché 60 s)
  const pubJsonMatch = pathname.match(/^\/api\/publico\/([a-zA-Z0-9_-]+)\/productos\.json$/);
  if (pubJsonMatch) {
    const clavePublica = pubJsonMatch[1];
    const proyecto = await store.obtenerProyectoPorClavePublica(clavePublica);
    if (!proyecto) {
      return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);
    }
    if (proyecto.estado === 'pausado') {
      return respuestaJson({ error: 'Este catálogo se encuentra pausado temporalmente.' }, 403);
    }

    const cors = headersCorsParaPublico(proyecto, request);
    if (method === 'OPTIONS') {
      return new Response(null, { status: cors.autorizado ? 204 : 403, headers: cors.headers });
    }
    if (method !== 'GET') {
      return respuestaJson({ error: 'Método no permitido.' }, 405, cors.headers);
    }
    if (!cors.autorizado) {
      return respuestaJson({ error: 'Origen no autorizado para este catálogo.' }, 403, cors.headers);
    }

    const cacheReq = new Request(`https://cache.nodenda.internal/publico/${clavePublica}/productos.json`);
    if (cache) {
      const cached = await cache.match(cacheReq);
      if (cached) {
        const headers = new Headers(cached.headers);
        Object.entries(cors.headers).forEach(([k, v]) => headers.set(k, v));
        headers.set('Cache-Control', 'public, max-age=60');
        headers.set('X-Nodenda-Cache', 'HIT');
        return new Response(cached.body, { status: 200, headers });
      }
    }

    const pub = await store.obtenerUltimaPublicacion(proyecto.id);
    let payload;
    if (pub) {
      const snap = JSON.parse(pub.datos_json);
      payload = {
        ...snap,
        productos: (snap.productos || [])
          .filter((p) => p.visible !== false)
          .map((p) => ({
            ...p,
            fotos: (p.fotos || []).map((f) => ({
              id: f.id,
              url: f.url,
              ancho: f.ancho || 0,
              alto: f.alto || 0
            }))
          }))
      };
    } else {
      payload = {
        version: 0,
        generado_en: ahoraISO(),
        proyecto: {
          id: proyecto.id,
          nombre: proyecto.nombre,
          slug: proyecto.slug,
          plan: nombrePlan(proyecto.plan),
          proporcion_fotos: proyecto.proporcion_fotos
        },
        categorias: [],
        productos: []
      };
    }

    const bodyText = JSON.stringify(payload);
    if (cache) {
      await cache.put(
        cacheReq,
        new Response(bodyText, {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'public, max-age=60'
          }
        })
      );
    }

    return new Response(bodyText, {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
        'X-Content-Type-Options': 'nosniff',
        'X-Nodenda-Cache': 'MISS',
        ...cors.headers
      }
    });
  }

  const pubFotoMatch = pathname.match(/^\/api\/publico\/([a-zA-Z0-9_-]+)\/fotos\/([a-zA-Z0-9_.-]+)$/);
  if (pubFotoMatch) {
    const clavePublica = pubFotoMatch[1];
    const fotoId = pubFotoMatch[2].replace(/\.(webp|jpg|jpeg|png|gif)$/i, '');
    const proyecto = await store.obtenerProyectoPorClavePublica(clavePublica);
    if (!proyecto) return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);

    const cors = headersCorsParaPublico(proyecto, request);
    if (method === 'OPTIONS') {
      return new Response(null, { status: cors.autorizado ? 204 : 403, headers: cors.headers });
    }
    if (method !== 'GET') return respuestaJson({ error: 'Método no permitido.' }, 405, cors.headers);
    if (!cors.autorizado) return respuestaJson({ error: 'Origen no autorizado.' }, 403, cors.headers);

    const foto = await store.obtenerFotoPorId(fotoId);
    if (!foto) return respuestaJson({ error: 'Foto no encontrada.' }, 404, cors.headers);
    if (foto.proyecto_id !== proyecto.id) {
      return respuestaJson({ error: 'No tenés permiso para acceder a esta foto.' }, 403, cors.headers);
    }

    // Verificar si es una vista previa firmada o una foto ya publicada
    const vpSig = url.searchParams.get('vp');
    const vpExp = url.searchParams.get('exp');
    let autorizadoPorPreview = false;
    if (vpSig && vpExp && Number(vpExp) > Date.now()) {
      const esperado = await firmarHmac(`${proyecto.id}:${fotoId}:${vpExp}`, obtenerSecreto(env));
      autorizadoPorPreview = comparacionConstante(vpSig, esperado);
    }

    if (!autorizadoPorPreview) {
      const pub = await store.obtenerUltimaPublicacion(proyecto.id);
      const estaPublicada =
        pub &&
        (JSON.parse(pub.datos_json).productos || []).some(
          (p) => p.visible !== false && (p.fotos || []).some((f) => f.id === fotoId)
        );
      if (!estaPublicada) {
        return respuestaJson({ error: 'Foto todavía no publicada.' }, 404, cors.headers);
      }
    }

    const archivo = await store.obtenerArchivoFoto(foto.r2_key);
    if (!archivo) return respuestaJson({ error: 'Archivo no encontrado en almacenamiento.' }, 404, cors.headers);

    return new Response(archivo.bytes, {
      status: 200,
      headers: {
        'Content-Type': archivo.contentType || 'image/webp',
        'Cache-Control': autorizadoPorPreview ? 'no-store' : 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        ...cors.headers
      }
    });
  }

  // 3. Autenticación sin contraseña (código por correo + sesión HttpOnly)
  if (pathname === '/api/auth/solicitar-codigo' && method === 'POST') {
    const ip = obtenerIp(request);
    const rlIp = await store.verificarRateLimit(`otp_ip:${ip}`, 15, 60 * 1000);
    if (!rlIp.permitido) {
      return respuestaJson(
        { error: `Hiciste muchos pedidos seguidos. Esperá ${rlIp.reintentarEnSeg} segundos.` },
        429,
        { 'Retry-After': String(rlIp.reintentarEnSeg) }
      );
    }

    const body = await leerJson(request);
    if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);
    const email = normalizarEmail(body.email);
    if (esCuentaDePrueba(email)) return respuestaJson({ error: 'Ese correo no está habilitado.' }, 403);
    if (!esEmailValido(email)) {
      return respuestaJson({ error: 'Ingresá un correo electrónico válido.' }, 400);
    }

    const rlMail = await store.verificarRateLimit(`otp_mail:${email}`, 10, 60 * 1000);
    if (!rlMail.permitido) {
      return respuestaJson(
        { error: `Esperá ${rlMail.reintentarEnSeg} segundos antes de pedir otro código.` },
        429,
        { 'Retry-After': String(rlMail.reintentarEnSeg) }
      );
    }

    let usuario = await store.buscarUsuarioPorEmail(email);
    if (esEmailCreadora(email) && (!usuario || !usuario.es_admin)) {
      usuario = await store.asegurarUsuarioParaEmail(email, 'Creadora Studio Nodenda', { esAdmin: true });
    }
    const proyectos = await store.obtenerProyectosDeUsuario(email);
    if (!usuario && proyectos.length === 0) {
      return respuestaJson(
        {
          error: 'Ese correo no está habilitado todavía. Pedile acceso a Studio Nodenda por WhatsApp.',
          whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, necesito acceso al panel para ${email}.`)
        },
        403
      );
    }
    if (!usuario?.es_admin && proyectos.length === 0) {
      return respuestaJson(
        {
          error: 'Tu correo no tiene ningún proyecto asignado en este momento.',
          whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, mi correo ${email} no tiene proyecto asignado.`)
        },
        403
      );
    }

    const codigo = generarCodigoOtp();
    const codigoHash = await sha256Hex(`${email}:${codigo}:${obtenerSecreto(env)}`);
    await store.crearCodigoAcceso({
      email,
      codigo_hash: codigoHash,
      expira_en: new Date(Date.now() + DIEZ_MIN_MS).toISOString(),
      ip
    });

    try {
      const envio = await enviarCorreoOtpSiCorresponde({ env, email, codigo });
      // Una cuenta de administración nunca muestra su código en pantalla fuera del entorno local si ya tiene clave configurada.
      const esCuentaAdmin = Boolean(usuario?.es_admin) || esEmailCreadora(email);
      const tieneClaveAdmin = Boolean(usuario?.password_hash) || String(env?.EDITOR_PASSWORD || '').trim().length > 0;
      if (envio.codigoPrueba && esCuentaAdmin && tieneClaveAdmin && env?.ENTORNO !== 'desarrollo') {
        return respuestaJson(
          { error: 'Para administrar, entrá por la pestaña Contraseña con la clave que cargaste en Cloudflare (EDITOR_PASSWORD).' },
          503
        );
      }
      return respuestaJson({
        ok: true,
        mensaje: envio.enviadoPorCorreo
          ? `Te mandamos un código de 6 dígitos a ${email}.`
          : `Código generado para ${email} (modo prueba: no se envió correo real).`,
        ...(envio.codigoPrueba ? { codigo_prueba: envio.codigoPrueba } : {})
      });
    } catch (err) {
      return respuestaJson({ error: err.message || 'Error al generar el código.' }, 502);
    }
  }

  if (pathname === '/api/auth/verificar-codigo' && method === 'POST') {
    const ip = obtenerIp(request);
    const rl = await store.verificarRateLimit(`verify_ip:${ip}`, 20, 60 * 1000);
    if (!rl.permitido) {
      return respuestaJson(
        { error: `Demasiados intentos. Esperá ${rl.reintentarEnSeg} segundos.` },
        429,
        { 'Retry-After': String(rl.reintentarEnSeg) }
      );
    }

    const body = await leerJson(request);
    if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);
    const email = normalizarEmail(body.email);
    if (esCuentaDePrueba(email)) return respuestaJson({ error: 'Ese correo no está habilitado.' }, 403);
    const codigo = String(body.codigo || '').trim();
    if (!esEmailValido(email) || !/^\d{6}$/.test(codigo)) {
      return respuestaJson({ error: 'Ingresá tu correo y el código de 6 números.' }, 400);
    }

    const registro = await store.obtenerUltimoCodigoAcceso(email);
    if (!registro || registro.expira_en <= ahoraISO()) {
      return respuestaJson({ error: 'El código venció o no existe. Pedí uno nuevo.' }, 401);
    }

    const hashIngresado = await sha256Hex(`${email}:${codigo}:${obtenerSecreto(env)}`);
    if (!comparacionConstante(hashIngresado, registro.codigo_hash)) {
      const intentos = Number(registro.intentos || 0) + 1;
      await store.incrementarIntentoCodigo(registro.id, intentos >= 5);
      return respuestaJson(
        {
          error:
            intentos >= 5
              ? 'Demasiados intentos incorrectos. Pedí un código nuevo.'
              : 'Ese código no coincide. Revisalo e intentá otra vez.'
        },
        401
      );
    }

    await store.marcarCodigoUsado(registro.id);
    const esCreadora = esEmailCreadora(email);
    const usuario = await store.asegurarUsuarioParaEmail(
      email,
      esCreadora ? 'Creadora Studio Nodenda' : null,
      { esAdmin: esCreadora }
    );
    return crearRespuestaInicioSesion(usuario, 'inicio_sesion', 'Ingreso por código de correo', ip);
  }

  async function crearRespuestaInicioSesion(usuario, accionAuditoria, detalleAuditoria, ip) {
    const sessionToken = randomHex(32);
    const tokenHash = await sha256Hex(sessionToken);
    const csrfToken = randomHex(24);
    const sesion = await store.crearSesion({
      usuario_id: usuario.id,
      email: usuario.email,
      token_hash: tokenHash,
      csrf_token: csrfToken,
      expira_en: sumarMsISO(TREINTA_DIAS_MS)
    });

    await store.registrarAuditoria({
      usuario_email: usuario.email,
      accion: accionAuditoria,
      detalle: detalleAuditoria,
      ip
    });

    const proyectos = await store.obtenerProyectosDeUsuario(usuario.email);
    const esHttps =
      url.protocol === 'https:' || request.headers.get('x-forwarded-proto') === 'https';
    const cookieParts = [
      `nodenda_sesion=${encodeURIComponent(sessionToken)}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${TREINTA_DIAS_SEG}`
    ];
    if (esHttps) cookieParts.push('Secure');

    return respuestaJson(
      {
        ok: true,
        usuario: {
          id: usuario.id,
          email: usuario.email,
          nombre: usuario.nombre,
          es_admin: Boolean(usuario.es_admin),
          tiene_password: Boolean(usuario.password_hash)
        },
        csrf_token: sesion.csrf_token,
        proyectos
      },
      200,
      { 'Set-Cookie': cookieParts.join('; ') }
    );
  }

  if (pathname === '/api/auth/login-password' && method === 'POST') {
    const ip = obtenerIp(request);
    const rlIp = await store.verificarRateLimit(`login_pw_ip:${ip}`, 20, 15 * 60 * 1000);
    if (!rlIp.permitido) {
      return respuestaJson(
        { error: `Demasiados intentos de ingreso. Esperá ${rlIp.reintentarEnSeg} segundos.` },
        429,
        { 'Retry-After': String(rlIp.reintentarEnSeg) }
      );
    }

    const body = await leerJson(request);
    if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);
    const email = normalizarEmail(body.email);
    if (esCuentaDePrueba(email)) return respuestaJson({ error: 'Ese correo no está habilitado.' }, 403);
    const password = String(body.password || '');
    if (!esEmailValido(email) || !password) {
      return respuestaJson({ error: 'Ingresá tu correo y tu contraseña.' }, 400);
    }

    const rlMail = await store.verificarRateLimit(`login_pw_mail:${email}`, 10, 15 * 60 * 1000);
    if (!rlMail.permitido) {
      return respuestaJson(
        { error: `Demasiados intentos fallidos para este correo. Esperá ${rlMail.reintentarEnSeg} segundos.` },
        429,
        { 'Retry-After': String(rlMail.reintentarEnSeg) }
      );
    }

    // La creadora entra con el secreto EDITOR_PASSWORD cargado en Cloudflare (sin correos ni códigos).
    const claveDuena = String(env?.EDITOR_PASSWORD || '').trim();
    if (esEmailCreadora(email) && claveDuena.length > 0 && comparacionConstante(await sha256Hex(password), await sha256Hex(claveDuena))) {
      const duena = await store.asegurarUsuarioParaEmail(email, 'Creadora Studio Nodenda', { esAdmin: true });
      return crearRespuestaInicioSesion(duena, 'inicio_sesion_password', 'Ingreso de la creadora con su secreto', ip);
    }
    let usuario = await store.buscarUsuarioPorEmail(email);
    if (esEmailCreadora(email) && (!usuario || !usuario.es_admin)) {
      usuario = await store.asegurarUsuarioParaEmail(email, 'Creadora Studio Nodenda', { esAdmin: true });
    }
    if (!usuario) {
      return respuestaJson({ error: 'Correo o contraseña incorrectos.' }, 401);
    }
    if (!usuario.password_hash) {
      if (esEmailCreadora(email) && !claveDuena && env?.ENTORNO !== 'desarrollo') {
        const valPw = validarPassword(password);
        if (!valPw.ok) {
          return respuestaJson({ error: valPw.error }, 400);
        }
        const hash = await hashPassword(valPw.valor, derivar);
        const actualizado = await store.actualizarPasswordUsuario(email, hash);
        return crearRespuestaInicioSesion(
          actualizado || usuario,
          'inicio_sesion_password',
          'Configuración inicial de contraseña e ingreso de la creadora',
          ip
        );
      }
      return respuestaJson(
        {
          error:
            'Todavía no configuraste una contraseña para este correo. Entrá con código por correo y luego creala desde "Mi contraseña".',
          codigo: 'SIN_PASSWORD'
        },
        401
      );
    }

    const coincide = await verificarPassword(password, usuario.password_hash, derivar);
    if (!coincide) {
      return respuestaJson({ error: 'Correo o contraseña incorrectos.' }, 401);
    }

    const proyectos = await store.obtenerProyectosDeUsuario(usuario.email);
    if (!usuario.es_admin && proyectos.length === 0) {
      return respuestaJson(
        {
          error: 'Tu correo no tiene ningún proyecto asignado en este momento.',
          whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, mi correo ${email} no tiene proyecto asignado.`)
        },
        403
      );
    }

    return crearRespuestaInicioSesion(usuario, 'inicio_sesion_password', 'Ingreso verificado con contraseña', ip);
  }

  // Helper de sesión y CSRF para todas las rutas autenticadas
  async function exigirSesion({ verificarCsrf = false } = {}) {
    const cookies = parsearCookies(request.headers.get('cookie'));
    const token = cookies.nodenda_sesion;
    if (!token) {
      return { error: respuestaJson({ error: 'Necesitás iniciar sesión.' }, 401) };
    }
    const tokenHash = await sha256Hex(token);
    const encontrado = await store.obtenerSesionPorTokenHash(tokenHash);
    if (!encontrado) {
      return { error: respuestaJson({ error: 'Tu sesión venció. Volvé a entrar con tu correo.' }, 401) };
    }
    if (verificarCsrf) {
      const csrfHeader = request.headers.get('x-csrf-token') || '';
      if (!comparacionConstante(csrfHeader, encontrado.sesion.csrf_token)) {
        return { error: respuestaJson({ error: 'Token de seguridad (CSRF) inválido o ausente.' }, 403) };
      }
      const origin = request.headers.get('origin');
      if (origin && origin.toLowerCase() !== url.origin.toLowerCase()) {
        return { error: respuestaJson({ error: 'Origen no permitido para esta operación.' }, 403) };
      }
    }
    return { sesion: encontrado.sesion, usuario: encontrado.usuario };
  }

  async function exigirProyecto(proyectoId, { mutacion = false, exigirActivo = true } = {}) {
    const auth = await exigirSesion({ verificarCsrf: mutacion });
    if (auth.error) return auth;

    const ip = obtenerIp(request);
    if (mutacion) {
      const rl = await store.verificarRateLimit(`api_write:${auth.usuario.email}:${ip}`, 180, 60 * 1000);
      if (!rl.permitido) {
        return {
          error: respuestaJson(
            { error: `Hiciste muchas acciones seguidas. Esperá ${rl.reintentarEnSeg} segundos.` },
            429,
            { 'Retry-After': String(rl.reintentarEnSeg) }
          )
        };
      }
    }

    const proyecto = await store.obtenerProyectoPorId(proyectoId);
    if (!proyecto) {
      return { error: respuestaJson({ error: 'Proyecto no encontrado.' }, 404) };
    }

    const tieneAcceso = await store.usuarioTieneAccesoAProyecto(auth.usuario.email, proyectoId);
    if (!tieneAcceso) {
      return {
        error: respuestaJson({ error: 'No tenés permiso para ver ni editar este proyecto.' }, 403)
      };
    }

    if (!auth.usuario.es_admin && exigirActivo && proyecto.estado === 'pausado') {
      return {
        error: respuestaJson(
          {
            error: 'Tu proyecto está pausado por el estudio. Escribinos por WhatsApp para reactivarlo.',
            whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, mi proyecto ${proyecto.nombre} figura pausado.`)
          },
          403
        )
      };
    }

    const modoSoporte = Boolean(
      auth.usuario.es_admin && (auth.sesion.modo_soporte_proyecto_id === proyectoId || auth.usuario.es_admin)
    );
    return { ...auth, proyecto, modoSoporte, ip };
  }

  if (pathname === '/api/auth/sesion' && method === 'GET') {
    const modoPrueba = String(env?.MODO_PRUEBA || 'true').toLowerCase() === 'true';
    const cookies = parsearCookies(request.headers.get('cookie'));
    const token = cookies.nodenda_sesion;
    if (!token) {
      return respuestaJson({ autenticado: false, whatsapp_estudio: whatsappEstudio, modo_prueba: modoPrueba });
    }
    const encontrado = await store.obtenerSesionPorTokenHash(await sha256Hex(token));
    if (!encontrado) {
      return respuestaJson({ autenticado: false, whatsapp_estudio: whatsappEstudio, modo_prueba: modoPrueba });
    }
    const proyectos = await store.obtenerProyectosDeUsuario(encontrado.usuario.email);
    return respuestaJson({
      autenticado: true,
      modo_prueba: modoPrueba,
      usuario: {
        id: encontrado.usuario.id,
        email: encontrado.usuario.email,
        nombre: encontrado.usuario.nombre,
        es_admin: Boolean(encontrado.usuario.es_admin),
        tiene_password: Boolean(encontrado.usuario.password_hash)
      },
      csrf_token: encontrado.sesion.csrf_token,
      modo_soporte_proyecto_id: encontrado.sesion.modo_soporte_proyecto_id || null,
      almacenamiento: store.tipo,
      whatsapp_estudio: whatsappEstudio,
      proyectos
    });
  }

  if (pathname === '/api/auth/cerrar-sesion' && method === 'POST') {
    const auth = await exigirSesion({ verificarCsrf: true });
    if (auth.error) return auth.error;
    await store.eliminarSesion(auth.sesion.id);
    return respuestaJson({ ok: true }, 200, {
      'Set-Cookie': 'nodenda_sesion=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
    });
  }

  if (pathname === '/api/auth/definir-password' && method === 'POST') {
    const auth = await exigirSesion({ verificarCsrf: true });
    if (auth.error) return auth.error;
    const body = await leerJson(request);
    if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

    if (auth.usuario.password_hash) {
      const actual = String(body.password_actual || '');
      const okActual = await verificarPassword(actual, auth.usuario.password_hash, derivar);
      if (!okActual) {
        return respuestaJson({ error: 'Tu contraseña actual no coincide.' }, 401);
      }
    }

    const nueva = validarPassword(body.password_nueva);
    if (!nueva.ok) return respuestaJson({ error: nueva.error }, 400);
    if (body.password_confirmacion !== undefined && String(body.password_confirmacion) !== nueva.valor) {
      return respuestaJson({ error: 'Las contraseñas nuevas no coinciden.' }, 400);
    }

    const hash = await hashPassword(nueva.valor, derivar);
    await store.actualizarPasswordUsuario(auth.usuario.email, hash);
    await store.registrarAuditoria({
      usuario_email: auth.usuario.email,
      accion: 'definir_password',
      detalle: auth.usuario.password_hash ? 'Actualizó su contraseña de acceso' : 'Creó su contraseña de acceso',
      ip: obtenerIp(request)
    });
    return respuestaJson({ ok: true, tiene_password: true });
  }

  if (pathname === '/api/auth/cerrar-todas' && method === 'POST') {
    const auth = await exigirSesion({ verificarCsrf: true });
    if (auth.error) return auth.error;
    await store.eliminarTodasSesionesUsuario(auth.usuario.email);
    await store.registrarAuditoria({
      usuario_email: auth.usuario.email,
      accion: 'cerrar_todas_sesiones',
      detalle: 'Cerró sesión en todos los dispositivos',
      ip: obtenerIp(request)
    });
    return respuestaJson({ ok: true }, 200, {
      'Set-Cookie': 'nodenda_sesion=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'
    });
  }

  // 4. Rutas de Administradora (/api/admin/...)
  if (pathname.startsWith('/api/admin/')) {
    const mutacion = method !== 'GET' && method !== 'HEAD';
    const auth = await exigirSesion({ verificarCsrf: mutacion });
    if (auth.error) return auth.error;
    if (!auth.usuario.es_admin) {
      return respuestaJson({ error: 'Solo la administradora de Studio Nodenda puede hacer esto.' }, 403);
    }

    if (pathname === '/api/admin/proyectos' && method === 'GET') {
      const proyectos = await store.listarTodosProyectos();
      const auditoria = await store.obtenerAuditoriaProyecto(null, 50);
      return respuestaJson({ proyectos, auditoria, planes: PLANES });
    }

    if (pathname === '/api/admin/proyectos' && method === 'POST') {
      const body = await leerJson(request);
      if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

      const nom = validarTextoPlano(body.nombre, { campo: 'nombre del proyecto', requerido: true, max: 120 });
      if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

      const plan = PLANES[nombrePlan(body.plan)] ? nombrePlan(body.plan) : 'Catálogo Básico';
      const defaults = PLANES[plan];
      const limiteProductos = Math.max(1, Math.min(2000, Number(body.limite_productos || defaults.limite_productos)));
      const limiteFotos = Math.max(1, Math.min(20, Number(body.limite_fotos || defaults.limite_fotos)));
      const proporcion = PROPORCIONES_VALIDAS.includes(body.proporcion_fotos) ? body.proporcion_fotos : '4:5';
      const dirSitio = normalizarUrlSitio(body.direccion_sitio || 'https://cliente.nodenda.shop');
      if (!dirSitio) {
        return respuestaJson({ error: 'Ingresá una dirección de sitio válida (por ejemplo https://tienda.nodenda.shop).' }, 400);
      }

      const correosRaw = Array.isArray(body.correos)
        ? body.correos
        : String(body.correos || '')
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean);
      const correos = [];
      for (const c of correosRaw) {
        const em = normalizarEmail(c);
        if (!esEmailValido(em)) {
          return respuestaJson({ error: `El correo "${c}" no es válido.` }, 400);
        }
        if (!correos.includes(em)) correos.push(em);
      }

      const catsRaw = Array.isArray(body.categorias_iniciales)
        ? body.categorias_iniciales
        : String(body.categorias_iniciales || 'General')
            .split(/[\n,]+/)
            .map((s) => s.trim())
            .filter(Boolean);
      const categoriasIniciales = [];
      for (const cat of catsRaw) {
        const v = validarTextoPlano(cat, { campo: 'categoría inicial', requerido: false, max: 80 });
        if (!v.ok) return respuestaJson({ error: v.error }, 400);
        if (v.valor) categoriasIniciales.push(v.valor);
      }

      const slugBase = crearSlug(body.slug || nom.valor);
      const slug = `${slugBase}-${randomHex(2)}`;
      const proyecto = await store.crearProyectoAdmin({
        nombre: nom.valor,
        slug,
        plan,
        limite_productos: limiteProductos,
        limite_fotos: limiteFotos,
        proporcion_fotos: proporcion,
        direccion_sitio: dirSitio,
        direcciones_extra: String(body.direcciones_extra || '').trim(),
        categorias_iniciales: categoriasIniciales.length ? categoriasIniciales : ['General'],
        correos,
        es_prueba: Boolean(body.es_prueba)
      });

      if (body.password_inicial && correos.length) {
        const valPw = validarPassword(body.password_inicial);
        if (!valPw.ok) return respuestaJson({ error: valPw.error }, 400);
        const pwHash = await hashPassword(valPw.valor, derivar);
        for (const c of correos) {
          await store.actualizarPasswordUsuario(c, pwHash);
        }
      }

      await store.registrarAuditoria({
        proyecto_id: proyecto.id,
        usuario_email: auth.usuario.email,
        modo_soporte: false,
        accion: 'admin_crear_proyecto',
        detalle: `Creó "${proyecto.nombre}" (${plan}, ${limiteProductos} prod, ${limiteFotos} fotos)`,
        ip: obtenerIp(request)
      });

      return respuestaJson({ ok: true, proyecto }, 201);
    }

    const adminProyMatch = pathname.match(/^\/api\/admin\/proyectos\/([a-zA-Z0-9_-]+)$/);
    if (adminProyMatch) {
      const proyectoId = adminProyMatch[1];
      const existente = await store.obtenerProyectoPorId(proyectoId);
      if (!existente) return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);

      if (method === 'PUT') {
        const body = await leerJson(request);
        if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

        const nom = validarTextoPlano(body.nombre ?? existente.nombre, {
          campo: 'nombre del proyecto',
          requerido: true,
          max: 120
        });
        if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

        const plan = body.plan && PLANES[nombrePlan(body.plan)] ? nombrePlan(body.plan) : existente.plan;
        const limiteProductos = Math.max(1, Math.min(2000, Number(body.limite_productos ?? existente.limite_productos)));
        const limiteFotos = Math.max(1, Math.min(20, Number(body.limite_fotos ?? existente.limite_fotos)));
        const proporcion = PROPORCIONES_VALIDAS.includes(body.proporcion_fotos)
          ? body.proporcion_fotos
          : existente.proporcion_fotos;
        const dirSitio = normalizarUrlSitio(body.direccion_sitio ?? existente.direccion_sitio);
        if (!dirSitio) return respuestaJson({ error: 'Dirección del sitio inválida.' }, 400);

        const actualizado = await store.actualizarProyectoAdmin(proyectoId, {
          nombre: nom.valor,
          plan,
          limite_productos: limiteProductos,
          limite_fotos: limiteFotos,
          proporcion_fotos: proporcion,
          direccion_sitio: dirSitio,
          direcciones_extra:
            body.direcciones_extra !== undefined ? String(body.direcciones_extra || '').trim() : existente.direcciones_extra
        });

        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: auth.usuario.email,
          accion: 'admin_editar_proyecto',
          detalle: `Actualizó configuración (${plan}, sitio ${dirSitio}, ${limiteFotos} fotos)`,
          ip: obtenerIp(request)
        });
        await invalidarCachePublico(cache, actualizado.clave_publica, url.origin);
        return respuestaJson({ ok: true, proyecto: actualizado });
      }

      if (method === 'DELETE') {
        await store.eliminarProyectoAdmin(proyectoId);
        await store.registrarAuditoria({
          proyecto_id: null,
          usuario_email: auth.usuario.email,
          accion: 'admin_eliminar_proyecto',
          detalle: `Eliminó proyecto ${existente.nombre} (${proyectoId})`,
          ip: obtenerIp(request)
        });
        await invalidarCachePublico(cache, existente.clave_publica, url.origin);
        return respuestaJson({ ok: true });
      }
    }

    const adminEstadoMatch = pathname.match(/^\/api\/admin\/proyectos\/([a-zA-Z0-9_-]+)\/estado$/);
    if (adminEstadoMatch && method === 'POST') {
      const proyectoId = adminEstadoMatch[1];
      const existente = await store.obtenerProyectoPorId(proyectoId);
      if (!existente) return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);
      const body = await leerJson(request);
      const nuevoEstado = body?.estado === 'pausado' ? 'pausado' : 'activo';
      const actualizado = await store.cambiarEstadoProyectoAdmin(proyectoId, nuevoEstado);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: auth.usuario.email,
        accion: 'admin_estado_proyecto',
        detalle: `Cambió estado a ${nuevoEstado}`,
        ip: obtenerIp(request)
      });
      await invalidarCachePublico(cache, actualizado.clave_publica, url.origin);
      return respuestaJson({ ok: true, proyecto: actualizado });
    }

    const adminUsersMatch = pathname.match(/^\/api\/admin\/proyectos\/([a-zA-Z0-9_-]+)\/usuarios$/);
    if (adminUsersMatch && method === 'POST') {
      const proyectoId = adminUsersMatch[1];
      const existente = await store.obtenerProyectoPorId(proyectoId);
      if (!existente) return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);
      const body = await leerJson(request);
      const email = normalizarEmail(body?.email);
      if (!esEmailValido(email)) return respuestaJson({ error: 'Ingresá un correo válido.' }, 400);
      const nom = body?.nombre
        ? validarTextoPlano(body.nombre, { campo: 'nombre', requerido: false, max: 80 })
        : { ok: true, valor: null };
      if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

      await store.asignarUsuarioProyecto(proyectoId, email, nom.valor);
      if (body?.password_inicial) {
        const valPw = validarPassword(body.password_inicial);
        if (!valPw.ok) return respuestaJson({ error: valPw.error }, 400);
        await store.actualizarPasswordUsuario(email, await hashPassword(valPw.valor, derivar));
      }
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: auth.usuario.email,
        accion: 'admin_asignar_correo',
        detalle: `Asignó acceso a ${email}`,
        ip: obtenerIp(request)
      });
      return respuestaJson({ ok: true });
    }

    const adminDelUserMatch = pathname.match(/^\/api\/admin\/proyectos\/([a-zA-Z0-9_-]+)\/usuarios\/([^/]+)$/);
    if (adminDelUserMatch && method === 'DELETE') {
      const proyectoId = adminDelUserMatch[1];
      const email = normalizarEmail(decodeURIComponent(adminDelUserMatch[2]));
      await store.quitarUsuarioProyecto(proyectoId, email);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: auth.usuario.email,
        accion: 'admin_quitar_correo',
        detalle: `Quitó acceso a ${email}`,
        ip: obtenerIp(request)
      });
      return respuestaJson({ ok: true });
    }

    const adminSoporteMatch = pathname.match(/^\/api\/admin\/proyectos\/([a-zA-Z0-9_-]+)\/soporte$/);
    if (adminSoporteMatch && method === 'POST') {
      const proyectoId = adminSoporteMatch[1];
      const existente = await store.obtenerProyectoPorId(proyectoId);
      if (!existente) return respuestaJson({ error: 'Proyecto no encontrado.' }, 404);
      await store.actualizarModoSoporteSesion(auth.sesion.id, proyectoId);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: auth.usuario.email,
        modo_soporte: true,
        accion: 'admin_entrar_soporte',
        detalle: `Entró en modo soporte al proyecto ${existente.nombre}`,
        ip: obtenerIp(request)
      });
      return respuestaJson({ ok: true, proyecto: existente });
    }

    const adminSalirSoporteMatch = pathname === '/api/admin/soporte/salir';
    if (adminSalirSoporteMatch && method === 'POST') {
      await store.actualizarModoSoporteSesion(auth.sesion.id, null);
      return respuestaJson({ ok: true });
    }

    if (pathname === '/api/admin/usuarios/password' && method === 'POST') {
      const body = await leerJson(request);
      if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);
      const email = normalizarEmail(body.email);
      if (!esEmailValido(email)) return respuestaJson({ error: 'Ingresá un correo válido.' }, 400);
      const valPw = validarPassword(body.password);
      if (!valPw.ok) return respuestaJson({ error: valPw.error }, 400);
      await store.asegurarUsuarioParaEmail(email);
      await store.actualizarPasswordUsuario(email, await hashPassword(valPw.valor, derivar));
      await store.registrarAuditoria({
        usuario_email: auth.usuario.email,
        accion: 'admin_definir_password',
        detalle: `Definió contraseña de acceso para ${email}`,
        ip: obtenerIp(request)
      });
      return respuestaJson({ ok: true });
    }
  }

  // 5. Rutas de cada Proyecto (/api/proyectos/:proyectoId/...)
  const proyPrefix = pathname.match(/^\/api\/proyectos\/([a-zA-Z0-9_-]+)(\/.*)?$/);
  if (proyPrefix) {
    const proyectoId = proyPrefix[1];
    const subRuta = proyPrefix[2] || '';
    const mutacion = method !== 'GET' && method !== 'HEAD';

    // GET estado completo del proyecto (borrador + historial + diferencias + preview firmado)
    if (subRuta === '/estado' && method === 'GET') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: false, exigirActivo: false });
      if (ctx.error) return ctx.error;

      const estado = await store.obtenerEstadoProyecto(proyectoId);
      const fotosMap = new Map();
      const fotosSerializadas = [];
      for (const f of estado.fotos) {
        const urlPreview = await generarUrlPreviewFoto(estado.proyecto, f.id, env);
        const item = { ...f, url_preview: urlPreview };
        fotosSerializadas.push(item);
        if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
        fotosMap.get(f.producto_id).push(f);
      }

      const borradorJson = construirJsonPublico(
        estado.proyecto,
        estado.categorias,
        estado.productos,
        fotosMap,
        Number(estado.proyecto.version_publicada || 0) + 1
      );
      // Incluir url_preview en el borrador para el postMessage al iframe
      const fotosPreviewMap = new Map(fotosSerializadas.map((f) => [f.id, f.url_preview]));
      const borradorPreview = {
        ...borradorJson,
        productos: borradorJson.productos.map((p) => ({
          ...p,
          fotos: p.fotos.map((f) => ({
            ...f,
            url: fotosPreviewMap.get(f.id) || f.url
          }))
        }))
      };

      const ultimaPub = estado.publicaciones[0] || null;
      const ultimaPubSnap = ultimaPub ? JSON.parse(ultimaPub.datos_json) : null;
      const cambios = calcularResumenCambios(ultimaPubSnap, borradorJson);
      const origenesPermitidos = obtenerOrigenesPermitidos(estado.proyecto, url.origin.toLowerCase());
      const auditoria = ctx.usuario.es_admin ? await store.obtenerAuditoriaProyecto(proyectoId, 25) : [];

      return respuestaJson({
        proyecto: {
          ...estado.proyecto,
          servicio: obtenerServicioDePlan(estado.proyecto.plan),
          origenes_permitidos: origenesPermitidos,
          correos: estado.correos
        },
        resumen_plan: {
          servicio: obtenerServicioDePlan(estado.proyecto.plan),
          plan: nombrePlan(estado.proyecto.plan),
          estado: estado.proyecto.estado,
          productos_usados: estado.productos.length,
          limite_productos: estado.proyecto.limite_productos,
          productos_restantes: Math.max(0, estado.proyecto.limite_productos - estado.productos.length),
          limite_fotos: estado.proyecto.limite_fotos,
          proporcion_fotos: estado.proyecto.proporcion_fotos,
          fotos_totales_cargadas: estado.fotos.length
        },
        categorias: estado.categorias,
        productos: estado.productos.map((p) => ({
          ...p,
          talles: safeJsonArray(p.talles_json),
          colores: safeJsonArray(p.colores_json),
          disponible: Boolean(p.disponible),
          visible: Boolean(p.visible),
          destacado: Boolean(p.destacado),
          fotos: fotosSerializadas.filter((f) => f.producto_id === p.id).sort((a, b) => a.orden - b.orden)
        })),
        papelera: estado.papelera.map((p) => ({
          ...p,
          talles: safeJsonArray(p.talles_json),
          colores: safeJsonArray(p.colores_json)
        })),
        publicaciones: estado.publicaciones.map((pub) => ({
          id: pub.id,
          version: pub.version,
          autor_email: pub.autor_email,
          autor_nombre: pub.autor_nombre,
          resumen: pub.resumen,
          creado_en: pub.creado_en
        })),
        ultimo_lote_precios: estado.ultimoLote
          ? {
              id: estado.ultimoLote.id,
              porcentaje: estado.ultimoLote.porcentaje,
              categoria_id: estado.ultimoLote.categoria_id,
              creado_en: estado.ultimoLote.creado_en
            }
          : null,
        borrador_preview: borradorPreview,
        cambios,
        auditoria,
        whatsapp_ampliacion: linkWhatsApp(
          whatsappEstudio,
          `Hola Studio Nodenda, quiero ampliar el plan de "${estado.proyecto.nombre}" (plan actual: ${nombrePlan(estado.proyecto.plan)}).`
        )
      });
    }

    // Categorías: crear, renombrar, reordenar, eliminar
    if (subRuta === '/categorias' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = await leerJson(request);
      const v = validarTextoPlano(body?.nombre, { campo: 'nombre de categoría', requerido: true, max: 80 });
      if (!v.ok) return respuestaJson({ error: v.error }, 400);

      const cat = await store.crearCategoria(proyectoId, v.valor);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'crear_categoria',
        detalle: `Creó categoría "${cat.nombre}"`,
        ip: ctx.ip
      });
      return respuestaJson({ ok: true, categoria: cat }, 201);
    }

    if (subRuta === '/categorias/reordenar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = await leerJson(request);
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      for (const cid of ids) {
        const cat = await store.obtenerCategoriaPorId(cid);
        if (!cat) return respuestaJson({ error: 'Categoría no encontrada.' }, 404);
        if (cat.proyecto_id !== proyectoId) {
          return respuestaJson({ error: 'No podés reordenar categorías de otro proyecto.' }, 403);
        }
      }
      const categorias = await store.reordenarCategorias(proyectoId, ids);
      return respuestaJson({ ok: true, categorias });
    }

    const catMatch = subRuta.match(/^\/categorias\/([a-zA-Z0-9_-]+)$/);
    if (catMatch) {
      const catId = catMatch[1];
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const cat = await store.obtenerCategoriaPorId(catId);
      if (!cat) return respuestaJson({ error: 'Categoría no encontrada.' }, 404);
      if (cat.proyecto_id !== proyectoId) {
        return respuestaJson({ error: 'Acceso denegado: esta categoría pertenece a otro proyecto.' }, 403);
      }

      if (method === 'PUT') {
        const body = await leerJson(request);
        const v = validarTextoPlano(body?.nombre, { campo: 'nombre de categoría', requerido: true, max: 80 });
        if (!v.ok) return respuestaJson({ error: v.error }, 400);
        const actualizada = await store.renombrarCategoria(proyectoId, catId, v.valor);
        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'renombrar_categoria',
          detalle: `Renombró "${cat.nombre}" a "${v.valor}"`,
          ip: ctx.ip
        });
        return respuestaJson({ ok: true, categoria: actualizada });
      }

      if (method === 'DELETE') {
        const body = (await leerJson(request)) || {};
        const moverA = body.mover_a_categoria_id || url.searchParams.get('mover_a_categoria_id') || null;
        const cantidad = await store.contarProductosEnCategoria(proyectoId, catId);
        if (cantidad > 0 && !moverA) {
          return respuestaJson(
            {
              error: `Esta categoría tiene ${cantidad} producto(s). Elegí a qué categoría moverlos antes de borrarla.`,
              requiere_destino: true,
              cantidad_productos: cantidad
            },
            409
          );
        }
        if (moverA) {
          if (moverA === catId) {
            return respuestaJson({ error: 'Elegí una categoría distinta para mover los productos.' }, 400);
          }
          const destino = await store.obtenerCategoriaPorId(moverA);
          if (!destino) return respuestaJson({ error: 'La categoría de destino no existe.' }, 404);
          if (destino.proyecto_id !== proyectoId) {
            return respuestaJson({ error: 'La categoría de destino pertenece a otro proyecto.' }, 403);
          }
        }
        await store.eliminarCategoria(proyectoId, catId, moverA);
        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'eliminar_categoria',
          detalle: `Eliminó categoría "${cat.nombre}"`,
          ip: ctx.ip
        });
        return respuestaJson({ ok: true });
      }
    }

    // Productos: crear, editar, duplicar, reordenar, papelera 30 días, restaurar
    if (subRuta === '/productos' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;

      const totalActivos = await store.contarProductosActivos(proyectoId);
      if (totalActivos >= ctx.proyecto.limite_productos) {
        return respuestaJson(
          {
            error: `Llegaste al límite de ${ctx.proyecto.limite_productos} productos de tu plan (${nombrePlan(ctx.proyecto.plan)}). Escribinos por WhatsApp para ampliarlo.`,
            codigo: 'LIMITE_PRODUCTOS',
            whatsapp_url: linkWhatsApp(
              whatsappEstudio,
              `Hola Studio Nodenda, llegué al límite de ${ctx.proyecto.limite_productos} productos en "${ctx.proyecto.nombre}" y quiero ampliar mi plan.`
            )
          },
          422
        );
      }

      const body = await leerJson(request);
      if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

      const nom = validarTextoPlano(body.nombre, { campo: 'nombre', requerido: true, max: 120 });
      if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

      const desc = validarTextoPlano(body.descripcion, { campo: 'descripción corta', requerido: false, max: 400 });
      if (!desc.ok) return respuestaJson({ error: desc.error }, 400);

      const precio = validarPrecio(body.precio, { requerido: true, campo: 'precio en pesos' });
      if (!precio.ok) return respuestaJson({ error: precio.error }, 400);

      const precioAnt = validarPrecio(body.precio_anterior, { requerido: false, campo: 'precio anterior' });
      if (!precioAnt.ok) return respuestaJson({ error: precioAnt.error }, 400);

      const talles = validarListaVariantes(body.talles, 'talles');
      if (!talles.ok) return respuestaJson({ error: talles.error }, 400);

      const colores = validarListaVariantes(body.colores, 'colores');
      if (!colores.ok) return respuestaJson({ error: colores.error }, 400);

      let catId = body.categoria_id;
      if (catId) {
        const cat = await store.obtenerCategoriaPorId(catId);
        if (!cat) return respuestaJson({ error: 'La categoría elegida no existe.' }, 404);
        if (cat.proyecto_id !== proyectoId) {
          return respuestaJson({ error: 'Acceso denegado: la categoría pertenece a otro proyecto.' }, 403);
        }
      } else {
        const est = await store.obtenerEstadoProyecto(proyectoId);
        if (est.categorias[0]) {
          catId = est.categorias[0].id;
        } else {
          const nuevaCat = await store.crearCategoria(proyectoId, 'General');
          catId = nuevaCat.id;
        }
      }

      const prod = await store.crearProducto(proyectoId, {
        categoria_id: catId,
        nombre: nom.valor,
        descripcion: desc.valor,
        precio: precio.valor,
        precio_anterior: precioAnt.valor,
        talles: talles.valor,
        colores: colores.valor,
        disponible: body.disponible !== false,
        visible: body.visible !== false,
        destacado: Boolean(body.destacado)
      });

      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'crear_producto',
        detalle: `Agregó producto "${prod.nombre}" ($ ${prod.precio})`,
        ip: ctx.ip
      });

      return respuestaJson({ ok: true, producto: prod }, 201);
    }

    if (subRuta === '/productos/reordenar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = await leerJson(request);
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      for (const pid of ids) {
        const p = await store.obtenerProductoPorId(pid);
        if (!p) return respuestaJson({ error: 'Producto no encontrado.' }, 404);
        if (p.proyecto_id !== proyectoId) {
          return respuestaJson({ error: 'Acceso denegado: producto de otro proyecto.' }, 403);
        }
      }
      await store.reordenarProductos(proyectoId, ids);
      return respuestaJson({ ok: true });
    }

    const prodMatch = subRuta.match(/^\/productos\/([a-zA-Z0-9_-]+)$/);
    if (prodMatch) {
      const prodId = prodMatch[1];
      const ctx = await exigirProyecto(proyectoId, { mutacion: mutacion });
      if (ctx.error) return ctx.error;
      const prod = await store.obtenerProductoPorId(prodId);
      if (!prod) return respuestaJson({ error: 'Producto no encontrado.' }, 404);
      if (prod.proyecto_id !== proyectoId) {
        return respuestaJson({ error: 'Acceso denegado: este producto pertenece a otro proyecto.' }, 403);
      }

      if (method === 'GET') {
        return respuestaJson({
          producto: {
            ...prod,
            talles: safeJsonArray(prod.talles_json),
            colores: safeJsonArray(prod.colores_json),
            disponible: Boolean(prod.disponible),
            visible: Boolean(prod.visible),
            destacado: Boolean(prod.destacado)
          }
        });
      }

      if (method === 'PUT') {
        const body = await leerJson(request);
        if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

        const nom = validarTextoPlano(body.nombre ?? prod.nombre, { campo: 'nombre', requerido: true, max: 120 });
        if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

        const desc = validarTextoPlano(body.descripcion ?? prod.descripcion, {
          campo: 'descripción corta',
          requerido: false,
          max: 400
        });
        if (!desc.ok) return respuestaJson({ error: desc.error }, 400);

        const precio = validarPrecio(body.precio !== undefined ? body.precio : prod.precio, {
          requerido: true,
          campo: 'precio en pesos'
        });
        if (!precio.ok) return respuestaJson({ error: precio.error }, 400);

        const precioAnt = validarPrecio(
          body.precio_anterior !== undefined ? body.precio_anterior : prod.precio_anterior,
          { requerido: false, campo: 'precio anterior' }
        );
        if (!precioAnt.ok) return respuestaJson({ error: precioAnt.error }, 400);

        const talles = validarListaVariantes(
          body.talles !== undefined ? body.talles : safeJsonArray(prod.talles_json),
          'talles'
        );
        if (!talles.ok) return respuestaJson({ error: talles.error }, 400);

        const colores = validarListaVariantes(
          body.colores !== undefined ? body.colores : safeJsonArray(prod.colores_json),
          'colores'
        );
        if (!colores.ok) return respuestaJson({ error: colores.error }, 400);

        const catId = body.categoria_id || prod.categoria_id;
        const cat = await store.obtenerCategoriaPorId(catId);
        if (!cat) return respuestaJson({ error: 'Categoría no encontrada.' }, 404);
        if (cat.proyecto_id !== proyectoId) {
          return respuestaJson({ error: 'Acceso denegado: la categoría pertenece a otro proyecto.' }, 403);
        }

        const actualizado = await store.actualizarProducto(proyectoId, prodId, {
          categoria_id: catId,
          nombre: nom.valor,
          descripcion: desc.valor,
          precio: precio.valor,
          precio_anterior: precioAnt.valor,
          talles: talles.valor,
          colores: colores.valor,
          disponible: body.disponible !== undefined ? Boolean(body.disponible) : Boolean(prod.disponible),
          visible: body.visible !== undefined ? Boolean(body.visible) : Boolean(prod.visible),
          destacado: body.destacado !== undefined ? Boolean(body.destacado) : Boolean(prod.destacado)
        });

        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'editar_producto',
          detalle: `Editó "${actualizado.nombre}" ($ ${actualizado.precio})`,
          ip: ctx.ip
        });

        return respuestaJson({ ok: true, producto: actualizado });
      }

      if (method === 'DELETE') {
        await store.enviarProductoAPapelera(proyectoId, prodId);
        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'papelera_producto',
          detalle: `Mandó a papelera "${prod.nombre}" (30 días)`,
          ip: ctx.ip
        });
        return respuestaJson({ ok: true });
      }
    }

    const prodAccionMatch = subRuta.match(/^\/productos\/([a-zA-Z0-9_-]+)\/(duplicar|restaurar|definitivo)$/);
    if (prodAccionMatch) {
      const prodId = prodAccionMatch[1];
      const accion = prodAccionMatch[2];
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const prod = await store.obtenerProductoPorId(prodId);
      if (!prod) return respuestaJson({ error: 'Producto no encontrado.' }, 404);
      if (prod.proyecto_id !== proyectoId) {
        return respuestaJson({ error: 'Acceso denegado: este producto pertenece a otro proyecto.' }, 403);
      }

      if (accion === 'duplicar' && method === 'POST') {
        const total = await store.contarProductosActivos(proyectoId);
        if (total >= ctx.proyecto.limite_productos) {
          return respuestaJson(
            {
              error: `Llegaste al límite de ${ctx.proyecto.limite_productos} productos de tu plan.`,
              codigo: 'LIMITE_PRODUCTOS',
              whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, necesito ampliar el límite de productos de "${ctx.proyecto.nombre}".`)
            },
            422
          );
        }
        const copia = await store.duplicarProducto(proyectoId, prod);
        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'duplicar_producto',
          detalle: `Duplicó "${prod.nombre}"`,
          ip: ctx.ip
        });
        return respuestaJson({ ok: true, producto: copia }, 201);
      }

      if (accion === 'restaurar' && method === 'POST') {
        const total = await store.contarProductosActivos(proyectoId);
        if (total >= ctx.proyecto.limite_productos) {
          return respuestaJson(
            {
              error: `Llegaste al límite de ${ctx.proyecto.limite_productos} productos de tu plan.`,
              codigo: 'LIMITE_PRODUCTOS',
              whatsapp_url: linkWhatsApp(whatsappEstudio, `Hola Studio Nodenda, necesito ampliar el límite de productos de "${ctx.proyecto.nombre}".`)
            },
            422
          );
        }
        const restaurado = await store.restaurarProducto(proyectoId, prodId);
        return respuestaJson({ ok: true, producto: restaurado });
      }

      if (accion === 'definitivo' && method === 'DELETE') {
        await store.eliminarProductoDefinitivo(proyectoId, prodId);
        await store.registrarAuditoria({
          proyecto_id: proyectoId,
          usuario_email: ctx.usuario.email,
          modo_soporte: ctx.modoSoporte,
          accion: 'eliminar_producto_definitivo',
          detalle: `Eliminó definitivamente "${prod.nombre}"`,
          ip: ctx.ip
        });
        return respuestaJson({ ok: true });
      }
    }

    // Fotos de producto: subir/reemplazar, reordenar, borrar, obtener
    const prodFotosMatch = subRuta.match(/^\/productos\/([a-zA-Z0-9_-]+)\/fotos$/);
    if (prodFotosMatch && method === 'POST') {
      const prodId = prodFotosMatch[1];
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const prod = await store.obtenerProductoPorId(prodId);
      if (!prod) return respuestaJson({ error: 'Producto no encontrado.' }, 404);
      if (prod.proyecto_id !== proyectoId) {
        return respuestaJson({ error: 'Acceso denegado: este producto pertenece a otro proyecto.' }, 403);
      }

      let bytes = null;
      let reemplazarFotoId = null;
      let ancho = 0;
      let alto = 0;
      const ctype = (request.headers.get('content-type') || '').toLowerCase();

      if (ctype.includes('multipart/form-data')) {
        const fd = await request.formData();
        const archivo = fd.get('archivo') || fd.get('foto');
        if (!archivo || typeof archivo === 'string') {
          return respuestaJson({ error: 'Adjuntá una imagen para subir.' }, 400);
        }
        const buf = await archivo.arrayBuffer();
        bytes = new Uint8Array(buf);
        reemplazarFotoId = fd.get('reemplazar_foto_id') ? String(fd.get('reemplazar_foto_id')) : null;
        ancho = Number(fd.get('ancho') || 0);
        alto = Number(fd.get('alto') || 0);
      } else if (ctype.includes('application/json')) {
        const body = await leerJson(request);
        if (!body?.data_base64) return respuestaJson({ error: 'Falta la imagen en data_base64.' }, 400);
        const bin = atob(String(body.data_base64).replace(/^data:[^;]+;base64,/, ''));
        bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        reemplazarFotoId = body.reemplazar_foto_id || null;
        ancho = Number(body.ancho || 0);
        alto = Number(body.alto || 0);
      } else {
        return respuestaJson({ error: 'Usá multipart/form-data para subir fotos.' }, 400);
      }

      if (!bytes || bytes.byteLength === 0) {
        return respuestaJson({ error: 'El archivo está vacío.' }, 400);
      }
      if (bytes.byteLength > MAX_BYTES_FOTO) {
        return respuestaJson({ error: 'La foto pesa más de 8 MB. Elegí una imagen más liviana.' }, 413);
      }

      const tipo = detectarTipoImagen(bytes);
      if (!tipo) {
        return respuestaJson(
          { error: 'Ese archivo no es una imagen válida. Subí fotos en formato JPG, PNG o WebP.' },
          400
        );
      }

      if (reemplazarFotoId) {
        const vieja = await store.obtenerFotoPorId(reemplazarFotoId);
        if (!vieja) return respuestaJson({ error: 'La foto a reemplazar no existe.' }, 404);
        if (vieja.proyecto_id !== proyectoId || vieja.producto_id !== prodId) {
          return respuestaJson({ error: 'Acceso denegado: la foto pertenece a otro producto o proyecto.' }, 403);
        }
      } else {
        const activas = await store.contarFotosActivasProducto(proyectoId, prodId);
        if (activas >= ctx.proyecto.limite_fotos) {
          return respuestaJson(
            {
              error: `Llegaste al límite de ${ctx.proyecto.limite_fotos} fotos por producto de tu plan (${nombrePlan(ctx.proyecto.plan)}). Escribinos por WhatsApp para ampliar tu plan.`,
              codigo: 'LIMITE_FOTOS',
              limite_fotos: ctx.proyecto.limite_fotos,
              whatsapp_url: linkWhatsApp(
                whatsappEstudio,
                `Hola Studio Nodenda, necesito más fotos por producto en "${ctx.proyecto.nombre}" (límite actual: ${ctx.proyecto.limite_fotos}).`
              )
            },
            422
          );
        }
      }

      const fotoId = generarId('foto');
      const foto = await store.subirFoto({
        fotoId,
        proyecto_id: proyectoId,
        producto_id: prodId,
        bytes,
        mime: tipo.mime,
        ext: tipo.ext,
        ancho,
        alto,
        reemplazar_foto_id: reemplazarFotoId
      });

      const urlPreview = await generarUrlPreviewFoto(ctx.proyecto, foto.id, env);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: reemplazarFotoId ? 'reemplazar_foto' : 'subir_foto',
        detalle: `${reemplazarFotoId ? 'Reemplazó' : 'Subió'} foto en "${prod.nombre}"`,
        ip: ctx.ip
      });

      return respuestaJson({ ok: true, foto: { ...foto, url_preview: urlPreview } }, 201);
    }

    const prodFotosReorderMatch = subRuta.match(/^\/productos\/([a-zA-Z0-9_-]+)\/fotos\/reordenar$/);
    if (prodFotosReorderMatch && method === 'POST') {
      const prodId = prodFotosReorderMatch[1];
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const prod = await store.obtenerProductoPorId(prodId);
      if (!prod) return respuestaJson({ error: 'Producto no encontrado.' }, 404);
      if (prod.proyecto_id !== proyectoId) return respuestaJson({ error: 'Acceso denegado.' }, 403);

      const body = await leerJson(request);
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      for (const fid of ids) {
        const f = await store.obtenerFotoPorId(fid);
        if (!f) return respuestaJson({ error: 'Foto no encontrada.' }, 404);
        if (f.proyecto_id !== proyectoId || f.producto_id !== prodId) {
          return respuestaJson({ error: 'Acceso denegado: la foto pertenece a otro proyecto o producto.' }, 403);
        }
      }
      const fotos = await store.reordenarFotos(proyectoId, prodId, ids);
      return respuestaJson({ ok: true, fotos });
    }

    const prodFotoDelMatch = subRuta.match(/^\/productos\/([a-zA-Z0-9_-]+)\/fotos\/([a-zA-Z0-9_-]+)$/);
    if (prodFotoDelMatch && method === 'DELETE') {
      const prodId = prodFotoDelMatch[1];
      const fotoId = prodFotoDelMatch[2];
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const foto = await store.obtenerFotoPorId(fotoId);
      if (!foto) return respuestaJson({ error: 'Foto no encontrada.' }, 404);
      if (foto.proyecto_id !== proyectoId || foto.producto_id !== prodId) {
        return respuestaJson({ error: 'Acceso denegado: esta foto pertenece a otro proyecto.' }, 403);
      }
      await store.marcarFotoParaBorrar(proyectoId, prodId, fotoId);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'eliminar_foto',
        detalle: `Marcó foto ${fotoId} para borrar al publicar`,
        ip: ctx.ip
      });
      return respuestaJson({ ok: true });
    }

    const getFotoPrivadaMatch = subRuta.match(/^\/fotos\/([a-zA-Z0-9_-]+)$/);
    if (getFotoPrivadaMatch && method === 'GET') {
      const fotoId = getFotoPrivadaMatch[1];
      const ctx = await exigirProyecto(proyectoId, { mutacion: false, exigirActivo: false });
      if (ctx.error) return ctx.error;
      const foto = await store.obtenerFotoPorId(fotoId);
      if (!foto) return respuestaJson({ error: 'Foto no encontrada.' }, 404);
      if (foto.proyecto_id !== proyectoId) {
        return respuestaJson({ error: 'Acceso denegado: esta foto pertenece a otro proyecto.' }, 403);
      }
      const archivo = await store.obtenerArchivoFoto(foto.r2_key);
      if (!archivo) return respuestaJson({ error: 'Archivo no encontrado.' }, 404);
      return new Response(archivo.bytes, {
        status: 200,
        headers: {
          'Content-Type': archivo.contentType || 'image/webp',
          'Cache-Control': 'private, max-age=300',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    // Precios en lote: previsualizar, aplicar, deshacer
    if (subRuta === '/precios-lote/previsualizar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = await leerJson(request);
      const pct = Number(body?.porcentaje);
      if (!Number.isFinite(pct) || pct < -90 || pct > 500 || pct === 0) {
        return respuestaJson({ error: 'Ingresá un porcentaje entre -90% y +500% (distinto de 0).' }, 400);
      }
      const catId = body?.categoria_id || null;
      if (catId) {
        const cat = await store.obtenerCategoriaPorId(catId);
        if (!cat) return respuestaJson({ error: 'Categoría no encontrada.' }, 404);
        if (cat.proyecto_id !== proyectoId) return respuestaJson({ error: 'Acceso denegado.' }, 403);
      }
      const estado = await store.obtenerEstadoProyecto(proyectoId);
      const afectados = estado.productos
        .filter((p) => !catId || p.categoria_id === catId)
        .map((p) => ({
          id: p.id,
          nombre: p.nombre,
          precio_actual: p.precio,
          precio_nuevo: Math.max(0, Math.round(p.precio * (1 + pct / 100)))
        }));
      return respuestaJson({ ok: true, porcentaje: pct, afectados });
    }

    if (subRuta === '/precios-lote/aplicar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = await leerJson(request);
      const pct = Number(body?.porcentaje);
      if (!Number.isFinite(pct) || pct < -90 || pct > 500 || pct === 0) {
        return respuestaJson({ error: 'Ingresá un porcentaje entre -90% y +500%.' }, 400);
      }
      const catId = body?.categoria_id || null;
      if (catId) {
        const cat = await store.obtenerCategoriaPorId(catId);
        if (!cat) return respuestaJson({ error: 'Categoría no encontrada.' }, 404);
        if (cat.proyecto_id !== proyectoId) return respuestaJson({ error: 'Acceso denegado.' }, 403);
      }
      const resultado = await store.aplicarLotePrecios(proyectoId, { porcentaje: pct, categoria_id: catId });
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'precios_lote',
        detalle: `Aplicó ${pct > 0 ? '+' : ''}${pct}% a ${resultado.cantidad} producto(s)`,
        ip: ctx.ip
      });
      return respuestaJson({ ok: true, ...resultado });
    }

    if (subRuta === '/precios-lote/deshacer' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const body = (await leerJson(request)) || {};
      const resultado = await store.deshacerLotePrecios(proyectoId, body.lote_id || null);
      if (!resultado) {
        return respuestaJson({ error: 'No hay ningún cambio de precios en lote para deshacer.' }, 404);
      }
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'deshacer_precios_lote',
        detalle: `Deshizo lote ${resultado.lote_id} (${resultado.restaurados} productos)`,
        ip: ctx.ip
      });
      return respuestaJson({ ok: true, ...resultado });
    }

    // Publicación e Historial (últimas 20 publicaciones + volver a una anterior)
    if (subRuta === '/publicar/resumen' && method === 'GET') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: false, exigirActivo: false });
      if (ctx.error) return ctx.error;
      const est = await store.obtenerEstadoProyecto(proyectoId);
      const fotosMap = new Map();
      for (const f of est.fotos) {
        if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
        fotosMap.get(f.producto_id).push(f);
      }
      const borrador = construirJsonPublico(
        est.proyecto,
        est.categorias,
        est.productos,
        fotosMap,
        Number(est.proyecto.version_publicada || 0) + 1
      );
      const ultimaPub = est.publicaciones[0] ? JSON.parse(est.publicaciones[0].datos_json) : null;
      return respuestaJson({ cambios: calcularResumenCambios(ultimaPub, borrador) });
    }

    if (subRuta === '/publicar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const est = await store.obtenerEstadoProyecto(proyectoId);
      const fotosMap = new Map();
      for (const f of est.fotos) {
        if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
        fotosMap.get(f.producto_id).push(f);
      }
      const borrador = construirJsonPublico(
        est.proyecto,
        est.categorias,
        est.productos,
        fotosMap,
        Number(est.proyecto.version_publicada || 0) + 1
      );
      const ultimaPub = est.publicaciones[0] ? JSON.parse(est.publicaciones[0].datos_json) : null;
      const cambios = calcularResumenCambios(ultimaPub, borrador);

      const pub = await store.publicarProyecto(proyectoId, {
        autor_email: ctx.usuario.email,
        autor_nombre: ctx.usuario.nombre,
        resumen: cambios.resumen_texto
      });

      await invalidarCachePublico(cache, ctx.proyecto.clave_publica, url.origin);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'publicar',
        detalle: `Publicó versión v${pub.version}: ${pub.resumen}`,
        ip: ctx.ip
      });

      return respuestaJson({
        ok: true,
        version: pub.version,
        resumen: pub.resumen,
        claves_r2_borradas: pub.claves_r2_borradas
      });
    }

    const pubRestaurarMatch = subRuta.match(/^\/publicaciones\/(\d+)\/restaurar$/);
    if (pubRestaurarMatch && method === 'POST') {
      const version = Number(pubRestaurarMatch[1]);
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;
      const pub = await store.obtenerPublicacion(proyectoId, version);
      if (!pub) return respuestaJson({ error: 'Publicación no encontrada en el historial.' }, 404);

      const res = await store.restaurarPublicacion(proyectoId, pub, {
        autor_email: ctx.usuario.email,
        autor_nombre: ctx.usuario.nombre
      });
      await invalidarCachePublico(cache, ctx.proyecto.clave_publica, url.origin);
      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'restaurar_publicacion',
        detalle: `Restauró a la publicación v${version} (nueva v${res.version})`,
        ip: ctx.ip
      });
      return respuestaJson({ ok: true, version: res.version, restaurada_desde: version });
    }

    // Exportar e Importar productos en CSV y JSON
    if (subRuta === '/exportar' && method === 'GET') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: false, exigirActivo: false });
      if (ctx.error) return ctx.error;
      const formato = (url.searchParams.get('formato') || 'json').toLowerCase();
      const est = await store.obtenerEstadoProyecto(proyectoId);

      if (formato === 'csv') {
        const csv = generarCsvProductos(est.productos, est.categorias);
        return new Response(csv, {
          status: 200,
          headers: {
            'Content-Type': 'text/csv; charset=utf-8',
            'Content-Disposition': `attachment; filename="${est.proyecto.slug}-productos.csv"`,
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': 'no-store'
          }
        });
      }

      const fotosMap = new Map();
      for (const f of est.fotos) {
        if (!fotosMap.has(f.producto_id)) fotosMap.set(f.producto_id, []);
        fotosMap.get(f.producto_id).push(f);
      }
      const jsonExport = construirJsonPublico(
        est.proyecto,
        est.categorias,
        est.productos,
        fotosMap,
        est.proyecto.version_publicada
      );
      return new Response(JSON.stringify(jsonExport, null, 2), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${est.proyecto.slug}-productos.json"`,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'no-store'
        }
      });
    }

    if (subRuta === '/importar' && method === 'POST') {
      const ctx = await exigirProyecto(proyectoId, { mutacion: true });
      if (ctx.error) return ctx.error;

      const body = await leerJson(request);
      if (!body) return respuestaJson({ error: 'Formato JSON inválido.' }, 400);

      let filas = [];
      if (body.formato === 'csv' && typeof body.contenido === 'string') {
        filas = parsearCsv(body.contenido);
      } else if (Array.isArray(body.productos)) {
        filas = body.productos;
      } else if (typeof body.contenido === 'string') {
        try {
          const parsed = JSON.parse(body.contenido);
          filas = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.productos) ? parsed.productos : [];
        } catch {
          return respuestaJson({ error: 'No pudimos leer el archivo JSON o CSV.' }, 400);
        }
      }

      if (!filas.length) {
        return respuestaJson({ error: 'No encontramos productos válidos para importar.' }, 400);
      }

      const est = await store.obtenerEstadoProyecto(proyectoId);
      const actuales = est.productos.length;
      if (actuales + filas.length > ctx.proyecto.limite_productos) {
        return respuestaJson(
          {
            error: `Intentás importar ${filas.length} producto(s), pero solo te quedan ${Math.max(
              0,
              ctx.proyecto.limite_productos - actuales
            )} lugar(es) en tu plan de ${ctx.proyecto.limite_productos}.`,
            codigo: 'LIMITE_PRODUCTOS'
          },
          422
        );
      }

      const catPorNombre = new Map(est.categorias.map((c) => [c.nombre.toLowerCase(), c]));
      const validados = [];
      for (let i = 0; i < filas.length; i++) {
        const f = filas[i];
        const nom = validarTextoPlano(f.nombre, { campo: `nombre (fila ${i + 1})`, requerido: true, max: 120 });
        if (!nom.ok) return respuestaJson({ error: nom.error }, 400);

        const desc = validarTextoPlano(f.descripcion || '', { campo: `descripción (fila ${i + 1})`, requerido: false, max: 400 });
        if (!desc.ok) return respuestaJson({ error: desc.error }, 400);

        const pr = validarPrecio(f.precio, { requerido: true, campo: `precio (fila ${i + 1})` });
        if (!pr.ok) return respuestaJson({ error: pr.error }, 400);

        const prAnt = validarPrecio(f.precio_anterior === '' ? null : f.precio_anterior, {
          requerido: false,
          campo: `precio anterior (fila ${i + 1})`
        });
        if (!prAnt.ok) return respuestaJson({ error: prAnt.error }, 400);

        const catNom = validarTextoPlano(f.categoria || f.categoria_nombre || 'General', {
          campo: `categoría (fila ${i + 1})`,
          requerido: true,
          max: 80
        });
        if (!catNom.ok) return respuestaJson({ error: catNom.error }, 400);

        const tallesRaw = Array.isArray(f.talles)
          ? f.talles
          : String(f.talles || '')
              .split(/[|,]/)
              .map((s) => s.trim())
              .filter(Boolean);
        const talles = validarListaVariantes(tallesRaw, 'talles');
        if (!talles.ok) return respuestaJson({ error: talles.error }, 400);

        const coloresRaw = Array.isArray(f.colores)
          ? f.colores
          : String(f.colores || '')
              .split(/[|,]/)
              .map((s) => s.trim())
              .filter(Boolean);
        const colores = validarListaVariantes(coloresRaw, 'colores');
        if (!colores.ok) return respuestaJson({ error: colores.error }, 400);

        validados.push({
          nombre: nom.valor,
          descripcion: desc.valor,
          precio: pr.valor,
          precio_anterior: prAnt.valor,
          categoriaNombre: catNom.valor,
          talles: talles.valor,
          colores: colores.valor,
          disponible: f.disponible === false || String(f.disponible).toLowerCase() === 'no' ? false : true,
          visible: f.visible === false || String(f.visible).toLowerCase() === 'no' ? false : true,
          destacado: f.destacado === true || String(f.destacado).toLowerCase() === 'si'
        });
      }

      for (const item of validados) {
        let cat = catPorNombre.get(item.categoriaNombre.toLowerCase());
        if (!cat) {
          cat = await store.crearCategoria(proyectoId, item.categoriaNombre);
          catPorNombre.set(cat.nombre.toLowerCase(), cat);
        }
        await store.crearProducto(proyectoId, {
          categoria_id: cat.id,
          nombre: item.nombre,
          descripcion: item.descripcion,
          precio: item.precio,
          precio_anterior: item.precio_anterior,
          talles: item.talles,
          colores: item.colores,
          disponible: item.disponible,
          visible: item.visible,
          destacado: item.destacado
        });
      }

      await store.registrarAuditoria({
        proyecto_id: proyectoId,
        usuario_email: ctx.usuario.email,
        modo_soporte: ctx.modoSoporte,
        accion: 'importar_productos',
        detalle: `Importó ${validados.length} producto(s)`,
        ip: ctx.ip
      });

      return respuestaJson({ ok: true, importados: validados.length });
    }
  }

  // Rutas desconocidas bajo /api/*
  if (pathname.startsWith('/api/')) {
    return respuestaJson({ error: 'Endpoint no encontrado.' }, 404);
  }

  // Enlaces viejos /estudio/... apuntan ahora a la raíz
  if (pathname === '/estudio' || pathname.startsWith('/estudio/')) {
    const resto = pathname.slice('/estudio'.length).replace(/^[\/\\]+/, '').replace(/^index\.html$/, '');
    return new Response(null, { status: 301, headers: { Location: `/${resto}${url.search}` } });
  }

  // 6. Archivos estáticos (Web del estudio en /, Panel en /panel, Demo en /demo)
  if (serveAsset) {
    const assetResponse = await serveAsset(request, url);
    if (assetResponse) {
      const headers = new Headers(assetResponse.headers);
      headers.set('X-Content-Type-Options', 'nosniff');
      headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      // Las copias en *.workers.dev no deben competir en Google con studio.nodenda.shop.
      if (url.hostname.endsWith('.workers.dev')) {
        headers.set('X-Robots-Tag', 'noindex, nofollow');
      }

      if (pathname === '/panel' || pathname === '/panel/' || pathname === '/panel/index.html') {
        headers.set('Content-Security-Policy', PANEL_CSP);
        headers.set('X-Frame-Options', 'SAMEORIGIN');
      } else if (pathname === '/panel-productos.js') {
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cache-Control', 'public, max-age=60');
      } else if (pathname.startsWith('/demo')) {
        headers.set('X-Frame-Options', 'SAMEORIGIN');
      }
      return new Response(assetResponse.body, { status: assetResponse.status, headers });
    }
  }

  return new Response('Página no encontrada', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
