/* Diagnóstico: la persona sube una captura de su perfil (o escribe su usuario, si Meta contesta) y recibe un informe */
(function () {
  if (!document.documentElement.classList.contains('con-js') || !document.getElementById('diagnostico')) return;
  var N = window.Nodenda, W = N.sitio, d = document, $ = function (s, e) { return (e || d).querySelector(s); }, $$ = function (s, e) { return [].slice.call((e || d).querySelectorAll(s)); };
  var mq = matchMedia('(prefers-reduced-motion: reduce)'), quieto = function () { return mq.matches; };
  var NOMBRE = { ven: 'Te ven', entienden: 'Te entienden', creen: 'Te creen', escriben: 'Te escriben' }, PASOS = ['ven', 'entienden', 'creen', 'escriben'], OFERTAS = JSON.parse($('#dg-ofertas').textContent);
  var pide = $('.dg-portada'), res = $('.dg-resultado'), luego = $('.dg-luego'), preg = $('.dg-preguntas'), que = $('.dg-que'), dudas = $('#diagnostico .dudas'), inp = $('#dg-usuario'), arch = $('#dg-archivo'), ficha = $('.dg-ficha');
  var web = $('#dg-web'), lectura = null, turno = 0, corta = null, R = null, P = null, cola = [], cap = null;
  function txt(tag, cl, t) { var e = d.createElement(tag); if (cl) e.className = cl; if (t != null) e.textContent = t; return e; }
  function aro(a, n) { a.style.setProperty('--v', Math.max(0, Math.min(0.92, n / 100))); }
  function frase(n) { return n < 35 ? 'Casi todo tu negocio está bajo el agua.' : n < 55 ? 'Se ve la punta. Lo mejor todavía está abajo.' : n < 75 ? 'Tu negocio ya asoma, y queda mucho por mostrar.' : 'Lo que hacés ya se ve en grande.'; }
  function al_ver(e, f) { new IntersectionObserver(function (x, io) { if (x[x.length - 1].isIntersecting) { io.disconnect(); f(); } }, { threshold: 0.25 }).observe(e); }
  $$('.dg-ej').forEach(function (e) { al_ver(e, function () { e.classList.add('dg-ya'); aro($('.dg-hielo', e), +$('.dg-hielo', e).dataset.n); }); });

  /* ---------- Entrada ---------- */
  function limpio(v) { v = String(v || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.|m\.)?instagram\.com\//i, '').replace(/^@+/, '').split(/[/?#\s]/)[0].toLowerCase(); return /^[a-z0-9._]{1,30}$/.test(v) ? v : ''; }
  function falla(f, t) { var e = $('.campo-error', f), i = $('input', f); e.textContent = t; if (t) { i.setAttribute('aria-invalid', 'true'); i.focus({ preventScroll: true }); } else i.removeAttribute('aria-invalid'); }
  function fallaCap(t) { $('#dg-error-c').textContent = t; if (t) { var r = $('.dg-suelta').getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) $('.dg-suelta').scrollIntoView({ block: 'center' }); } }
  /* el campo de usuario aparece solo si Meta está contestando; la captura anda siempre */
  function consulta() {
    if (lectura !== null) return; lectura = false; fetch('/api/diagnostico').then(function (r) { return r.json(); }).then(function (j) { conMeta(j.lectura === true); }).catch(function () { conMeta(false); });
  }
  function conMeta(si) { lectura = si; $$('.dg-form').forEach(function (f) { f.hidden = !si; }); $('.dg-va').hidden = si; W.avisar(); }
  $$('.dg-form').forEach(function (f) {
    var i = $('input', f); i.addEventListener('input', function () { if ($('.campo-error', f).textContent) falla(f, ''); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var u = limpio(i.value), b = $('.dg-b', f).getBoundingClientRect(); if (!u) { falla(f, i.value.trim() ? 'Ese usuario no es válido. Escribilo como aparece en Instagram, sin espacios.' : 'Escribí tu usuario de Instagram.'); return; }
      falla(f, ''); i.blur(); inp.value = u; if (W.actual() === 'diagnostico') arranca(u); else { W.ir('diagnostico', b.left + b.width / 2, b.top + b.height / 2); espera(u); }
    });
  });
  function espera(u) { if (W.actual() === 'diagnostico') arranca(u); else setTimeout(function () { espera(u); }, 40); }
  function vista(k) { pide.hidden = que.hidden = dudas.hidden = k !== 'pide'; res.hidden = k !== 'resultado'; preg.hidden = k !== 'preguntas'; W.avisar(); }
  function corto() { turno++; if (corta) corta.abort(); cap = null; cola.forEach(clearTimeout); cola = []; }
  function reinicia() { corto(); vista('pide'); inp.value = arch.value = web.value = ''; fallaWeb(''); foto = null; fallaCap(''); scrollTo(0, 0); $('h1', pide).focus({ preventScroll: true }); }
  $$('.dg-otra').forEach(function (b) { b.addEventListener('click', reinicia); });
  W.alMostrar(function (id) { if (id === 'diagnostico') consulta(); else if (pide.hidden) { corto(); vista('pide'); arch.value = ''; } });
  if (W.actual() === 'diagnostico') consulta(); else al_ver($('.dg-inicio'), consulta);

  /* ---------- El link de la página ---------- */
  function webLimpia(v) { v = String(v || '').trim().replace(/\s+/g, ''); return /^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(v) ? v : ''; }
  function fallaWeb(t) { $('#dg-error-w').textContent = t; if (t) { web.setAttribute('aria-invalid', 'true'); web.focus({ preventScroll: true }); } else web.removeAttribute('aria-invalid'); }
  web.addEventListener('input', function () { if ($('#dg-error-w').textContent) fallaWeb(''); });
  $('.dg-web').addEventListener('submit', function (e) {
    e.preventDefault(); var v = webLimpia(web.value); if (!v) { fallaWeb(web.value.trim() ? 'Escribilo como tunegocio.com' : 'Pegá el link de tu página, o subí tu Instagram.'); return; }
    fallaWeb(''); web.blur(); corto(); corta = window.AbortController ? new AbortController() : null; var host = v.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split('/')[0];
    limpiaRes(''); $('.dg-estado').textContent = 'Abriendo tu página'; $('.dg-resumen').textContent = 'Revisamos lo que ve Google, qué se entiende y cómo te contactan.'; $('.dg-quien').hidden = false; $('.dg-usuario').textContent = host; letra(host); vista('resultado'); scrollTo(0, 0); $('.dg-estado').focus({ preventScroll: true }); renglones(manda({ web: v }), '', turno);
  });

  /* ---------- La captura ---------- */
  arch.addEventListener('change', function () { if (arch.files && arch.files[0]) toma(arch.files[0]); });
  var suelta = $('.dg-suelta'); ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (n) { suelta.addEventListener(n, function (e) { e.preventDefault(); suelta.classList.toggle('dg-encima', n === 'dragenter' || n === 'dragover'); if (n === 'drop' && e.dataTransfer.files[0]) toma(e.dataTransfer.files[0]); }); });
  d.addEventListener('paste', function (e) { if (W.actual() !== 'diagnostico' || pide.hidden || !e.clipboardData) return; var f = e.clipboardData.files && e.clipboardData.files[0]; if (f && /^image\//.test(f.type)) { e.preventDefault(); toma(f); } });
  function toma(f) {
    fallaCap(''); achica(f, function (s) { arch.value = ''; if (s) lee(s); else fallaCap('No pudimos abrir esa imagen. Probá con una captura de pantalla.'); });
  }
  function achica(f, listo) { /* se manda chica: alcanza para leerla y no gasta datos */
    var u = URL.createObjectURL(f), i = new Image(); i.onerror = function () { URL.revokeObjectURL(u); listo(null); };
    i.onload = function () { var k = Math.min(1, 1080 / i.naturalWidth, 1900 / i.naturalHeight), c = txt('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * k)); c.height = Math.max(1, Math.round(i.naturalHeight * k)); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var s = ''; try { s = c.toDataURL('image/jpeg', 0.84); } catch (e) { /* sin lienzo */ } listo(/^data:image\/jpeg/.test(s) ? s : null); }; i.src = u;
  }
  function manda(o, yo) { return fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o), signal: corta ? corta.signal : undefined }); }
  function lee(src) { /* mientras la IA lee, la persona contesta lo que la captura no muestra */
    corto(); var yo = turno; corta = window.AbortController ? new AbortController() : null; cap = { perfil: null, espera: false };
    preguntar(['ultima', 'comentarios', 'invitacion'], 'Leyendo tu captura', 'Mientras tanto, contanos tres cosas que en la imagen no se ven.', src);
    manda({ captura: src }).then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); }).catch(function () { return { s: 0, j: {} }; }).then(function (x) {
      if (yo !== turno || !cap) return; preg.classList.remove('dg-leyendo');
      if (x.j.perfil) { cap.perfil = x.j.perfil; $('.titulo', preg).textContent = 'Listo, leímos ' + (x.j.perfil.usuario ? '@' + x.j.perfil.usuario : 'tu perfil'); if (cap.espera) conCaptura(); else $('.cuerpo', preg).textContent = 'Contestá lo que falta y ves el resultado.'; return; }
      if (x.s >= 400 && x.s < 500) { corto(); vista('pide'); fallaCap(x.j.error || 'No pudimos leer esa imagen. Probá con otra.'); return; }
      cap = null; $('.titulo', preg).textContent = 'No pudimos leer la captura'; $('.cuerpo', preg).textContent = 'La lectura está saturada en este momento. Con unas preguntas más llegás al resultado igual.'; $('.dg-mini').hidden = true; lista = TODAS.slice(); qi = 0; while (qi < lista.length && resp[lista[qi]] != null) qi++; muestraQ();
    });
  }
  function conCaptura() { var p = cap.perfil, yo = turno; if (webLimpia(web.value)) p.web = webLimpia(web.value); limpiaRes(p.usuario); muestraPerfil(p); vista('resultado'); scrollTo(0, 0); $('.dg-estado').focus({ preventScroll: true }); renglones(manda({ perfil: p, respuestas: { ultima: resp.ultima, comentarios: resp.comentarios, invitacion: resp.invitacion } }), p.usuario, yo); }

  /* ---------- El usuario, cuando Meta contesta ---------- */
  function arranca(u) {
    corto(); corta = window.AbortController ? new AbortController() : null; limpiaRes(u); vista('resultado'); scrollTo(0, 0); $('.dg-estado').focus({ preventScroll: true }); renglones(manda({ usuario: u }), u, turno);
  }
  function sinPerfil(porque, u) { corto(); if (porque === 'sin-meta') conMeta(false); vista('pide'); scrollTo(0, 0); fallaCap(porque === 'no-encontrado' ? 'No pudimos leer @' + u + '. Puede estar mal escrito o ser una cuenta personal: subí una captura y seguimos.' : 'Ahora no podemos leer Instagram con el usuario. Subí una captura y seguimos.'); }
  function renglones(pedido, u, yo) {
    var recibio = false, reloj = setTimeout(function () { if (corta) corta.abort(); }, 75000), conNota = function () { return !!R; };
    function linea(t) { if (!t.trim() || yo !== turno) return; var o; try { o = JSON.parse(t); } catch (e) { return; } recibio = true; paso(o, u, yo); }
    function mal() { if (yo !== turno) return; if (conNota()) sinIA(); else sinPerfil('sin-meta', u); }
    pedido.then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { if (yo !== turno) return; corto(); vista('pide'); fallaCap(j.error || 'Probá de nuevo en un momento.'); });
      if (!r.body || !r.body.getReader) return r.text().then(function (t) { t.split('\n').forEach(linea); });
      var l = r.body.getReader(), dec = new TextDecoder(), resto = ''; return (function sigue() { return l.read().then(function (x) { resto += x.value ? dec.decode(x.value, { stream: true }) : ''; var q = resto.split('\n'); resto = q.pop(); q.forEach(linea); if (x.done) { linea(resto); return; } return sigue(); }); })();
    }).then(function () { if (yo === turno && !recibio) mal(); }, mal).then(function () { clearTimeout(reloj); });
  }
  function paso(o, u) {
    if (o.paso === 'no-abre') { corto(); vista('pide'); scrollTo(0, 0); fallaWeb('No pudimos abrir ' + o.web + '. Fijate que esté bien escrito, o subí tu Instagram.'); }
    else if (o.paso === 'no-encontrado' || o.paso === 'sin-meta') sinPerfil(o.paso, u); else if (o.paso === 'error') { if (R) sinIA(); else sinPerfil('sin-meta', u); }
    else if (o.paso === 'perfil') muestraPerfil(o); else if (o.paso === 'nota') { R = o; R.usuario = u; NOMBRE.ven = o.fuente === 'web' ? 'Te encuentran' : 'Te ven'; cuenta(); arma(); } else if (o.paso === 'texto') muestraTexto(o);
  }

  /* ---------- Informe ---------- */
  function num(n) { return n.toLocaleString('es-AR'); }
  function letra(u) { $$('.dg-foto').forEach(function (f) { f.dataset.l = (u || '·')[0].toUpperCase(); var i = $('img', f); i.removeAttribute('src'); i.hidden = true; }); }
  function limpiaRes(u) {
    R = P = null; ficha.classList.add('dg-cargando'); luego.hidden = true; letra(u); $('.dg-quien').hidden = !u; $('.dg-usuario').textContent = u ? '@' + u : ''; $('.dg-datos').textContent = ''; $('.dg-estado').textContent = 'Leyendo tu perfil'; $('.dg-num').textContent = ''; aro($('.dg-hielo', ficha), 0); $('.dg-frase', ficha).textContent = '';
    $('.dg-resumen').textContent = 'Revisamos la bio, las publicaciones y el enlace.'; $('.dg-aclara').hidden = $('.dg-indice').hidden = true; $('.dg-b-escrito').hidden = $('.dg-b-escrito .dg-espera').hidden = false; $('.dg-ia').hidden = true; $('.dg-tramos').classList.remove('dg-ya');
  }
  function muestraPerfil(o) {
    P = o; var u = o.usuario; $('.dg-quien').hidden = false; $('.dg-usuario').textContent = u ? '@' + u : o.nombre; var dt = $('.dg-datos'); dt.textContent = ''; [o.publicaciones ? num(o.publicaciones) + (o.publicaciones === 1 ? ' publicación' : ' publicaciones') : '', o.seguidores != null ? num(o.seguidores) + (o.seguidores === 1 ? ' seguidor' : ' seguidores') : ''].filter(Boolean).forEach(function (x, i) { if (i) dt.appendChild(d.createTextNode(' ')); dt.appendChild(txt('span', '', x)); });
    letra(u || o.nombre); if (o.foto) $$('.dg-foto img').forEach(function (i) { i.hidden = false; i.src = o.foto; });
  }
  function cuenta() {
    var b = $('.dg-num'), e = $('.dg-estado'), n = R.total; ficha.classList.remove('dg-cargando'); $('.dg-aclara').hidden = false; $('.dg-aclara').textContent = 'No es tu tasa de conversión: esa la ves solo vos, en tus estadísticas. Mide cuánto de lo que ayuda a vender ya tiene tu ' + (R.fuente === 'web' ? 'página.' : 'perfil.'); e.textContent = 'preparado para vender'; e.setAttribute('aria-label', (R.fuente === 'web' ? 'Tu página está ' : 'Tu perfil está ') + n + ' por ciento preparado para vender'); $('.dg-resumen').textContent = R.resumen;
    if (quieto()) { b.textContent = n + ' %'; aro($('.dg-hielo', ficha), n); return; } void ficha.offsetWidth; aro($('.dg-hielo', ficha), n); var t0 = 0, yo = turno; requestAnimationFrame(function va(t) { if (yo !== turno) return; t0 = t0 || t; var u = Math.min(1, (t - t0) / 1000); b.textContent = Math.round(n * (1 - Math.pow(1 - u, 3))) + ' %'; if (u < 1) requestAnimationFrame(va); });
  }
  var DIBUJO = ['M6 6l8 8M14 6l-8 8', 'M5 10h10', 'M5 10.5l3.4 3.4L15 6.8'], SIGNO = ['Falta', 'A medias', 'Bien'];
  function signo(n) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="' + DIBUJO[n] + '" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function notas(arregladas) { return R.tramos.map(function (t) { var a = 0, b = 0; t.senales.forEach(function (s) { a += arregladas && arregladas[s.k] ? s.de : s.pts; b += s.de; }); return Math.round(a / b * 100); }); }
  function total(l) { return Math.round((l[0] + l[1] + l[2] + l[3]) / 4); }
  function arma() {
    var c = $('.dg-tramos'); c.innerHTML = ''; R.tramos.forEach(function (t) {
      var peor = t.k === R.corte, a = txt('details', 'dg-tramo' + (peor ? ' dg-corte' : '')), s = txt('summary'), i = txt('i'), ul = txt('ul', 'dg-senales'); a.open = peor; a.style.order = peor ? -1 : 0; i.style.setProperty('--n', t.nota + '%'); s.appendChild(txt('b', '', NOMBRE[t.k])); s.appendChild(i); s.appendChild(txt('b', 'dg-pct', t.nota + ' %')); if (peor) s.appendChild(txt('span', 'dg-aqui', R.corta ? 'Acá se corta la venta' : 'El paso más flojo')); a.appendChild(s);
      t.senales.slice().sort(function (x, y) { return x.n - y.n; }).forEach(function (q) { var l = txt('li', 'dg-n' + q.n), m = txt('i'); m.innerHTML = signo(q.n); l.appendChild(m); l.appendChild(txt('span', 'oculto', SIGNO[q.n] + ': ')); l.appendChild(txt('span', '', q.t)); ul.appendChild(l); }); a.appendChild(ul); c.appendChild(a); a.addEventListener('toggle', function () { W.avisar(); });
    });
    var ul = $('.dg-lista'); ul.innerHTML = ''; R.falta.forEach(function (f) {
      var l = txt('li'), la = txt('label'), q = txt('input'), m = txt('span', 'dg-marca'), t = txt('span'); q.type = 'checkbox'; q.dataset.k = f.k; m.innerHTML = signo(2); t.appendChild(txt('b', '', f.t)); t.appendChild(txt('span', 'cuerpo dg-arreglo', f.arreglo)); la.appendChild(q); la.appendChild(m); la.appendChild(t); l.appendChild(la); ul.appendChild(l); q.addEventListener('change', simula);
    });
    $('.dg-b-arreglos').hidden = $('[data-va=arreglos]').hidden = !R.falta.length; $('[data-va=escrito]').hidden = false; $('.dg-indice').hidden = false; oferta(); luego.hidden = false; al_ver(c, function () { c.classList.add('dg-ya'); }); simula(); W.avisar();
  }
  function simula() {
    var a = {}, n = 0; $$('.dg-lista input').forEach(function (q) { if (q.checked) { a[q.dataset.k] = 1; n++; } }); var t = total(notas(a)), s = $('.dg-sube'); $('i', s).style.setProperty('--a', R.total + '%'); $('i', s).style.setProperty('--b', (n ? t : R.total) + '%');
    $('p', s).textContent = n ? 'De ' + R.total + ' % a ' + t + ' %' + (n === R.falta.length && n > 1 ? ' con los ' + n + ' arreglos.' : n > 1 ? ' con esos ' + n + ' arreglos.' : ' con ese arreglo.') : 'Hoy estás en ' + R.total + ' %.';
    aro($('.dg-hielo', ficha), n ? t : R.total); $('.dg-frase', ficha).textContent = n ? 'Con esos arreglos: ' + frase(t).toLowerCase() : frase(R.total);
  }
  function oferta() {
    var o = OFERTAS[R.servicio], c = $('.dg-oferta'), ul = $('ul', c); $('.titulo', c).textContent = o.titulo; $('.cuerpo', c).textContent = o.baja; $('.dg-desde').textContent = o.desde; $('.dg-plazo').textContent = o.plazo; ul.innerHTML = ''; o.incluye.forEach(function (x) { ul.appendChild(txt('li', '', x)); });
    $('.dg-ver').setAttribute('href', W.ruta(R.servicio)); $('.dg-wa').href = 'https://wa.me/5492644635321?text=' + encodeURIComponent('Hola, Nodenda. Hice el diagnóstico' + (R.usuario ? ' de @' + R.usuario : R.fuente === 'web' && P ? ' de ' + P.nombre : '') + ' y dio ' + R.total + ' %. ' + (R.corta ? 'La venta se corta en "' + NOMBRE[R.corte] + '". ' : '') + 'Quiero consultar por ' + o.pide + '.');
  }
  $$('.dg-indice button').forEach(function (b) { b.addEventListener('click', function () { var e = $('.dg-b-' + b.dataset.va); scrollTo({ top: scrollY + e.getBoundingClientRect().top - 92, behavior: quieto() ? 'auto' : 'smooth' }); }); });

  var DATO = $('.dg-firma').textContent;
  function sinIA() { $('.dg-b-escrito').hidden = $('[data-va=escrito]').hidden = true; W.avisar(); }
  function muestraTexto(o) {
    if (!o.conIA && !o.bio) { sinIA(); return; } $('.dg-firma').textContent = o.conIA ? DATO : 'Ahora la inteligencia artificial no contesta, así que te dejamos una base nuestra con tus datos. Completá lo que está entre corchetes antes de publicar.'; if (o.resumen) $('.dg-resumen').textContent = R.resumen = o.resumen;
    (o.falta || []).forEach(function (f) { var q = $('.dg-lista input[data-k="' + f.k + '"]'); if (q && f.arreglo) $('.dg-arreglo', q.parentNode).textContent = f.arreglo; });
    var p = $('.dg-publi'), m = $('.dg-mirada'), u = R.usuario || (P && P.nombre) || 'tunegocio'; $('.dg-bios').hidden = !o.bio; $('.dg-hoy').hidden = !(P && R.fuente !== 'web'); $('.dg-hoy p').textContent = P && P.bio || 'Sin bio'; $('.dg-nueva p').textContent = o.bio || ''; p.hidden = !o.publicacion; partes(o.bio || '');
    if (o.publicacion) { var l = (o.bio || '').split('\n'), g = o.publicacion.gancho; if (!g || /\[/.test(g)) g = /\[/.test(l[0] || '[') ? 'Hacé tu pedido' : l[0]; arte = { frase: g, pie: (l.filter(function (x) { return /📍/.test(x) && !/\[/.test(x); })[0] || '').replace('📍', '').trim(), quien: R.usuario ? '@' + R.usuario : u, colores: o.mirada && o.mirada.colores && o.mirada.colores.length === 3 ? o.mirada.colores : null }; $('#dg-frase-arte').value = g; $('.dg-texto').textContent = o.publicacion.texto; dibuja(); }
    m.hidden = !o.mirada; if (o.mirada) { var c = $('.dg-colores'); c.innerHTML = ''; o.mirada.colores.forEach(function (x) { var i = txt('i'); i.style.background = x; c.appendChild(i); }); c.hidden = !o.mirada.colores.length; $('.cuerpo', m).textContent = o.mirada.texto; }
    $('.dg-ia').classList.toggle('dg-solo', !o.mirada); $('.dg-b-escrito .dg-espera').hidden = true; $('.dg-ia').hidden = false; $('.dg-b-escrito').hidden = !(o.bio || o.publicacion || o.mirada); W.avisar();
  }
  /* la bio se lee por partes: cada renglón con su nombre */
  function partes(bio) {
    var o = $('.dg-partes'), l = bio.split('\n').filter(Boolean); o.innerHTML = '';
    l.forEach(function (t, i) { var n = i === 0 ? 'Qué hacés' : i === l.length - 1 ? 'Cómo te compran' : /📍|env[ií]/i.test(t) ? 'Dónde' : 'Para quién', li = txt('li'); li.appendChild(txt('span', '', (i + 1) + ' · ' + n)); li.appendChild(txt('p', '', t)); o.appendChild(li); });
  }
  /* la publicación se dibuja acá, con su frase, sus colores y, si quiere, su foto */
  var arte = null, foto = null, estilo = 0, ESTILOS = [['#0d2b21', '#c8f23f', '#ff3d9e'], ['#c6b2ff', '#0d2b21', '#ff3d9e'], ['#ff3d9e', '#0d2b21', '#c8f23f'], ['#ffffff', '#0d2b21', '#c6b2ff']];
  function luz(c) { var n = parseInt(c.slice(1), 16), l = [n >> 16, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.04 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; }
  function contra(c) { return luz(c) > 0.2 ? '#0d2b21' : '#ffffff'; }
  function renglonesDe(x, t, ancho) { var l = [''], i; t.split(/\s+/).forEach(function (p) { i = l.length - 1; var v = l[i] ? l[i] + ' ' + p : p; if (x.measureText(v).width > ancho && l[i]) l.push(p); else l[i] = v; }); return l; }
  function dibuja() {
    if (!arte) return; var c = $('.dg-arte'), x = c.getContext('2d'), W1 = 1080, H = 1350, propios = arte.colores, base = ESTILOS.slice(); if (propios) { var o = propios.slice().sort(function (a, b) { return luz(a) - luz(b); }); base.unshift([o[0], contra(o[0]) === '#ffffff' ? '#ffffff' : '#0d2b21', o[2]]); }
    var e = base[estilo % base.length], fondo = e[0], tinta = foto ? '#ffffff' : contra(e[0]), acento = e[2] === fondo ? e[1] : e[2];
    x.textBaseline = 'alphabetic'; x.fillStyle = fondo; x.fillRect(0, 0, W1, H);
    if (foto) { var k = Math.max(W1 / foto.width, H / foto.height); x.drawImage(foto, (W1 - foto.width * k) / 2, (H - foto.height * k) / 2, foto.width * k, foto.height * k); var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(0.45, 'rgba(0,0,0,.15)'); g.addColorStop(1, 'rgba(0,0,0,.82)'); x.fillStyle = g; x.fillRect(0, 0, W1, H); }
    else { x.fillStyle = acento; if (estilo % 2) { x.beginPath(); x.arc(W1 - 120, 250, 330, 0, 6.2832); x.fill(); x.fillRect(0, H - 90, W1, 90); } else { x.beginPath(); x.moveTo(600, 0); x.lineTo(W1, 0); x.lineTo(W1, 560); x.arc(840, 560, 240, 0, Math.PI); x.lineTo(600, 0); x.fill(); } x.strokeStyle = tinta; x.globalAlpha = 0.18; x.lineWidth = 3; [200, 320, 440].forEach(function (q) { x.beginPath(); x.arc(W1, H - 200, q, Math.PI * 0.75, Math.PI * 1.6); x.stroke(); }); x.globalAlpha = 1; }
    var serif = "Gloock, Georgia, serif", sans = "'Host Grotesk', system-ui, sans-serif";
    x.fillStyle = foto ? '#ffffff' : luz(acento) > 0.2 === luz(fondo) > 0.2 ? tinta : tinta; x.font = '600 38px ' + sans; x.fillText(arte.quien.slice(0, 32), 80, 120);
    var t = arte.frase.trim() || ' ', tam = 150, l; do { x.font = '400 ' + tam + 'px ' + serif; l = renglonesDe(x, t, 920); tam -= 6; } while (tam > 60 && (l.length > 4 || l.some(function (q) { return x.measureText(q).width > 920; }))); tam += 6;
    var y = H - 330 - (l.length - 1) * tam * 1.04; x.fillStyle = tinta; l.forEach(function (q, i) { x.fillText(q, 80, y + i * tam * 1.04); });
    if (arte.pie) { x.font = '500 40px ' + sans; x.fillText(arte.pie.slice(0, 44), 80, H - 250); }
    x.font = '600 40px ' + sans; var b = 'Escribinos →', an = x.measureText(b).width + 96, bc = acento === fondo ? tinta : acento; if (!foto && estilo % 2) bc = tinta; x.fillStyle = bc; x.beginPath(); if (x.roundRect) x.roundRect(80, H - 210, an, 96, 48); else x.rect(80, H - 210, an, 96); x.fill(); x.fillStyle = contra(bc); x.fillText(b, 128, H - 148);
    c.setAttribute('aria-label', 'Publicación de ejemplo: ' + t);
  }
  $('#dg-frase-arte').addEventListener('input', function () { if (arte) { arte.frase = this.value; dibuja(); } });
  $('.dg-estilo').addEventListener('click', function () { estilo++; dibuja(); var c = $('.dg-arte'); if (c.animate && !quieto()) c.animate([{ transform: 'rotate(-3deg) scale(.95)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); });
  $('#dg-fondo').addEventListener('change', function () { var f = this.files && this.files[0]; this.value = ''; if (!f) return; var u = URL.createObjectURL(f), i = new Image(); i.onload = function () { foto = i; URL.revokeObjectURL(u); dibuja(); }; i.onerror = function () { URL.revokeObjectURL(u); }; i.src = u; });
  $('.dg-bajar').addEventListener('click', function () { $('.dg-arte').toBlob(function (b) { if (!b) return; var a = txt('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'mi-publicacion.png'; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, 'image/png'); });
  if (d.fonts && d.fonts.load) Promise.all([d.fonts.load('400 100px Gloock'), d.fonts.load("600 40px 'Host Grotesk'")]).then(dibuja, function () {});
  $$('.dg-copiar').forEach(function (b) { var t = b.textContent; b.addEventListener('click', function () {
    var s = $(b.closest('.dg-bios') ? '.dg-nueva p' : '.dg-texto').textContent; function ya(ok) { b.textContent = ok ? 'Copiado' : 'No se pudo copiar'; b.classList.toggle('dg-ok', ok); setTimeout(function () { b.textContent = t; b.classList.remove('dg-ok'); }, 1800); }
    function amano() { var a = txt('textarea'); a.value = s; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (z) { /* sin permiso */ } a.remove(); ya(ok); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { ya(true); }, amano); else amano();
  }); });

  /* ---------- Preguntas: las tres que acompañan a la captura, o todas si la persona no la tiene ---------- */
  var Q = {
    ultima: ['ven', '¿Cuándo publicaste por última vez?', ['Esta semana', 'Este mes', 'Hace más'], ['Hace más de un mes que no publicás', 'Publicaste este mes', 'Publicaste esta semana'], 'Subí algo esta semana: un trabajo terminado, un producto o cómo lo hacés.'],
    videos: ['ven', '¿Subís videos?', ['Seguido', 'Alguna vez', 'Nunca'], ['No usás video', 'Usás poco video', 'Usás video seguido'], 'Grabá con el celular 15 segundos de tu trabajo. El video es lo que más te muestra a gente que no te sigue.'],
    bio: ['entienden', '¿Tu bio dice qué hacés y para quién?', ['Sí, clarito', 'Más o menos', 'No'], ['Tu bio no dice qué hacés', 'Tu bio lo dice a medias', 'Tu bio dice qué hacés'], 'Contá en una línea qué hacés y para quién, y en otra cómo te compran.'],
    zona: ['entienden', '¿Se ve dónde estás o si hacés envíos?', ['Sí', 'Solo en algún posteo', 'No'], ['No dice dónde estás ni si hacés envíos', 'Tu zona o tus envíos están escondidos', 'Se entiende dónde estás o si hacés envíos'], 'Poné tu ciudad o "Envíos a todo el país". Es lo primero que pregunta alguien que quiere comprar.'],
    comentarios: ['creen', '¿Te comentan las publicaciones?', ['Casi siempre', 'A veces', 'Casi nunca'], ['Casi nadie comenta', 'Te comentan a veces', 'Te comentan seguido'], 'Cerrá cada publicación con una pregunta fácil de contestar.'],
    vidriera: ['creen', '¿Mostrás trabajos terminados o clientes reales?', ['Seguido', 'Pocas veces', 'No'], ['No se ven trabajos ni clientes', 'Se ven pocos trabajos o clientes', 'Se ven tus trabajos y tus clientes'], 'Mostrá un antes y después, un pedido listo o lo que te escribió un cliente, con su permiso.'],
    destino: ['escriben', '¿A dónde lleva el enlace de tu bio?', ['A mi web, mi tienda o WhatsApp', 'A una lista de enlaces', 'No tengo enlace'], ['No tenés un enlace en la bio', 'Tu enlace lleva a una lista: es un paso más', 'Tu enlace lleva directo a comprarte o escribirte'], 'Llevá el enlace a un lugar propio, que abra rápido en el celular y muestre qué hacés y cuánto sale.'],
    invitacion: ['escriben', '¿Tus publicaciones dicen cómo comprarte?', ['Siempre', 'A veces', 'No'], ['Tus publicaciones no dicen cómo comprarte', 'A veces decís cómo comprarte', 'Tus publicaciones dicen cómo comprarte'], 'Decí qué hacer al final de cada texto: "Escribinos y te pasamos precios".'],
    vende: ['', '¿Qué vendés?', ['Productos', 'Servicios']], hace: ['', '¿Qué hacés, en una frase?', null]
  }, TODAS = Object.keys(Q), lista = [], qi = 0, resp = {}, hace = '';
  $('.dg-sin').addEventListener('click', function () { corto(); preguntar(TODAS.slice(), 'Contanos cómo está tu perfil', 'Diez preguntas cortas y ves el resultado.'); });
  function preguntar(l, titulo, bajada, foto) {
    lista = l; qi = 0; resp = {}; hace = ''; $('.titulo', preg).textContent = titulo; $('.cuerpo', preg).textContent = bajada; var m = $('.dg-mini'); m.hidden = !foto; if (foto) $('img', m).src = foto; preg.classList.toggle('dg-leyendo', !!foto); vista('preguntas'); muestraQ(); scrollTo(0, 0); $('.titulo', preg).focus({ preventScroll: true });
  }
  function muestraQ(foco) {
    var k = lista[qi], q = Q[k], op = $('.dg-op'), f = $('fieldset', preg); $('.dg-avance i').style.width = qi / lista.length * 100 + '%'; op.innerHTML = ''; $('.dg-q-atras').hidden = !qi; if (!q) { termina(); return; } $('.dg-q-n').textContent = 'Pregunta ' + (qi + 1) + ' de ' + lista.length; $('.dg-q-t').textContent = q[1];
    if (!q[2]) escribeQ(op); else q[2].forEach(function (t, i) { var b = txt('button', 'dg-r', t); b.type = 'button'; if (resp[k] === i) b.setAttribute('aria-pressed', 'true'); b.addEventListener('click', function () { responde(k, i, b); }); op.appendChild(b); });
    if (f.animate && !quieto()) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); if (foco && q[2]) $('button', op).focus({ preventScroll: true }); W.avisar();
  }
  function responde(k, i, b) { if (lista[qi] !== k) return; resp[k] = i; $$('.dg-op .dg-r').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); qi++; var yo = turno; setTimeout(function () { if (yo === turno) muestraQ(true); }, quieto() ? 0 : 180); }
  function termina() {
    if (!cap) { calcula(); return; } if (cap.perfil) { conCaptura(); return; } cap.espera = true; $('.dg-q-n').textContent = 'Ya está'; $('.dg-q-t').textContent = 'Terminando de leer tu perfil'; var e = txt('div', 'dg-espera'); [1, 2, 3].forEach(function () { e.appendChild(txt('i')); }); $('.dg-op').appendChild(e); $('.dg-q-atras').hidden = true; W.avisar();
  }
  function escribeQ(op) { /* con esa frase la IA escribe la bio y la publicación; si la salteás, el resultado sale igual */
    var f = txt('form', 'dg-hace'), c = txt('div', 'campo'), l = txt('label', '', 'Con esto te escribimos la bio y una publicación'), i = txt('input'), b = txt('button', 'dg-b', 'Ver mi resultado'), s = txt('button', 'enlace', 'Saltear'); i.type = 'text'; i.id = 'dg-hace'; i.maxLength = 160; i.placeholder = 'Hago tortas por encargo en Mendoza'; i.value = hace; l.htmlFor = 'dg-hace'; b.type = 'submit'; s.type = 'button';
    c.appendChild(l); c.appendChild(i); f.appendChild(c); f.appendChild(b); f.appendChild(s); op.appendChild(f); f.addEventListener('submit', function (e) { e.preventDefault(); hace = i.value.trim(); i.blur(); calcula(); }); s.addEventListener('click', function () { hace = ''; calcula(); });
  }
  $('.dg-q-atras').addEventListener('click', function () { if (qi) { qi--; muestraQ(true); } });
  function calcula() {
    var T = PASOS.map(function (k) { var l = []; TODAS.forEach(function (c) { var q = Q[c]; if (q[0] === k) { var n = 2 - resp[c]; l.push({ k: c, n: n, t: q[3][n], pts: n * 5, de: 10, a: q[4] }); } }); return { k: k, senales: l, nota: Math.round(l.reduce(function (a, s) { return a + s.pts; }, 0) / (l.length * 10) * 100) }; });
    var corte = T.reduce(function (a, t) { return t.nota <= a.nota ? t : a; }), ord = T.slice().sort(function (a, b) { return (b === corte) - (a === corte) || a.nota - b.nota; }), falta = []; ord.forEach(function (t) { t.senales.filter(function (s) { return s.n < 2; }).sort(function (a, b) { return a.n - b.n; }).forEach(function (s) { falta.push({ k: s.k, tramo: t.k, t: s.t, arreglo: s.a }); }); });
    limpiaRes(''); NOMBRE.ven = 'Te ven'; R = { usuario: '', tramos: T, corte: corte.k, corta: corte.nota < 75, falta: falta.slice(0, 3), total: Math.round((T[0].nota + T[1].nota + T[2].nota + T[3].nota) / 4), servicio: { ven: 'contenido', entienden: 'branding', creen: 'contenido', escriben: resp.vende === 0 ? 'tiendas-online' : 'sitios-web' }[corte.k] };
    R.resumen = !R.corta ? 'Por lo que contás, tu perfil está bien armado. Quedan detalles para afinar.' : { ven: 'Lo primero es que te vean: hoy tu perfil se mueve poco.', entienden: 'La gente llega, pero no termina de entender qué hacés.', creen: 'Se entiende qué hacés. Falta que se note que otros ya confían en vos.', escriben: 'El interés está, y se pierde en el último paso: escribirte o comprarte cuesta demasiado.' }[corte.k];
    vista('resultado'); scrollTo(0, 0); cuenta(); arma(); $('.dg-estado').focus({ preventScroll: true }); if (hace.length < 4) { sinIA(); return; } var yo = turno;
    manda({ hace: hace, falta: R.falta.map(function (f) { return f.k; }) }).then(function (r) { return r.ok ? r.json() : { conIA: false }; }).catch(function () { return { conIA: false }; }).then(function (o) { if (yo === turno) muestraTexto(o); });
  }
})();
