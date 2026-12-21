(function(){
"use strict";
var D=window.DATOS, quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(quieto)document.documentElement.classList.add("quieto");
/* última vez que se usó el sitio en esta pestaña: la intro del inicio la usa para saber si es una visita nueva */
var marcarVisita=function(){try{sessionStorage.setItem("entradaUltima",String(Date.now()))}catch(e){}};addEventListener("pagehide",marcarVisita);document.addEventListener("visibilitychange",function(){if(document.hidden)marcarVisita()});
/* ?mini: vista de la primera pantalla sola, para la pantallita de la entrada (más liviana en el celu) */
var mini=/[?&]mini(&|=|$)/.test(location.search);
/* inicio orientado a la venta (aprobado por Ori el 21-dic). ?clasico muestra el inicio anterior para comparar */
var propuesta=!/[?&]clasico(&|=|$)/.test(location.search);if(propuesta)document.documentElement.classList.add("con-propuesta");if(mini)document.documentElement.classList.add("mini");
/* ?nuevo: rediseño en revisión (Ori todavía no lo aprobó). Queda prendido en la pestaña; ?viejo lo apaga.
   3 servicios principales (branding pasa a otros proyectos), mascota Nodo en 3D, vidrio y movimiento 3D. */
var nuevo=false;try{var qn=location.search;if(/[?&]nuevo(&|=|$)/.test(qn))sessionStorage.setItem("nuevo","1");if(/[?&]viejo(&|=|$)/.test(qn))sessionStorage.removeItem("nuevo");nuevo=sessionStorage.getItem("nuevo")==="1"}catch(e){nuevo=/[?&]nuevo(&|=|$)/.test(location.search)}
if(nuevo){document.documentElement.classList.add("con-nuevo");(function(){var l=document.createElement("link");l.rel="stylesheet";l.href="css/nuevo.css";document.head.appendChild(l);var j=document.createElement("script");j.src="js/nuevo.js";j.defer=true;document.head.appendChild(j)})();
  D.servicios=D.servicios.filter(function(x){return x.id!=="branding"});
  D.servicios.forEach(function(x,i){x.numero=(i<9?"0":"")+(i+1)});
  if(D.elegir)D.elegir.opciones=D.elegir.opciones.filter(function(o){return !/branding/i.test(o.servicio)});
  if(D.propuesta&&D.propuesta.combos)D.propuesta.combos.lista=D.propuesta.combos.lista.filter(function(c){return c[0]!=="branding"});
  if(D.otros&&D.otros.ejemplos.indexOf("Identidad visual y branding")<0)D.otros.ejemplos=["Identidad visual y branding"].concat(D.otros.ejemplos);
  if(D.propuesta)D.propuesta.bajada=D.propuesta.bajada.replace("Webs, tiendas, branding y contenido","Webs, tiendas y contenido");
  /* combos con precio real (Ori: branding en combo vale $150.000); el precio es la suma de los planes de entrada */
  if(D.combos){D.combos.bajada="Cuando tu proyecto necesita más de una cosa, la diseñamos en conjunto para que todo hable el mismo idioma. El precio es la suma de los planes de entrada y lo ajustamos si elegís planes más completos.";
    D.combos.lista=[
      {nombre:"Marca + Web",servicios:["branding","web"],texto:"Identidad visual y sitio web para salir con una presencia propia y unificada."},
      {nombre:"Marca + Tienda",servicios:["branding","tienda"],texto:"Identidad visual y tienda online para que tus productos se vean igual de bien en todos lados."},
      {nombre:"Web + Contenido",servicios:["web","redes"],texto:"Sitio web y pack de contenido para redes, para atraer tráfico y lanzar con fuerza."},
      {nombre:"Lanzamiento completo",servicios:["branding","web","redes"],texto:"Identidad visual, sitio web y pack de contenido, todo diseñado en conjunto."}]}
  /* textos de Ori (21-dic): estudio de diseño digital, "El diseño no pide permiso", proyectos conceptuales, proceso en 3 pasos y cierre */
  if(D.portada){D.portada.titulo=["El diseño","no pide"];D.portada.final="permiso."}
  /* presentación del estudio (Ori, 21-dic) en la sección de los equipos */
  D.intro={rotulo:"Nodenda · Independent digital design studio",titulo:"Un estudio creativo especializado en diseño y experiencias digitales.",texto:"Creamos y transformamos experiencias visuales y digitales para marcas y negocios. Desde su presencia online hasta la comunicación visual de sus productos y servicios."};
  if(D.propuesta){var PR=D.propuesta;
    PR.bajada="Creamos marcas, sitios web y tiendas online para negocios que ya no quieren parecerse a todos los demás.";
    PR.cinta=["Estrategia","Identidad visual","Diseño web","Tiendas online","Dirección de arte","Contenido para redes"];
    PR.pasos={titulo:"Del por qué al cómo",lista:[
      ["Entender","Acordamos qué problema resolver, para quién y qué debería cambiar con el proyecto."],
      ["Diseñar","Probamos direcciones visuales y afinamos la que mejor responde al reto. Según el plan, tenés 1 o 2 rondas de revisión."],
      ["Entregar","Te llevás todo listo para usar, con los archivos y, según el servicio, las guías o la capacitación para manejarlo sin depender de nosotros."]],
      nota:"Pagás por transferencia: 50% para empezar y 50% al terminar en webs y tiendas, y el total por adelantado en los packs de contenido."};
    PR.conceptos={rotulo:"Proyectos conceptuales",titulo:"Trabajo que se siente.",texto:"Conceptos que muestran cómo llevamos una idea desde la estrategia hasta el último detalle.",lista:[
      {nombre:"Koro Botanicals",img:"proyectos/branding-4",hecho:["Estrategia","Identidad","Packaging"],texto:"Un elixir botánico con carácter, incluso antes del primer sorbo."},
      {nombre:"Cuque",img:"proyectos/branding-1",hecho:["Identidad","Packaging","Tienda online"],texto:"Galletitas de autor que se ven tan bien como saben, del packaging a la compra online."},
      {nombre:"Estudio Calma",img:"proyectos/branding-3",hecho:["Identidad","Papelería","Diseño web"],texto:"Un estudio de arquitectura con una presencia tan serena como sus proyectos."},
      {nombre:"Bate",img:"proyectos/branding-2",hecho:["Identidad","Dirección de arte","Contenido para redes"],texto:"Matcha para todos los días, con una marca que invita a frenar un momento."}]};
  }
  if(D.elegir)D.elegir.titulo="Diseñamos la marca, la web y todo lo que tiene que sentirse parte de la misma historia";
}
function uno(s,c){return (c||document).querySelector(s)}
function todos(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* Términos del rubro que Nodo explica: se pueden tocar y abren "¿Qué significa…?" */
var LETRA="0-9A-Za-zÁÉÍÓÚÑÜáéíóúñü",GLOS=((D.asistente&&D.asistente.glosario)||[]).map(function(g){return {g:g,re:new RegExp("(^|[^"+LETRA+"])("+g.buscar.join("|")+")(?=$|[^"+LETRA+"])","i")}});
function explica(x){x=String(x==null?"":x);var m=[];GLOS.forEach(function(k){var r=k.re.exec(x);if(r){var a=r.index+r[1].length;m.push({a:a,b:a+r[2].length,g:k.g})}});
  m.sort(function(p,q){return p.a-q.a});var out="",pos=0;
  m.forEach(function(k){if(k.a<pos)return;out+=esc(x.slice(pos,k.a))+'<button type="button" class="termino" data-termino="'+esc(k.g.id)+'">'+esc(x.slice(k.a,k.b))+'</button>';pos=k.b});
  return out+esc(x.slice(pos))}
function src(n){return "img/"+n+".jpg"}
function videoMuestra(n,etiqueta,clase){return '<video class="auto'+(clase?" "+clase:"")+'" src="video/'+n+'.mp4" poster="video/'+n+'.jpg" muted loop playsinline preload="none" aria-label="'+esc(etiqueta)+'"></video>'}
function dos(n){return (n<10?"0":"")+n}
function lim(n){return Math.max(0,Math.min(1,n))}
var main=uno("#contenido"), pagina=document.body.dataset.pagina, h="";
/* ayudantes que usan las páginas de servicios (js/paginas.js) */
var AYUDA={esc:esc,wa:wa,flecha:flecha,dos:dos,src:src,explica:explica,videoMuestra:videoMuestra,nodeSvg:nodeSvg,botonNode:botonNode,otros:otros,hosting:hosting,puntoColor:puntoColor,pesos:pesos,get iconoWa(){return iconoWa}};
var logo=uno(".marca").innerHTML;
function flecha(f){return ' <span aria-hidden="true">'+(f||"→")+'</span>'}
function servicio(id){return D.servicios.filter(function(x){return x.id===id})[0]}
function telVisible(){var n=String(D.contacto.whatsapp||"");var m=n.match(/^54(9)(\d{3})(\d{3})(\d{4})$/);return m?"+54 9 "+m[2]+" "+m[3]+"-"+m[4]:"+"+n}
function lineas(arr,ficha){return arr.map(function(l,i){return '<span class="linea"><span style="--d:'+(i*.09)+'s">'+esc(l).replace("{img}",ficha||"")+'</span></span> '}).join("")}
function cabecera(t,texto){return '<section class="cabecera"><h1>'+lineas([t])+'</h1>'+(texto?'<p class="sube">'+esc(texto)+'</p>':'')+'</section>'}
function listaPasos(){return '<ol class="pasos">'+D.pasos.map(function(p,i){return '<li class="paso"><small>'+dos(i+1)+'</small><div><strong class="paso-titulo">'+esc(p.titulo).replace(/\[([^\]]+)\]/g,'<mark class="resalta">$1</mark>')+'</strong><p>'+esc(p.texto)+'</p>'+(p.sale&&p.sale.length?'<ul class="sale" aria-label="Lo que sale de este paso">'+p.sale.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>':'')+'</div></li>'}).join("")+'</ol>'}
/* glosario visible en Preguntas: todas las palabras del rubro que usamos en la web, explicadas simple */
function palabras(){var G=((D.asistente&&D.asistente.glosario)||[]).slice().sort(function(a,b){return a.termino.localeCompare(b.termino,"es")});if(!G.length)return "";return '<section class="palabras" id="palabras"><p class="micro">Glosario</p><h2>Palabras del rubro, en simple.</h2><p class="palabras-bajada">Si en algún lado leíste una palabra que no conocés, acá está explicada. También podés pasar el mouse o tocarla donde aparezca.</p><div class="palabras-grilla">'+G.map(function(g,i){return '<details class="palabra-item" style="--i:'+(i%6)+'"><summary>'+esc(g.termino)+'</summary><p>'+esc(g.texto)+'</p></details>'}).join("")+'</div></section>'}
function preguntas(){return D.preguntas.map(function(q){return '<details><summary>'+esc(q[0])+'</summary><p>'+explica(q[1])+'</p></details>'}).join("")}
function slug(t){return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function rondas(s,p){var i=s.planes.indexOf(p);return D.rondas[Math.max(0,Math.min(D.rondas.length-1,i))]}
function fotosPlan(s,p){var F=(D.panel&&D.panel.fotosPorPlan)||[];var i=s.planes.indexOf(p);return F[Math.min(i,F.length-1)]||0}
function planes(s){return '<div class="grupo">'+s.planes.map(function(p,i){var completo=s.planes.length>2&&i===s.planes.length-1&&!p.medio;return '<div class="plan aparece'+(p.medio?" medio":"")+(completo?" completo":"")+'" id="plan-'+slug(p.nombre)+'" style="--n:'+i+'">'+(p.medio?'<span class="sello">'+esc(D.etiquetaPlanMedio)+'</span>':'')+(completo?'<span class="sello sello-oro">'+esc(D.etiquetaPlanCompleto||"Más completo")+'</span>':'')+'<h3>'+esc(p.nombre)+'</h3><p>'+esc(p.para)+'</p>'+(p.tope?'<p class="tope">'+esc(p.tope)+'</p>':'')+'<ul>'+p.incluye.filter(function(x){return x!==p.tope}).map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+(p.panel==="incluido"&&D.mostrarPanel?'<li><b>'+explica("Panel de autogestión")+'</b>: próximamente, todavía no disponible</li>':'')+'</ul>'+(p.letraChica?'<p class="letra-chica">'+explica(p.letraChica)+'</p>':'')+(p.panel==="extra"&&D.mostrarPanel?'<p class="panel-extra"><b>Próximamente</b> '+explica("Panel de autogestión")+', todavía no disponible.</p>':'')+(p.regalo?'<p class="regalo"><b>Regalo</b> '+esc(p.regalo)+'</p>':'')+'<dl class="limites">'+(p.limites||[["Rondas de revisión",rondas(s,p)+" rondas"],["Entrega",p.plazo]]).map(function(l){return '<div><dt>'+esc(l[0])+'</dt><dd>'+esc(l[1])+'</dd></div>'}).join("")+'</dl>'+(p.noIncluye&&p.noIncluye.length?'<div class="no"><p>No incluye</p><ul>'+p.noIncluye.map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+'</ul></div>':'')+precio(p.precio,p.unidad,p.primerMes)+'<a class="boton" href="contacto.html?servicio='+s.id+'&plan='+encodeURIComponent(p.nombre)+'">Elegir este plan'+flecha()+'</a></div>'}).join("")+'</div>'+(s.noIncluyeComun&&s.noIncluyeComun.length?'<div class="plan-no-comun aparece"><p>No incluye en ningún plan</p><ul class="no">'+s.noIncluyeComun.map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+'</ul></div>':'')}

/* ---- precios: lista y, si hay promo, lista tachada y precio con descuento ---- */
function pesos(n){return "$"+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,".")}
function precioPanel(){var v=D.precios.panelExtra;return typeof v==="number"?pesos(v):esc(v)}
function hayPromo(){return D.promo&&D.promo.activo&&D.promo.descuento>0}
function entra(clave){return hayPromo()&&typeof D.precios[clave]==="number"&&(D.promo.excluir||[]).indexOf(clave)<0}
function conPrecio(s){return s.planes.some(function(p){return entra(p.precio)})}
function textoPromo(){var P=D.promo;return P.descuento+"% off "+P.nombre+(P.hasta?", hasta el "+P.hasta:"")}
function precio(clave,unidad,primerMes){
  var v=D.precios[clave],u=unidad?' <small>'+esc(unidad)+'</small>':'';
  if(typeof v!=="number")return '<p class="precio">'+esc(v)+'</p>';
  if(!entra(clave))return '<p class="precio">'+pesos(v)+u+'</p>';
  var d=Math.round(v*(1-D.promo.descuento/100)/1000)*1000;
  if(primerMes)return '<div class="precio con-promo"><span class="promo-sello">'+D.promo.descuento+'% off el primer mes</span><s><span class="sr">Precio de lista: </span>'+pesos(v)+'</s><p><span class="sr">Precio con descuento: </span><b>'+pesos(d)+'</b> <small>el primer mes</small></p><p class="despues-mes">Desde el segundo mes, '+pesos(v)+u+'.</p></div>';
  return '<div class="precio con-promo"><span class="promo-sello">'+D.promo.descuento+'% off '+esc(D.promo.nombre)+'</span><s><span class="sr">Precio de lista: </span>'+pesos(v)+'</s><p><span class="sr">Precio con descuento: </span><b>'+pesos(d)+'</b>'+u+'</p></div>';
}

/* ---- Nodo, la mascota: un nodo de la marca con dos conexiones ---- */
var POSE={saluda:"saluda",piensa:"piensa",chico:"saluda",mini:"saluda",lupa:"lupa",compu:"compu",festeja:"festeja"};
function nodo3d(c){var p=POSE[(c||"").split(" ")[0]]||"festeja";return '<img class="node nodo3d '+(c||"")+'" src="img/nodo/nodo-'+p+'.webp" alt="" aria-hidden="true" decoding="async">'}
function nodoVideo(p,c){var safari=/^((?!chrome|android).)*safari/i.test(navigator.userAgent);return '<span class="nodo-video '+(c||"")+'" aria-hidden="true">'+(safari?'<img class="nodo-quieto n-'+p+'" src="img/nodo/nodo-'+p+'.webp" alt="" decoding="async">':'<video muted playsinline loop '+(p==="saluda"?'autoplay preload="auto"':'preload="none" data-perezoso')+' poster="img/nodo/nodo-'+p+'-cuadro.webp"><source src="img/nodo/nodo-'+p+'.webm" type="video/webm"></video>')+'</span>'}
function nodeSvg(c){if(nuevo)return nodo3d(c);return '<svg class="node '+(c||"")+'" viewBox="0 0 160 184" aria-hidden="true" focusable="false">'+
  '<ellipse class="sombra" cx="80" cy="176" rx="46" ry="5"/>'+
  '<g class="pierna"><path d="M54 128v38"/><path class="pie-n" d="M40 170h22"/></g><g class="pierna p2"><path d="M106 128v38"/><path class="pie-n" d="M104 170h22"/></g>'+
  '<g class="brazo izq"><path d="M42 84c-16 2-20 14-12 22s14 2 12-4"/></g>'+
  '<g class="brazo der"><path d="M118 92c14-2 20-10 22-24"/><path class="dedo" d="M140 68V52"/><circle class="mano" cx="140" cy="68" r="6.5"/><circle class="punto" cx="146" cy="30" r="10"/></g>'+
  '<path class="cuerpo" d="M36 132V74a44 44 0 0 1 88 0v58H100V76a20 20 0 0 0-40 0v56z"/>'+
  '<g class="ojos"><g class="parpado"><ellipse class="ojo" cx="70" cy="86" rx="7" ry="8.5"/><ellipse class="ojo" cx="92" cy="86" rx="7" ry="8.5"/><circle class="nina" cx="72" cy="87" r="3.6"/><circle class="nina" cx="94" cy="87" r="3.6"/></g></g>'+
  '</svg>'}
var MANCHAS=["M84.8 50.0C85.0 58.0 77.1 68.2 69.8 74.8C62.5 81.4 48.8 91.6 40.9 89.7C33.1 87.8 27.0 72.6 22.7 63.1C18.4 53.7 12.0 41.2 15.2 33.2C18.4 25.3 33.2 16.4 42.1 15.3C51.0 14.2 61.6 20.7 68.7 26.5C75.9 32.3 84.7 42.0 84.8 50.0Z","M88.1 50.0C86.7 59.6 76.2 67.2 68.5 73.2C60.8 79.2 49.4 87.6 41.8 85.9C34.2 84.2 26.0 71.3 22.7 63.1C19.5 54.9 19.2 44.9 22.4 36.7C25.6 28.6 32.7 17.8 41.8 14.3C51.0 10.8 69.6 9.7 77.4 15.7C85.1 21.6 89.6 40.4 88.1 50.0Z","M81.2 50.0C79.8 60.4 77.3 69.3 70.6 75.8C63.9 82.4 51.4 90.3 41.0 89.3C30.7 88.3 12.9 79.4 8.5 70.0C4.1 60.6 8.9 42.1 14.5 32.9C20.1 23.7 31.2 18.0 42.0 14.8C52.7 11.5 72.5 7.7 79.0 13.6C85.6 19.5 82.6 39.6 81.2 50.0Z","M79.8 50.0C79.9 61.5 84.0 79.2 77.7 84.8C71.5 90.3 51.8 86.9 42.4 83.4C33.0 79.8 24.9 71.5 21.5 63.7C18.1 55.9 18.5 44.4 22.0 36.5C25.4 28.6 33.1 19.8 42.3 16.3C51.5 12.9 71.0 10.2 77.2 15.8C83.5 21.5 79.8 38.5 79.8 50.0Z"];
/* manchas: x e y en % de la vitrina, t = tamaño en %, c = color de la marca, f = forma */
var LUGARES=[{x:8,y:12,t:34,c:"rosa",f:0},{x:46,y:4,t:26,c:"lila",f:1},{x:24,y:52,t:30,c:"manteca",f:2},{x:62,y:40,t:32,c:"menta",f:3},{x:80,y:70,t:22,c:"fucsia",f:1},{x:2,y:76,t:20,c:"lila",f:3},{x:72,y:-4,t:18,c:"manteca",f:0}];
function manchas(){return '<div class="manchas" aria-hidden="true">'+LUGARES.map(function(l,i){return '<svg class="mancha m-'+l.c+'" viewBox="0 0 100 100" style="left:'+l.x+'%;top:'+l.y+'%;width:'+l.t+'%;--x:'+((l.x+l.t/2)/100).toFixed(2)+';--i:'+i+'"><path d="'+MANCHAS[l.f]+'"/><circle cx="'+(l.f%2?78:24)+'" cy="'+(l.f%2?24:80)+'" r="6"/></svg>'}).join("")+'</div><div class="brillos" aria-hidden="true"><i style="left:22%;top:20%"></i><i style="left:70%;top:14%;--i:1"></i><i style="left:58%;top:66%;--i:2"></i><i style="left:14%;top:70%;--i:3"></i></div>'}
function wa(t){return "https://wa.me/"+D.contacto.whatsapp+(t?"?text="+encodeURIComponent(t):"")}
var iconoWa='<svg class="ico-wa" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>'
function resenas(){
  var r=D.resenas.filter(function(x){return x.texto||D.mostrarEspaciosVacios});
  if(!r.length)return "";
  return '<section class="resenas" data-node="resenas"><h2 class="aparece">Lo que dicen<br>nuestros clientes</h2><div class="lista">'+r.map(function(x,i){
    var e=Math.max(0,Math.min(5,x.estrellas||0));return x.texto?'<figure class="resena aparece" style="--n:'+i+'">'+(x.servicio?'<span class="resena-servicio">'+esc(x.servicio)+'</span>':'')+(e?'<p class="estrellas" aria-label="'+e+' de 5 estrellas"><span aria-hidden="true">'+"★★★★★".slice(0,e)+'</span></p>':'')+'<blockquote>“'+esc(x.texto)+'”</blockquote><figcaption><b>'+esc(x.autor||"Cliente de Studio Nodenda")+'</b>'+(x.ciudad?'<span>'+esc(x.ciudad)+'</span>':'')+'</figcaption></figure>'
    :'<figure class="resena vacia aparece" style="--n:'+i+'"><span class="etiqueta">Espacio reservado</span><blockquote>Reseña de un cliente</blockquote><figcaption>Pegá acá el texto real que te mandó el cliente (en js/datos.js, sección reseñas). No se muestra el nombre del negocio.</figcaption></figure>'}).join("")+'</div><div class="resenas-guia" aria-hidden="true">'+r.map(function(x,i){return '<i'+(i?'':' class="on"')+'></i>'}).join("")+'</div></section>';
}
function hosting(clase){var H=D.hosting;return '<section class="hosting '+(clase||"")+'" data-node="hosting"><h2 class="aparece">'+esc(H.titulo)+'</h2><div class="hosting-lista">'+H.puntos.map(function(x,i){return '<div class="aparece" style="--n:'+i+'"><i aria-hidden="true"></i><h3>'+esc(x[0])+'</h3><p>'+explica(x[1])+'</p></div>'}).join("")+'</div>'+(H.nota?'<div class="hosting-nota aparece"><h3>'+esc(H.nota[0])+'</h3><p>'+explica(H.nota[1])+'</p></div>':'')+(H.rubros?'<div class="subdominio aparece"><small>Tu página sale online en</small><p><span class="sr">tunegocio.nodenda.shop</span><span aria-hidden="true" class="dom"><i class="candado" title="Conexión segura"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none"/></svg></i><span class="rodillo"><b class="maquina">'+esc(H.rubros[0])+'</b></span>.nodenda.shop</span></p></div>':'')+'</section>'}
function cajaNodo(){return '<section class="caja-nodo aparece"><div class="caja-nodo-cara">'+nodeSvg("chico")+'</div><div class="caja-nodo-txt"><h2>Escribile a Nodo</h2><p>Preguntale lo que quieras sobre los servicios, los combos, cómo pedir tu presupuesto o las palabras del rubro.</p><form class="caja-nodo-form" data-charla><label class="sr" for="caja-nodo-in">Tu pregunta para Nodo</label><input id="caja-nodo-in" type="text" maxlength="300" autocomplete="off" placeholder="Ej: ¿qué incluye una tienda?"><button type="submit" class="boton lleno">Preguntar</button></form><div class="chips-nodo">'+["¿Qué incluye un sitio web?","¿Cómo pido un presupuesto?","¿Qué es un subdominio?","Quiero vender online"].map(function(q){return '<button type="button" class="chip" data-charla-q="'+esc(q)+'">'+esc(q)+'</button>'}).join("")+'</div></div></section>'}
function botonNode(texto){return '<button class="boton boton-node" type="button" data-abrir-node>'+nodeSvg("mini")+esc(texto||"Preguntale a Nodo")+'</button>'}
function puntoColor(id){var sv=servicio(id);return '<i class="pc pc-'+(sv?sv.color:"fucsia")+'" aria-hidden="true"></i>'}
/* ---- propuesta de inicio (?propuesta) ---- */
function precioMinimo(){var w=planesDe("web"),r=planesDe("redes");if(!w.length||!r.length)return "";var m=function(P){return pesos(Math.min.apply(null,P.map(function(p){return p.precio})))};return "Webs desde "+m(w)+" y contenido desde "+m(r)+"."}
function planDe(sv,id){return planesDe(sv).filter(function(p){return p.id===id})[0]}
function propCombos(){var C=D.propuesta.combos;return '<section class="p-combos" id="combos" data-node="combos"><p class="micro aparece">Combos</p><h2 class="aparece">'+esc(C.titulo)+'</h2><p class="grande aparece">'+esc(C.bajada)+'</p><div class="p-combos-lista">'+C.lista.map(function(c,i){var sv=D.servicios.filter(function(x){return x.id===c[0]})[0],p=planDe(c[0],c[1]),a=planDe("redes",c[2]);if(!sv||!p||!a)return "";return '<article class="p-combo aparece n-'+c[0]+'" style="--n:'+i+'"><small>'+esc(sv.nombre)+'</small><h3>'+esc(p.nombre)+' <i>+</i> '+esc(a.nombre)+'</h3><p class="p-combo-suma">'+pesos(p.precio)+' + '+pesos(a.precio)+'</p><p class="p-combo-total"><b>'+pesos(p.precio+a.precio)+'</b><small>ARS</small></p><button type="button" class="boton lleno" data-elegir-combo="'+c.join(":")+'">Elegir combo'+flecha()+'</button></article>'}).join("")+'</div></section>'}
function propPasos(){var P=D.propuesta.pasos;return '<section class="p-pasos" data-node="proceso"><h2 class="aparece">'+esc(P.titulo)+'</h2><ol>'+P.lista.map(function(x,i){return '<li class="aparece" style="--n:'+i+'"><b>'+dos(i+1)+'</b><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></li>'}).join("")+'</ol>'+(P.nota?'<p class="p-pasos-nota aparece">'+esc(P.nota)+'</p>':'')+'</section>'}
function propConceptos(){var C=D.propuesta.conceptos;return '<section class="p-conceptos" id="proyectos" data-node="proyectos"><div class="pc-cab"><p class="micro aparece">'+esc(C.rotulo)+'</p><h2 class="aparece">'+esc(C.titulo)+'</h2><p class="grande aparece">'+esc(C.texto)+'</p></div><div class="pc-lista">'+C.lista.map(function(x,i){return '<article class="pc-item" style="--n:'+i+'"><figure><img src="'+src(x.img)+'" alt="'+esc(x.nombre)+', proyecto conceptual" loading="lazy"></figure><div class="pc-txt"><h3>'+esc(x.nombre)+'</h3><p class="pc-hecho">'+x.hecho.map(esc).join('<i aria-hidden="true"></i>')+'</p><p>'+esc(x.texto)+'</p></div></article>'}).join("")+'</div></section>'}
function propTrabajos(){var T=D.propuesta.trabajos;if(!T.lista||!T.lista.length)return ""; /* sin trabajos cargados no se muestra */return '<section class="p-trabajos"><p class="micro aparece">Portfolio</p><h2 class="aparece">'+esc(T.titulo)+'</h2><div class="p-trabajos-lista">'+[1,2,3].map(function(n){return '<figure class="aparece"><span>Proyecto '+n+'</span></figure>'}).join("")+'</div><p class="p-proto">Prototipo: '+esc(T.texto)+'</p></section>'}
function propDiagnostico(){var G=D.propuesta.diagnostico;if(!G)return "";return '<section class="p-diag p-diag-cta" id="diagnostico" data-node="ayuda">'+(nuevo?'<div class="p-diag-nodo">'+nodoVideo("lupa")+'</div>':'')+'<div class="p-diag-cab"><p class="micro aparece">'+esc(G.rotulo)+'</p><h2 class="aparece">'+esc(G.titulo)+'</h2><p class="grande aparece">'+esc(G.texto)+'</p><ul class="p-diag-lista aparece"><li>Puntaje de tu presencia digital</li><li>3 mejoras concretas</li><li>Un creativo de regalo</li><li>El plan que te conviene</li></ul><a class="boton lleno aparece" href="diagnostico.html" data-ev="ver_planes" data-sv="diagnostico">Hacer mi diagnóstico gratis'+flecha()+'</a></div></section>'}
function propNodo(){var N=D.propuesta.nodo;return '<section class="p-nodo" data-node="ayuda"><div class="p-nodo-arte" aria-hidden="true">'+nodeSvg("piensa")+'</div><div><h2 class="aparece">'+esc(N.titulo)+'</h2><p class="grande aparece">'+esc(N.texto)+'</p><button type="button" class="boton lleno aparece" data-abrir-node>'+esc(N.boton)+flecha()+'</button></div></section>'}
function propPreguntas(){return '<section class="p-preguntas"><h2 class="aparece">Antes de decidir</h2>'+D.propuesta.preguntas.map(function(q){return '<details class="aparece"><summary>'+esc(q[0])+'</summary><p>'+esc(q[1])+'</p></details>'}).join("")+'</section>'}
function combos(corto){var C=D.combos;return '<section class="combos'+(corto?' combos-corto':'')+'" id="combos" data-node="combos"><div class="combos-cabeza"><p class="micro aparece">Combos</p><h2 class="aparece">'+esc(C.titulo)+'</h2><p class="grande aparece">'+esc(C.bajada)+'</p>'+(corto?'<a class="boton lleno aparece" href="servicios.html#combos">Ver combos'+flecha()+'</a></div></section>':'</div><div class="combos-lista">'+C.lista.map(function(c,i){return '<article class="combo aparece" style="--n:'+i+'"><div class="combo-puntos">'+c.servicios.map(puntoColor).join("")+'</div><small>Combo '+dos(i+1)+'</small><h3>'+esc(c.nombre)+'</h3><p>'+esc(c.texto)+'</p><a class="enlace" href="'+wa("Hola, quiero un presupuesto del Combo "+c.nombre+".")+'" target="_blank" rel="noopener">Pedir este combo'+flecha()+'</a></article>'}).join("")+'</div></section>')}
function flujo(clase){var F=D.flujo;return '<section class="flujo '+(clase||"")+'" data-node="proceso"><p class="micro aparece">Presupuesto a medida</p><h2 class="aparece">'+esc(F.titulo)+'</h2><ol class="flujo-lista">'+F.pasos.map(function(x,i){return '<li class="aparece" style="--n:'+i+'"><span class="flujo-num">'+dos(i+1)+'</span><h3>'+esc(x[0])+'</h3><p>'+explica(x[1])+'</p></li>'}).join("")+'</ol></section>'}
/* planes y precios: salen de D.ofertas (un solo lugar) */
function planesDe(id){return ((D.ofertas||{})[id]||{}).planes||[]}
/* el plan más completo: el destacado o, si no hay, el más caro */
function tildesInicio(id){var O=(D.ofertas||{})[id];return O&&O.inicio&&O.inicio.length?O.inicio:null}
function planTop(id){var P=planesDe(id);if(!P.length)return null;return P.filter(function(p){return p.destacado})[0]||P.slice().sort(function(a,b){return b.precio-a.precio})[0]}
function precioDesde(id){var P=planesDe(id);if(!P.length)return "";var m=Math.min.apply(null,P.map(function(p){return p.precio}));return (P.length>1?"Desde ":"")+pesos(m)}
function textoPrecios(){return D.servicios.map(function(s){var P=planesDe(s.id);return P.length?s.nombre+": "+P.map(function(p){return p.nombre+" "+pesos(p.precio)}).join(", "):""}).filter(Boolean).join(". ")}
/* formulario de solicitud (contacto.html): lo envía embudo.js a /api/pedido */
function formSolicitud(){var op=' <span class="opc">(opcional)</span>';return '<form class="form-pedido" novalidate>'+
  '<div class="sol-resumen" hidden></div>'+
  '<label>Nombre y apellido *<input name="nombre" autocomplete="name" maxlength="80" required></label>'+
  '<label>Nombre del negocio'+op+'<input name="negocio" autocomplete="organization" maxlength="100"></label>'+
  '<div class="sol-fila"><label>Servicio que necesitás *<select name="servicio">'+D.servicios.map(function(s){return '<option value="'+s.id+'">'+esc(s.nombre)+'</option>'}).join("")+'<option value="otros">Otro proyecto o consulta a medida</option></select></label>'+
  '<label>Plan'+op+'<select name="plan"></select></label></div>'+
  '<label class="sol-adicional" hidden><input type="checkbox" name="adicional"> <span></span></label>'+
  '<label>Tu WhatsApp * <small class="ayuda-campo">Te escribimos acá dentro de las 48 horas.</small><input name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" maxlength="25" placeholder="Ej: 264 463 5321" required></label>'+
  '<label>Instagram o sitio web actual'+op+'<input name="instagram" maxlength="300" placeholder="@tunegocio o tunegocio.com.ar"></label>'+
  '<label>¿Qué necesitás? *<textarea name="quiere" rows="4" maxlength="3000" placeholder="A qué se dedica tu negocio y qué querés lograr." required></textarea></label>'+
  '<label>Funcionalidades especiales que quieras sumar'+op+'<textarea name="especial" rows="3" maxlength="2000" placeholder="Ej: turnos online, catálogo, varios idiomas"></textarea></label>'+
  '<label>Enlaces de referencia'+op+'<textarea name="referencias" rows="2" maxlength="2000" placeholder="Pegá los links que te gusten, uno por línea"></textarea></label>'+
  '<div class="campo-fotos"><p>Imágenes, capturas, logos o documentos'+op+' <small class="ayuda-campo">Hasta 3 archivos: JPG, PNG, WEBP o PDF de hasta 1,4 MB.</small></p><label class="boton subir"><input type="file" name="archivos" accept="image/jpeg,image/png,image/webp,application/pdf" multiple>Adjuntar archivos</label><div class="fotos-previa" aria-live="polite"></div></div>'+
  '<p class="sol-fuera">'+esc((D.solicitud||{}).fuera||"")+'</p>'+
  '<label class="trampa" aria-hidden="true">No completar<input name="sitio" tabindex="-1" autocomplete="off"></label>'+
  '<label class="acepto"><input type="checkbox" name="acepta"> <span>Acepto la <a href="privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</span></label>'+
  '<button class="boton lleno" type="submit">Enviar solicitud'+flecha()+'</button><p class="aviso" role="status"></p></form>'}
function otros(){var O=D.otros;return '<section class="otros-proyectos" data-node="otros"><div class="op-arte" aria-hidden="true">'+nodeSvg("piensa")+'</div><div class="op-texto"><p class="micro aparece">'+esc(O.rotulo)+'</p><h2 class="aparece">'+esc(O.titulo)+'</h2><p class="grande aparece">'+esc(O.texto)+'</p><ul class="op-chips aparece">'+O.ejemplos.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul><div class="botones aparece"><a class="boton lleno" href="'+wa(O.wa)+'" target="_blank" rel="noopener">'+iconoWa+esc(O.boton)+flecha()+'</a><a class="boton" href="contacto.html?servicio=otros">Usar el formulario'+flecha()+'</a></div></div></section>'}

if(pagina==="inicio"){
  var P=D.portada,celu=window.innerWidth<900;
  h+='<section class="hero" id="inicio" data-node="hola">'+
    '<div class="hero-signo" aria-hidden="true"><svg viewBox="0 0 100 100"><path fill="currentColor" d="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z"/><circle class="s-punto" cx="80" cy="80" r="13" fill="#ff2e7e"/></svg></div>'+
    '<div class="hero-texto">'+(nuevo&&P.etiqueta?'<p class="h-etiqueta">'+esc(P.etiqueta)+'</p>':'')+
      '<h1 class="h-titulo"><span class="sr">'+esc(P.titulo.join(" ")+" "+P.final)+'</span><span aria-hidden="true">'+P.titulo.map(function(l,k){return '<span class="l"><span style="--i:'+k+'">'+esc(l)+'</span></span>'}).join("")+'<span class="l"><span class="forma" style="--i:'+P.titulo.length+'">'+(/[.!?]$/.test(P.final)?esc(P.final.slice(0,-1))+'<i class="f-punto">'+esc(P.final.slice(-1))+'</i>':esc(P.final))+'</span></span></span></h1>'+
      (propuesta&&D.propuesta?'<div class="h-abajo"><p>'+esc(D.propuesta.bajada)+' <b class="h-desde">'+esc(precioMinimo())+'</b></p><div><a class="p-boton" href="#elegir" data-ev="ver_planes" data-sv="inicio">'+esc(D.propuesta.boton1)+flecha()+'</a><a class="p-boton linea" href="'+wa("Hola, Nodenda. Quiero consultar por un proyecto.")+'" target="_blank" rel="noopener">'+esc(D.propuesta.boton2)+'</a></div></div>':'<div class="h-abajo"><p>Branding, sitios web, tiendas online y contenido para redes, diseñados como un solo sistema.</p><div><a class="p-boton" href="contacto.html">'+esc(P.boton1)+flecha()+'</a><a class="p-boton linea" href="#elegir">'+esc(P.boton2)+'</a></div></div>')+
    '</div>'+(nuevo?'<a class="hero-nodo" href="diagnostico" data-ev="nodo_diagnostico" aria-label="Hacé el diagnóstico gratis de tu marca">'+nodoVideo("saluda")+'<span class="hero-globo">¡Hola! Soy Nodo<b>¿Te hago un diagnóstico gratis? →</b></span></a>':'')+'</section>';
  /* ?mini (la pantallita de la entrada) solo muestra la portada: el resto no se arma, así el celu no lo procesa dos veces más */
  if(!mini){
  var F=[["web",4,10,30,.9,-3],["lanzamiento/historia",56,4,17,1.7,4],["post",72,46,22,1.2,-2],["tienda",30,58,24,.6,2],["redes",8,62,18,1.5,-5],["branding",46,30,16,2.1,3],["lanzamiento/publicacion",84,8,13,1.9,-4]];
  /* "Marca + web + tienda + redes": la misma composición en el celu y en la compu (en la compu las fotos van a los costados) */
  if(true){
    var FC=celu?[["web",2,1,33,.8,-4],["lanzamiento/historia",39,6,22,1.4,4],["post",67,0,30,1.1,-3],["tienda",5,73,28,1.2,3],["redes",38,79,24,.7,-5],["branding",68,71,28,1.6,4]]
      :[["web",3,5,14,.8,-4],["lanzamiento/historia",17,31,9,1.4,4],["redes",5,61,12,.7,-5],["post",82,4,14,1.1,-3],["branding",74,35,9,1.6,4],["tienda",80,61,13,1.2,3]],PZ=D.flotantes.split(" + ");
    h+='<section class="flota flota-celu" aria-label="'+esc(D.flotantes)+'"><div class="escena"><p class="palabra">'+PZ.map(function(w,i){return '<span class="fl fl'+(i+1)+'"><span><b>'+esc(w)+'</b>'+(i<PZ.length-1?' <i>+</i>':'')+'</span></span>'}).join("")+'</p>'+FC.map(function(f,i){return '<figure style="left:'+f[1]+'%;top:'+f[2]+'%;--w:'+f[3]+';--v:'+f[4]+';--r:'+f[5]+'deg;--n:'+i+'"><img src="'+src(f[0])+'" alt="" loading="lazy"></figure>'}).join("")+'</div></section>';
  }else h+='<section class="flota" aria-label="'+esc(D.flotantes)+'"><div class="escena"><p class="palabra">'+D.flotantes.split(" + ").map(function(w,i,t){return '<b class="fl'+(i+1)+'">'+esc(w)+'</b>'+(i<t.length-1?' <i>+</i> ':'')}).join("")+'</p>'+F.map(function(f,i){return '<figure style="left:'+f[1]+'%;top:'+f[2]+'%;--w:'+f[3]+';--v:'+f[4]+';--r:'+f[5]+'deg;z-index:'+(i%2?1:3)+'"><img src="'+src(f[0])+'" alt="" loading="lazy"></figure>'}).join("")+'</div></section>';
  if(propuesta&&D.propuesta&&D.propuesta.cinta)h+='<ul class="confianza cinta-servicios" aria-label="Qué hacemos">'+D.propuesta.cinta.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul>';
  else if(propuesta&&D.propuesta)h+='<ul class="confianza">'+D.propuesta.confianza.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul>';
  else h+='<div class="cinta" aria-hidden="true"><div>'+[0,1].map(function(){var pr=hayPromo()?textoPromo():null;return (pr?[pr]:[]).concat(D.cinta).map(function(t){return '<span'+(t===pr?' class="cinta-promo"':'')+'>'+esc(t)+'</span><i></i>'}).join("")}).join("")+'</div></div>';
  h+='<section class="curva"><div class="equipos" aria-hidden="true"><div class="eq-compu"><div class="eq-tapa"><div class="eq-pantalla"><div class="eq-nav"><i></i><i></i><i></i><b></b></div><img src="img/equipos/web.jpg" alt="" loading="lazy" decoding="async"></div></div><div class="eq-base"></div></div><div class="eq-tablet"><div class="eq-pantalla"><img src="img/equipos/marca.jpg" alt="" loading="lazy" decoding="async"></div></div><div class="eq-celu"><div class="eq-pantalla"><img src="img/equipos/tienda.jpg" alt="" loading="lazy" decoding="async"></div></div></div><div class="node-asoma aparece" aria-hidden="true">'+nodeSvg()+'</div>'+(D.intro.rotulo?'<p class="micro curva-rotulo aparece">'+esc(D.intro.rotulo)+'</p>':'')+'<h2 class="cae">'+esc(D.intro.titulo).split(" ").map(function(w,i){return '<span style="--i:'+i+'">'+w+'</span>'}).join(" ")+'</h2><p class="aparece">'+esc(D.intro.texto)+'</p></section>';
  if(D.propuesta&&D.propuesta.conceptos)h+=propConceptos();
  var E=D.elegir,pres=E.opciones.map(function(o){return D.servicios.filter(function(x){return x.nombre===o.servicio})[0]}).filter(Boolean);
  h+='<div class="elegir-titulo" id="elegir">'+(nuevo?'<p class="micro">Lo que hacemos</p><h2>'+esc(E.titulo)+'.</h2>':'<h2>'+esc(E.titulo)+' ↓</h2>')+'</div>';
  h+='<section class="servicios" id="servicios" data-node="servicios">'+pres.map(function(s,i){var o=E.opciones[i]||{};return '<article class="servicio n-'+s.id+'"><a class="foto" href="'+s.pagina+'" tabindex="-1" aria-hidden="true"><img src="'+src(o.img||s.img)+'" alt="" loading="lazy"></a><div><p class="para"><small>'+dos(i+1)+'</small>'+esc(o.frase||"")+'</p><h3>'+esc(s.nombre)+'</h3><p class="que">'+esc(s.frase)+'</p>'+(precioDesde(s.id)?'<p class="sv-precio"><b>'+esc(precioDesde(s.id))+'</b><small>ARS</small></p>':'')+'<h4>'+(!tildesInicio(s.id)&&planTop(s.id)&&planesDe(s.id).length>1?'El plan '+esc(planTop(s.id).nombre)+' incluye':'Qué incluye')+'</h4><ul class="tildes">'+(tildesInicio(s.id)||(planTop(s.id)?planTop(s.id).incluye.slice(0,4):(s.resumen||s.incluye))).map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>'+'<div class="sv-acciones"><a class="boton lleno" href="'+s.pagina+'#planes" data-ev="ver_planes" data-sv="'+s.id+'">Ver planes'+flecha()+'</a><a class="enlace" href="'+s.pagina+'#incluye">Qué incluye'+flecha()+'</a></div></div></article>'}).join("")+'</section>';
  if(propuesta&&D.propuesta)h+=propTrabajos()+propDiagnostico()+propCombos()+propPasos()+propNodo()+propPreguntas();
  else h+=combos(true);
  var huecos={a:"frase/web",b:"frase/celular",c:"frase/redes"};
  if(propuesta){}else
  if(celu&&D.fraseCelu)h+='<section class="frase frase-celu" aria-label="'+esc(D.fraseCelu.map(function(b){return b.texto}).join(" "))+'">'+D.fraseCelu.map(function(b,i){return '<div class="fb '+(i%2?"izq":"der")+'"><p class="ft" aria-hidden="true">'+b.texto.split(" ").map(function(w){return '<span class="p">'+esc(w)+'</span>'}).join(" ")+'</p><figure aria-hidden="true"><img src="'+src(b.img)+'" alt="" loading="lazy"></figure></div>'}).join("")+'</section>';
  else h+='<section class="frase"><div class="escena"><p>'+D.frase.split(" ").map(function(w){var m=w.match(/^\{(\w)\}$/);return m?'<span class="p on hueco" aria-hidden="true" style="--a:1.5em"><img src="'+src(huecos[m[1]])+'" alt=""></span>':'<span class="p on">'+esc(w)+'</span>'}).join(" ")+'</p></div></section>';
  if(!propuesta||nuevo)h+=otros(); /* Cómo trabajamos ya tiene su página en el menú */
  var T=["web","post","tienda","redes","branding","banner","lanzamiento/historia","lanzamiento/publicacion","lanzamiento/carrusel","frase/web","frase/celular","lanzamiento/identidad"];
  h+='<section class="anillo" data-node="ayuda"><div class="escena"><div class="teatro" aria-hidden="true"><div class="tambor">'+T.map(function(n,i){return '<img src="'+src(n)+'" alt="" loading="lazy" style="--i:'+i+'">'}).join("")+'</div></div><h2>'+esc(D.cierre.titulo)+'</h2><a class="boton lleno" href="contacto.html">'+esc(D.cierre.boton)+flecha()+'</a></div></section>';
  }
}else if(pagina==="servicios"&&window.PAGINAS){
  h+=window.PAGINAS.servicios(AYUDA);
}else if(servicio(pagina)&&window.PAGINAS){
  h+=window.PAGINAS.servicio(AYUDA,servicio(pagina),(D.paginas||{})[servicio(pagina).id]||{});
}else if(pagina==="proceso"){
  h+=cabecera("Cómo trabajamos","Cinco pasos, con todo por escrito desde el principio.");
  h+='<section class="proceso" data-node="proceso">'+listaPasos()+'</section>'+combos()+otros();
}else if(pagina==="404"){
  h+='<section class="perdido" data-node="perdido"><div class="node-grande">'+nodeSvg("saluda")+'</div><h1>'+lineas(["Esta página","no existe."])+'</h1><p class="sube">'+esc(D.node.perdido)+'</p><div class="botones sube"><a class="boton lleno" href="index.html">Ir al inicio'+flecha()+'</a><a class="boton" href="servicios.html">Ver servicios'+flecha()+'</a></div></section>';
}else if(pagina==="preguntas"){
  h+=cabecera("Preguntas","Lo que conviene saber antes de empezar.")+cajaNodo()+'<section class="preguntas">'+preguntas()+'</section>'+palabras();
}else if(pagina==="privacidad"||pagina==="terminos"){
  var LG=D.legales[pagina],LD=D.legales.datos,rell=function(x){return esc(x.replace(/\{(\w+)\}/g,function(m,k){return k==="email"?D.contacto.email:k==="telefono"?telVisible():(LD[k]||m)}))};
  h+=cabecera(LG.titulo,LG.bajada)+'<section class="legales">'+LG.secciones.map(function(s){return '<h2>'+esc(s[0])+'</h2><p>'+rell(s[1])+'</p>'}).join("")+'</section>';
}else if(pagina==="diagnostico"){
  h+='<section class="dg" id="dg" data-node="ayuda"></section>';
}else if(pagina==="contacto"){
  h+=cabecera("Contanos qué estás construyendo.",D.ayuda);
  var directo_html='<div class="directo" data-node="contacto"><p>O escribinos directo</p><a class="boton lleno" href="'+wa("Hola, vengo de la web de Studio Nodenda.")+'" target="_blank" rel="noopener">'+iconoWa+' WhatsApp'+flecha("↗")+'</a><a class="boton" href="mailto:'+esc(D.contacto.email)+'" target="_blank" rel="noopener">'+esc(D.contacto.email)+'</a></div></section>';
  h+='<section class="solicitud" id="solicitud" data-node="contacto">'+formSolicitud()+directo_html;
}
h+='<footer class="pie">'+(pagina==="contacto"||pagina==="diagnostico"?'':'<div class="llamado">'+(nuevo?'<h2>Hagamos algo que dé que hablar.</h2><p class="llamado-txt">Contanos qué querés lanzar, cambiar o hacer crecer.</p>':'<h2>¿Empezamos?</h2>')+'<div class="llamado-botones"><a class="boton lleno" href="contacto.html">Contanos qué necesitás'+flecha()+'</a><a class="boton boton-wa" href="'+wa("Hola, quiero hacer una consulta.")+'" target="_blank" rel="noopener">'+iconoWa+'Escribinos por WhatsApp</a></div></div>')+'<nav aria-label="Secciones"><div>'+D.servicios.map(function(s){return '<a href="'+s.pagina+'">'+esc(s.nombre)+'</a>'}).join("")+'</div><div><a href="index.html">Inicio</a><a href="como-trabajamos.html">Cómo trabajamos</a><a href="preguntas.html">Preguntas</a><a href="contacto.html">Contacto</a><a href="'+wa()+'" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:'+esc(D.contacto.email)+'" target="_blank" rel="noopener">'+esc(D.contacto.email)+'</a><a href="https://www.instagram.com/'+esc(D.contacto.instagram)+'/" target="_blank" rel="noopener">Instagram @'+esc(D.contacto.instagram)+'</a></div></nav><div class="gigante">'+logo+'</div><div class="legal"><span>© '+new Date().getFullYear()+' Studio Nodenda. Todos los derechos reservados. Prohibida la copia o reproducción total o parcial del diseño y el contenido de este sitio sin autorización.</span><span class="legal-links"><a href="privacidad.html">Política de privacidad</a><a href="terminos.html">Términos y condiciones</a></span></div></footer>';
main.innerHTML=h;
/* SEO: preguntas frecuentes como datos estructurados para Google (salen de datos.js, así siempre coinciden) */
var FAQ=pagina==="preguntas"?D.preguntas:(servicio(pagina)&&D.paginas&&D.paginas[pagina]&&D.paginas[pagina].preguntas);
if(FAQ){var ld=document.createElement("script");ld.type="application/ld+json";
  ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"FAQPage",mainEntity:FAQ.map(function(q){return {"@type":"Question",name:q[0],acceptedAnswer:{"@type":"Answer",text:q[1]}}})});
  document.head.appendChild(ld)}
/* cambios hechos desde /editar: reemplazan secciones antes de activar animaciones */
window.ERRORES=[];window.addEventListener("error",function(e){window.ERRORES.push(String(e.message))});
var EDIT=(window.EDICIONES||{})[pagina]||{};
if(/[?&]borrador=1/.test(location.search)&&window.parent!==window){try{var B=JSON.parse(sessionStorage.getItem("borrador"));if(B&&B.pagina===pagina){var copia={};for(var k in EDIT)copia[k]=EDIT[k];copia[B.clave]=B.html;EDIT=copia}}catch(e){}}
window.SECCIONES=Array.prototype.slice.call(main.children).map(function(el,i){
  var clave=i+":"+(el.classList[0]||el.tagName.toLowerCase()),base=el.outerHTML,nuevo=EDIT[clave];
  var ancla=document.createComment("seccion "+i);main.insertBefore(ancla,el);
  if(typeof nuevo==="string"){var caja=document.createElement("template");caja.innerHTML=nuevo;var primero=caja.content.firstElementChild;if(primero)primero.setAttribute("data-editor",i);main.replaceChild(caja.content,el)}
  else el.setAttribute("data-editor",i);
  return {clave:clave,base:base,actual:typeof nuevo==="string"?nuevo:base};
});

/* Nodo acompaña: botón de WhatsApp con la mascota y un globo que cambia según la sección */
var compa=document.createElement("div");compa.className="compa";
/* el Nodo fijo con su globo se sacó porque tapaba contenido; queda solo el botón de WhatsApp */
compa.innerHTML='<a class="compa-wa" href="'+wa("Hola, vengo de la web de Studio Nodenda.")+'" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp (se abre en otra pestaña)">'+iconoWa+'<span>Escribinos</span></a>';
document.body.appendChild(compa);
var globo=uno(".globo",compa),tGlobo=0,dicho="";
function decir(clave,fijo){
  var t=D.node[clave];if(!t||t===dicho&&!fijo)return;dicho=t;
  if(!globo)return;globo.textContent=t;compa.classList.add("habla");
  if(!quieto){compa.classList.remove("salta");void compa.offsetWidth;compa.classList.add("salta")}
  clearTimeout(tGlobo);tGlobo=setTimeout(function(){compa.classList.remove("habla")},4200);
}
if("IntersectionObserver" in window){
  var obN=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var k=e.target.getAttribute("data-node");if(k==="hola")return;decir(k)}})},{rootMargin:"-45% 0px -45% 0px"});
  todos("[data-node]").forEach(function(el){obN.observe(el)});
}
if(pagina!=="inicio"&&!quieto)setTimeout(function(){if(!dicho)decir("ayuda")},2600);

/* Preguntale a Nodo: asistente guiado con unas pocas preguntas. Todo sale de datos.js, sin IA ni claves. */
var AS=D.asistente,dlg=document.createElement("div");
dlg.className="asistente";dlg.hidden=true;dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.setAttribute("aria-labelledby","asis-titulo");
dlg.innerHTML='<div class="asis-caja"><header><div class="asis-node" aria-hidden="true">'+nodeSvg("chico")+'</div><h2 id="asis-titulo">'+esc(AS.titulo)+'</h2><button type="button" class="asis-cerrar" aria-label="Cerrar">×</button></header><div class="asis-cuerpo" aria-live="polite"></div></div>';
document.body.appendChild(dlg);
var cuerpo=uno(".asis-cuerpo",dlg),resp={},paso=0,volver=null;
function activas(){return AS.preguntas.filter(function(q){return !q.si||resp.que===q.si})}
function items(arr,clase){return '<ul'+(clase?' class="'+clase+'"':'')+'>'+arr.map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+'</ul>'}
function mostrarPaso(){
  var qs=activas();if(paso>=qs.length){resultado();return}
  var q=qs[paso];
  cuerpo.innerHTML='<p class="asis-cuenta">Pregunta '+(paso+1)+' de '+qs.length+'</p><h3>'+esc(q.texto)+'</h3><div class="asis-opciones">'+q.opciones.map(function(o,i){return '<button type="button" class="asis-op" data-i="'+i+'">'+esc(o.t)+'</button>'}).join("")+'</div>'+'<button type="button" class="enlace asis-atras">← Volver</button>';
  uno(".asis-op",cuerpo).focus();
}
function inicio(){
  cuerpo.innerHTML='<p class="asis-cuenta">Hola, soy Nodo</p><h3 tabindex="-1">¿En qué te ayudo?</h3><div class="asis-opciones"><button type="button" class="asis-op asis-elegir">Ayudame a elegir un servicio</button><button type="button" class="asis-op asis-glos">¿Qué significa…? Te explico las palabras del rubro</button></div><p class="asis-cuenta">O escribime abajo lo que necesitás.</p>';
  uno(".asis-op",cuerpo).focus();
}
/* ---- Nodo también charla: entiende lo que escribís por palabras clave (sin IA ni costos) ---- */
var charla=[];
function normal(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim()}
function tiene(t,lista){return lista.some(function(w){return (" "+t+" ").indexOf(" "+w)>=0})}
var CLAVES={
  web:["pagina","web","sitio","landing","portfolio","portafolio","presentar","institucional"],
  tienda:["tienda","tiendanube","shopify","ecommerce","e commerce","vender online","cobrar","tarjeta","carrito","mercado pago"],
  redes:["redes","instagram","contenido","publicacion","posteo","post","historia","historias","reel","reels","carrusel","tiktok","facebook"],
  branding:["marca","logo","branding","identidad","colores","tipografia","isologo","naming","nombre","mascota"],
  otros:["catalogo","menu","carta","mini app","app","aplicacion","editorial","revista","folleto","algo distinto","a medida","puntual"]
};
function respServicio(sv){
  return '<p><b>'+esc(sv.nombre)+'.</b> '+esc(sv.frase)+'</p><p>'+esc(sv.resuelve)+'</p>'+(precioDesde(sv.id)?'<p>'+esc(precioDesde(sv.id))+' ('+esc(planesDe(sv.id).map(function(p){return p.nombre+" "+pesos(p.precio)}).join(", "))+').</p>':'')+((D.ofertas||{})[sv.id]&&D.ofertas[sv.id].plazo?'<p>Entrega estimada: '+esc(D.ofertas[sv.id].plazo)+'.</p>':'')+
    '<div class="chat-botones"><a class="chip" href="'+sv.pagina+'#planes">Ver planes</a><a class="chip chip-wa" href="'+wa("Hola, quiero un presupuesto de "+sv.nombre+".")+'" target="_blank" rel="noopener">'+iconoWa+' Pedir presupuesto</a></div>';
}
function respOtros(texto){return '<p>'+esc(D.otros.titulo)+' '+esc(D.otros.texto)+'</p>'+botonesContacto(texto)}
function respPresupuesto(texto){var t=textoPrecios();return (t?'<p>Cada servicio tiene planes con precio cerrado: '+esc(t)+'.</p><p>En la página de cada servicio elegís el plan y te armamos el pedido. Lo que quede fuera del plan se cotiza aparte.</p>':'<p>Cada proyecto se cotiza a medida.</p>')+botonesContacto(texto)}
function entender(texto){
  var t=normal(texto),svs=[],hayOtros=false;
  Object.keys(CLAVES).forEach(function(k){if(tiene(t,CLAVES[k])){if(k==="otros")hayOtros=true;else svs.push(servicio(k))}});
  var plata=tiene(t,["precio","precios","cuesta","cuestan","cuanto sale","sale","valor","cobran","costo","presupuesto","tarifa","cotizacion","cotizar"]);
  if(/^(hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(t)&&t.split(" ").length<=4)return '<p>¡Hola! Contame qué necesitás para tu negocio: tu marca, un sitio web, una tienda online o contenido para redes. También te explico cualquier palabra del rubro.</p>';
  if(/\b(boludo|pelotudo|forro|idiota|tarado|estupido|inutil|mierda|puto|puta|concha|choto|verga|carajo|tonto|basura|chupa|garca)\b/.test(t))return '<p>Uh, arrancamos picantes 😅 Igual no me ofendo: soy un robot con buena onda. ¿Te ayudo con tu marca, tu web o tus redes?</p>'+botonesContacto(texto);
  if(tiene(t,["gracias","genial","perfecto","buenisimo","joya"]))return '<p>¡De nada! Si querés seguir, escribime o hablá directo con el estudio por WhatsApp.</p>'+botonesContacto(texto);
  if(tiene(t,["whatsapp","hablar","contacto","contactar","persona","humano","llamar","telefono","mail","correo","email"]))return '<p>Hablá directo con el estudio, te responde una persona:</p>'+botonesContacto(texto);
  if(tiene(t,["descuento","promo","promocion","oferta","combo","combos","juntos"]))return '<p>'+esc(D.combos.bajada)+'</p><ul>'+D.combos.lista.map(function(c){return '<li><b>'+esc(c.nombre)+':</b> '+esc(c.texto)+'</li>'}).join("")+'</ul>'+botonesContacto(texto);
  var G=AS.glosario||[],g=null;G.forEach(function(x){if(g)return;var ws=(x.buscar||[x.termino]).map(normal);if(tiene(t,ws)&&(tiene(t,["que es","que significa","significa","que quiere decir","explica","explicame"])||t.split(" ").length<=3))g=x});
  if(g)return '<p><b>'+esc(g.termino)+':</b> '+esc(g.texto)+'</p>';
  if(D.ofertas&&tiene(t,["landing","institucional","pack","packs","plan","planes"]))return respPresupuesto(texto);
  if(svs.length===1&&!plata)return respServicio(svs[0]);
  if(svs.length>1)return '<p>Eso se puede armar en combo, con todo bajo una misma dirección:</p>'+svs.map(function(s){return respServicio(s)}).join("");
  if(plata)return respPresupuesto(texto);
  if(hayOtros)return respOtros(texto);
  var mejor=null,pts=0,ws=t.split(" ").filter(function(w){return w.length>3});
  D.preguntas.forEach(function(q){var qt=normal(q[0]+" "+q[1]),n=0;ws.forEach(function(w){if(qt.indexOf(w.slice(0,5))>=0)n++});if(n>pts){pts=n;mejor=q}});
  var claves={tarda:2,demora:2,plazo:2,dias:2,cuando:1,pago:2,pagar:2,cuotas:2,anticipo:2,hosting:2,dominio:2,cambios:2,revision:2,suscripcion:2};
  if(mejor&&(pts>=2||ws.some(function(w){return claves[w]})))return '<p><b>'+esc(mejor[0])+'</b> '+explica(mejor[1])+'</p>';
  return '<p>¡Buena pregunta! Para eso lo mejor es que te responda el estudio directo. Mientras, te cuento: hacemos branding, sitios web, tiendas online y contenido para redes, con planes de precio cerrado. ¿Qué tenés en mente para tu negocio?</p><div class="chat-botones"><button type="button" class="chip asis-elegir">Ayudame a elegir un servicio</button><button type="button" class="chip asis-glos">Palabras del rubro</button></div>'+botonesContacto(texto);
}
function botonesContacto(texto){return '<div class="chat-botones"><a class="chip chip-wa" href="'+wa("Hola, vengo de la web. "+texto)+'" target="_blank" rel="noopener">'+iconoWa+' WhatsApp</a><a class="chip" href="mailto:'+esc(D.contacto.email)+'">Mail</a></div>'}
function pintarCharla(){
  cuerpo.innerHTML='<p class="asis-cuenta">Charlando con Nodo</p><div class="chat">'+charla.map(function(m){return '<div class="burbuja '+m.de+'">'+m.html+'</div>'}).join("")+'</div><button type="button" class="enlace asis-inicio">← Volver al inicio</button>';
  var ult=cuerpo.querySelectorAll(".burbuja");if(ult.length&&ult[ult.length-1].scrollIntoView)ult[ult.length-1].scrollIntoView({block:"nearest"});
}
var formChat=document.createElement("form");formChat.className="asis-escribir";
formChat.innerHTML='<label class="sr" for="asis-texto">Escribile a Nodo</label><input id="asis-texto" type="text" autocomplete="off" maxlength="300" placeholder="Escribile a Nodo, por ejemplo: ¿cuánto sale una página?"><button type="submit" aria-label="Enviar">→</button>';
uno(".asis-caja",dlg).appendChild(formChat);
formChat.addEventListener("submit",function(e){e.preventDefault();var inp=uno("input",formChat),v=inp.value.trim();if(!v)return;inp.value="";
  var hist=charla.slice(-6).map(function(m){return {de:m.de,texto:m.t||""}});
  charla.push({de:"yo",t:v,html:'<p>'+esc(v)+'</p>'});pintarCharla();
  function local(){var h=entender(v);charla.push({de:"nodo",t:h.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,600),html:h});if(charla.length>24)charla=charla.slice(-24);pintarCharla();inp.focus()}
  if(!AS.endpoint||iaApagada){setTimeout(local,quieto?0:420);return}
  /* Nodo con IA: si el Worker no tiene la clave o falla, contesta el Nodo de siempre */
  var esp={de:"nodo",t:"",html:'<p class="escribiendo">Nodo está escribiendo…</p>'};charla.push(esp);pintarCharla();
  preguntarIA(v,hist).then(function(r){charla.splice(charla.indexOf(esp),1);
    charla.push({de:"nodo",t:r.respuesta,html:formatoIA(r.respuesta)+(/whatsapp|estudio|presupuesto/i.test(r.respuesta)?botonesContacto(v):"")});
    if(charla.length>24)charla=charla.slice(-24);pintarCharla();inp.focus()
  }).catch(function(err){charla.splice(charla.indexOf(esp),1);if(err&&err.sinClave)iaApagada=true;local()});
});
window.nodoEntiende=entender;
function charlarCon(v){v=String(v||"").trim();if(!v)return;abrirNode();var inp=uno("input",formChat);inp.value=v;if(formChat.requestSubmit)formChat.requestSubmit();else formChat.dispatchEvent(new Event("submit",{cancelable:true}))}
document.addEventListener("submit",function(e){var f=e.target;if(!f.matches||!f.matches("[data-charla]"))return;e.preventDefault();var i=uno("input",f);charlarCon(i.value);i.value=""});
document.addEventListener("click",function(e){var c=e.target.closest&&e.target.closest("[data-charla-q]");if(c)charlarCon(c.getAttribute("data-charla-q"))});
function glosario(id){
  var G=AS.glosario||[],g=null;G.forEach(function(x){if(x.id===id)g=x});
  cuerpo.innerHTML='<p class="asis-cuenta">¿Qué significa…?</p>'+(g?'<h3 tabindex="-1">'+esc(g.termino)+'</h3><p class="asis-def">'+esc(g.texto)+'</p><h4>Otras palabras</h4>':'<h3 tabindex="-1">Tocá una palabra y te la explico</h3>')+
    '<div class="asis-terminos">'+G.filter(function(x){return !g||x.id!==g.id}).map(function(x){return '<button type="button" class="asis-term" data-termino="'+esc(x.id)+'">'+esc(x.termino)+'</button>'}).join("")+'</div>'+
    '<div class="asis-acciones"><button type="button" class="boton asis-elegir">Ayudame a elegir un servicio</button><button type="button" class="enlace asis-inicio">← Volver</button></div>';
  uno("h3",cuerpo).focus();
}
function resultado(){
  var otro=resp.que==="otros",sv=servicio(resp.que),extra=resp.mas&&resp.mas!=="no"&&resp.mas!==resp.que?servicio(resp.mas):null,combo=null;
  if(sv&&extra){var ids=[sv.id,extra.id].map(function(x){return x==="tienda"?"web":x}).sort().join("+");D.combos.lista.forEach(function(c){if(!combo&&c.servicios.slice().sort().join("+")===ids)combo=c})}
  if(otro){
    cuerpo.innerHTML='<p class="asis-cuenta">Te recomiendo</p><h3 tabindex="-1">'+esc(D.otros.rotulo)+'</h3><p>'+esc(D.otros.texto)+'</p><div class="asis-acciones"><a class="boton lleno" href="'+wa(D.otros.wa)+'" target="_blank" rel="noopener">'+iconoWa+' Escribir por WhatsApp</a><button type="button" class="enlace asis-otra">Empezar de nuevo</button></div>';
    uno("h3",cuerpo).focus();return;
  }
  var nombre=combo?"Combo "+combo.nombre:(extra?sv.nombre+" + "+extra.nombre:sv.nombre);
  var msg="Hola, Nodo me recomendó "+nombre+". Quiero más información para empezar.";
  cuerpo.innerHTML='<p class="asis-cuenta">Te recomiendo</p><h3 tabindex="-1">'+esc(nombre)+'</h3><p>'+esc(combo?combo.texto:sv.resuelve)+'</p>'+
    '<h4>'+esc(sv.nombre)+': qué incluye</h4>'+items(sv.incluye)+(extra?'<h4>'+esc(extra.nombre)+': qué incluye</h4>'+items(extra.incluye):'')+
    '<p class="asis-nota">'+esc(sv.personaliza)+'</p><h4>Próximos pasos</h4><ol>'+AS.pasos.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ol>'+
    '<div class="asis-acciones"><a class="boton lleno" href="'+wa(msg)+'" target="_blank" rel="noopener">'+iconoWa+' Pedir presupuesto</a><a class="boton" href="'+sv.pagina+'#incluye">Ver qué incluye</a><button type="button" class="enlace asis-otra">Empezar de nuevo</button></div>';
  uno("h3",cuerpo).focus();
}
cuerpo.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("asis-op")&&b.hasAttribute("data-i")){var q=activas()[paso];resp[q.id]=q.opciones[+b.getAttribute("data-i")].v;paso++;if(resp.que==="otros")paso=99;mostrarPaso()}
  else if(b.classList.contains("asis-atras")){if(paso===0)inicio();else{paso--;mostrarPaso()}}
  else if(b.classList.contains("asis-elegir")){resp={};paso=0;mostrarPaso()}
  else if(b.classList.contains("asis-glos")){glosario()}
  else if(b.classList.contains("asis-term")){glosario(b.getAttribute("data-termino"))}
  else if(b.classList.contains("asis-inicio")){inicio()}
  else if(b.classList.contains("asis-otra")){resp={};paso=0;mostrarPaso()}
});
function abrirNode(termino){if(dlg.hidden){volver=document.activeElement;resp={};paso=0;dlg.hidden=false;document.body.classList.add("con-asistente");compa.classList.remove("habla")}if(termino)glosario(termino);else inicio()}
function cerrarNode(){dlg.hidden=true;document.body.classList.remove("con-asistente");if(volver&&volver.focus)volver.focus()}
uno(".asis-cerrar",dlg).addEventListener("click",cerrarNode);
dlg.addEventListener("click",function(e){if(e.target===dlg)cerrarNode()});
document.addEventListener("click",function(e){if(!e.target.closest)return;var b=e.target.closest("[data-abrir-node]");if(b){e.preventDefault();abrirNode();return}
  var tm=e.target.closest(".termino");if(tm){e.preventDefault();if(defDe===tm&&pop.classList.contains("ver")&&Date.now()-tMos>400)ocultarDef();else mostrarDef(tm)}else if(!e.target.closest(".def-pop"))ocultarDef()});
