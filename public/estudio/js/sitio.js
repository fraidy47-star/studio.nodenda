(function(){
"use strict";
var D=window.DATOS, quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(quieto)document.documentElement.classList.add("quieto");
function uno(s,c){return (c||document).querySelector(s)}
function todos(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* Términos del rubro que Nodo explica: se pueden tocar y abren "¿Qué significa…?" */
var LETRA="0-9A-Za-zÁÉÍÓÚÑÜáéíóúñü",GLOS=((D.asistente&&D.asistente.glosario)||[]).map(function(g){return {g:g,re:new RegExp("(^|[^"+LETRA+"])("+g.buscar.join("|")+")(?=$|[^"+LETRA+"])","i")}});
function explica(x){x=String(x==null?"":x);var m=[];GLOS.forEach(function(k){var r=k.re.exec(x);if(r){var a=r.index+r[1].length;m.push({a:a,b:a+r[2].length,g:k.g})}});
  m.sort(function(p,q){return p.a-q.a});var out="",pos=0;
  m.forEach(function(k){if(k.a<pos)return;out+=esc(x.slice(pos,k.a))+'<button type="button" class="termino" data-termino="'+esc(k.g.id)+'">'+esc(x.slice(k.a,k.b))+'<span class="sr"> (qué significa)</span></button>';pos=k.b});
  return out+esc(x.slice(pos))}
function src(n){return "img/"+n+".jpg"}
function videoMuestra(n,etiqueta,clase){return '<video class="auto'+(clase?" "+clase:"")+'" src="video/'+n+'.mp4" poster="video/'+n+'.jpg" muted loop playsinline preload="none" aria-label="'+esc(etiqueta)+'"></video>'}
function dos(n){return (n<10?"0":"")+n}
function lim(n){return Math.max(0,Math.min(1,n))}
var main=uno("#contenido"), pagina=document.body.dataset.pagina, h="";
var logo=uno(".marca").innerHTML;
function flecha(f){return ' <span aria-hidden="true">'+(f||"→")+'</span>'}
function servicio(id){return D.servicios.filter(function(x){return x.id===id})[0]}
function telVisible(){var n=String(D.contacto.whatsapp||"");var m=n.match(/^54(9)(\d{3})(\d{3})(\d{4})$/);return m?"+54 9 "+m[2]+" "+m[3]+"-"+m[4]:"+"+n}
function lineas(arr,ficha){return arr.map(function(l,i){return '<span class="linea"><span style="--d:'+(i*.09)+'s">'+esc(l).replace("{img}",ficha||"")+'</span></span> '}).join("")}
function cabecera(t,texto){return '<section class="cabecera"><h1>'+lineas([t])+'</h1>'+(texto?'<p class="sube">'+esc(texto)+'</p>':'')+'</section>'}
function listaPasos(){return '<ol class="pasos">'+D.pasos.map(function(p,i){return '<li class="paso"><small>'+dos(i+1)+'</small><div><strong class="paso-titulo">'+esc(p.titulo).replace(/\[([^\]]+)\]/g,'<mark class="resalta">$1</mark>')+'</strong><p>'+esc(p.texto)+'</p>'+(p.sale&&p.sale.length?'<ul class="sale" aria-label="Lo que sale de este paso">'+p.sale.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>':'')+'</div></li>'}).join("")+'</ol>'}
function preguntas(){return D.preguntas.map(function(q){return '<details><summary>'+esc(q[0])+'</summary><p>'+explica(q[1])+'</p></details>'}).join("")}
function slug(t){return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function rondas(s,p){var i=s.planes.indexOf(p);return D.rondas[Math.max(0,Math.min(D.rondas.length-1,i))]}
function fotosPlan(s,p){var F=(D.panel&&D.panel.fotosPorPlan)||[];var i=s.planes.indexOf(p);return F[Math.min(i,F.length-1)]||0}
function planes(s){return '<div class="grupo">'+s.planes.map(function(p,i){var completo=s.planes.length>2&&i===s.planes.length-1&&!p.medio;return '<div class="plan aparece'+(p.medio?" medio":"")+(completo?" completo":"")+'" id="plan-'+slug(p.nombre)+'" style="--n:'+i+'">'+(p.medio?'<span class="sello">'+esc(D.etiquetaPlanMedio)+'</span>':'')+(completo?'<span class="sello sello-oro">'+esc(D.etiquetaPlanCompleto||"Más completo")+'</span>':'')+'<h3>'+esc(p.nombre)+'</h3><p>'+esc(p.para)+'</p>'+(p.tope?'<p class="tope">'+esc(p.tope)+'</p>':'')+'<ul>'+p.incluye.filter(function(x){return x!==p.tope}).map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+(p.panel==="incluido"&&D.mostrarPanel?'<li><b>'+explica("Panel de autogestión")+'</b>: próximamente, todavía no disponible</li>':'')+'</ul>'+(p.letraChica?'<p class="letra-chica">'+explica(p.letraChica)+'</p>':'')+(p.panel==="extra"&&D.mostrarPanel?'<p class="panel-extra"><b>Próximamente</b> '+explica("Panel de autogestión")+', todavía no disponible.</p>':'')+(p.regalo?'<p class="regalo"><b>Regalo</b> '+esc(p.regalo)+'</p>':(p.todoIncluido?'<p class="regalo"><b>Incluido</b> Todo viene incluido, sin extras.</p>':''))+'<dl class="limites">'+(p.limites||[["Rondas de revisión",rondas(s,p)+" rondas"],["Entrega",p.plazo]]).map(function(l){return '<div><dt>'+esc(l[0])+'</dt><dd>'+esc(l[1])+'</dd></div>'}).join("")+'</dl>'+(p.noIncluye&&p.noIncluye.length?'<div class="no"><p>No incluye</p><ul>'+p.noIncluye.map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+'</ul></div>':'')+precio(p.precio,p.unidad,p.primerMes)+'<a class="boton" href="contacto.html?servicio='+s.id+'&plan='+encodeURIComponent(p.nombre)+'">Elegir este plan'+flecha()+'</a></div>'}).join("")+'</div>'}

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
function nodeSvg(c){return '<svg class="node '+(c||"")+'" viewBox="0 0 140 130" aria-hidden="true" focusable="false">'+
  '<g class="brazo izq"><path d="M40 82C26 84 16 76 13 62"/><circle cx="13" cy="58" r="7" class="punta p-lila"/></g>'+
  '<g class="brazo der"><path d="M100 80C114 78 122 66 122 52"/><circle cx="122" cy="48" r="7" class="punta p-menta"/><rect class="trapo" x="110" y="30" width="26" height="20" rx="7"/></g>'+
  '<path class="antena" d="M60 40V30a10 10 0 0 1 20 0v10"/><circle class="senal" cx="80" cy="22" r="5"/>'+
  '<circle class="cuerpo" cx="70" cy="80" r="40"/>'+
  '<ellipse class="cachete" cx="48" cy="92" rx="6" ry="3.5"/><ellipse class="cachete" cx="92" cy="92" rx="6" ry="3.5"/>'+
  '<g class="ojos"><g class="parpado"><ellipse cx="57" cy="76" rx="5" ry="6.5"/><ellipse cx="83" cy="76" rx="5" ry="6.5"/></g></g>'+
  '<path class="boca" d="M62 94q8 7 16 0"/></svg>'}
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
function hosting(clase){var H=D.hosting;return '<section class="hosting '+(clase||"")+'" data-node="hosting"><h2 class="aparece">'+esc(H.titulo)+'</h2><div class="hosting-lista">'+H.puntos.map(function(x,i){return '<div class="aparece" style="--n:'+i+'"><i aria-hidden="true"></i><h3>'+esc(x[0])+'</h3><p>'+explica(x[1])+'</p></div>'}).join("")+'</div>'+(H.nota?'<div class="hosting-nota aparece"><h3>'+esc(H.nota[0])+'</h3><p>'+explica(H.nota[1])+'</p></div>':'')+(H.rubros?'<div class="subdominio aparece"><small>Tu página sale online en</small><p><span class="sr">tunegocio.nodenda.shop</span><span aria-hidden="true"><b class="maquina">'+esc(H.rubros[0])+'</b><i class="cursor"></i>.nodenda.shop</span></p></div>':'')+'</section>'}
function cajaNodo(){return '<section class="caja-nodo aparece"><div class="caja-nodo-cara">'+nodeSvg("chico")+'</div><div class="caja-nodo-txt"><h2>Escribile a Nodo</h2><p>Preguntale lo que quieras sobre servicios, precios, plazos o palabras del rubro.</p><form class="caja-nodo-form" data-charla><label class="sr" for="caja-nodo-in">Tu pregunta para Nodo</label><input id="caja-nodo-in" type="text" maxlength="300" autocomplete="off" placeholder="Ej: ¿cuánto sale una tienda?"><button type="submit" class="boton lleno">Preguntar</button></form><div class="chips-nodo">'+["¿Cuánto sale una página?","¿Cuánto tarda?","¿Qué es el hosting?","Quiero vender online"].map(function(q){return '<button type="button" class="chip" data-charla-q="'+esc(q)+'">'+esc(q)+'</button>'}).join("")+'</div></div></section>'}
function botonNode(texto){return '<button class="boton boton-node" type="button" data-abrir-node>'+nodeSvg("mini")+esc(texto||"Preguntale a Nodo")+'</button>'}
function despues(modo){
  var M=D.mantenimiento,verPanel=modo!=="tienda"&&D.mostrarPanel,op=M.opciones.filter(function(o){return (!o.soloPanel||verPanel)&&(!o.soloTienda||modo!=="web")});
  return (verPanel?'<section class="panel" data-node="despues"><div class="aparece"><span class="extra-sello">'+esc(D.panel.extra)+'</span><h2>'+esc(D.panel.titulo)+'</h2><p class="grande">'+esc(D.panel.bajada)+'</p></div><div class="aparece"><ol>'+D.panel.puntos.map(function(x,i){return '<li><small>'+dos(i+1)+'</small>'+esc(x)+'</li>'}).join("")+'</ol><p class="nota">'+esc(D.panel.nota)+'</p></div></section>':'')+
  '<section class="bloque despues" data-node="despues"><h2 class="aparece">'+esc(M.titulo)+'</h2><p class="grande aparece">'+esc(M.bajada)+'</p><div class="opciones">'+op.map(function(o,i){return '<div class="opcion aparece" style="--n:'+i+'"><h3>'+esc(o.titulo)+'</h3><p>'+esc(o.texto)+'</p><strong>'+esc(D.precios[o.precio]||o.precio)+'</strong></div>'}).join("")+'</div></section>';
}

if(pagina==="inicio"){
  var P=D.portada,celu=window.innerWidth<900;
  h+='<section class="portada" id="inicio" data-node="hola"><div class="texto"><p class="etiqueta sube"><i aria-hidden="true"></i>'+esc(P.etiqueta||"")+'</p><h1>'+lineas(window.innerWidth>=900?P.tituloAncho:P.titulo)+'</h1><p class="sube bajada">'+esc(P.bajada).replace(/explotar/i,function(w){return '<button type="button" class="explota" data-explota aria-label="Explotar: tocá y mirá las manchas">'+w+'</button>'})+'</p><div class="botones sube"><a class="boton lleno" href="contacto.html">'+esc(P.boton1)+flecha()+'</a><a class="boton" href="#elegir">'+esc(P.boton2)+flecha("↓")+'</a></div><p class="sube pista-node">¿No sabés cuál te conviene? <button type="button" class="enlace" data-abrir-node>Preguntale a Nodo</button></p>'+(P.datos?'<ul class="datos-portada sube">'+P.datos.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul>':'')+'</div><div class="vitrina" aria-label="Piezas de muestra">'+P.vitrina.slice(0,3).map(function(n){return '<figure><img src="'+src(n)+'" alt="" class="on"></figure>'}).join("")+manchas()+'<div class="node-hola" aria-hidden="true"><p class="globo">'+esc(D.node.hola)+'</p>'+nodeSvg("saluda")+'</div></div></section>';
  var F=[["web",4,10,30,.9,-3],["lanzamiento/historia",56,4,17,1.7,4],["catalogo",72,46,22,1.2,-2],["tienda",30,58,24,.6,2],["redes",8,62,18,1.5,-5],["branding",46,30,16,2.1,3],["lanzamiento/publicacion",84,8,13,1.9,-4]];
  if(celu){
    var FC=[["web",2,1,33,.8,-4],["lanzamiento/historia",39,6,22,1.4,4],["catalogo",67,0,30,1.1,-3],["tienda",5,73,28,1.2,3],["redes",38,79,24,.7,-5],["branding",68,71,28,1.6,4]],PZ=D.flotantes.split(" + ");
    h+='<section class="flota flota-celu" aria-label="'+esc(D.flotantes)+'"><div class="escena"><p class="palabra">'+PZ.map(function(w,i){return '<span class="fl"><span>'+esc(w)+(i<PZ.length-1?' <i>+</i>':'')+'</span></span>'}).join("")+'</p>'+FC.map(function(f,i){return '<figure style="left:'+f[1]+'%;top:'+f[2]+'%;--w:'+f[3]+';--v:'+f[4]+';--r:'+f[5]+'deg;--n:'+i+'"><img src="'+src(f[0])+'" alt="" loading="lazy"></figure>'}).join("")+'</div></section>';
  }else h+='<section class="flota" aria-label="'+esc(D.flotantes)+'"><div class="escena"><p class="palabra">'+esc(D.flotantes)+'</p>'+F.map(function(f,i){return '<figure style="left:'+f[1]+'%;top:'+f[2]+'%;--w:'+f[3]+';--v:'+f[4]+';--r:'+f[5]+'deg;z-index:'+(i%2?1:3)+'"><img src="'+src(f[0])+'" alt="" loading="lazy"></figure>'}).join("")+'</div></section>';
  h+='<div class="cinta" aria-hidden="true"><div>'+[0,1].map(function(){var pr=hayPromo()?textoPromo():null;return (pr?[pr]:[]).concat(D.cinta).map(function(t){return '<span'+(t===pr?' class="cinta-promo"':'')+'>'+esc(t)+'</span><i></i>'}).join("")}).join("")+'</div></div>';
  var pantallas=['<svg viewBox="0 0 40 64"><rect x="2" y="2" width="36" height="60" rx="8"/><path d="M15 8h10"/></svg>','<svg viewBox="0 0 80 54"><rect x="10" y="2" width="60" height="40" rx="4"/><path d="M2 50h76"/></svg>','<svg viewBox="0 0 56 70"><rect x="2" y="2" width="52" height="66" rx="7"/><circle cx="28" cy="61" r="2"/></svg>','<svg viewBox="0 0 60 48"><path d="M6 4h48a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H24l-12 10V36H6a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z"/></svg>','<svg viewBox="0 0 50 50"><path d="M25 44s-18-10-18-23a10 10 0 0 1 18-6 10 10 0 0 1 18 6c0 13-18 23-18 23z"/></svg>','<svg viewBox="0 0 64 64"><rect x="2" y="2" width="60" height="60" rx="14"/><circle cx="32" cy="32" r="13"/><circle cx="48" cy="16" r="2.5"/></svg>'];
  h+='<section class="curva"><div class="pantallas" aria-hidden="true">'+pantallas.map(function(s,i){return '<i style="--i:'+i+'">'+s+'</i>'}).join("")+'</div><div class="node-asoma aparece" aria-hidden="true">'+nodeSvg()+'</div><h2 class="cae">'+esc(D.intro.titulo).split(" ").map(function(w,i){return '<span style="--i:'+i+'">'+w+'</span>'}).join(" ")+'</h2><p class="aparece">'+esc(D.intro.texto)+'</p></section>';
  var E=D.elegir,pres=E.opciones.map(function(o){return D.servicios.filter(function(x){return x.nombre===o.servicio})[0]}).filter(Boolean);
  h+='<div class="elegir-titulo" id="elegir"><h2>'+esc(E.titulo)+' ↓</h2></div>';
  h+='<section class="servicios" id="servicios" data-node="servicios">'+pres.map(function(s,i){var o=E.opciones[i]||{};return '<article class="servicio n-'+s.id+'"><a class="foto" href="'+s.pagina+'" tabindex="-1" aria-hidden="true"><img src="'+src(o.img||s.img)+'" alt="" loading="lazy"></a><div><p class="para"><small>'+dos(i+1)+'</small>'+esc(o.frase||"")+'</p><h3>'+esc(s.nombre)+'</h3><p class="que">'+esc(s.frase)+'</p><h4>Qué hacemos</h4><ul class="tildes">'+s.incluye.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul><a class="enlace" href="'+s.pagina+'">Ver servicio y planes'+flecha()+'</a></div></article>'}).join("")+'</section>';
  h+=hosting();
  /* en el celular las reseñas van más abajo, después de las piezas de lanzamiento */
  if(!celu)h+=resenas();
  var huecos={a:"frase/web",b:"frase/celular",c:"frase/redes"};
  if(celu&&D.fraseCelu)h+='<section class="frase frase-celu" aria-label="'+esc(D.fraseCelu.map(function(b){return b.texto}).join(" "))+'">'+D.fraseCelu.map(function(b,i){return '<div class="fb '+(i%2?"izq":"der")+'"><p class="ft" aria-hidden="true">'+b.texto.split(" ").map(function(w){return '<span class="p">'+esc(w)+'</span>'}).join(" ")+'</p><figure aria-hidden="true"><img src="'+src(b.img)+'" alt="" loading="lazy"></figure></div>'}).join("")+'</section>';
  else h+='<section class="frase"><div class="escena"><p>'+D.frase.split(" ").map(function(w){var m=w.match(/^\{(\w)\}$/);return m?'<span class="p on hueco" aria-hidden="true" style="--a:1.5em"><img src="'+src(huecos[m[1]])+'" alt=""></span>':'<span class="p on">'+esc(w)+'</span>'}).join(" ")+'</p></div></section>';
  var L=D.lanzamiento;
  h+='<section class="carrusel"><h2>'+esc(L.titulo)+'</h2><div class="pista" tabindex="0" aria-label="Piezas de lanzamiento, muestras">'+L.piezas.map(function(p){return '<figure><div class="pieza">'+(p.video?videoMuestra(p.video,"Video de muestra: "+p.nombre):'<img src="'+src(p.img)+'" alt="Muestra: '+esc(p.nombre)+'" loading="lazy">')+'</div><figcaption>'+esc(p.nombre)+(p.texto?'<small>'+esc(p.texto)+'</small>':'')+'</figcaption></figure>'}).join("")+'</div><div class="mandos"><button class="flecha" type="button" data-mover="-1" aria-label="Anterior">←</button><div class="riel"><i></i></div><button class="flecha" type="button" data-mover="1" aria-label="Siguiente">→</button></div></section>';
  if(celu)h+=resenas();
  h+='<section class="proceso" data-node="proceso"><h2>Cómo trabajamos</h2><p class="grande proceso-bajada">Cinco pasos, con fechas y precios claros desde el principio.</p>'+listaPasos()+'<a class="enlace" href="como-trabajamos.html">Ver cada paso'+flecha()+'</a></section>';
  var T=["web","catalogo","tienda","redes","branding","banner","lanzamiento/historia","lanzamiento/publicacion","lanzamiento/carrusel","frase/web","frase/celular","lanzamiento/identidad"];
  h+='<section class="anillo" data-node="ayuda"><div class="escena"><div class="teatro" aria-hidden="true"><div class="tambor">'+T.map(function(n,i){return '<img src="'+src(n)+'" alt="" loading="lazy" style="--i:'+i+'">'}).join("")+'</div></div><h2>'+esc(D.cierre.titulo)+'</h2><a class="boton lleno" href="contacto.html">'+esc(D.cierre.boton)+flecha()+'</a></div></section>';
}else if(pagina==="servicios"){
  h+=cabecera("Servicios","Elegí el que necesitás. Cada uno tiene su página, con lo que incluye y sus planes.");
  h+='<section class="indice">'+D.servicios.map(function(s,i){return '<a class="fila aparece" href="'+s.pagina+'"><img src="'+src(s.img)+'" alt=""><div><h2>'+esc(s.nombre)+'</h2><p>'+esc(s.frase)+'</p></div><span aria-hidden="true">→</span></a>'}).join("")+'<div class="ayuda-node"><p>'+esc(D.asistente.titulo)+'</p>'+botonNode()+'</div></section>'+hosting();
}else if(servicio(pagina)){
  var s=servicio(pagina),G=(D.paginas||{})[s.id]||{},web=s.id==="web"||s.id==="catalogo"||s.id==="tienda";
  var frase=G.frase||[s.nombre],numeros=s.planes.filter(function(p){return typeof D.precios[p.precio]==="number"}),baja=numeros.sort(function(a,b){return D.precios[a.precio]-D.precios[b.precio]})[0];
  var hablar=wa(G.wa||("Hola, quiero info sobre "+s.nombre+"."));
  function gota(f,c){return '<svg class="gota '+c+'" viewBox="0 0 100 100" aria-hidden="true"><path d="'+MANCHAS[f]+'"/><circle cx="'+(f%2?78:24)+'" cy="'+(f%2?24:80)+'" r="6"/></svg>'}
  /* 1. portada en el color del servicio */
  h+='<section class="tapa tapa-servicio c-'+s.id+'"><div class="tapa-texto"><p class="rotulo sube"><i aria-hidden="true"></i>'+esc(s.nombre)+'</p><h1>'+lineas(frase)+'</h1><p class="sube bajada">'+esc(G.bajada||s.frase)+'</p>'+(baja?'<p class="desde sube">Desde <b>'+pesos(D.precios[baja.precio])+'</b>'+(baja.unidad?' '+esc(baja.unidad):'')+'</p>':'')+'<div class="botones sube"><a class="boton lleno" href="'+hablar+'" target="_blank" rel="noopener">'+iconoWa+esc(G.boton||"Consultar")+flecha()+'</a><a class="boton" href="#planes">Ver planes'+flecha("↓")+'</a></div></div><div class="tapa-arte">'+gota(0,"g1")+gota(3,"g2")+'<div class="imagen"><img src="'+src(s.img)+'" alt="Muestra de '+esc(s.nombre.toLowerCase())+'"></div>'+
    (G.burbuja?'<div class="burbuja-pedido" aria-label="Ejemplo de pedido por WhatsApp"><small>'+esc(G.burbuja.titulo)+'</small><p>'+G.burbuja.lineas.map(function(l,i){return '<span style="--i:'+i+'">'+esc(l)+'</span>'}).join("")+'</p></div>':'')+'</div></section>';
  /* 2. para qué te sirve */
  if(G.sirve)h+='<section class="bloque sirve c-'+s.id+'"><div class="sirve-cabeza"><h2 class="aparece">Para qué te sirve</h2><p class="grande aparece">'+esc(s.paraQuien)+'</p></div><div class="sirve-lista">'+G.sirve.map(function(x,i){return '<article class="sirve-item aparece" style="--n:'+i+'"><span class="sirve-num">'+dos(i+1)+'</span><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></article>'}).join("")+'</div></section>';
  else h+='<section class="bloque dos"><h2 class="aparece">Para quién es</h2><div class="aparece"><p class="grande">'+esc(s.paraQuien)+'</p><ul class="etiquetas">'+s.incluye.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ul></div></section>';
  if(s.video)h+='<figure class="cine"><video src="video/'+s.video+'.mp4" poster="video/'+s.video+'.jpg" muted loop playsinline preload="none" aria-label="Video de muestra"></video><figcaption>Video de muestra</figcaption></figure>';
  h+='<section class="muestras" aria-label="Piezas de muestra">'+s.muestras.map(function(n,i){var v=n==="video"?"web":(n.indexOf("v:")===0?n.slice(2):null);return '<div class="muestra aparece" style="--n:'+i+'">'+(v?videoMuestra(v,"Video de muestra de "+s.nombre.toLowerCase()):'<img src="'+src(n)+'" alt="Pieza de muestra de '+esc(s.nombre.toLowerCase())+'" loading="lazy">')+'</div>'}).join("")+'</section>';
  /* 3. ¿qué necesitás? cada fila lleva a su plan o a otro servicio */
  if(G.necesitas)h+='<section class="bloque necesitas c-'+s.id+'"><h2 class="aparece">¿Qué necesitás?</h2><p class="grande aparece">Elegí lo que más se parece a tu caso y te mostramos el plan.</p><div class="necesito-lista">'+G.necesitas.map(function(x,i){
      var otro=servicio(x[1]),plan=s.planes.filter(function(p){return p.nombre===x[1]})[0],href,va;
      if(plan){href="#plan-"+slug(plan.nombre);va=x[2]||("Plan "+plan.nombre)}
      else if(otro){href=otro.pagina;va=x[2]||("Mirá "+otro.nombre)}
      else{href=wa("Hola, necesito un cambio suelto en mi web.");va=x[2]||"Escribinos"}
      return '<a class="necesito aparece" style="--n:'+i+'" href="'+href+'"'+(plan?' data-plan="plan-'+slug(plan.nombre)+'"':(otro?'':' target="_blank" rel="noopener"'))+'><span class="necesito-que">'+esc(x[0])+'</span><span class="necesito-va">'+esc(va)+flecha(plan?"↓":"→")+'</span></a>'}).join("")+
    '<a class="necesito necesito-duda aparece" href="'+hablar+'" target="_blank" rel="noopener"><span class="necesito-que">¿Todavía no lo sabés?</span><span class="necesito-va">Escribinos y te ayudamos a elegir'+flecha()+'</span></a></div>'+(G.notaNecesitas?'<p class="necesito-nota aparece"><b>'+esc(G.notaNecesitas[0])+'</b> '+esc(G.notaNecesitas[1])+'</p>':'')+'</section>';
  /* 4. planes */
  h+='<section class="bloque" id="planes" data-node="planes"><h2 class="aparece">Planes</h2><p class="grande aparece">De lo más simple a lo más completo. Cada plan dice cuánto incluye, qué no incluye y '+(s.sinRondas?'cuánto cuesta por mes.':'en cuánto tiempo lo entregamos.')+'</p>'+(hayPromo()&&conPrecio(s)?'<p class="promo-aviso aparece"><i aria-hidden="true"></i>'+esc(textoPromo())+' en los planes de este servicio.</p>':'')+planes(s)+'<p class="nota">'+(s.notaPlanes?esc(s.notaPlanes):'Precios en pesos argentinos. Las rondas de revisión suben con el plan: '+D.rondas.join(", ").replace(/, (\d+)$/," y $1")+'. Los cambios extra se cotizan aparte.')+'</p><div class="ayuda-node aparece"><p>'+esc(D.asistente.titulo)+'</p>'+botonNode()+'</div></section>';
  /* 5. cómo trabajamos, con la línea que avanza al bajar */
  var PS=G.pasos||s.pasos;
  if(PS)h+='<section class="proceso proceso-servicio c-'+s.id+'" data-node="proceso"><h2>'+esc(G.tituloPasos||"Cómo trabajamos")+'</h2><ol>'+PS.map(function(p,i){return '<li><small>'+dos(i+1)+'</small><div>'+esc(p[0])+'<p>'+esc(p[1])+'</p></div></li>'}).join("")+'</ol></section>';
  /* 6. de qué nos encargamos y qué no incluye */
  if(G.encargamos)h+='<section class="bloque alcance c-'+s.id+'"><div class="alcance-si aparece"><h2>De esto nos encargamos</h2><ul>'+G.encargamos.map(function(x,i){return '<li style="--n:'+i+'">'+explica(x)+'</li>'}).join("")+'</ul></div><div class="alcance-no aparece" style="--n:1"><h2>Qué no incluye</h2><ul>'+G.noIncluye.map(function(x){return '<li>'+explica(x)+'</li>'}).join("")+'</ul>'+(s.nota?'<p class="nota">'+esc(s.nota)+'</p>':'')+'</div></section>';
  if(s.id==="web"||s.id==="catalogo")h+=hosting("chica");
  if(web&&servicio("mantenimiento"))h+='<section class="sigue aparece"><div><small>Después de la entrega</small><h2>¿Y si después hay que cambiar algo?</h2><p>Lo cotizamos como cambio suelto, o lo resolvés con el plan mensual de Mantenimiento, '+esc(D.precios.mantenimientoMensual).toLowerCase()+'.</p></div><a class="boton" href="'+servicio("mantenimiento").pagina+'">Ver Mantenimiento'+flecha()+'</a></section>';
  /* 7. preguntas de este servicio */
  if(G.preguntas)h+='<section class="preguntas preguntas-servicio" data-node="ayuda"><h2 class="aparece">Preguntas sobre '+esc(s.nombre.toLowerCase())+'</h2>'+G.preguntas.map(function(q){return '<details><summary>'+esc(q[0])+'</summary><p>'+explica(q[1])+'</p></details>'}).join("")+'</section>';
  /* 8. cierre en el color del servicio */
  if(G.cierre)h+='<section class="cierre-servicio c-'+s.id+'">'+gota(1,"g3")+gota(2,"g4")+'<h2 class="aparece">'+G.cierre.map(function(l){return '<span>'+esc(l)+'</span>'}).join(" ")+'</h2><div class="botones aparece" style="--n:1"><a class="boton lleno" href="'+hablar+'" target="_blank" rel="noopener">'+iconoWa+esc(G.boton||"Escribinos")+flecha()+'</a><a class="boton" href="#planes">Ver los planes'+flecha("↑")+'</a></div></section>';
  h+='<section class="bloque otros"><h2 class="aparece">Otros servicios</h2><nav>'+D.servicios.filter(function(x){return x.id!==s.id}).map(function(x){return '<a href="'+x.pagina+'">'+esc(x.nombre)+flecha()+'</a>'}).join("")+'</nav></section>';
}else if(pagina==="proceso"){
  h+=cabecera("Cómo trabajamos","Cinco pasos, con fechas y precios claros desde el principio.");
  h+='<section class="proceso" data-node="proceso">'+listaPasos()+'</section>'+despues("todo");
}else if(pagina==="404"){
  h+='<section class="perdido" data-node="perdido"><div class="node-grande">'+nodeSvg("saluda")+'</div><h1>'+lineas(["Esta página","no existe."])+'</h1><p class="sube">'+esc(D.node.perdido)+'</p><div class="botones sube"><a class="boton lleno" href="index.html">Ir al inicio'+flecha()+'</a><a class="boton" href="servicios.html">Ver servicios'+flecha()+'</a></div></section>';
}else if(pagina==="preguntas"){
  h+=cabecera("Preguntas","Lo que conviene saber antes de empezar.")+cajaNodo()+'<section class="preguntas">'+preguntas()+'</section>';
}else if(pagina==="privacidad"||pagina==="terminos"){
  var LG=D.legales[pagina],LD=D.legales.datos,rell=function(x){return esc(x.replace(/\{(\w+)\}/g,function(m,k){return k==="email"?D.contacto.email:k==="telefono"?telVisible():(LD[k]||m)}))};
  h+=cabecera(LG.titulo,LG.bajada)+'<section class="legales">'+LG.secciones.map(function(s){return '<h2>'+esc(s[0])+'</h2><p>'+rell(s[1])+'</p>'}).join("")+'</section>';
}else if(pagina==="contacto"){
  h+=cabecera("Contanos qué estás construyendo.",D.ayuda);
  h+='<section class="formulario"><form novalidate><label>Tu nombre<input name="nombre" autocomplete="name" required></label><label>Qué necesitás<select name="servicio">'+D.servicios.map(function(s){return '<option value="'+s.id+'">'+esc(s.nombre)+'</option>'}).join("")+'<option value="">No lo sé todavía</option></select></label><label>Contanos un poco<textarea name="mensaje" rows="4" required></textarea></label><button class="boton lleno" type="submit">Enviar consulta'+flecha()+'</button><p class="aviso" role="status"></p></form><div class="directo" data-node="contacto"><p>O escribinos directo</p><a class="boton lleno" href="'+wa("Hola, vengo de la web de Studio Nodenda.")+'" target="_blank" rel="noopener">'+iconoWa+' WhatsApp'+flecha("↗")+'</a><a class="boton" href="mailto:'+esc(D.contacto.email)+'" target="_blank" rel="noopener">'+esc(D.contacto.email)+'</a></div></section>';
}
h+='<footer class="pie">'+(pagina==="contacto"?'':'<div class="llamado"><h2>¿Empezamos?</h2><a class="boton" href="contacto.html">Contanos qué necesitás'+flecha()+'</a></div>')+'<nav aria-label="Secciones"><div>'+D.servicios.map(function(s){return '<a href="'+s.pagina+'">'+esc(s.nombre)+'</a>'}).join("")+'</div><div><a href="index.html">Inicio</a><a href="como-trabajamos.html">Cómo trabajamos</a><a href="preguntas.html">Preguntas</a><a href="contacto.html">Contacto</a><a href="'+wa()+'" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:'+esc(D.contacto.email)+'" target="_blank" rel="noopener">'+esc(D.contacto.email)+'</a><a href="https://www.instagram.com/'+esc(D.contacto.instagram)+'/" target="_blank" rel="noopener">Instagram @'+esc(D.contacto.instagram)+'</a></div></nav><div class="gigante">'+logo+'</div><div class="legal"><span>© '+new Date().getFullYear()+' Studio Nodenda. Todos los derechos reservados. Prohibida la copia o reproducción total o parcial del diseño y el contenido de este sitio sin autorización.</span><span class="legal-links"><a href="privacidad.html">Política de privacidad</a><a href="terminos.html">Términos y condiciones</a></span></div></footer>';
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
compa.innerHTML='<p class="globo" aria-hidden="true"></p><button class="compa-node" type="button" data-abrir-node aria-label="Preguntale a Nodo qué plan te conviene">'+nodeSvg("chico")+'</button><a class="compa-wa" href="'+wa("Hola, vengo de la web de Studio Nodenda.")+'" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp (se abre en otra pestaña)">'+iconoWa+'<span>Escribinos</span></a>';
document.body.appendChild(compa);
var globo=uno(".globo",compa),tGlobo=0,dicho="";
function decir(clave,fijo){
  var t=D.node[clave];if(!t||t===dicho&&!fijo)return;dicho=t;
  globo.textContent=t;compa.classList.add("habla");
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
  cuerpo.innerHTML='<p class="asis-cuenta">Hola, soy Nodo</p><h3 tabindex="-1">¿En qué te ayudo?</h3><div class="asis-opciones"><button type="button" class="asis-op asis-elegir">Ayudame a elegir un plan</button><button type="button" class="asis-op asis-glos">¿Qué significa…? Te explico las palabras del rubro</button></div><p class="asis-cuenta">O escribime abajo lo que necesitás.</p>';
  uno(".asis-op",cuerpo).focus();
}
/* ---- Nodo también charla: entiende lo que escribís por palabras clave (sin IA ni costos) ---- */
var charla=[];
function normal(t){return String(t||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9ñ ]/g," ").replace(/\s+/g," ").trim()}
function tiene(t,lista){return lista.some(function(w){return (" "+t+" ").indexOf(" "+w)>=0})}
var CLAVES={
  web:["pagina","web","sitio","landing","portfolio","portafolio","presentar"],
  catalogo:["catalogo","pedido","pedidos","menu","carta","productos por whatsapp"],
  tienda:["tienda","tiendanube","shopify","ecommerce","e commerce","vender online","cobrar","tarjeta","carrito","mercado pago"],
  redes:["redes","instagram","contenido","publicacion","posteo","post","historia","historias","reel","reels","carrusel","tiktok","facebook","influencer"],
  branding:["marca","logo","branding","identidad","colores","tipografia","isologo"],
  mantenimiento:["mantenimiento","mantener","actualizar","actualizacion","cambio de precio","cambiar precios","banner de temporada"]
};
function precioCorto(p){var v=D.precios[p.precio];if(typeof v!=="number")return esc(v);var u=p.unidad?" "+p.unidad:"";if(!entra(p.precio))return pesos(v)+u;var d=Math.round(v*(1-D.promo.descuento/100)/1000)*1000;return pesos(d)+(p.primerMes?" el primer mes (después "+pesos(v)+u+")":u)+" con el "+D.promo.descuento+"% off"}
function respServicio(sv,conPrecios){
  return '<p><b>'+esc(sv.nombre)+'.</b> '+esc(sv.frase)+'</p>'+(conPrecios?'<ul>'+sv.planes.map(function(p){return '<li><b>'+esc(p.nombre)+':</b> '+precioCorto(p)+'. '+esc(p.tope||p.para)+'</li>'}).join("")+'</ul>':'<p>Tiene '+sv.planes.length+' planes. Si querés te paso los precios.</p>')+
    '<div class="chat-botones"><a class="chip" href="'+sv.pagina+'#planes">Ver planes</a><button type="button" class="chip asis-elegir">Ayudame a elegir</button></div>';
}
function entender(texto){
  var t=normal(texto),svs=[];
  Object.keys(CLAVES).forEach(function(k){if(tiene(t,CLAVES[k]))svs.push(servicio(k))});
  var plata=tiene(t,["precio","precios","cuesta","cuestan","cuanto sale","sale","valor","cobran","costo","presupuesto","tarifa"]);
  if(/^(hola|buenas|buen dia|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(t)&&t.split(" ").length<=4)return '<p>¡Hola! Contame qué necesitás para tu negocio: una página, un catálogo, una tienda, contenido para redes o tu marca. También te explico cualquier palabra del rubro.</p>';
  if(tiene(t,["gracias","genial","perfecto","buenisimo","joya"]))return '<p>¡De nada! Si querés seguir, escribime o hablá directo con el estudio por WhatsApp.</p>'+botonesContacto(texto);
  if(tiene(t,["whatsapp","hablar","contacto","contactar","persona","humano","llamar","telefono","mail","correo","email"]))return '<p>Hablá directo con el estudio, te responde una persona:</p>'+botonesContacto(texto);
  if(tiene(t,["descuento","promo","promocion","oferta","off","combo"]))return hayPromo()?'<p>Ahora hay '+esc(textoPromo())+': se aplica a los planes de cada servicio. En los packs de contenido el descuento vale solo el primer mes.</p>':'<p>El único descuento es el de los combos: si contratás dos servicios juntos, tenés un 30% menos sobre la suma de los planes. En contenido para redes vale solo el primer mes.</p>';
  var G=AS.glosario||[],g=null;G.forEach(function(x){if(g)return;var ws=(x.buscar||[x.termino]).map(normal);if(tiene(t,ws)&&(tiene(t,["que es","que significa","significa","que quiere decir","explica","explicame"])||t.split(" ").length<=3))g=x});
  if(g)return '<p><b>'+esc(g.termino)+':</b> '+esc(g.texto)+'</p>';
  if(svs.length===1)return respServicio(svs[0],plata);
  if(svs.length>1)return '<p>Puedo ayudarte con varias cosas a la vez:</p>'+svs.map(function(s){return respServicio(s,plata)}).join("");
  if(plata)return '<p>Los precios dependen del servicio. Estos son los planes más chicos:</p><ul>'+D.servicios.map(function(s){return '<li><b>'+esc(s.nombre)+':</b> desde '+precioCorto(s.planes[0])+'</li>'}).join("")+'</ul><p>Decime cuál te interesa y te paso todos sus planes.</p>';
  var mejor=null,pts=0,ws=t.split(" ").filter(function(w){return w.length>3});
  D.preguntas.forEach(function(q){var qt=normal(q[0]+" "+q[1]),n=0;ws.forEach(function(w){if(qt.indexOf(w.slice(0,5))>=0)n++});if(n>pts){pts=n;mejor=q}});
  var claves={tarda:2,demora:2,plazo:2,dias:2,cuando:1,pago:2,pagar:2,cuotas:2,anticipo:2,hosting:2,dominio:2,cambios:2,revision:2,suscripcion:2};
  if(mejor&&(pts>=2||ws.some(function(w){return claves[w]})))return '<p><b>'+esc(mejor[0])+'</b> '+explica(mejor[1])+'</p>';
  return '<p>Mmm, eso no lo entendí del todo. Puedo contarte sobre páginas web, catálogos, tiendas, contenido para redes, branding, precios, plazos, hosting o dominio. También podés hablar con el estudio.</p><div class="chat-botones"><button type="button" class="chip asis-elegir">Ayudame a elegir un plan</button><button type="button" class="chip asis-glos">Palabras del rubro</button></div>'+botonesContacto(texto);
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
    '<div class="asis-acciones"><button type="button" class="boton asis-elegir">Ayudame a elegir un plan</button><button type="button" class="enlace asis-inicio">← Volver</button></div>';
  uno("h3",cuerpo).focus();
}
function recomendar(r){var sv=servicio(r.que),i=Math.round(((r.tamano||0)+(r.presupuesto||0))/2);if(r.apuro==="ya")i--;i=Math.max(0,Math.min(sv.planes.length-1,i));return {s:sv,p:sv.planes[i]}}
function resultado(){
  var r=recomendar(resp),sv=r.s,p=r.p,notas=[];
  if(sv.id==="tienda")notas.push(resp.plataforma==="si"?AS.notas.plataformaSi:AS.notas.plataformaNo);
  if(sv.id==="web"||sv.id==="catalogo")notas.push(D.hosting.puntos[0][1]+" "+D.hosting.puntos[1][1]);
  if(resp.apuro==="ya")notas.push(AS.notas.apuro);
  var msg="Hola, Nodo me recomendó el plan "+p.nombre+" de "+sv.nombre+". Quiero más información.";
  cuerpo.innerHTML='<p class="asis-cuenta">Te recomiendo</p><h3 tabindex="-1">'+esc(sv.nombre)+': plan '+esc(p.nombre)+'</h3><p>'+esc(p.para)+' '+esc(sv.paraQuien)+'</p>'+(p.tope?'<p class="tope">'+esc(p.tope)+'</p>':'')+
    '<h4>Qué incluye</h4>'+items(p.incluye.concat(p.panel==="incluido"&&D.mostrarPanel?["Panel de autogestión: próximamente, todavía no disponible"]:[]))+(p.letraChica?'<p class="letra-chica">'+explica(p.letraChica)+'</p>':'')+(p.panel==="extra"&&D.mostrarPanel?'<p class="panel-extra"><b>Próximamente</b> '+explica("Panel de autogestión")+', todavía no disponible.</p>':'')+(p.regalo?'<p class="regalo"><b>Regalo</b> '+esc(p.regalo)+'</p>':(p.todoIncluido?'<p class="regalo"><b>Incluido</b> Todo viene incluido, sin extras.</p>':''))+
    (p.noIncluye?'<h4>No incluye</h4>'+items(p.noIncluye,"no"):'')+'<dl class="limites"><div><dt>Rondas de revisión</dt><dd>'+rondas(sv,p)+' rondas</dd></div><div><dt>Entrega</dt><dd>'+esc(p.plazo)+'</dd></div></dl>'+precio(p.precio,p.unidad,p.primerMes)+
    notas.map(function(n){return '<p class="asis-nota">'+esc(n)+'</p>'}).join("")+'<h4>Próximos pasos</h4><ol>'+AS.pasos.map(function(x){return '<li>'+esc(x)+'</li>'}).join("")+'</ol>'+
    '<div class="asis-acciones"><a class="boton lleno" href="'+wa(msg)+'" target="_blank" rel="noopener">'+iconoWa+' Escribir por WhatsApp</a><a class="boton" href="'+sv.pagina+'#planes">Ver todos los planes</a><button type="button" class="enlace asis-otra">Empezar de nuevo</button></div>';
  uno("h3",cuerpo).focus();
}
cuerpo.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
  if(b.classList.contains("asis-op")&&b.hasAttribute("data-i")){var q=activas()[paso];resp[q.id]=q.opciones[+b.getAttribute("data-i")].v;paso++;mostrarPaso()}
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
  var tm=e.target.closest(".termino");if(tm){e.preventDefault();abrirNode(tm.getAttribute("data-termino"))}});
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
  if(hayPromo())L.push("Promo vigente: "+textoPromo()+". En los packs de contenido vale solo el primer mes.");
  L.push("Rondas de revisión en todos los servicios: "+D.rondas.join(", ")+" según el plan (más simple, medio, más completo).");
  D.servicios.forEach(function(sv){L.push("");L.push("SERVICIO: "+sv.nombre+(sv.paraQuien?" ("+sv.paraQuien+")":""));
    sv.planes.forEach(function(p,i){L.push("- Plan "+p.nombre+": "+precioCorto(p).replace(/<[^>]+>/g,"")+(p.tope?". "+p.tope:"")+(p.plazo?". Plazo: "+p.plazo:"")+". Incluye: "+(p.incluye||[]).join("; ")+(p.regalo?". Regalo: "+p.regalo:"")+(p.noIncluye?". No incluye: "+p.noIncluye.join("; "):""))})});
  L.push("");L.push("PREGUNTAS FRECUENTES:");D.preguntas.forEach(function(q){L.push("- "+q[0]+" "+String(q[1]).replace(/<[^>]+>/g,""))});
  if(D.contacto&&D.contacto.horario)L.push("Horario de atención: "+D.contacto.horario);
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
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){abrir(false);boton.focus()}});

/* celular: las letras grandes ocupan el ancho de lado a lado.
   En la portada cada renglón llena el ancho; en "Diseño + web + contenido" el renglón más largo marca el tamaño de todos. */
function anchoUtil(caja){var cs=getComputedStyle(caja);return caja.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)}
function encajar(caja,cada){
  var ls=todos(":scope>span",caja);if(!ls.length)return;
  var W=anchoUtil(caja)*.97;if(W<50)return;
  ls.forEach(function(l){l.style.fontSize=""});
  var base=parseFloat(getComputedStyle(ls[0]).fontSize),tam=ls.map(function(){return base});
  /* el ancho del texto crece igual que la letra; dos pasadas corrigen el redondeo */
  for(var k=0;k<2;k++){
    var an=ls.map(function(l){return l.firstElementChild.getBoundingClientRect().width||1}),mx=Math.max.apply(null,an);
    tam=tam.map(function(t,i){return t*W/(cada?an[i]:mx)});
    ls.forEach(function(l,i){l.style.fontSize=tam[i].toFixed(2)+"px"});
  }
}
function desencajado(){
  return todos(".portada h1,.flota-celu .palabra").some(function(c){
    var W=anchoUtil(c);return todos(":scope>span",c).some(function(l){var w=l.firstElementChild.getBoundingClientRect().width;return w>W*.995})
  })
}
function encajarTodo(){
  if(innerWidth>=900){todos(".portada h1>span,.flota-celu .palabra>span").forEach(function(l){l.style.fontSize=""});return}
  var t=uno(".portada h1");if(t)encajar(t,true);
  var pz=uno(".flota-celu .palabra");if(pz)encajar(pz,false);
}
if(pagina==="inicio"){
  encajarTodo();
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(encajarTodo);
  if(document.fonts)document.fonts.addEventListener&&document.fonts.addEventListener("loadingdone",encajarTodo);
  addEventListener("load",encajarTodo);
  var relojEnc=null;addEventListener("resize",function(){clearTimeout(relojEnc);relojEnc=setTimeout(encajarTodo,150)});
  /* si la letra cambia después (fuente que llega tarde), se vuelve a ajustar */
  if(window.ResizeObserver){var mirarEnc=new ResizeObserver(function(){if(innerWidth<900&&desencajado())requestAnimationFrame(encajarTodo)});
    todos(".portada h1>span>span,.flota-celu .palabra>span>span").forEach(function(s){mirarEnc.observe(s)})}
  setTimeout(function(){if(innerWidth<900)encajarTodo()},1200);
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

/* subdominio de ejemplo: el rubro se escribe como en una máquina de escribir */
todos(".maquina").forEach(function(el){
  var R=D.hosting.rubros,n=0;if(quieto||!R||R.length<2)return;
  var escribir=function(pal,k){el.textContent=pal.slice(0,k);if(k<pal.length)setTimeout(function(){escribir(pal,k+1)},95);else setTimeout(function(){borrar(pal,pal.length)},1500)};
  var borrar=function(pal,k){el.textContent=pal.slice(0,k);if(k>0)setTimeout(function(){borrar(pal,k-1)},45);else{n=(n+1)%R.length;setTimeout(function(){escribir(R[n],1)},250)}};
  setTimeout(function(){borrar(R[0],R[0].length)},1800);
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

/* formulario */
var form=uno(".formulario form");
if(form){
var q=new URLSearchParams(location.search),qs=q.get("servicio"),qp=q.get("plan");
if(qs&&servicio(qs))form.servicio.value=qs;
if(qp)form.mensaje.value="Me interesa el plan "+qp+(qs&&servicio(qs)?" de "+servicio(qs).nombre:"")+". ";
form.addEventListener("submit",function(e){
  e.preventDefault();
  var f=e.target,av=uno(".aviso",f),c=D.contacto;
  if(!f.nombre.value.trim()||!f.mensaje.value.trim()){av.textContent="Completá tu nombre y contanos un poco.";return}
  var t="Hola, soy "+f.nombre.value.trim()+". Me interesa: "+f.servicio.options[f.servicio.selectedIndex].text+". "+f.mensaje.value.trim();
  if(c.destinoFormulario==="email"&&c.email)location.href="mailto:"+c.email+"?subject="+encodeURIComponent("Consulta desde la web")+"&body="+encodeURIComponent(t);
  else if(c.whatsapp)window.open("https://wa.me/"+c.whatsapp+"?text="+encodeURIComponent(t),"_blank","noopener");
  else av.textContent="Tu consulta todavía no se envió: falta cargar el WhatsApp o el correo del estudio.";
});
}

/* movimiento ligado al desplazamiento */
var barra=uno(".barra");
function progreso(el){var r=el.getBoundingClientRect();return lim(-r.top/(r.height-innerHeight))}
var curva=uno(".curva"),flota=uno(".flota"),palabra=uno(".flota .palabra"),piezas=todos(".flota figure"),serv=todos(".servicio"),frase=uno(".frase"),pal=todos(".frase .p"),pasos=todos(".proceso ol>li"),anillo=uno(".anillo"),tambor=uno(".tambor"),flotaCelu=flota&&flota.classList.contains("flota-celu"),lineasFl=todos(".flota .fl"),bloquesFrase=todos(".frase-celu .fb");
function mover(){
  var vh=innerHeight,p;
  barra.classList.toggle("bajo",scrollY>10);
  if(quieto)return;
  if(pagina!=="inicio"){if(servicio(pagina))pasos.forEach(function(l){l.style.setProperty("--t",lim((vh*.95-l.getBoundingClientRect().top)/(vh*.35)))});return}
  curva.style.setProperty("--radio",(lim(curva.getBoundingClientRect().top/vh)*110)+"px");
  if(flotaCelu){
    var rf=flota.getBoundingClientRect();p=lim((vh-rf.top)/(vh+rf.height));var q=lim(p*1.7);
    lineasFl.forEach(function(l,i){l.style.transform="translateX("+((1-q)*(i%2?-1:1)*innerWidth*.42).toFixed(1)+"px)"});
    piezas.forEach(function(f){var v=+f.style.getPropertyValue("--v");f.style.transform="translateY("+((.5-p)*v*110).toFixed(1)+"px) rotate("+f.style.getPropertyValue("--r")+")"});
  }else{
  p=progreso(flota);
  palabra.style.transform="translateX("+(innerWidth*.55-p*(palabra.offsetWidth+innerWidth*.1))+"px)";
  piezas.forEach(function(f){var v=+f.style.getPropertyValue("--v");f.style.transform="translateY("+((.5-p)*v*vh*(innerWidth<900?.42:.7)).toFixed(1)+"px) rotate("+f.style.getPropertyValue("--r")+")"});
  }
  serv.forEach(function(s,i){
    var r=s.getBoundingClientRect(),img=uno("img",s);
    s.style.top=Math.min(72,vh-s.offsetHeight)+"px";
    img.style.transform="scale("+(1.22-.22*lim((vh-r.top)/vh))+")";
    var sig=serv[i+1],t=sig?lim((vh-sig.getBoundingClientRect().top)/(vh-72)):0;
    s.style.transform="scale("+(1-.07*t)+")";s.style.filter=t?"brightness("+(1-.25*t)+")":"";
  });
  if(bloquesFrase.length){
    bloquesFrase.forEach(function(b){var t=lim((vh-b.getBoundingClientRect().top)/(vh*.75));b.style.setProperty("--t",t.toFixed(3))});
    pal.forEach(function(w){w.classList.toggle("on",w.getBoundingClientRect().top<vh*.8)});
  }else{
  p=progreso(frase);
  pal.forEach(function(w,i){var on=p*1.25*pal.length>i;w.classList.toggle("on",on);if(w.classList.contains("hueco"))w.style.setProperty("--a",on?"1.5em":".2em")});
  }
  pasos.forEach(function(l){l.style.setProperty("--t",lim((vh*.95-l.getBoundingClientRect().top)/(vh*.35)))});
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
})();
