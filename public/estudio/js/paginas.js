/* STUDIO NODENDA · páginas de servicios (Servicios y una por servicio).
   sitio.js arma el resto del sitio y llama a PAGINAS.servicios(H) o PAGINAS.servicio(H, s, G)
   con sus ayudantes en H. El movimiento de estas páginas vive al final de este archivo.
   El scroll está suavizado a propósito: las escenas avanzan despacio y sin saltos. */
(function(){
"use strict";
var D=window.DATOS;

var FOTO_PUERTA={branding:"proyectos/branding-raw",web:"proyectos/web-1",tienda:"proyectos/tienda-compra",redes:"proyectos/redes-2"};
function letras(t,base){return t.split("").map(function(c,i){return '<span class="pg-ch" style="--d:'+(base+i*.07).toFixed(2)+'s">'+(c===" "?"&nbsp;":c)+'</span>'}).join("")}
/* título en líneas con máscara; la última palabra de la última línea va en Fraunces */
function titulo(arr,H,acento){
  return arr.map(function(l,i){
    var t=H.esc(l);
    if(i===arr.length-1&&acento!==false){var p=t.lastIndexOf(" ");t=p>0?t.slice(0,p+1)+'<em>'+t.slice(p+1)+'</em>':'<em>'+t+'</em>'}
    return '<span class="pg-mk"><span style="--d:'+(i*.14).toFixed(2)+'s">'+t+'</span></span>';
  }).join("");
}
function cinta(){var t=D.servicios.map(function(s){return s.nombre});t=t.concat(t);return '<div class="pg-cinta" aria-hidden="true"><div>'+t.concat(t).map(function(x){return '<span>'+x+'</span><i></i>'}).join("")+'</div></div>'}
function chips(arr,H){return '<ul class="pg-chips">'+arr.map(function(x){return '<li>'+H.esc(x)+'</li>'}).join("")+'</ul>'}
function rotulo(t,H){return '<p class="pg-rotulo"><i aria-hidden="true"></i>'+H.esc(t)+'</p>'}

/* ---------- combos: elegí servicios y te dice qué combo es ---------- */
/* rediseño (?nuevo): combos con precio real, sin el armador de flechas (pedido de Ori) */
function combosNuevo(H){
  var C=D.combos,O=D.ofertas||{},NOM={branding:"Identidad visual",web:"Sitio web",tienda:"Tienda online",redes:"Pack de contenido"};
  var entrada=function(id){var L=((O[id]||{}).planes||[]).slice().sort(function(a,b){return a.precio-b.precio});return L[0]};
  return '<section class="pg-combo pg-combo-n" id="combos" data-node="combos">'+
    '<div class="pg-combo-cab">'+rotulo("Combos",H)+'<h2 class="pg-h2">'+titulo(["Armá tu combo.","Todo conversa bajo una misma dirección."],H,false).replace(/<span style="--d:0.14s">/,'<span style="--d:0.14s" class="pg-serif">')+'</h2><p class="pg-bajada pg-rv">'+H.esc(C.bajada)+'</p></div>'+
    '<div class="pg-cn-lista">'+C.lista.map(function(c,i){
      var partes=c.servicios.map(function(id){var p=entrada(id);return p?{id:id,n:NOM[id]||id,plan:p.nombre,precio:p.precio,varios:(O[id].planes.length>1)}:null}).filter(Boolean);
      var total=partes.reduce(function(a,x){return a+x.precio},0);
      return '<article class="pg-cn pg-rv" style="--n:'+i+'"><p class="pg-mono">Combo '+H.dos(i+1)+'</p><h3>'+H.esc(c.nombre)+'</h3><p class="pg-cn-txt">'+H.esc(c.texto)+'</p>'+
        '<ul class="pg-cn-partes">'+partes.map(function(x){return '<li><span>'+H.esc(x.n)+(x.plan!==x.n?'<small>'+H.esc(x.plan)+'</small>':'')+'</span><b>'+(x.varios?'desde ':'')+H.pesos(x.precio)+'</b></li>'}).join("")+'</ul>'+
        '<p class="pg-cn-total"><small>Desde</small><b>'+H.pesos(total)+'</b><small>ARS</small></p>'+
        '<a class="boton lleno" href="'+H.wa("Hola, Nodenda. Quiero el combo "+c.nombre+" (desde "+H.pesos(total)+").")+'" target="_blank" rel="noopener" data-ev="combo_elegido" data-sv="'+H.esc(c.servicios.join("+"))+'">'+H.iconoWa+'Lo quiero'+H.flecha()+'</a></article>'}).join("")+'</div>'+
  '</section>';
}
function combos(H){
  if(document.documentElement.classList.contains("con-nuevo"))return combosNuevo(H);
  var C=D.combos;
  return '<section class="pg-combo" id="combos" data-node="combos">'+
    '<div class="pg-combo-cab">'+rotulo("Combos a medida",H)+'<h2 class="pg-h2">'+titulo(["Armá tu combo.","Todo conversa bajo una misma dirección."],H,false).replace(/<span style="--d:0.14s">/,'<span style="--d:0.14s" class="pg-serif">')+'</h2><p class="pg-bajada pg-rv">'+H.esc(C.bajada)+'</p></div>'+
    '<div class="pg-armador pg-rv"><svg class="pg-hilos" aria-hidden="true"></svg>'+
      '<div class="pg-nodos" role="group" aria-label="Elegí uno o más servicios">'+D.servicios.map(function(s){return '<button type="button" class="pg-nodo n-'+s.id+'" data-servicio="'+s.id+'" aria-pressed="false"><i aria-hidden="true"></i>'+H.esc(s.nombre)+'</button>'}).join("")+'</div>'+
      '<div class="pg-resultado" aria-live="polite"><p class="pg-res-rot">Elegí servicios</p><p class="pg-res-nombre">Tocá uno o más para empezar</p><p class="pg-res-texto">Te decimos qué combo es y lo pedís por WhatsApp con un toque.</p><a class="boton lleno pg-res-boton" href="'+H.wa("Hola, quiero armar un combo de servicios.")+'" target="_blank" rel="noopener">'+H.iconoWa+'Pedir presupuesto'+H.flecha()+'</a></div>'+
    '</div>'+
    '<div class="pg-combo-lista">'+C.lista.map(function(c,i){var col=function(id){for(var k=0;k<D.servicios.length;k++)if(D.servicios[k].id===id)return "var(--"+D.servicios[k].color+")";return "var(--fucsia)"};var cs=c.servicios.map(col);return '<button type="button" class="pg-combo-card pg-rv" style="--n:'+i+';--c1:'+cs[0]+';--c2:'+(cs[1]||cs[0])+'" data-combo="'+c.servicios.join(",")+'"><span class="pg-combo-num" aria-hidden="true">'+H.dos(i+1)+'</span><span class="pg-venn" aria-hidden="true">'+cs.map(function(x,k){return '<i style="--c:'+x+';--k:'+k+';--t:'+cs.length+'"></i>'}).join("")+'</span><small>Combo '+H.dos(i+1)+'</small><strong>'+H.esc(c.nombre)+'</strong><span>'+H.esc(c.texto)+'</span><em>Armar este'+H.flecha()+'</em></button>'}).join("")+'</div>'+
  '</section>';
}

/* ---------- página Servicios ---------- */
function servicios(H){
  var h="";
  var arco='M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z';
  h+='<section class="pg-sv-tapa" data-oscuro data-escena="tapasv">'+
    '<div class="pg-grilla-luz" aria-hidden="true"></div>'+
    '<svg class="pg-iso" viewBox="0 0 100 100" aria-hidden="true"><path d="'+arco+'"/><circle class="pg-iso-punto" cx="80" cy="80" r="13"/><circle class="pg-iso-onda" cx="80" cy="80" r="13"/></svg>'+
    '<div class="pg-sv-sub"><p class="pg-mono">Studio Nodenda · '+D.servicios.length+' servicios</p>'+
    '<h2 class="pg-h2">'+titulo(["Elegí el tuyo,","o combinalos."],H)+'</h2>'+
    '<p class="pg-sube">'+(D.servicios.length===3?'Tres':'Cuatro')+' servicios, cada uno con planes de precio cerrado. Si necesitás algo que no está en los planes, te armamos un presupuesto a medida, válido '+H.esc(D.validez)+'.</p></div>'+
    '<div class="pg-guia" aria-hidden="true"><i></i></div>'+
    '<h1 class="pg-gigante" aria-label="Servicios">'+letras("Servicios",.35)+'</h1>'+
  '</section>';
  /* puertas: al bajar se abre un servicio por vez */
  h+='<section class="pg-puertas" id="puertas" data-escena="puertas" data-oscuro style="--n:'+D.servicios.length+'"><div class="pg-stick">'+
    D.servicios.map(function(s,i){
      return '<article class="pg-puerta n-'+s.id+(i===0?' abierta':'')+'" data-i="'+i+'">'+
        '<div class="pg-puerta-fondo"><img src="img/'+FOTO_PUERTA[s.id]+'.jpg" alt="" loading="lazy" decoding="async"><span class="pg-grilla" aria-hidden="true"></span></div>'+
        '<span class="pg-num">( '+H.esc(s.numero)+' )</span>'+
        '<button type="button" class="pg-vertical" data-abrir="'+i+'">'+H.esc(s.nombre)+'</button>'+
        '<div class="pg-puerta-info"><p class="pg-mono">Servicio '+H.esc(s.numero)+'</p><h2>'+H.esc(s.nombre)+'</h2><p>'+H.esc(s.frase)+'</p>'+chips(s.resumen||[],H)+'<a class="boton pg-claro" href="'+s.pagina+'">Ver el servicio'+H.flecha()+'</a></div>'+
      '</article>';
    }).join("")+
    '<div class="pg-puertas-barra" aria-hidden="true"><i></i></div>'+
  '</div></section>';
  h+=combos(H);
  /* algo distinto: chico, debajo de los combos */
  var O=D.otros;
  h+='<section class="pg-distinto pg-rv"><div><p class="pg-mono">'+H.esc(O.rotulo)+'</p><h2>'+H.esc(O.titulo)+'</h2><p>'+H.esc(O.texto)+'</p></div><div class="pg-distinto-acc"><div class="pg-distinto-cinta" aria-hidden="true"><ul>'+O.ejemplos.concat(O.ejemplos,O.ejemplos,O.ejemplos).map(function(x){return '<li>'+H.esc(x)+'</li>'}).join("")+'</ul></div><ul class="sr">'+O.ejemplos.map(function(x){return '<li>'+H.esc(x)+'</li>'}).join("")+'</ul><a class="boton" href="'+H.wa(O.wa)+'" target="_blank" rel="noopener">'+H.iconoWa+H.esc(O.boton)+H.flecha()+'</a></div></section>';
  h+=cierre(["Elegí por dónde","empezar."],H.wa("Hola, quiero un presupuesto."),"Contanos tu proyecto",H);
  return h;
}

function cierre(lineas,enlace,boton,H,clase){
  return '<section class="pg-cierre '+(clase||"")+'"><h2 class="pg-gigante2">'+titulo(lineas,H)+'</h2><div class="botones pg-rv"><a class="boton lleno" href="'+enlace+'" target="_blank" rel="noopener">'+H.iconoWa+H.esc(boton)+H.flecha()+'</a><a class="boton" href="servicios.html#combos">Ver combos'+H.flecha()+'</a></div>'+cinta()+'</section>';
}

/* ---------- una página por servicio ---------- */
var FOTOS_TAPA={branding:["proyectos/branding-5","proyectos/branding-1"],web:["frase/web","equipos/web"],tienda:["tienda","equipos/tienda"],redes:["redes","proyectos/redes-1"]};
var MUESTRAS={branding:[],web:[],tienda:[],redes:[]};
var COLOR_PANEL=["var(--fucsia)","var(--acero)","var(--electrico)","var(--lila)","var(--verde)"];
/* ---------- planes de cada servicio: precios de D.ofertas, el botón abre el embudo (embudo.js) ---------- */
/* plan sin precio: se consulta por WhatsApp o con el formulario */
function consulta(H,s,O,n){var C=O.consulta;if(!C)return "";
  return '<article class="plan-card plan-consulta pg-rv" style="--n:'+n+'"><h3>'+H.esc(C.nombre)+'</h3><p class="plan-para">'+H.esc(C.para)+'</p>'+
    '<p class="plan-precio plan-a-consultar"><b>A consultar</b></p>'+(O.plazo?'<p class="plan-plazo">Entrega estimada: <b>'+H.esc(O.plazo)+'</b></p>':'')+
    '<ul class="tildes">'+C.incluye.map(function(x){return '<li>'+H.explica(x)+'</li>'}).join("")+'</ul>'+
    '<a class="boton lleno" href="https://wa.me/'+H.esc(D.contacto.whatsapp)+'?text='+encodeURIComponent(C.whatsapp)+'" target="_blank" rel="noopener" data-ev="consulta_whatsapp" data-sv="'+H.esc(s.id)+'">Consultar por WhatsApp <span aria-hidden="true">↗</span></a>'+
    '<a class="enlace plan-form" href="contacto.html?servicio='+H.esc(s.id)+'&amp;plan='+H.esc(C.id)+'#solicitud">Prefiero completar el formulario'+H.flecha()+'</a></article>'}
/* el plan más barato trae 1 ronda de revisión y el más caro, 2 (con un solo plan no se muestra) */
function rondas(O,p){if(O.planes.length<2)return "";var v=O.planes.map(function(x){return x.precio});return p.precio===Math.min.apply(null,v)?"1 ronda de revisión":p.precio===Math.max.apply(null,v)?"2 rondas de revisión":""}
/* rediseño (?nuevo): cada plan dice todo lo que incluye y lo que no; ya no hay tabla aparte de "alcance completo" (pedido de Ori) */
var TODOS_LOS_PLANES={
  redes:["Diseño a medida en alta definición","Videos con títulos dinámicos y subtítulos","Copys listos para subir"],
  tienda:["Portada, banners y fichas de producto","Revisión en celular y computadora antes de publicar"],
  web:["Desarrollo desde cero, con animaciones suaves","Publicación en un subdominio de nodenda.shop o en tu dominio"]};
function planTodo(H,s,p){
  var si=(p.piezas?[]:p.incluye.slice()).concat(TODOS_LOS_PLANES[s.id]||[]);
  var pn=p.noIncluye||[],no=pn.concat((s.noIncluye||[]).filter(function(x){return !(/\$20\.000/.test(x)&&(pn.some(function(y){return /\$20\.000/.test(y)})||!p.incluye.some(function(y){return /productos/i.test(y)})))}));
  return '<p class="plan-sub">Incluye</p><ul class="tildes">'+si.map(function(x){return '<li>'+H.explica(x)+'</li>'}).join("")+'</ul>'+
    (no.length?'<p class="plan-sub">No incluye</p><ul class="cruces">'+no.map(function(x){return '<li>'+H.explica(x)+'</li>'}).join("")+'</ul>':'');
}
function planes(H,s){
  var O=(D.ofertas||{})[s.id];if(!O||!O.planes.length)return "";
  var NV=document.documentElement.classList.contains("con-nuevo");
  var uno=O.planes.length===1;
  return '<section class="pg-planes t-'+s.id+(uno?' pg-planes-uno':'')+'" id="planes" data-node="planes">'+(NV?'<span id="incluye" class="pg-ancla" aria-hidden="true"></span>':'')+'<div class="pg-planes-cab">'+rotulo(uno?"Plan y precio":"Planes y precios",H)+'<h2 class="pg-h2">'+titulo([O.titulo],H)+'</h2></div>'+
    '<div class="pg-planes-lista">'+O.planes.map(function(p,i){
      return '<article class="plan-card'+(p.destacado?' plan-top':'')+' pg-rv" style="--n:'+i+'">'+(p.destacado?'<span class="plan-sello">'+H.esc(p.destacado)+'</span>':'')+
        '<h3>'+H.esc(p.nombre)+'</h3><p class="plan-para">'+H.esc(p.para)+'</p>'+
        (p.piezas?'<ul class="plan-piezas" aria-label="Piezas incluidas">'+p.piezas.map(function(x){return '<li><b>'+x[0]+'</b><span>'+H.esc(x[1])+'</span></li>'}).join("")+'</ul>':'')+
        '<p class="plan-precio"><b>'+H.pesos(p.precio)+'</b><small>ARS</small></p>'+
        (O.plazo?'<p class="plan-plazo">Entrega estimada: <b>'+H.esc(O.plazo)+'</b>'+(rondas(O,p)?' · <b>'+rondas(O,p)+'</b>':'')+'</p>':'')+
        (NV?planTodo(H,s,p):(p.piezas?'':'<ul class="tildes">'+p.incluye.map(function(x){return '<li>'+H.explica(x)+'</li>'}).join("")+'</ul>')+
        (p.noIncluye&&p.noIncluye.length?'<p class="plan-no">No incluye: '+p.noIncluye.map(H.esc).join(", ")+'.</p>':''))+
        '<button type="button" class="boton lleno" data-elegir-plan="'+H.esc(s.id)+':'+H.esc(p.id)+'">Elegir este plan'+H.flecha()+'</button></article>'}).join("")+consulta(H,s,O,O.planes.length)+'</div>'+
    '<p class="pg-nota pg-pago pg-rv"><b>Cómo se paga:</b> por transferencia, '+(s.id==="redes"?'el total por adelantado.':'50% para empezar y 50% cuando el trabajo está terminado.')+'</p>'+(O.nota?'<p class="pg-nota pg-rv">'+H.esc(O.nota)+'</p>':'')+'</section>';
}

/* ---------- portada de cada servicio: escena en 3 capas (fondo, pieza principal, satélites) ---------- */
var ICONO_CARRO='<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.5a2 2 0 0 0 1.9-1.4L21 8H6.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.4" fill="currentColor"/><circle cx="17" cy="20" r="1.4" fill="currentColor"/></svg>';
function tapaArte(s,fotos){
  var capa=function(z,cls,html){return '<div class="ta-capa '+cls+'" data-z="'+z+'">'+html+'</div>'};
  var esc="";
  if(s.id==="branding"){
    esc=capa(8,"ta-fondo",'<svg class="ta-grilla" viewBox="0 0 400 400" preserveAspectRatio="none"><g><line x1="0" y1="100" x2="400" y2="100"/><line x1="0" y1="200" x2="400" y2="200"/><line x1="0" y1="300" x2="400" y2="300"/><line x1="100" y1="0" x2="100" y2="400"/><line x1="200" y1="0" x2="200" y2="400"/><line x1="300" y1="0" x2="300" y2="400"/><circle cx="200" cy="200" r="150"/><circle cx="200" cy="200" r="92"/><line x1="40" y1="40" x2="360" y2="360"/><line x1="360" y1="40" x2="40" y2="360"/></g></svg>')+
      capa(20,"ta-principal",'<figure class="ta-pieza"><img src="img/'+fotos[0]+'.jpg" alt="" decoding="async"></figure>')+
      capa(38,"ta-satelites",'<div class="ta-sat ta-paleta"><i style="--c:#0f231c"></i><i style="--c:#c8e64a"></i><i style="--c:#ff2e7e"></i><i style="--c:#c9bff0"></i><i style="--c:#f4f3ee"></i><small>Paleta · 5 tonos</small></div><div class="ta-sat ta-aa"><b>Aa</b><small>Display<br><em>Acento</em></small></div>');
  }else if(s.id==="web"){
    esc=capa(8,"ta-fondo",'<div class="ta-puntos"></div>')+
      capa(20,"ta-principal",'<div class="ta-ventana"><div class="ta-barra"><i></i><i></i><i></i><span><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none"/></svg>tunegocio.nodenda.shop</span></div><div class="ta-web"><div class="ta-nav"><b>● nativa</b><span></span><span></span><span></span></div><p class="ta-tag">Estudio de yoga</p><h3>Reservá tu clase<br><em>en un minuto.</em></h3><span class="ta-cta">Reservar turno →</span><div class="ta-bloques"><i></i><i></i><i></i></div></div><svg class="ta-cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z"/></svg></div>')+
      capa(40,"ta-satelites",'<div class="ta-sat ta-movil"><div class="ta-movil-top"></div><b>Reservá tu clase</b><span class="ta-cta">Reservar →</span><i></i><i></i></div><div class="ta-sat ta-online"><i></i>Online</div>');
  }else if(s.id==="tienda"){
    esc=capa(8,"ta-fondo",'<div class="ta-vitrina"><i></i><i></i><i></i><i></i><i></i><i></i></div>')+
      capa(22,"ta-principal",'<div class="ta-producto"><div class="ta-prod-img"><span class="ta-vela"></span><em>Nuevo</em></div><p><b>Vela Ámbar</b><span>Cera de soja · 220 g</span></p><div class="ta-prod-pie"><strong>$18.900</strong><span class="ta-agregar">Agregar</span></div></div>')+
      capa(40,"ta-satelites",'<div class="ta-sat ta-carro">'+ICONO_CARRO+'<b>3</b><em class="ta-mas">+1</em></div><div class="ta-sat ta-abierta"><i></i>Abierta 24 hs</div>');
  }else{
    var tira=function(arr){var x=arr.map(function(n){return '<figure><img src="img/'+n+'.jpg" alt="" loading="lazy" decoding="async"></figure>'}).join("");return '<div class="ta-tira"><div>'+x+x+'</div></div>'};
    esc=capa(8,"ta-fondo",'<div class="ta-puntos"></div>')+
      capa(20,"ta-principal",'<div class="ta-tiras">'+tira(["redes","post","proyectos/redes-1","historia"])+tira(["carrusel","proyectos/redes-2","video","redes"])+'</div>')+
      capa(40,"ta-satelites",'<div class="ta-sat ta-reel">▶ Reel</div><div class="ta-sat ta-like"><b>♥</b><span>+128</span></div>');
  }
  return '<div class="pg-tapa-arte ta-'+s.id+'" data-escena="tapa" aria-hidden="true"><span class="ta-halo"></span><div class="ta-escena">'+esc+'</div></div>';
}
function servicio(H,s,G){
  var h="",hablar=H.wa(G.wa||("Hola, quiero un presupuesto de "+s.nombre+".")),E=window.PAGINAS_ESCENAS_HTML||{};
  var fotos=FOTOS_TAPA[s.id]||[s.img,s.img];
  /* 1. portada */
  h+='<section class="pg-tapa t-'+s.id+'"'+(s.id==="web"||s.id==="branding"?' data-oscuro':'')+'>'+
    '<div class="pg-tapa-texto"><p class="pg-pastilla pg-sube" style="animation-delay:.2s"><i aria-hidden="true"></i>'+H.esc(s.numero)+' · '+H.esc(s.nombre)+'</p>'+
    '<h1>'+titulo(G.frase||[s.nombre],H)+'</h1>'+
    '<p class="pg-sube pg-tapa-bajada">'+H.esc(s.frase)+'</p>'+
    '<div class="botones pg-sube" style="animation-delay:1.1s">'+((D.ofertas||{})[s.id]?'<a class="boton lleno" href="#planes">Ver planes y precios'+H.flecha("↓")+'</a>'+(document.documentElement.classList.contains("con-nuevo")?'<a class="boton" href="'+H.wa(G.wa||"Hola, Nodenda. Quiero hacer una consulta.")+'" target="_blank" rel="noopener" data-ev="consulta_whatsapp" data-sv="'+H.esc(s.id)+'">'+H.iconoWa+'Consultar por WhatsApp</a>':'<a class="boton" href="#incluye">Ver qué incluye'+H.flecha("↓")+'</a>'):'<a class="boton lleno" href="'+hablar+'" target="_blank" rel="noopener">'+H.iconoWa+H.esc(G.boton||"Pedir presupuesto")+H.flecha()+'</a><a class="boton" href="#incluye">Ver qué incluye'+H.flecha("↓")+'</a>')+'</div></div>'+
    tapaArte(s,fotos)+
  '</section>';
  /* 2. qué resuelve, palabra por palabra */
  h+='<section class="pg-resuelve" data-oscuro><p class="pg-mono">Qué resuelve</p><p class="pg-resuelve-texto" data-palabras>'+H.esc(s.resuelve)+'</p></section>';
  /* 3. escena propia del servicio */
  if(G.escena&&E[s.id]){
    var pasos=G.escena.pasos;
    h+='<section class="pg-escena e-'+s.id+'" data-escena="pasos" style="--n:'+pasos.length+'"><div class="pg-escena-stick">'+
      '<div class="pg-escena-cab"><h2 class="pg-h2">'+titulo(G.escena.titulo,H)+'</h2><div class="pg-pasos"><i class="pg-pasos-riel" aria-hidden="true"><b></b></i><ol class="pg-escena-pasos">'+pasos.map(function(p,i){return '<li data-k="'+i+'"><button type="button" data-ir="'+i+'"><span>'+H.dos(i+1)+'</span><em>'+H.esc(p)+'</em></button></li>'}).join("")+'</ol></div></div>'+
      '<div class="pg-escenario" data-paso="0" aria-hidden="true">'+E[s.id]+'</div>'+
    '</div></section>';
  }
  /* 4. para quién es */
  if(G.paraQuien)h+='<section class="pg-quien">'+rotulo("Para quién es",H)+'<h2 class="pg-h2">'+titulo(G.paraQuien.titulo,H)+'</h2><ul class="pg-lista">'+G.paraQuien.items.map(function(x,i){return '<li style="--n:'+i+'"><span class="pg-mono">( '+H.dos(i+1)+' )</span><span>'+H.esc(x)+'</span></li>'}).join("")+'</ul></section>';
  /* 5. muestras en movimiento */
  var M=MUESTRAS[s.id]||s.muestras;
  if(M.length){var fig=function(n,i,dup){var v=n.indexOf("v:")===0?n.slice(2):null;return '<figure class="pg-muestra" style="--i:'+i+'"'+(dup?' aria-hidden="true"':'')+'>'+(v?H.videoMuestra(v,"Video de muestra de "+s.nombre.toLowerCase()):'<img src="img/'+n+'.jpg" alt="'+(dup?'':'Pieza de muestra de '+H.esc(s.nombre.toLowerCase()))+'" loading="lazy" decoding="async">')+'</figure>'};
    h+='<section class="pg-muestras pg-marquesina" aria-label="Piezas de muestra"><p class="pg-mono">Piezas en movimiento</p><div class="pg-pista-marco"><div class="pg-pista" style="--dur:'+(M.length*14)+'s">'+M.map(function(n,i){return fig(n,i)}).join("")+M.map(function(n,i){return fig(n,i,1)}).join("")+'</div></div></section>';}
  /* 6. plataformas (tienda) */
  if(G.plataformas)h+='<section class="pg-plataformas">'+rotulo("Plataformas",H)+'<h2 class="pg-h2">'+titulo([G.plataformas.titulo],H,false)+'</h2><div class="pg-plat-lista">'+G.plataformas.lista.map(function(x,i){return '<div class="pg-plat pg-rv" style="--n:'+i+'"><span class="pg-mono">'+H.dos(i+1)+'</span><strong>'+H.esc(x.split(" · ")[0])+'</strong>'+(x.split(" · ")[1]?'<em class="pg-plat-sello">'+H.esc(x.split(" · ")[1])+'</em>':'')+'</div>'}).join("")+'</div><p class="pg-nota pg-rv">'+H.esc(G.plataformas.nota)+'</p></section>';
  /* 6b. catálogo web con pedido por WhatsApp (tienda) */
  if(G.catalogo){var K=G.catalogo;h+='<section class="pg-catalogo" data-oscuro><div>'+rotulo("Catálogo web",H)+(K.titulo?'<h2 class="pg-h2">'+titulo(K.titulo,H)+'</h2>':'')+'<p class="pg-bajada pg-rv">'+H.esc(K.texto)+'</p><ul class="pg-cat-puntos pg-rv">'+K.puntos.map(function(x){return '<li><i aria-hidden="true">✓</i>'+H.esc(x)+'</li>'}).join("")+'</ul><a class="boton lleno pg-rv" href="'+H.wa(K.wa)+'" target="_blank" rel="noopener">'+H.iconoWa+H.esc(K.boton)+H.flecha()+'</a></div><div class="pg-cat-arte pg-rv" aria-hidden="true"><div class="pg-cat-lista"><p><b>Tu catálogo</b><span>🛒 3</span></p><div><i style="--c:#7C5CFF"></i>Vela de soja<b>x2</b></div><div><i style="--c:#ff2e7e"></i>Taza esmaltada<b>x1</b></div><a>Enviar pedido por WhatsApp</a></div><div class="pg-cat-wa"><small>WhatsApp · ahora</small><p>¡Hola! Quiero hacer este pedido:<br>• 2 Vela de soja<br>• 1 Taza esmaltada<br><b>Total: $34.300</b></p></div></div></section>';}
  /* 7. cómo lo hacemos */
  var MINI=(window.PAGINAS_PROCESO_MINI||{})[s.id]||[];
  /* en el rediseño (?nuevo) se saca: es igual en todos los servicios y ocupa mucho (pedido de Ori) */
  if(G.proceso&&!document.documentElement.classList.contains("con-nuevo"))h+='<section class="pg-proceso pg-proceso-'+s.id+'" data-escena="proceso" style="--n:'+G.proceso.length+'"><div class="pg-proceso-stick"><div class="pg-proceso-txt">'+rotulo("Cómo lo hacemos",H)+'<p class="pg-cuenta"><span>01</span> / '+H.dos(G.proceso.length)+'</p><ol>'+G.proceso.map(function(p,i){return '<li data-k="'+i+'"><strong>'+H.esc(p[0])+'</strong><span>'+H.esc(p[1])+'</span></li>'}).join("")+'</ol></div><div class="pg-proceso-arte" aria-hidden="true">'+(s.id==="redes"?'<div class="pg-historias">'+G.proceso.map(function(){return '<i><b></b></i>'}).join("")+'</div>':'')+G.proceso.map(function(p,i){return '<div class="pg-panel" data-k="'+i+'" style="--c:'+COLOR_PANEL[i%COLOR_PANEL.length]+'">'+(s.id==="redes"?'<span class="pg-hist-top"><i>N</i><b>nodenda</b><small>paso '+(i+1)+'</small></span>':'<span class="pg-mono">'+H.dos(i+1)+'</span>')+(MINI[i]?'<div class="pg-mini">'+MINI[i]+'</div>':'')+'<strong'+(p[0].length>16?' class="largo"':'')+'>'+H.esc(p[0])+'</strong></div>'}).join("")+'</div></div></section>';
  /* 7b. planes y precios */
  h+=planes(H,s);
  /* 8. qué incluye y qué no (en ?nuevo va dentro de cada plan) */
  if(!document.documentElement.classList.contains("con-nuevo"))h+='<section class="pg-alcance" id="incluye" data-node="alcance"><div class="pg-alc-cab pg-rv"><p class="pg-mono">Alcance completo de referencia</p><h2>Qué incluye <em>y qué no</em></h2></div>'+
    '<div class="pg-tabla pg-rv" role="table" aria-label="Qué incluye y qué no incluye '+H.esc(s.nombre)+'"><div class="pg-tabla-fila cab" role="row"><span role="columnheader">Detalle</span><span role="columnheader">Incluido</span></div>'+
    s.incluye.map(function(x,i){return '<div class="pg-tabla-fila si" role="row" style="--n:'+i+'"><span role="cell">'+H.explica(x)+'</span><span role="cell" class="pg-estado"><i aria-hidden="true">✓</i><b>Incluido</b></span></div>'}).join("")+
    s.noIncluye.map(function(x,i){return '<div class="pg-tabla-fila no" role="row" style="--n:'+(s.incluye.length+i)+'"><span role="cell">'+H.explica(x)+'</span><span role="cell" class="pg-estado"><i aria-hidden="true">×</i><b>No incluido</b></span></div>'}).join("")+
    '</div>'+(s.nota?'<p class="pg-nota pg-rv">'+H.esc(s.nota)+'</p>':'')+'</section>';
  if(s.id==="web")h+=H.hosting("chica");
  /* 9. cierre y otros servicios */
  h+=cierre(G.cierre||["Contanos tu idea."],hablar,G.boton||"Pedir presupuesto",H,"t-"+s.id);
  h+='<section class="pg-otros">'+rotulo("Otros servicios",H)+'<nav>'+D.servicios.filter(function(x){return x.id!==s.id}).map(function(x){return '<a href="'+x.pagina+'"><span>'+H.esc(x.nombre)+'</span><img src="img/'+(FOTOS_TAPA[x.id]||[x.img])[0]+'.jpg" alt="" loading="lazy"><b aria-hidden="true">→</b></a>'}).join("")+'<a href="contacto.html?servicio=otros"><span>Otros proyectos a medida</span><b aria-hidden="true">→</b></a></nav></section>';
  return h;
}

window.PAGINAS={servicios:servicios,servicio:servicio,combos:combos,cierre:cierre,titulo:titulo,rotulo:rotulo,chips:chips,cinta:cinta};

/* =================== movimiento =================== */
function iniciar(){
  var raiz=document.documentElement,quieto=raiz.classList.contains("quieto");
  var main=document.getElementById("contenido");if(!main||!main.querySelector("[class^='pg-'],[class*=' pg-']"))return;
  document.body.classList.add("pg");
  /* aparecer al entrar (lento) */
  var vistos=document.querySelectorAll(".pg-rv,.pg-mk,.pg-h2,.pg-gigante2,.pg-lista li");
  if(quieto||!("IntersectionObserver" in window)){vistos.forEach(function(e){e.classList.add("pg-in")})}
  else{var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("pg-in");io.unobserve(e.target)}})},{threshold:.2,rootMargin:"0px 0px -8% 0px"});vistos.forEach(function(e){io.observe(e)})}
  requestAnimationFrame(function(){document.body.classList.add("pg-listo")});

  var barra=document.querySelector(".barra"),oscuros=[].slice.call(document.querySelectorAll("[data-oscuro]"));
  var escenas=[].slice.call(document.querySelectorAll("[data-escena]")).map(function(el){return {el:el,tipo:el.getAttribute("data-escena"),p:0,meta:0}});
  var palabras=[].slice.call(document.querySelectorAll("[data-palabras]"));
  /* lectura: el texto se parte en líneas reales (según el ancho) y cada línea se enciende al bajar */
  palabras.forEach(function(el){el._w=el.textContent.trim().split(/\s+/)});
  function partirLineas(){palabras.forEach(function(el){
    el.innerHTML=el._w.map(function(w){return '<span class="pg-w">'+w+'</span>'}).join(" ");
    var ls=[],top=null;[].forEach.call(el.children,function(s){if(top===null||Math.abs(s.offsetTop-top)>4){ls.push([]);top=s.offsetTop}ls[ls.length-1].push(s.textContent)});
    el.innerHTML=ls.map(function(l){return '<span class="pg-l">'+l.join(" ")+'</span>'}).join(" ");
  })}
  partirLineas();var anchoPrev=innerWidth;addEventListener("resize",function(){if(innerWidth!==anchoPrev){anchoPrev=innerWidth;partirLineas();pedir()}});
  var luz=document.querySelector(".pg-luz");
  var tactil=!matchMedia("(hover:hover)").matches,listas=[].slice.call(document.querySelectorAll(".pg-lista li"));

  function progreso(el){var r=el.getBoundingClientRect(),t=el.offsetHeight-innerHeight;return t>0?Math.max(0,Math.min(1,-r.top/t)):(r.top<innerHeight*.5?1:0)}
  var MANEJA={
    puertas:function(e){
      var ps=e.el.querySelectorAll(".pg-puerta"),n=ps.length,i=Math.min(n-1,Math.floor(e.p*(n+1)*.9999)); /* la última puerta tiene un tramo extra para quedarse a la vista */
      if(e.i!==i){e.i=i;ps.forEach(function(p,k){p.classList.toggle("abierta",k===i)})}
      var b=e.el.querySelector(".pg-puertas-barra i");if(b)b.style.transform="scaleX("+e.p.toFixed(4)+")";
    }
    ,tapasv:function(e){
      var r=e.el.getBoundingClientRect(),t=Math.max(0,Math.min(1,-r.top/(r.height||1)));
      var g=e.el.querySelector(".pg-gigante"),iso=e.el.querySelector(".pg-iso");
      if(g)g.style.transform="translate3d("+(t*-4).toFixed(2)+"vw,"+(t*-30).toFixed(1)+"px,0)";
      if(iso)iso.style.transform="translate3d(-50%,calc(-50% + "+(t*60).toFixed(1)+"px),0) rotate("+(t*-8).toFixed(2)+"deg)";
    }
    ,pasos:function(e){
      var n=+getComputedStyle(e.el).getPropertyValue("--n")||4,i=Math.min(n-1,Math.floor(e.p*n*.9999)),esc=e.el.querySelector(".pg-escenario");
      esc.style.setProperty("--p",e.p.toFixed(4));var pr=e.el.querySelector(".pg-pasos");if(pr)pr.style.setProperty("--f",Math.max(0,Math.min(1,(e.p*n-.5)/(n-1))).toFixed(4));
      if(e.i!==i){var antes=e.i;e.i=i;esc.setAttribute("data-paso",i);if(antes!=null&&i>antes)esc.dispatchEvent(new CustomEvent("pgpaso",{detail:i,bubbles:true}));var cl="pg-escenario";for(var j=0;j<=i;j++)cl+=" d"+j;esc.className=cl;e.el.querySelectorAll(".pg-escena-pasos li").forEach(function(l,k){l.classList.toggle("on",k===i);l.classList.toggle("hecho",k<i)})}
    }
    ,proceso:function(e){
      var lis=e.el.querySelectorAll("ol li"),ps=e.el.querySelectorAll(".pg-panel"),n=lis.length,i=Math.min(n-1,Math.floor(e.p*n*.9999));
      if(e.i!==i){e.i=i;lis.forEach(function(l,k){l.classList.toggle("on",k===i)});ps.forEach(function(p,k){p.classList.toggle("on",k===i);p.classList.toggle("antes",k<i);p.classList.toggle("sig",k===i+1);p.style.setProperty("--d",k-i)});var hs=e.el.querySelectorAll(".pg-historias i");hs.forEach(function(x,k){x.classList.toggle("hecho",k<i);x.classList.toggle("ahora",k===i)});var c=e.el.querySelector(".pg-cuenta span");if(c){clearTimeout(e.tc);c.classList.add("cambia");e.tc=setTimeout(function(){c.textContent=("0"+(i+1)).slice(-2);c.classList.remove("cambia")},380)}}
    }
    ,muestras:function(e){
      var pista=e.el.querySelector(".pg-pista");if(!pista)return;
      var mover=Math.max(0,pista.scrollWidth-innerWidth+40);pista.style.transform="translate3d("+(-e.p*mover).toFixed(1)+"px,0,0)";
    }
    ,tapa:function(e){
      var r=e.el.getBoundingClientRect(),t=Math.max(0,Math.min(1,-r.top/(r.height||1)));
      e.el.style.transform="translate3d(0,"+(t*-70).toFixed(1)+"px,0) scale("+(1-t*.06).toFixed(4)+")";e.el.style.opacity=(1-t*.5).toFixed(3);
      var tx=e.el.parentNode.querySelector(".pg-tapa-texto");if(tx)tx.style.transform="translate3d(0,"+(t*-30).toFixed(1)+"px,0)";
    }
  };
  for(var k in (window.PAGINAS_ESCENAS||{}))MANEJA[k]=window.PAGINAS_ESCENAS[k];

  var corriendo=false;
  function cuadro(){
    var sigue=false;
    escenas.forEach(function(e){
      e.meta=progreso(e.el);
      var d=e.meta-e.p;
      /* suavizado: cada cuadro recorre solo una parte de la distancia, así el avance es pausado */
      if(Math.abs(d)>.0005){e.p+=d*(quieto?1:.075);sigue=true}else e.p=e.meta;
      if(MANEJA[e.tipo])MANEJA[e.tipo](e);
    });
    palabras.forEach(function(el){
      var r=el.getBoundingClientRect(),meta=Math.max(0,Math.min(1,(innerHeight*.82-r.top)/(r.height+innerHeight*.3)));
      el._p=el._p==null?meta:el._p+(meta-el._p)*(quieto?1:.09);if(Math.abs(meta-el._p)>.001)sigue=true;
      var ls=el.children,n=ls.length;for(var j=0;j<n;j++)ls[j].style.setProperty("--l",Math.max(0,Math.min(1,el._p*n*1.08-j)).toFixed(3));
    });
    if(tactil)listas.forEach(function(li){var r=li.getBoundingClientRect(),c=(r.top+r.bottom)/2;li.classList.toggle("pg-foco",c>innerHeight*.38&&c<innerHeight*.62)});
    if(luz&&!quieto){var y=scrollY;luz.style.transform="translate3d("+(Math.sin(y/700)*6).toFixed(2)+"vw,"+(y*.25).toFixed(1)+"px,0)"}
    if(barra){var bh=barra.offsetHeight,os=oscuros.some(function(o){var r=o.getBoundingClientRect();return r.top<=bh/2&&r.bottom>bh/2});barra.classList.toggle("pg-barra-oscura",os)}
    if(sigue)requestAnimationFrame(cuadro);else corriendo=false;
  }
  function pedir(){if(!corriendo){corriendo=true;requestAnimationFrame(cuadro)}}
  addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);pedir();

  /* etapas de la escena: tocar una lleva a su tramo del scroll */
  document.addEventListener("click",function(ev){
    var b=ev.target.closest&&ev.target.closest("[data-ir]");if(!b)return;
    var sec=b.closest("[data-escena]"),n=sec.querySelectorAll("[data-ir]").length,i=+b.getAttribute("data-ir");
    var top=sec.getBoundingClientRect().top+scrollY,alto=sec.offsetHeight-innerHeight;
    scrollTo({top:top+alto*(i+.5)/n,behavior:quieto?"auto":"smooth"});
  });
  /* lienzos de las escenas: se escalan para entrar enteros en compu y celular */
  function escalar(){document.querySelectorAll(".kv-lienzo").forEach(function(l){var p=l.closest(".pg-escenario");if(!p)return;var m=innerWidth<960?20:56;l.style.setProperty("--s",Math.min(1.25,(p.clientWidth-m)/560,(p.clientHeight-m)/480).toFixed(3))})}
  escalar();addEventListener("resize",escalar);
  /* Cómo lo hacemos: cada mini detalle se achica lo justo para entrar en su tarjeta sin pisar el título, en cualquier pantalla */
  function encajarMinis(){
    document.querySelectorAll(".pg-panel .pg-mini").forEach(function(m){
      var kids=[].slice.call(m.children);if(!kids.length)return;m.classList.add("encaja");
      kids.forEach(function(k){k.style.zoom=""});m.parentNode.classList.add("midiendo");
      var cs=getComputedStyle(m),altoD=m.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom),anchoD=m.clientWidth;
      var t=1e9,b=-1e9,l=1e9,r=-1e9;kids.forEach(function(k){[k].concat([].slice.call(k.querySelectorAll("*"))).forEach(function(x){var q=x.getBoundingClientRect();if(!q.width&&!q.height)return;t=Math.min(t,q.top);b=Math.max(b,q.bottom);l=Math.min(l,q.left);r=Math.max(r,q.right)})});var h=b-t,w=r-l;
      m.parentNode.classList.remove("midiendo");if(!h||!w||altoD<=0)return;
      var tope=innerWidth>=960&&!m.closest(".pg-proceso-redes")?1.2:1,e=Math.min(tope,altoD/h,anchoD/w);
      kids.forEach(function(k){k.style.zoom=e.toFixed(3)});
    });
  }
  encajarMinis();addEventListener("resize",encajarMinis);addEventListener("load",encajarMinis);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(encajarMinis);
  /* puertas: tocar una cerrada lleva a su tramo del scroll */
  document.addEventListener("click",function(ev){
    var b=ev.target.closest&&ev.target.closest("[data-abrir]");if(!b)return;
    var sec=b.closest("[data-escena]"),n=sec.querySelectorAll(".pg-puerta").length,i=+b.getAttribute("data-abrir");
    var top=sec.getBoundingClientRect().top+scrollY,alto=sec.offsetHeight-innerHeight;
    scrollTo({top:top+alto*(i+.5)/(n+1),behavior:quieto?"auto":"smooth"});
  });

  /* grilla que se ilumina bajo el cursor (compu); en el celular respira sola */
  var tapa=document.querySelector(".pg-sv-tapa");
  if(tapa&&!quieto&&matchMedia("(hover:hover) and (pointer:fine)").matches){
    var gx=50,gy=40,tx=50,ty=40,anda=false;
    function luzCuadro(){gx+=(tx-gx)*.06;gy+=(ty-gy)*.06;tapa.style.setProperty("--mx",gx.toFixed(2)+"%");tapa.style.setProperty("--my",gy.toFixed(2)+"%");if(Math.abs(tx-gx)+Math.abs(ty-gy)>.05)requestAnimationFrame(luzCuadro);else anda=false}
    tapa.addEventListener("pointermove",function(ev){var r=tapa.getBoundingClientRect();tx=(ev.clientX-r.left)/r.width*100;ty=(ev.clientY-r.top)/r.height*100;tapa.classList.add("pg-cursor");if(!anda){anda=true;requestAnimationFrame(luzCuadro)}});
    tapa.addEventListener("pointerdown",function(){tapa.classList.add("pg-pulso");setTimeout(function(){tapa.classList.remove("pg-pulso")},700)});
  }
  /* portada de servicio: las capas siguen al mouse a distintas profundidades, con una leve inclinación 3D */
  var tapaS=document.querySelector(".pg-tapa"),escS=tapaS&&tapaS.querySelector(".ta-escena");
  if(escS&&!quieto&&matchMedia("(hover:hover) and (pointer:fine)").matches){
    var capas=[].slice.call(escS.querySelectorAll(".ta-capa")),ax=0,ay=0,bx=0,by=0,va=false;
    var mover=function(){ax+=(bx-ax)*.06;ay+=(by-ay)*.06;
      capas.forEach(function(c){var z=+c.getAttribute("data-z")||10;c.style.translate=(ax*z).toFixed(2)+"px "+(ay*z*.7).toFixed(2)+"px"});
      escS.style.transform="rotateY("+(ax*4).toFixed(3)+"deg) rotateX("+(-ay*3).toFixed(3)+"deg)";
      if(Math.abs(bx-ax)+Math.abs(by-ay)>.001)requestAnimationFrame(mover);else va=false};
    var pedirM=function(){if(!va){va=true;requestAnimationFrame(mover)}};
    tapaS.addEventListener("pointermove",function(ev){var r=tapaS.getBoundingClientRect();bx=(ev.clientX-r.left)/r.width*2-1;by=(ev.clientY-r.top)/r.height*2-1;pedirM()});
    tapaS.addEventListener("pointerleave",function(){bx=0;by=0;pedirM()});
  }
  armador();
}