/* palabras del rubro: la definición aparece al pasar el mouse (compu) o al tocar (celular) */
var pop=document.createElement("div");pop.className="def-pop";pop.setAttribute("role","tooltip");pop.id="def-pop";document.body.appendChild(pop);
var defDe=null,tDef=0,tMos=0;
function glosa(id){var G=(AS&&AS.glosario)||[];for(var i=0;i<G.length;i++)if(G[i].id===id)return G[i];return null}
function mostrarDef(tm){var g=glosa(tm.getAttribute("data-termino"));if(!g)return;clearTimeout(tDef);if(defDe!==tm||!pop.classList.contains("ver"))tMos=Date.now();defDe=tm;
  yDef=scrollY;pop.innerHTML='<b>'+esc(g.termino)+'</b>'+esc(g.texto);pop.classList.add("ver");tm.setAttribute("aria-describedby","def-pop");
  var r=tm.getBoundingClientRect(),w=Math.min(300,innerWidth-24);pop.style.width=w+"px";
  var x=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2)),h=pop.offsetHeight,y=r.top-h-10;var abajo=y<70;if(abajo)y=r.bottom+10;
  pop.style.left=x+"px";pop.style.top=y+"px";pop.classList.toggle("abajo",abajo);pop.style.setProperty("--fx",(r.left+r.width/2-x)+"px")}
