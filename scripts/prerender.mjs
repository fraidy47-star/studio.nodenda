// Texto de cada página escrito en el HTML al publicar, para que Google y cualquier
// buscador o asistente que no ejecute JavaScript lea el contenido completo.
// Sale de js/datos.js, así que siempre coincide con lo que muestra la web.
// Con JavaScript activo se oculta y sitio.js lo reemplaza por la versión diseñada.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unir = (v) => (Array.isArray(v) ? v.join(' ') : v || '');
const lista = (items) => (items && items.length ? '<ul>' + items.map((i) => `<li>${esc(i)}</li>`).join('') + '</ul>' : '');
const url = (pagina) => '/' + String(pagina).replace(/\.html$/, '').replace(/^index$/, '');

export function cargarDatos(archivo) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(archivo, 'utf8'), ctx);
  return ctx.window.DATOS;
}

function servicio(D, s, nivel = 'h2', completo = true) {
  let h = `<section><${nivel}>${esc(s.nombre)}</${nivel}><p>${esc(s.frase)}</p>`;
  if (completo) {
    h += `<p>${esc(s.resuelve)}</p><h3>Qué incluye</h3>${lista(s.incluye)}<h3>Qué no incluye</h3>${lista(s.noIncluye)}`;
    if (s.nota) h += `<p>${esc(s.nota)}</p>`;
  }
  if (desde(D, s.id)) h += `<p>${desde(D, s.id)} ARS</p>`;
  h += `<p><a href="${url(s.pagina)}">Ver ${esc(s.nombre.toLowerCase())}</a></p></section>`;
  return h;
}

const pesos = (n) => '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function planes(D, id) {
  const O = D.ofertas && D.ofertas[id];
  if (!O) return '';
  return `<h2>Planes y precios</h2>` + O.planes.map((p) => `<section><h3>${esc(p.nombre)}: ${pesos(p.precio)}</h3><p>${esc(p.para)}</p>${O.plazo ? '<p>Entrega estimada: ' + esc(O.plazo) + '.</p>' : ''}${lista(p.incluye)}${p.noIncluye ? '<p>No incluye: ' + esc(p.noIncluye.join(', ')) + '.</p>' : ''}</section>`).join('') + (O.consulta ? `<section><h3>${esc(O.consulta.nombre)}: a consultar</h3><p>${esc(O.consulta.para)}</p>${lista(O.consulta.incluye)}</section>` : '') + (O.nota ? `<p>${esc(O.nota)}</p>` : '');
}

function desde(D, id) {
  const P = (D.ofertas && D.ofertas[id] && D.ofertas[id].planes) || [];
  if (!P.length) return '';
  return (P.length > 1 ? 'Desde ' : '') + pesos(Math.min(...P.map((p) => p.precio)));
}

function contacto(D) {
  const c = D.contacto;
  return `<section><h2>Pedí tu presupuesto</h2><p>${esc(D.ayuda)}</p><ul>` +
    `<li><a href="https://wa.me/${esc(c.whatsapp)}">WhatsApp</a></li>` +
    `<li><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>` +
    `<li><a href="https://www.instagram.com/${esc(c.instagram)}/">Instagram @${esc(c.instagram)}</a></li></ul></section>`;
}

function legal(D, L) {
  const c = D.contacto;
  const tel = '+' + c.whatsapp;
  const rellenar = (t) => t.replace(/\{email\}/g, c.email).replace(/\{telefono\}/g, tel).replace(/\{actualizado\}/g, D.legales.datos.actualizado);
  return `<h1>${esc(L.titulo)}</h1><p>${esc(L.bajada)}</p>` + L.secciones.map(([t, x]) => `<h2>${esc(t)}</h2><p>${esc(rellenar(x))}</p>`).join('');
}

