/* STUDIO NODENDA · escenas animadas de cada servicio, hechas en código (sin fotos).
   Cada escena tiene capas que se muestran según el paso: .c0, .c1... (una por paso)
   y piezas con data-desde="k" que aparecen desde el paso k y se quedan. */
(function(){
"use strict";
var logoKvanta='<svg viewBox="0 0 100 100" class="kv-marca"><rect x="20" y="16" width="16" height="68" rx="3"/><path d="M42 50 70 16h20L62 50l28 34H70z"/><circle cx="80" cy="80" r="0" class="kv-punto"/></svg>';
var marcaK='<svg viewBox="0 0 100 100"><rect x="20" y="16" width="16" height="68" rx="3" fill="currentColor"/><path d="M42 50 70 16h20L62 50l28 34H70z" fill="currentColor"/></svg>';

/* BRANDING · Kvanta, energía solar inteligente.
   Cada paso es un lienzo de 560×480 que se escala para entrar en el escenario (compu y celular). */
function kvE(d,cls,html,st){return '<div class="kv-e '+cls+'" style="--d:'+d+'s'+(st?';'+st:'')+'">'+html+'</div>'}
function kvCab(n,t){return '<div class="kv-cab"><span>'+n+' — '+t+'</span><span>kvanta · sistema de marca</span></div>'}
var kvColores=[["Noche","#0B1020","11 · 16 · 32"],["Voltio","#C8F04A","200 · 240 · 74"],["Plasma","#7C5CFF","124 · 92 · 255"],["Niebla","#E9ECF5","233 · 236 · 245"],["Brasa","#FF5A4E","255 · 90 · 78"]];
var branding=
'<div class="kv">'+
  /* 0 · boceto: exploración, construcción y la versión elegida */
  '<div class="capa c0"><div class="kv-lienzo">'+kvCab("01","Boceto")+
    kvE(.1,"kv-const",'<svg viewBox="0 0 400 300" class="kv-boceto"><g><circle cx="200" cy="150" r="118" pathLength="1" style="--o:1"/><circle cx="200" cy="150" r="74" pathLength="1" style="--o:2"/><line x1="40" y1="150" x2="360" y2="150" pathLength="1" style="--o:3"/><line x1="200" y1="14" x2="200" y2="286" pathLength="1" style="--o:4"/><line x1="86" y1="36" x2="314" y2="264" pathLength="1" style="--o:5"/><line x1="314" y1="36" x2="86" y2="264" pathLength="1" style="--o:6"/><rect x="150" y="100" width="20" height="100" pathLength="1" style="--o:7"/><path d="M178 150 220 100h30l-42 50 42 50h-30z" pathLength="1" style="--o:8"/><circle cx="262" cy="200" r="9" class="kv-b-punto" pathLength="1" style="--o:9"/></g></svg><span class="kv-cota c1">x</span><span class="kv-cota c2">1,6x</span>')+
    '<div class="kv-explora">'+
      kvE(.5,"kv-mini tachada",'<svg viewBox="0 0 80 60"><circle cx="40" cy="30" r="12"/><path d="M40 8v6M40 46v6M18 30h6M56 30h6M25 15l4 4M51 41l4 4M55 15l-4 4M29 41l-4 4"/></svg><small>v1 · sol</small>')+
      kvE(.7,"kv-mini tachada",'<svg viewBox="0 0 80 60"><path d="M44 8 28 34h12l-4 18 16-26H40z"/></svg><small>v2 · rayo</small>')+
      kvE(.9,"kv-mini elegida",'<svg viewBox="0 0 80 60"><rect x="26" y="12" width="7" height="36" rx="1"/><path d="M37 30 50 12h9L46 30l13 18h-9z"/><circle cx="56" cy="46" r="4" class="kv-b-punto"/></svg><small>v3 · K + punto ✓</small>')+
    '</div>'+
    kvE(1.2,"kv-mano",'más geométrica, menos obvia <b>↗</b>')+
    '<p class="kv-pie">grilla · proporción · trazo</p>'+
  '</div></div>'+
  /* 1 · logotipo: principal con área de resguardo + variantes */
  '<div class="capa c1"><div class="kv-lienzo">'+kvCab("02","Logotipo")+
    kvE(.1,"kv-principal",'<div class="kv-logo">'+logoKvanta+'<span class="kv-palabra"><span>kvanta</span></span></div><i class="kv-resguardo"></i><span class="kv-x a">x</span><span class="kv-x b">x</span>')+
    '<div class="kv-variantes">'+
      kvE(.45,"kv-var v-iso",marcaK+'<small>Isotipo</small>')+
      kvE(.6,"kv-var v-neg",'<b>'+marcaK+'kvanta</b><small>Negativo</small>')+
      kvE(.75,"kv-var v-mono",'<b>'+marcaK+'kvanta</b><small>Monocromo</small>')+
      kvE(.9,"kv-var v-min",'<span class="kv-tam"><i style="--t:34px">'+marcaK+'</i><i style="--t:24px">'+marcaK+'</i><i style="--t:16px">'+marcaK+'</i></span><small>Tamaño mínimo 16 px</small>')+
    '</div>'+
  '</div></div>'+
  /* la K viaja del boceto al logotipo (capa propia, fuera de los pasos) */
  '<div class="kv-lienzo kv-viaje"><svg class="kv-k" viewBox="0 0 100 100"><rect x="20" y="16" width="16" height="68" rx="3"/><path d="M42 50 70 16h20L62 50l28 34H70z"/><circle cx="80" cy="80" r="9" class="kv-k-punto"/></svg></div>'+
  /* 2 · paleta: valores, proporción de uso y combinaciones */
  '<div class="capa c2"><div class="kv-lienzo">'+kvCab("03","Paleta")+
    '<div class="kv-paleta">'+kvColores.map(function(c,i){return kvE(.1+i*.1,"kv-color",'<b>'+c[0]+'</b><small>'+c[1]+'</small><small>'+c[2]+'</small>','--c:'+c[1])}).join("")+'</div>'+
    kvE(.7,"kv-prop",'<p>Proporción de uso</p><div><i style="--c:#0B1020;--w:52%">52</i><i style="--c:#E9ECF5;--w:26%">26</i><i style="--c:#7C5CFF;--w:12%">12</i><i style="--c:#C8F04A;--w:7%">7</i><i style="--c:#FF5A4E;--w:3%"></i></div>')+
    '<div class="kv-pares">'+
      kvE(.9,"kv-par",'<span style="background:#0B1020;color:#C8F04A">Aa</span>Voltio sobre Noche <b>✓</b>')+
      kvE(1,"kv-par",'<span style="background:#E9ECF5;color:#0B1020">Aa</span>Noche sobre Niebla <b>✓</b>')+
      kvE(1.1,"kv-par no",'<span style="background:#C8F04A;color:#FF5A4E">Aa</span>Brasa sobre Voltio <b>✕</b>')+
    '</div>'+
  '</div></div>'+
  /* 3 · tipografía: familias, pesos, jerarquías y caracteres */
  '<div class="capa c3"><div class="kv-lienzo">'+kvCab("04","Tipografía")+
    kvE(.1,"kv-aa",'<p>Aa</p><b>DM Sans</b><span>Regular · <em>Medium</em> · <strong>Semibold</strong></span>')+
    '<div class="kv-escala">'+
      kvE(.35,"kv-n1",'<small>Título · 56</small><p>Energía que se ve.</p>')+
      kvE(.5,"kv-n2",'<small>Subtítulo · 24</small><p>Medí lo que genera tu techo, <em>en tiempo real.</em></p>')+
      kvE(.65,"kv-n3",'<small>Texto · 15</small><p>Kvanta conecta tus paneles y te muestra cuánto ahorrás cada día, sin planillas.</p>')+
      kvE(.8,"kv-n4",'<small>Datos · DM Mono</small><p>18,4 kWh · 98 % · $42.300</p>')+
    '</div>'+
    kvE(1,"kv-glifos",'Aa Bb Cc Dd Ee Ff Gg Hh Kk 0123456789 % → +')+
  '</div></div>'+
  /* 4 · aplicaciones: el sistema funcionando en piezas reales */
  '<div class="capa c4"><div class="kv-lienzo">'+kvCab("05","Aplicaciones")+
    kvE(.1,"kv-cel",'<div class="kv-cel-top"><span>kvanta</span><i></i></div><p class="kv-mono">Hoy generaste</p><p class="kv-dato">18,4<small> kWh</small></p><div class="kv-barras">'+[40,62,55,80,92,70,98].map(function(v,i){return '<i style="--v:'+v+'%;--i:'+i+'"></i>'}).join("")+'</div><p class="kv-ok">● Paneles al 98 %</p>')+
    kvE(.3,"kv-post",'<b>'+marcaK+'</b><p>Tu techo<br>ya trabaja.</p><small>@kvanta.energy</small>')+
    kvE(.45,"kv-icono",marcaK)+
    kvE(.6,"kv-web",'<div class="kv-web-bar"><i></i><i></i><i></i><span>kvanta.energy</span></div><div class="kv-web-cuerpo"><b>'+marcaK+'kvanta</b><p>Energía solar<br><em>que se entiende.</em></p><span>Calcular ahorro →</span></div>')+
    kvE(.75,"kv-tarjeta",'<div>'+marcaK+'</div><p><b>Lucía Ferrer</b><br>Ingeniería de producto</p><p class="kv-mono">kvanta.energy</p>')+
    '<p class="kv-pie">app · redes · web · papelería · sello</p>'+
    kvE(.9,"kv-sello",'<svg viewBox="0 0 100 100"><defs><path id="kvc" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"/></defs><text><textPath href="#kvc">ENERGÍA QUE SE VE · KVANTA · </textPath></text></svg><b>'+marcaK+'</b>')+
  '</div></div>'+
'</div>';

/* SITIOS WEB · Órbita Labs, software a medida */
var web=
'<div class="ob">'+
  '<div class="ob-disp">'+
    '<div class="ob-bar"><i></i><i></i><i></i><span>orbitalabs.nodenda.shop</span></div>'+
    '<div class="ob-pant">'+
      '<div class="ob-wire"><div class="w-nav"><b></b><span></span><span></span><span></span></div><div class="w-hero"><div><b></b><b></b><span></span><em></em></div><div class="w-img"></div></div><div class="w-cards"><i></i><i></i><i></i></div></div>'+
      '<div class="ob-dis">'+
        '<div class="ob-nav"><strong><span class="ob-orb"></span>órbita labs</strong><nav><span>Producto</span><span>Casos</span><span>Equipo</span></nav><a>Agendar demo</a></div>'+
        '<div class="ob-hero"><div><p class="ob-tag">● Software + IA</p><h4>Software que <em>piensa</em> con tu negocio.</h4><p>Automatizamos procesos, conectamos datos y armamos herramientas a medida.</p><a class="ob-cta">Agendar demo →<svg class="ob-cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z"/></svg></a></div><div class="ob-visual"><span class="ob-anillo a1"></span><span class="ob-anillo a2"></span><span class="ob-nucleo"></span><span class="ob-sat s1"></span><span class="ob-sat s2"></span></div></div>'+
        '<div class="ob-cards"><div><b>-42 %</b><span>tiempo en tareas manuales</span></div><div><b>24/7</b><span>monitoreo de sistemas</span></div><div><b>+3</b><span>integraciones por mes</span></div></div>'+
      '</div>'+
    '</div>'+
  '</div>'+
  '<div class="ob-aviso" data-desde="3"><p><i>✓</i>Nueva consulta · ahora</p><span>Hola, ¿podemos agendar una demo para mi equipo esta semana?</span></div>'+
'</div>';

/* TIENDAS · Halo, audio */
function producto(n,p,c,forma){return '<div class="hl-prod"><div class="hl-foto" style="--c:'+c+'"><span class="hl-'+forma+'"></span></div><b>'+n+'</b><small>'+p+'</small></div>'}
var tienda=
'<div class="hl">'+
  '<div class="hl-cel">'+
    '<span class="hl-vuela"></span>'+'<div class="hl-top"><strong>halo</strong><span class="hl-carro">🛒<i data-desde="1">1</i></span></div>'+
    '<div class="capa c0"><p class="hl-tit">Escuchá distinto.</p><div class="hl-grilla">'+producto("Halo Buds","$89.900","#7C5CFF","buds")+producto("Halo Max","$214.000","#0f3d2e","max")+producto("Halo Mini","$54.900","#FF5A4E","mini")+producto("Funda","$12.900","#c8e64a","funda")+'</div></div>'+
    '<div class="capa c1"><div class="hl-foto grande" style="--c:#7C5CFF"><span class="hl-buds"></span></div><p class="hl-tit">Halo Buds</p><p class="hl-precio">$89.900 <small>6 cuotas</small></p><p class="hl-chips"><span class="on">Grafito</span><span>Niebla</span></p><a class="hl-boton">Agregar al carrito</a></div>'+
    '<div class="capa c2"><p class="hl-tit">Checkout</p><div class="hl-linea"><span>Halo Buds · Grafito</span><b>$89.900</b></div><div class="hl-linea"><span>Envío a domicilio</span><b>Gratis</b></div><div class="hl-linea"><span>Tarjeta · 6 cuotas</span><b>✓</b></div><a class="hl-boton hl-pagar"><span class="t">Pagar $89.900</span><i class="sp"></i><svg class="ok" viewBox="0 0 24 24"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg></a><p class="hl-seguro">🔒 Pago seguro</p></div>'+
    '<div class="capa c3 hl-noche"><p class="hl-hora">03<b>:</b>12</p><p class="hl-dia">jueves</p><div class="hl-noti"><p><b>Nueva venta · $89.900</b></p><span>Halo Buds · Pago aprobado · Envío listo</span></div><div class="hl-noti n2"><p><b>Stock actualizado</b></p><span>Quedan 23 Halo Buds Grafito</span></div></div>'+
  '</div>'+
  '<div class="hl-luna" data-desde="3">🌙 Vos, durmiendo</div>'+
'</div>';

/* REDES · Pulso, app de running */
/* cada post entra en el feed junto con el destello de su día en el calendario (mismo orden, mismo retraso) */
var orden={1:0,2:0,3:0};
function post(k,txt,cls){var r=orden[k]++*.45,reel=k===3;return '<div class="pu-post '+cls+(reel?' reel':'')+'" data-desde="'+k+'" data-j="'+(orden[k]-1)+'" style="--r:'+r+'"><span>'+txt+'</span>'+(reel?'<i class="pu-onda"><b></b><b></b><b></b><b></b></i><i class="pu-barra"></i>':'')+'</div>'}
var dias="",tipo={1:["Placa",1],3:["Reel",3],5:["Carrusel",2],8:["Placa",1],10:["Reel",3],12:["Carrusel",2],15:["Placa",1],17:["Reel",3],19:["Carrusel",2],22:["Placa",1],24:["Reel",3],26:["Carrusel",2]};
var ordenDia={1:0,2:0,3:0};
for(var d=1;d<=28;d++){var t=tipo[d],r=t?ordenDia[t[1]]++*.45:0;dias+='<div class="pu-dia'+(t?' t'+t[1]:'')+'" style="--r:'+r+'"><small>'+d+'</small>'+(t?'<span class="pu-'+t[0].toLowerCase()+'" data-desde="'+t[1]+'" data-j="'+(ordenDia[t[1]]-1)+'">'+t[0]+'</span>':'')+'</div>'}
var redes=
'<div class="pu">'+
  '<div class="pu-cal"><div class="pu-cal-top"><b>Marzo</b><span class="pu-listo" data-desde="4">✓ 12 piezas listas para publicar</span></div><div class="pu-sem"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i></div><div class="pu-dias">'+dias+'</div></div>'+
  '<div class="pu-cel"><div class="pu-perfil"><span class="pu-avatar">P</span><div><b>pulso.run</b><small>Corré mejor, cada semana.</small></div></div>'+
    '<div class="pu-feed">'+post(1,"5K<br><small>en 24 min</small>","a")+post(3,"▶ Técnica","b")+post(2,"1/6<br><small>Cómo empezar</small>","c")+post(1,"+12 %<br><small>ritmo</small>","d")+post(3,"▶ Detrás de escena","e")+post(2,"Plan de 8 semanas","f")+post(1,"NUEVA<br>RUTA","g")+post(2,"3 errores al correr","h")+post(3,"▶ Día de carrera","i")+'</div>'+
  '</div>'+
'</div>';


/* mini detalles dentro de las tarjetas de "Cómo lo hacemos" (por servicio, uno por paso) */
var MINI_PROCESO={branding:[
  '<div class="mn-chat"><p class="mn-glob a">Hola, quiero renovar la imagen de mi negocio.<small>10:24</small></p><p class="mn-glob b">¡Genial! Contame qué vendés y a quién le hablás.<small>10:25 <b>✓✓</b></small></p><span class="mn-pill"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>El tiempo necesario · por mensaje o llamada</span></div>',
  '<div class="mn-mood"><i class="m1"><small>color</small></i><i class="m2"><small>estilo</small></i><i class="m3"><small>tipo</small><b>Aa</b></i><i class="m4"><small>textura</small></i></div>',
  '<div class="mn-ejes"><svg viewBox="0 0 200 180"><g class="mn-guia"><path d="M100 20 172 145H28z"/><path d="M100 62 136 124H64z"/><path d="M100 20v80M172 145l-72-45M28 145l72-45"/></g><path class="mn-forma" d="M100 34 150 133H58z"/></svg><span class="e1">Cercana</span><span class="e2">Técnica</span><span class="e3">Audaz</span><b>“Energía clara”</b></div>',
  '<div class="mn-ident"><div class="mn-tira"><i style="--c:#0B1020"></i><i style="--c:#C8F04A"></i><i style="--c:#7C5CFF"></i><i style="--c:#E9ECF5"></i><i style="--c:#FF5A4E"></i></div><p class="mn-aa">Aa <small>DM Sans · <em>Fraunces</em></small></p><p class="mn-voz"><small>Tono de voz</small><span>Claro</span><span>Cercano</span><span>Seguro</span></p></div>',
  '<div class="mn-manual"><div class="mn-tapa"><b></b><p>Manual<br>de marca</p><small>PDF · 24 págs.</small></div><div class="mn-arch"><span>PNG</span><span>SVG</span><span>PDF</span><span class="cv">Canva</span></div></div>'
],
web:[
  '<div class="mn-obj"><p>Objetivos de tu web</p><span class="si">Recibir consultas</span><span class="si">Mostrar trabajos</span><span>Turnos online</span></div>',
  '<div class="mn-mapa"><b class="r">Inicio</b><svg viewBox="0 0 300 40" preserveAspectRatio="none"><path d="M150 0v14M50 14h200M50 14v26M150 14v26M250 14v26"/></svg><div><b>Servicios</b><b>Casos</b><b>Contacto</b></div><div class="h"><i></i><i></i><i></i></div></div>',
  '<div class="mn-wire"><i class="n"></i><div><i class="t"></i><i class="t c"></i><i class="b"></i></div><i class="im"></i><i class="k"></i><i class="k"></i><i class="k"></i></div>',
  '<div class="mn-code"><pre><span class="c">// hecho a medida</span>\n<span class="k">section</span>.hero {\n  display: <span class="v">grid</span>;\n  gap: <span class="v">clamp(16px, 4vw, 48px)</span>;\n}</pre><p><span>▯ mobile</span><b>↔</b><span>▭ desktop</span></p></div>',
  '<div class="mn-dom"><p><i class="ok"></i><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none"/></svg>orbitalabs.nodenda.shop</p><small>● En línea · conexión segura</small></div>'
],
tienda:[
  '<div class="mn-chat"><p class="mn-glob a">Hola, quiero que mi tienda se vea más profesional.<small>10:24</small></p><p class="mn-glob b">¡Dale! Pasame el link y contame qué vendés.<small>10:25 <b>✓✓</b></small></p><span class="mn-pill"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>El tiempo necesario · por mensaje o llamada</span></div>',
  '<div class="mn-obj"><p>Tu tienda hoy</p><span class="no">Portada poco clara</span><span class="no">Fichas sin buenas fotos</span><span class="si">Productos cargados</span></div>',
  '<div class="mn-wire mn-shop"><i class="n"></i><i class="ban"></i><i class="p"></i><i class="p"></i><i class="p"></i></div>',
  '<div class="mn-ajustes"><p><span>Medios de pago</span><i class="sw on"></i></p><p><span>Envíos</span><i class="sw on"></i></p><p><span>Carga de productos</span><b>✓</b></p></div>',
  '<div class="mn-revision"><div class="cel"><i></i><i></i><i></i></div><div class="pc"><i></i><i></i><i></i></div><p><span>Celular ✓</span><span>Compu ✓</span></p></div>'
],
redes:[
  '<div class="mn-chat"><p class="mn-glob a">Hola, quiero ordenar las redes de mi negocio.<small>10:24</small></p><p class="mn-glob b">¡Buenísimo! Contame a quién le querés hablar este mes.<small>10:25 <b>✓✓</b></small></p><span class="mn-pill"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>El tiempo necesario · por mensaje o llamada</span></div>',
  '<div class="mn-cal"><p>Plan del pack</p><div>'+(function(){var s="",m={2:"a",4:"b",6:"c",9:"a",11:"b",13:"c"};for(var i=1;i<=14;i++)s+='<i class="'+(m[i]||"")+'">'+i+'</i>';return s})()+'</div></div>',
  '<div class="mn-pieza"><div class="pz1"><b>3 errores</b><small>al empezar</small></div><div class="pz2"><span>▶</span></div><div class="pz3"><i></i><i></i><i></i></div></div>',
  '<div class="mn-copy"><p><b>pulso.run</b> Correr no es ir rápido, es ir constante. 🏃 Guardalo para tu próxima salida.</p><small>#running #constancia</small></div>',
  '<div class="mn-manual"><div class="mn-tapa"><b></b><p>Tu mes<br>de contenido</p><small>listo para publicar</small></div><div class="mn-arch"><span>PNG</span><span>MP4</span><span class="cv">Canva</span><span class="cv">Copys</span></div></div>'
]};
window.PAGINAS_PROCESO_MINI=MINI_PROCESO;
document.addEventListener("pgpaso",function(ev){
  var esc=ev.target,k=ev.detail;if(!esc.closest||!esc.closest(".e-redes")||k<1||k>3||document.documentElement.classList.contains("quieto"))return;
  var base=esc.getBoundingClientRect();
  esc.querySelectorAll('.pu-dia span[data-desde="'+k+'"]').forEach(function(d){
    var j=d.getAttribute("data-j"),p=esc.querySelector('.pu-post[data-desde="'+k+'"][data-j="'+j+'"]');if(!p)return;
    setTimeout(function(){
      var a=d.getBoundingClientRect(),b=p.getBoundingClientRect(),v=document.createElement("i");v.className="pu-vuela pu-v"+k;
      v.style.left=(a.left-base.left+a.width/2-6)+"px";v.style.top=(a.top-base.top+a.height/2-6)+"px";esc.appendChild(v);
      var dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
      var an=v.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.5+"px,"+(dy*.5-40)+"px) scale(1.3)",opacity:1,offset:.5},{transform:"translate("+dx+"px,"+dy+"px) scale(.6)",opacity:0}],{duration:760,easing:"cubic-bezier(.22,1,.36,1)"});
      an.onfinish=function(){v.remove()};
    },(+j*.45)*1000+150);
  });
});
window.PAGINAS_ESCENAS_HTML={branding:branding,web:web,tienda:tienda,redes:redes};
})();