function ocultarDef(){pop.classList.remove("ver");if(defDe)defDe.removeAttribute("aria-describedby");defDe=null}
if(matchMedia("(hover:hover)").matches){
  document.addEventListener("mouseover",function(e){var tm=e.target.closest&&e.target.closest(".termino");if(tm)mostrarDef(tm)});
  document.addEventListener("mouseout",function(e){var tm=e.target.closest&&e.target.closest(".termino");if(tm){tDef=setTimeout(ocultarDef,150)}});
}
document.addEventListener("focusin",function(e){var tm=e.target.closest&&e.target.closest(".termino");if(tm)mostrarDef(tm)});
document.addEventListener("focusout",function(e){if(e.target.closest&&e.target.closest(".termino"))ocultarDef()});
var yDef=0;addEventListener("scroll",function(){if(defDe&&Math.abs(scrollY-yDef)>40)ocultarDef()},{passive:true});
document.addEventListener("keydown",function(e){if(e.key==="Escape")ocultarDef()});
document.addEventListener("keydown",function(e){
  if(dlg.hidden)return;
  if(e.key==="Escape"){cerrarNode();return}
  if(e.key==="Tab"){var f=todos("button,a[href],input",dlg);if(!f.length)return;var pri=f[0],ult=f[f.length-1];
    if(e.shiftKey&&document.activeElement===pri){e.preventDefault();ult.focus()}else if(!e.shiftKey&&document.activeElement===ult){e.preventDefault();pri.focus()}}
});
/* Nodo con IA: con D.asistente.endpoint = "/api/nodo", el Worker del sitio guarda la clave de Gemini
   y responde las preguntas libres. Acá solo se manda la pregunta, la charla reciente y los datos del estudio. */