/* ---------- armador de combos ---------- */
function armador(){
  var caja=document.querySelector(".pg-armador");if(!caja)return;
  var sel={},svg=caja.querySelector(".pg-hilos"),res=caja.querySelector(".pg-resultado");
  var nombre=function(id){for(var i=0;i<D.servicios.length;i++)if(D.servicios[i].id===id)return D.servicios[i];return null};
  function wa(t){return "https://wa.me/"+D.contacto.whatsapp+"?text="+encodeURIComponent(t)}
  function buscar(ids){
    var tiene=function(x){return ids.indexOf(x)>=0},presencia=tiene("web")||tiene("tienda"),ambas=tiene("web")&&tiene("tienda");
    var L=D.combos.lista,porNombre=function(n){for(var i=0;i<L.length;i++)if(L[i].nombre===n)return {c:L[i],i:i}};
    if(ids.length===2&&tiene("branding")&&tiene("web"))return porNombre("Marca + Web");
    if(ids.length===2&&tiene("branding")&&tiene("tienda"))return porNombre("Marca + Tienda");
    if(ids.length===2&&presencia&&tiene("redes"))return porNombre("Presencia + Redes");
    if(ids.length===3&&tiene("branding")&&presencia&&!ambas&&tiene("redes"))return porNombre("Lanzamiento Completo");
    return null;
  }
  function pintar(){
    var ids=D.servicios.map(function(s){return s.id}).filter(function(id){return sel[id]});
    var rot=res.querySelector(".pg-res-rot"),nom=res.querySelector(".pg-res-nombre"),tx=res.querySelector(".pg-res-texto"),bt=res.querySelector(".pg-res-boton");
    var lista=ids.map(function(id){return nombre(id).nombre});
    if(!ids.length){rot.textContent="Elegí servicios";nom.textContent="Tocá uno o más para empezar";tx.textContent="Te decimos qué combo es y lo pedís por WhatsApp con un toque.";bt.href=wa("Hola, quiero armar un combo de servicios.")}
    else if(ids.length===1){var s=nombre(ids[0]);rot.textContent="Servicio "+s.numero;nom.textContent=s.nombre;tx.textContent="Sumá otro servicio para armar un combo, o pedí solo este.";bt.href=wa("Hola, quiero un presupuesto de "+s.nombre+".")}
    else{var c=buscar(ids);
      if(c){rot.textContent="Combo "+("0"+(c.i+1)).slice(-2);nom.textContent=c.c.nombre;tx.textContent=c.c.texto;bt.href=wa("Hola, quiero un presupuesto del Combo "+c.c.nombre+".")}
      else{rot.textContent="Combo a medida";nom.textContent=lista.join(" + ");tx.textContent="Lo armamos a medida: ajustamos qué entra y qué sale antes de pasarte el valor final.";bt.href=wa("Hola, quiero un presupuesto de un combo: "+lista.join(" + ")+".")}
    }
    res.classList.toggle("lleno",ids.length>0);
    res.classList.remove("late");void res.offsetWidth;res.classList.add("late");
    caja.querySelectorAll(".pg-nodo").forEach(function(b){var on=!!sel[b.getAttribute("data-servicio")];b.setAttribute("aria-pressed",on?"true":"false")});
    document.querySelectorAll(".pg-combo-card").forEach(function(c){c.classList.toggle("activo",c.getAttribute("data-combo")===ids.join(","))});
    hilos();
  }
  function hilos(){
    var r0=caja.getBoundingClientRect(),rr=res.getBoundingClientRect(),w=r0.width,h=r0.height;
    svg.setAttribute("viewBox","0 0 "+w+" "+h);
    var x2=rr.left-r0.left+rr.width/2,y2=rr.top-r0.top+4;
    svg.innerHTML=[].map.call(caja.querySelectorAll(".pg-nodo"),function(b){
      var r=b.getBoundingClientRect(),x1=r.left-r0.left+r.width/2,y1=r.bottom-r0.top,on=sel[b.getAttribute("data-servicio")];
      var m=(y1+y2)/2;return '<path class="'+(on?"on":"")+'" pathLength="1" d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+' C'+x1.toFixed(1)+' '+m.toFixed(1)+' '+x2.toFixed(1)+' '+m.toFixed(1)+' '+x2.toFixed(1)+' '+y2.toFixed(1)+'"/>';
    }).join("");
  }
  caja.addEventListener("click",function(e){var b=e.target.closest(".pg-nodo");if(!b)return;var id=b.getAttribute("data-servicio");sel[id]=!sel[id];pintar()});
  document.querySelectorAll(".pg-combo-card").forEach(function(c){c.addEventListener("click",function(){sel={};c.getAttribute("data-combo").split(",").forEach(function(id){sel[id]=true});pintar();caja.scrollIntoView({behavior:document.documentElement.classList.contains("quieto")?"auto":"smooth",block:"center"})})});
  addEventListener("resize",hilos);
  pintar();
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else setTimeout(iniciar,0);
})();