export function contenidoPagina(D, pagina) {
  const S = D.servicios;
  const porId = Object.fromEntries(S.map((s) => [s.id, s]));
  let h = '';
  if (pagina === 'inicio') {
    h += `<h1>Studio Nodenda: ${esc(D.portada.etiqueta.toLowerCase())}</h1><p>${esc(D.portada.bajada)}</p>`;
    h += `<h2>${esc(D.intro.titulo)}</h2><p>${esc(D.intro.texto)}</p>`;
    h += `<h2>Servicios</h2>` + S.map((s) => servicio(D, s, 'h3', false)).join('');
    h += `<h2>${esc(D.combos.titulo)}</h2><p>${esc(D.combos.bajada)}</p>` + lista(D.combos.lista.map((c) => `${c.nombre}: ${c.texto}`));
  } else if (pagina === 'servicios') {
    h += `<h1>Servicios de diseño digital para negocios</h1><p>${esc(D.ayuda)}</p>` + S.map((s) => servicio(D, s)).join('');
    h += `<h2>${esc(D.combos.titulo)}</h2><p>${esc(D.combos.bajada)}</p>` + lista(D.combos.lista.map((c) => `${c.nombre}: ${c.texto}`));
    h += `<h2>${esc(D.otros.titulo)}</h2><p>${esc(D.otros.texto)}</p>`;
    h += `<h2>${esc(D.flujo.titulo)}</h2>` + lista(D.flujo.pasos.map(([t, x]) => `${t}. ${x}`));
  } else if (porId[pagina]) {
    const s = porId[pagina];
    const P = (D.paginas && D.paginas[pagina]) || {};
    h += `<h1>${esc(s.nombre)}</h1><p>${esc(unir(P.frase))}</p><p>${esc(s.frase)}</p><p>${esc(s.resuelve)}</p>`;
    if (P.paraQuien) h += `<h2>${esc(unir(P.paraQuien.titulo))}</h2>${lista(P.paraQuien.items)}`;
    if (P.plataformas) h += `<h2>${esc(P.plataformas.titulo)}</h2>${lista(P.plataformas.lista)}<p>${esc(P.plataformas.nota)}</p>`;
    h += planes(D, s.id);
    h += `<h2>Qué incluye</h2>${lista(s.incluye)}<h2>Qué no incluye</h2>${lista(s.noIncluye)}`;
    if (s.nota) h += `<p>${esc(s.nota)}</p>`;
    if (P.proceso) h += `<h2>Cómo lo hacemos</h2><ol>` + P.proceso.map(([t, x]) => `<li><strong>${esc(t)}</strong>: ${esc(x)}</li>`).join('') + '</ol>';
    if (P.preguntas) h += `<h2>Preguntas frecuentes</h2>` + P.preguntas.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
    h += `<p>${esc(s.personaliza)}</p>`;
    h += `<h2>Otros servicios</h2>${lista(S.filter((o) => o.id !== s.id).map((o) => o.nombre))}`;
  } else if (pagina === 'proceso') {
    h += `<h1>Cómo trabajamos</h1>` + D.pasos.map((p, i) => `<h2>${i + 1}. ${esc(p.titulo.replace(/[[\]]/g, ''))}</h2><p>${esc(p.texto)}</p>`).join('');
  } else if (pagina === 'preguntas') {
    h += `<h1>Preguntas frecuentes</h1>` + D.preguntas.map(([q, a]) => `<h2>${esc(q)}</h2><p>${esc(a)}</p>`).join('');
  } else if (pagina === 'privacidad' || pagina === 'terminos') {
    h += legal(D, D.legales[pagina]);
  } else if (pagina === 'diagnostico') {
    h += `<h1>Diagnóstico gratis de tu marca</h1><p>Dejanos tu Instagram y tu web: revisamos tu presencia digital, te damos 3 mejoras concretas, un creativo de regalo y el plan que más te conviene.</p>`;
  } else if (pagina === 'contacto') {
    h += `<h1>Pedí tu presupuesto por WhatsApp</h1><p>${esc(D.ayuda)}</p>`;
  } else {
    return '';
  }
  if (pagina !== 'privacidad' && pagina !== 'terminos') h += contacto(D);
  h += '<nav aria-label="Páginas de Studio Nodenda"><ul>' +
    [['/', 'Inicio'], ['/servicios', 'Servicios'], ...S.map((s) => [url(s.pagina), s.nombre]), ['/como-trabajamos', 'Cómo trabajamos'], ['/preguntas', 'Preguntas'], ['/contacto', 'Contacto']]
      .map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('') + '</ul></nav>';
  return `<div class="pre" data-prerender>${h}</div>`;
}

const MARCA_JS = '<script>document.documentElement.classList.add("js")</script><style>.js .pre{display:none}.pre{max-width:760px;padding:110px 20px 60px;margin:0 auto;line-height:1.5}</style>';

export function prerenderHtml(html, D) {
  const pagina = (html.match(/<body[^>]*data-pagina="([^"]+)"/) || [])[1];
  const pre = pagina ? contenidoPagina(D, pagina) : '';
  if (!pre) return html;
  let out = html.replace('<main id="contenido"></main>', `<main id="contenido">${pre}</main>`);
  if (out === html) return html;
  // El aviso sin JavaScript queda de más: el contenido ya está en la página.
  out = out.replace(/<noscript>[\s\S]*?<\/noscript>\n?/, '');
  out = out.replace('</head>', MARCA_JS + '\n</head>');
  return out;
}

export function prerenderDist(distDir) {
  const D = cargarDatos(path.join(distDir, 'js', 'datos.js'));
  let n = 0;
  for (const f of fs.readdirSync(distDir)) {
    if (!f.endsWith('.html')) continue;
    const p = path.join(distDir, f);
    const antes = fs.readFileSync(p, 'utf8');
    const despues = prerenderHtml(antes, D);
    if (despues !== antes) { fs.writeFileSync(p, despues); n++; }
  }
  return n;
}