var iaApagada=false;
function contextoNodo(){
  var L=[];
  if(D.ofertas){L.push("PLANES CON PRECIO CERRADO EN PESOS ARGENTINOS (se eligen en la página de cada servicio):");D.servicios.forEach(function(sv){var O=D.ofertas[sv.id];if(!O)return;O.planes.forEach(function(p){L.push("- "+sv.nombre+", "+p.nombre+": "+pesos(p.precio)+". "+p.para+" Incluye: "+p.incluye.join("; ")+(p.noIncluye?". No incluye: "+p.noIncluye.join("; "):""))});if(O.consulta)L.push("- "+sv.nombre+", "+O.consulta.nombre+": sin precio fijo, se consulta por WhatsApp o con el formulario. "+O.consulta.para+" Incluye: "+O.consulta.incluye.join("; "));if(O.nota)L.push("  "+O.nota)});L.push("")}
  L.push("Lo que no entra en un plan se cotiza a medida con un presupuesto personalizado (servicio suelto, con extras o combo), con alcance cerrado, rondas de revisión claras y validez de "+D.validez+".");
  D.servicios.forEach(function(sv){L.push("");L.push("SERVICIO "+sv.numero+": "+sv.nombre);L.push("Qué es: "+sv.frase);L.push("Qué resuelve: "+sv.resuelve);L.push("Incluye: "+sv.incluye.join("; "));L.push("No incluye: "+sv.noIncluye.join("; ")+(sv.nota?". "+sv.nota:""));L.push("Personalización: "+sv.personaliza)});
  L.push("");L.push("COMBOS: "+D.combos.bajada);D.combos.lista.forEach(function(c){L.push("- Combo "+c.nombre+": "+c.texto)});
  L.push("");L.push("OTROS PROYECTOS Y CONSULTAS A MEDIDA ("+D.otros.ejemplos.join(", ")+"): "+D.otros.texto);
  L.push("");L.push("PREGUNTAS FRECUENTES:");D.preguntas.forEach(function(q){L.push("- "+q[0]+" "+String(q[1]).replace(/<[^>]+>/g,""))});
  return L.join("\n");
}
function formatoIA(t){return String(t).split(/\n{2,}|\n(?=[-•*] )/).map(function(par){return '<p>'+esc(par.replace(/^[-•*]\s+/,"• ")).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")+'</p>'}).join("")}
function preguntarIA(texto,historial){
  if(!AS.endpoint)return Promise.reject(new Error("Sin endpoint configurado"));
  return fetch(AS.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({pregunta:texto,historial:historial||[],contexto:contextoNodo()})})
    .then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||!j.respuesta){var e=new Error(j.error||("Error "+r.status));e.sinClave=!!j.sinClave||r.status===404||r.status===405;throw e}return j})});
}
window.preguntarIA=preguntarIA;

