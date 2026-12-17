/* STUDIO NODENDA · escenas animadas de cada servicio, hechas en código (sin fotos).
   Cada escena tiene capas que se muestran según el paso: .c0, .c1... (una por paso)
   y piezas con data-desde="k" que aparecen desde el paso k y se quedan. */
(function(){
"use strict";
var logoKvanta='<svg viewBox="0 0 100 100" class="kv-marca"><rect x="20" y="16" width="16" height="68" rx="3"/><path d="M42 50 70 16h20L62 50l28 34H70z"/><circle cx="80" cy="80" r="0" class="kv-punto"/></svg>';
var marcaK='<svg viewBox="0 0 100 100"><rect x="20" y="16" width="16" height="68" rx="3" fill="currentColor"/><path d="M42 50 70 16h20L62 50l28 34H70z" fill="currentColor"/></svg>';

/* BRANDING · Kvanta, energía solar inteligente */
var branding=
'<div class="kv">'+
  '<div class="capa c0"><svg viewBox="0 0 400 300" class="kv-boceto"><g><circle cx="200" cy="150" r="110"/><circle cx="200" cy="150" r="70"/><line x1="40" y1="150" x2="360" y2="150"/><line x1="200" y1="20" x2="200" y2="280"/><line x1="90" y1="40" x2="310" y2="260"/><line x1="310" y1="40" x2="90" y2="260"/><rect x="150" y="100" width="20" height="100"/><path d="M178 150 220 100h30l-42 50 42 50h-30z"/></g></svg><p class="kv-nota">grilla · proporción · trazo</p></div>'+
  '<div class="capa c1"><div class="kv-logo">'+logoKvanta+'<span>kvanta</span></div><p class="kv-nota">energía que se ve</p></div>'+
  '<div class="capa c2"><div class="kv-paleta">'+[["Noche","#0B1020"],["Voltio","#C8F04A"],["Plasma","#7C5CFF"],["Niebla","#E9ECF5"],["Brasa","#FF5A4E"]].map(function(c,i){return '<div style="--c:'+c[1]+';--i:'+i+'"><b>'+c[0]+'</b><small>'+c[1]+'</small></div>'}).join("")+'</div></div>'+
  '<div class="capa c3"><div class="kv-tipo"><p class="kv-aa">Aa</p><div><p class="kv-mono">Display · DM Sans 600</p><p class="kv-frase">La energía del sol,<br><em>medida en tiempo real.</em></p><p class="kv-mono">Acento · Fraunces itálica</p></div></div></div>'+
  '<div class="capa c4"><div class="kv-apps">'+
    '<div class="kv-icono">'+marcaK+'</div>'+
    '<div class="kv-cel"><div class="kv-cel-top"><span>kvanta</span><i></i></div><p class="kv-mono">Hoy generaste</p><p class="kv-dato">18,4<small> kWh</small></p><div class="kv-barras">'+[40,62,55,80,92,70,98].map(function(v,i){return '<i style="--v:'+v+'%;--i:'+i+'"></i>'}).join("")+'</div><p class="kv-ok">● Paneles al 98 %</p></div>'+
    '<div class="kv-tarjeta"><div>'+marcaK+'</div><p><b>Lucía Ferrer</b><br>Ingeniería de producto</p><p class="kv-mono">kvanta.energy</p></div>'+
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
        '<div class="ob-hero"><div><p class="ob-tag">● Software + IA</p><h4>Software que <em>piensa</em> con tu negocio.</h4><p>Automatizamos procesos, conectamos datos y armamos herramientas a medida.</p><a class="ob-cta">Agendar demo →</a></div><div class="ob-visual"><span class="ob-anillo a1"></span><span class="ob-anillo a2"></span><span class="ob-nucleo"></span><span class="ob-sat s1"></span><span class="ob-sat s2"></span></div></div>'+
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
    '<div class="hl-top"><strong>halo</strong><span class="hl-carro">🛒<i data-desde="1">1</i></span></div>'+
    '<div class="capa c0"><p class="hl-tit">Escuchá distinto.</p><div class="hl-grilla">'+producto("Halo Buds","$89.900","#7C5CFF","buds")+producto("Halo Max","$214.000","#0f3d2e","max")+producto("Halo Mini","$54.900","#FF5A4E","mini")+producto("Funda","$12.900","#c8e64a","funda")+'</div></div>'+
    '<div class="capa c1"><div class="hl-foto grande" style="--c:#7C5CFF"><span class="hl-buds"></span></div><p class="hl-tit">Halo Buds</p><p class="hl-precio">$89.900 <small>6 cuotas</small></p><p class="hl-chips"><span class="on">Grafito</span><span>Niebla</span></p><a class="hl-boton">Agregar al carrito</a></div>'+
    '<div class="capa c2"><p class="hl-tit">Checkout</p><div class="hl-linea"><span>Halo Buds · Grafito</span><b>$89.900</b></div><div class="hl-linea"><span>Envío a domicilio</span><b>Gratis</b></div><div class="hl-linea"><span>Tarjeta · 6 cuotas</span><b>✓</b></div><a class="hl-boton">Pagar $89.900</a><p class="hl-seguro">🔒 Pago seguro</p></div>'+
    '<div class="capa c3 hl-noche"><p class="hl-hora">03:12</p><p class="hl-dia">jueves</p><div class="hl-noti"><p><b>Nueva venta · $89.900</b></p><span>Halo Buds · Pago aprobado · Envío listo</span></div><div class="hl-noti n2"><p><b>Stock actualizado</b></p><span>Quedan 23 Halo Buds Grafito</span></div></div>'+
  '</div>'+
  '<div class="hl-luna" data-desde="3">🌙 Vos, durmiendo</div>'+
'</div>';

/* REDES · Pulso, app de running */
function post(k,txt,cls){return '<div class="pu-post '+cls+'" data-desde="'+k+'"><span>'+txt+'</span></div>'}
var dias="",tipo={1:["Placa",1],3:["Reel",3],5:["Carrusel",2],8:["Placa",1],10:["Reel",3],12:["Carrusel",2],15:["Placa",1],17:["Reel",3],19:["Carrusel",2],22:["Placa",1],24:["Reel",3],26:["Carrusel",2]};
for(var d=1;d<=28;d++){var t=tipo[d];dias+='<div class="pu-dia"><small>'+d+'</small>'+(t?'<span class="pu-'+t[0].toLowerCase()+'" data-desde="'+t[1]+'">'+t[0]+'</span>':'')+'</div>'}
var redes=
'<div class="pu">'+
  '<div class="pu-cal"><div class="pu-cal-top"><b>Marzo</b><span class="pu-listo" data-desde="4">✓ 12 piezas listas para publicar</span></div><div class="pu-sem"><i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i></div><div class="pu-dias">'+dias+'</div></div>'+
  '<div class="pu-cel"><div class="pu-perfil"><span class="pu-avatar">P</span><div><b>pulso.run</b><small>Corré mejor, cada semana.</small></div></div>'+
    '<div class="pu-feed">'+post(1,"5K<br><small>en 24 min</small>","a")+post(3,"▶ Técnica","b")+post(2,"1/6<br><small>Cómo empezar</small>","c")+post(1,"+12 %<br><small>ritmo</small>","d")+post(3,"▶ Detrás de escena","e")+post(2,"Plan de 8 semanas","f")+post(1,"NUEVA<br>RUTA","g")+post(2,"3 errores al correr","h")+post(3,"▶ Día de carrera","i")+'</div>'+
  '</div>'+
'</div>';

window.PAGINAS_ESCENAS_HTML={branding:branding,web:web,tienda:tienda,redes:redes};
})();