/* los ojos de Nodo siguen el puntero (solo con mouse y con movimiento activado) */
if(!quieto&&window.matchMedia("(pointer:fine)").matches){
  var px=0,py=0,ojosPend=false;
  addEventListener("pointermove",function(e){px=e.clientX;py=e.clientY;if(!ojosPend){ojosPend=true;requestAnimationFrame(function(){ojosPend=false;
    todos(".node .ojos").forEach(function(o){var r=o.ownerSVGElement.getBoundingClientRect();if(!r.width)return;var dx=px-(r.left+r.width/2),dy=py-(r.top+r.height*.6),d=Math.sqrt(dx*dx+dy*dy)||1,m=Math.min(4,d/40);o.setAttribute("transform","translate("+(dx/d*m).toFixed(2)+" "+(dy/d*m).toFixed(2)+")")});
  })}},{passive:true});
}

/* entrada: solo la primera vez que se abre el inicio */
var telon=uno(".telon");
if(telon){
  var ya=false;try{ya=sessionStorage.getItem("entrada")==="1"}catch(e){}
  if(ya||quieto)telon.remove();
  else{
    document.documentElement.classList.add("entrando");
    uno(".telon p").innerHTML=D.entrada.map(function(t,i){return '<span style="--i:'+i+'">'+esc(t)+'</span>'}).join("");
    var fin=function(){if(!telon)return;var t=telon;telon=null;t.classList.add("sale");document.documentElement.classList.remove("entrando");try{sessionStorage.setItem("entrada","1")}catch(e){}setTimeout(function(){t.remove()},800)};
    setTimeout(fin,2700);telon.addEventListener("click",fin);
  }
}

/* menú */
var boton=uno(".hamburguesa"), menu=uno("#menu");
function abrir(si){menu.hidden=!si;boton.setAttribute("aria-expanded",si);boton.setAttribute("aria-label",si?"Cerrar menú":"Abrir menú");document.body.style.overflow=si?"hidden":""}
boton.addEventListener("click",function(){abrir(menu.hidden)});
menu.addEventListener("click",function(e){if(e.target.closest("a"))abrir(false)});
/* Servicios en el menú del celular: se despliega con todos y cada servicio */
var desp=uno(".menu-desp");if(desp)desp.addEventListener("click",function(){var si=desp.getAttribute("aria-expanded")!=="true";desp.setAttribute("aria-expanded",si);uno("#menu-servicios").hidden=!si});
/* en la compu: con mouse se abre al pasar; con teclado o toque, el primer toque abre y el segundo entra */
todos(".nav-desp").forEach(function(d){var b=d.querySelector(".nav-desp-btn");
  d.addEventListener("mouseenter",function(){b.setAttribute("aria-expanded","true")});d.addEventListener("mouseleave",function(){d.classList.remove("abierto");b.setAttribute("aria-expanded","false")});
  b.addEventListener("click",function(e){if(!matchMedia("(hover:hover)").matches&&!d.classList.contains("abierto")){e.preventDefault();d.classList.add("abierto");b.setAttribute("aria-expanded","true")}});
  d.addEventListener("keydown",function(e){if(e.key==="Escape"){d.classList.remove("abierto");b.setAttribute("aria-expanded","false");b.focus()}});
  document.addEventListener("click",function(e){if(!d.contains(e.target)){d.classList.remove("abierto");b.setAttribute("aria-expanded","false")}})});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){abrir(false);boton.focus()}});

/* celular: si algún renglón grande no entra entero, se achica todo el bloque parejo (nunca se agranda) */
function sinCorte(){
  todos(".portada h1,.flota-celu .palabra").forEach(function(c){
    c.style.fontSize="";if(innerWidth>=900)return;
    var peor=1;todos(":scope>span",c).forEach(function(l){var sw=l.scrollWidth,cw=l.clientWidth;if(cw&&sw>cw)peor=Math.min(peor,cw/sw)});
    if(peor<1)c.style.fontSize=(parseFloat(getComputedStyle(c).fontSize)*peor*.97).toFixed(2)+"px";
  });
}
if(pagina==="inicio"){
  sinCorte();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(sinCorte);
  addEventListener("load",sinCorte);
  var relojCorte=null;addEventListener("resize",function(){clearTimeout(relojCorte);relojCorte=setTimeout(sinCorte,150)});
}

/* portada: las tres piezas cambian de a una, con un fundido suave */
if(!quieto&&uno(".vitrina")){var vf=todos(".vitrina figure"),lista=D.portada.vitrina,turno=0,sig=3;setInterval(function(){
  if(document.hidden)return;
  var f=vf[turno++%vf.length],im=new Image();im.alt="";im.src=src(lista[sig++%lista.length]);
  im.onload=function(){f.appendChild(im);im.getBoundingClientRect();im.className="on";setTimeout(function(){while(f.children.length>1)f.removeChild(f.firstChild)},900)};
},1700)}

/* portada: al tocar "explotar" salen manchas de color, Nodo las limpia y la marca queda brillando.
   También pasa una vez sola al entrar, para que se vea. Con movimiento reducido, las manchas solo aparecen y se van. */
var vit=uno(".vitrina");
if(vit){
  var glH=uno(".node-hola .globo"),raiz=document.documentElement,tiempos=[];
  var ciclo=function(){
    tiempos.forEach(clearTimeout);tiempos=[];
    vit.classList.remove("ensucia","limpia","brilla");void vit.offsetWidth;vit.classList.add("ensucia");
    var t=function(f,ms){tiempos.push(setTimeout(f,ms))};
    t(function(){vit.classList.add("limpia")},1700);
    t(function(){vit.classList.add("brilla");if(glH)glH.textContent=D.node.limpio},3900);
    t(function(){vit.classList.remove("ensucia","limpia","brilla")},5400);
    t(function(){if(glH)glH.textContent=D.node.explota||D.node.hola},8000);
  };
  var chispas=function(b){
    if(quieto)return;var r=b.getBoundingClientRect(),cols=["fucsia","lila","menta","manteca","rosa"];
    for(var i=0;i<14;i++){var c=document.createElement("i"),a=i/14*Math.PI*2,d=50+Math.random()*70;
      c.className="chispa c-"+cols[i%cols.length];c.style.left=(r.left+r.width/2)+"px";c.style.top=(r.top+r.height/2)+"px";
      c.style.setProperty("--dx",(Math.cos(a)*d).toFixed(0)+"px");c.style.setProperty("--dy",(Math.sin(a)*d).toFixed(0)+"px");
      document.body.appendChild(c);setTimeout(function(x){return function(){x.remove()}}(c),900)}
  };
  todos("[data-explota]").forEach(function(b){b.addEventListener("click",function(){chispas(b);b.classList.remove("late");
    /* en el celular: si las fotos no se ven enteras, la página las acerca antes de las manchas */
    var rv=vit.getBoundingClientRect();if(innerWidth<900&&(rv.top<64||rv.bottom>innerHeight))vit.scrollIntoView({behavior:quieto?"auto":"smooth",block:"center"});
    ciclo()})});
  var primera=function(){if(raiz.classList.contains("entrando")){setTimeout(primera,600);return}ciclo()};
  setTimeout(primera,uno(".telon")?3900:2300);
}

/* subdominio de ejemplo: el rubro cambia con un giro vertical limpio (sale uno hacia arriba y después entra el otro desde abajo) */
todos(".rodillo").forEach(function(rod){
  var R=D.hosting.rubros,n=0;if(quieto||!R||R.length<2)return;
  var ancho=function(b){rod.style.width=b.offsetWidth+"px"};
  var actual=rod.querySelector(".maquina");ancho(actual);addEventListener("resize",function(){ancho(rod.querySelector(".maquina:not(.sale)"))});
  setInterval(function(){
    if(document.hidden)return;
    n=(n+1)%R.length;var viejo=actual,nuevo=document.createElement("b");nuevo.className="maquina entra";nuevo.textContent=R[n];
    viejo.classList.add("sale");
    setTimeout(function(){rod.appendChild(nuevo);ancho(nuevo);requestAnimationFrame(function(){requestAnimationFrame(function(){nuevo.classList.remove("entra")})});viejo.remove()},420);
    actual=nuevo;
  },2600);
});

/* cómo trabajamos: los pasos aparecen de a uno */
var cola=[],enCola=false;
function sigPaso(){var l=cola.shift();if(!l){enCola=false;return}enCola=true;l.classList.add("visto");setTimeout(sigPaso,380)}
if(!quieto&&"IntersectionObserver" in window){
  var obP=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cola.push(e.target);obP.unobserve(e.target)}});if(!enCola)sigPaso()},{threshold:.35});
  todos(".paso").forEach(function(l){l.classList.add("espera");obP.observe(l)});
}

/* aparición al bajar */
if(!quieto&&"IntersectionObserver" in window){var cae=uno(".curva .cae");if(cae){var obC=new IntersectionObserver(function(es){if(es[0].isIntersecting){cae.classList.add("visto");obC.disconnect()}},{threshold:.4});obC.observe(cae)}}else{var cae0=uno(".curva .cae");if(cae0)cae0.classList.add("visto")}
if(!quieto&&"IntersectionObserver" in window){
  var ob=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("visto");ob.unobserve(e.target)}})},{threshold:.12});
  todos(".aparece").forEach(function(a){a.classList.add("oculto");ob.observe(a)});
}

/* reseñas en el celular: los puntitos siguen a la tarjeta que se ve */
var listaRes=uno(".resenas .lista"),puntos=todos(".resenas-guia i");
if(listaRes&&puntos.length)listaRes.addEventListener("scroll",function(){var f=uno("figure",listaRes);if(!f)return;var n=Math.round(listaRes.scrollLeft/(f.offsetWidth+12));puntos.forEach(function(p,i){p.classList.toggle("on",i===n)})},{passive:true});
/* carrusel */
var pista=uno(".pista"),guia=uno(".carrusel .riel i");
if(pista){
function avance(){var m=pista.scrollWidth-pista.clientWidth;guia.style.left=(m?pista.scrollLeft/m*80:0)+"%"}
pista.addEventListener("scroll",avance,{passive:true});
avance();
todos("[data-mover]").forEach(function(b){b.addEventListener("click",function(){pista.scrollBy({left:+b.getAttribute("data-mover")*(uno("figure",pista).offsetWidth+14),behavior:"smooth"})})});
// carrusel automático: avanza solo, vuelve al principio y se frena al tocar, pasar el mouse o enfocar
var quietoCar=false,relojCar=null,carVisible=false;
function pasoCar(){if(quietoCar||!carVisible||document.hidden)return;var f=uno("figure",pista);if(!f)return;var m=pista.scrollWidth-pista.clientWidth;if(pista.scrollLeft>=m-4)pista.scrollTo({left:0,behavior:"smooth"});else pista.scrollBy({left:f.offsetWidth+14,behavior:"smooth"})}
if(!quieto){
relojCar=setInterval(pasoCar,3200);
["mouseenter","focusin","touchstart","pointerdown"].forEach(function(ev){pista.addEventListener(ev,function(){quietoCar=true},{passive:true})});
pista.addEventListener("mouseleave",function(){quietoCar=false});
pista.addEventListener("focusout",function(){quietoCar=false});
pista.addEventListener("touchend",function(){setTimeout(function(){quietoCar=false},4000)},{passive:true});
if("IntersectionObserver" in window)new IntersectionObserver(function(e){carVisible=e[0].isIntersecting},{threshold:.35}).observe(pista);else carVisible=true;
}

}

/* "¿Qué necesitás?": lleva al plan y lo hace brillar */
todos("[data-plan]").forEach(function(a){a.addEventListener("click",function(){var pl=document.getElementById(a.getAttribute("data-plan"));if(!pl)return;pl.classList.add("visto");pl.classList.remove("brilla");void pl.offsetWidth;setTimeout(function(){pl.classList.add("brilla")},quieto?0:450)})});


/* movimiento ligado al desplazamiento */
var barra=uno(".barra"),heroIni=pagina==="inicio"?uno(".hero"):null; /* en el inicio la barra queda verde mientras está sobre la portada, así no tapa el cable del foco */
function progreso(el){var r=el.getBoundingClientRect();return lim(-r.top/(r.height-innerHeight))}
var curva=uno(".curva"),flota=uno(".flota"),palabra=uno(".flota .palabra"),piezas=todos(".flota figure"),serv=todos(".servicio"),frase=uno(".frase"),pal=todos(".frase .p"),pasos=todos(".proceso ol>li"),anillo=uno(".anillo"),tambor=uno(".tambor"),flotaCelu=flota&&flota.classList.contains("flota-celu"),lineasFl=todos(".flota .fl"),bloquesFrase=todos(".frase-celu .fb");
/* Primero se mide todo y después se escribe: si se alternan lecturas y escrituras, el navegador recalcula la página
   varias veces por cuadro y en un celu lento el scroll se traba. Los valores son los mismos de antes. */
function mover(){
  var vh=innerHeight,p;
  var bajo=heroIni?heroIni.getBoundingClientRect().bottom<=barra.offsetHeight+2:scrollY>10;
  if(quieto||mini){barra.classList.toggle("bajo",bajo);return}
  if(pagina!=="inicio"){barra.classList.toggle("bajo",bajo);if(servicio(pagina))pasos.forEach(function(l){l.style.setProperty("--t",lim((vh*.95-l.getBoundingClientRect().top)/(vh*.35)))});return}
  /* medidas */
  var curvaTop=curva.getBoundingClientRect().top,rf=flotaCelu?flota.getBoundingClientRect():null,pFlota=flotaCelu?0:progreso(flota),anchoPal=flotaCelu?0:palabra.offsetWidth;
  var topServ=serv.map(function(s){return s.getBoundingClientRect().top}),altoServ=serv.map(function(s){return s.offsetHeight});
  var topBloques=bloquesFrase.map(function(b){return b.getBoundingClientRect().top});
  var topPal=bloquesFrase.length?pal.map(function(w){return w.getBoundingClientRect().top}):null,pFrase=bloquesFrase.length||!frase?0:progreso(frase);
  var topPasos=pasos.map(function(l){return l.getBoundingClientRect().top});
  /* escrituras */
  barra.classList.toggle("bajo",bajo);
  curva.style.setProperty("--radio",(lim(curvaTop/vh)*110)+"px");
  if(flotaCelu){
    p=lim((vh-rf.top)/(vh+rf.height));var q=lim(p*2.3);q=1-Math.pow(1-q,3);
    lineasFl.forEach(function(l,i){l.style.transform="translateX("+((1-q)*(i%2?-1:1)*innerWidth*.42).toFixed(1)+"px)"});
    piezas.forEach(function(f){var v=+f.style.getPropertyValue("--v");f.style.transform="translateY("+((.5-p)*v*110).toFixed(1)+"px) rotate("+f.style.getPropertyValue("--r")+")"});
  }else{
  p=pFlota;
  palabra.style.transform="translateX("+(innerWidth*.55-p*(anchoPal+innerWidth*.1))+"px)";
  piezas.forEach(function(f){var v=+f.style.getPropertyValue("--v");f.style.transform="translateY("+((.5-p)*v*vh*(innerWidth<900?.42:.7)).toFixed(1)+"px) rotate("+f.style.getPropertyValue("--r")+")"});
  }
  serv.forEach(function(s,i){
    var img=uno("img",s);
    s.style.top=Math.min(72,vh-altoServ[i])+"px";
    img.style.transform="scale("+(1.22-.22*lim((vh-topServ[i])/vh))+")";
    var t=i+1<serv.length?lim((vh-topServ[i+1])/(vh-72)):0;
    s.style.transform="scale("+(1-.07*t)+")";s.style.filter=t?"brightness("+(1-.25*t)+")":"";
  });
  if(bloquesFrase.length){
    bloquesFrase.forEach(function(b,k){var t=lim((vh-topBloques[k])/(vh*.75));b.style.setProperty("--t",t.toFixed(3))});
    pal.forEach(function(w,k){w.classList.toggle("on",topPal[k]<vh*.8)});
  }else{
  p=pFrase;
  pal.forEach(function(w,i){var on=p*1.25*pal.length>i;w.classList.toggle("on",on);if(w.classList.contains("hueco"))w.style.setProperty("--a",on?"1.5em":".2em")});
  }
  pasos.forEach(function(l,k){l.style.setProperty("--t",lim((vh*.95-topPasos[k])/(vh*.35)))});
  if(tambor){var ra=anillo.getBoundingClientRect(),pa=lim((innerHeight-ra.top)/(innerHeight+ra.height));tambor.style.transform="translateZ(-"+(tambor.offsetWidth*2.15)+"px) rotateX(-8deg) rotateY("+(pa*300)+"deg)"}
}
var pendiente=false;
function pedir(){if(!pendiente){pendiente=true;requestAnimationFrame(function(){pendiente=false;mover()})}}
addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);
mover();
})();

/* videos de muestra: se reproducen solo cuando están a la vista */
(function(){
  var quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".cine video, video.auto").forEach(function(v){
    v.muted=true;
    if(quieto||!("IntersectionObserver" in window)){v.controls=true;return}
    new IntersectionObserver(function(e){
      if(e[0].isIntersecting){var p=v.play();if(p)p.catch(function(){v.controls=true})}else v.pause();
    },{threshold:.35}).observe(v);
  });
/* primera pantalla: las piezas siguen al puntero y se separan al bajar (con movimiento activado) */
var hero=document.querySelector(".hero");
if(hero&&!quieto){
  var esc2=hero.querySelector(".hero-escena"),mx=0,my=0,heroPend=false;
  var clampHero=function(n){return Math.max(0,Math.min(1,n))};
  var pintaHero=function(){heroPend=false;var r=hero.getBoundingClientRect(),y=clampHero(-r.top/r.height);hero.style.setProperty("--sy",y.toFixed(3));if(esc2){esc2.style.setProperty("--mx",mx.toFixed(3));esc2.style.setProperty("--my",my.toFixed(3))}};
  var pide=function(){if(!heroPend){heroPend=true;requestAnimationFrame(pintaHero)}};
  if(window.matchMedia("(pointer:fine)").matches)hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;pide()},{passive:true});
  hero.addEventListener("pointerleave",function(){mx=0;my=0;pide()});
  addEventListener("scroll",pide,{passive:true});pide();
}
})();
