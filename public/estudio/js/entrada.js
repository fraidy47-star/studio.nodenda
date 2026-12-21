/* Entrada del inicio: persiana, frase y la pantalla que pasa de un dispositivo al otro hasta ser la página.
   Se ve una vez por visita (?entrada la fuerza, ?en=ms la congela para revisarla). */
(function(){
"use strict";
var raiz=document.documentElement,show=document.querySelector(".show");if(!show)return;
var q=new URLSearchParams(location.search),en=q.has("en")?+q.get("en"):null,forzar=q.has("entrada")||en!=null;
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,ya=false;
/* visita nueva (otro navegador, otro equipo, o el navegador cerrado y abierto de nuevo): la intro vuelve a salir y la página arranca arriba de todo.
   Recargar o volver desde otra página del sitio sigue como antes. */
var nueva=false;try{var ult=+sessionStorage.getItem("entradaUltima")||0;nueva=!ult||Date.now()-ult>30*60*1000;if(nueva){sessionStorage.removeItem("entrada2");sessionStorage.removeItem("entradaIntento")}}catch(e){nueva=true}
var marcarVisita=function(){try{sessionStorage.setItem("entradaUltima",String(Date.now()))}catch(e){}};
marcarVisita();
var arriba=function(){if(nueva)scrollTo(0,0)};
if(nueva){if("scrollRestoration" in history)history.scrollRestoration="manual";arriba();addEventListener("load",function(){arriba();setTimeout(arriba,0)},{once:true})}
try{ya=sessionStorage.getItem("entrada2")==="1"}catch(e){}
var corto=false;try{corto=sessionStorage.getItem("entradaIntento")==="1"}catch(e){}
if(q.has("vista")||((ya||corto)&&!forzar)||quieto){show.remove();try{sessionStorage.setItem("entrada2","1")}catch(e){}return}
try{sessionStorage.setItem("entradaIntento","1")}catch(e){}
raiz.classList.add("entrando","mostrando");

var $=function(s,c){return(c||show).querySelector(s)},$$=function(s,c){return[].slice.call((c||show).querySelectorAll(s))};
var W=innerWidth,H=innerHeight,movil=W<=760;
var ARCO="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z";
var F="img/proyectos/";

/* armado */
show.innerHTML='<section class="capa c-persiana" aria-hidden="true"><div class="p-fondo"></div><div class="tablas"></div><div class="solo-punto"></div></section>'+
 '<section class="capa c-luz" aria-hidden="true"><div class="l-fondo"></div><div class="lockup l-lockup"><svg viewBox="0 0 100 100"><path class="l-arco" fill="currentColor" d="'+ARCO+'"/><circle class="l-hueco" cx="80" cy="80" r="13" fill="#ff2e7e" style="transform-box:fill-box;transform-origin:50% 50%"/></svg><div class="l-texto"><p class="l-frase"></p></div></div>'+
 '<span class="d-par d-izq">(</span><span class="d-par d-der">)</span><div class="dev"><div class="d-pant"><iframe class="d-a" tabindex="-1" title="Vista de la página" loading="eager"></iframe><iframe class="d-b" tabindex="-1" title="Vista de la página" loading="eager"></iframe></div><i class="d-notch"></i></div><div class="d-base"></div></section>'+
 '<button class="s-saltar sw-micro" type="button">Saltar intro</button>';
var marcaHTML='<div class="sw-marca"><span class="studio">'+"Studio".split("").map(function(c){return"<span>"+c+"</span>"}).join("")+'</span><span class="nombre">'+"nodenda".split("").map(function(c){return"<span>"+c+"</span>"}).join("")+'<span class="pto"></span></span></div>';
var tablasHTML="";for(var i=0;i<10;i++)tablasHTML+='<div class="tabla" style="--i:'+i+'">'+marcaHTML+'</div>';
$(".tablas").innerHTML=tablasHTML;$(".solo-punto").innerHTML=marcaHTML;
var pf=$(".p-fondo");
var modoPersiana=H>W?(W<=540?"mobile":"tablet"):"desktop";
/* respaldo: el primer cuadro del mismo video, así si el celu no reproduce el video (por ejemplo, el iPhone en ahorro de batería) se ve el mosaico nuevo quieto */
var posterPersiana="video/entrada/persiana-"+modoPersiana+".jpg";
var videoPersiana="video/entrada/persiana-"+modoPersiana+".mp4";
pf.innerHTML='<img class="p-respaldo" src="'+posterPersiana+'" alt="" fetchpriority="high" decoding="async"><video class="p-mosaico" muted playsinline webkit-playsinline autoplay loop preload="auto" poster="'+posterPersiana+'" aria-hidden="true"><source src="'+videoPersiana+'" type="video/mp4"></video>';
var videoPersianaEl=$(".p-mosaico");videoPersianaEl.muted=true;videoPersianaEl.defaultMuted=true;
var promesaVideo=videoPersianaEl.play();
if(promesaVideo&&promesaVideo.catch)promesaVideo.catch(function(){});
$(".l-frase").innerHTML=[["¿Y","si","tu","marca"],["se","viera","bien"],["en","todas","las"],['<em class="forma">pantallas?<i class="subrayado"></i></em>']].map(function(r){return'<span class="r">'+r.map(function(w){return'<span class="w"><span>'+w+"</span></span>"}).join(" ")+"</span>"}).join("");

/* medidas: la frase sube y debajo aparece el otro dispositivo entre paréntesis */
var dev=$(".dev"),pant=$(".d-pant"),ia=$(".d-a"),ib=$(".d-b"),base=$(".d-base"),notch=$(".d-notch");
var AW=movil?1440:390,AH=movil?900:844;          /* el otro dispositivo: compu si se ve en celu, celu si se ve en compu */
var nuevoE=false;try{nuevoE=/[?&]nuevo(&|=|$)/.test(location.search)||sessionStorage.getItem("nuevo")==="1"}catch(e){}
var url=location.pathname.replace(/[^/]*$/,"")+"?vista&mini"+(nuevoE?"&nuevo":"");
ia.style.width=AW+"px";ia.style.height=AH+"px";ib.style.width=W+"px";ib.style.height=H+"px";
function caja(sw,sh,tipo,cx,cy){var b=tipo==="celu"?Math.max(3,Math.round(sw*.045)):Math.max(3,Math.round(sw*.022));var w=sw+2*b,h=sh+2*b;return{x:cx-w/2,y:cy-h/2,w:w,h:h,b:b,r:tipo==="celu"?Math.round(w*.14):Math.round(b*1.6),sw:sw,sh:sh,tipo:tipo}}
var tA=movil?"compu":"celu",tB=movil?"celu":"compu";
function porAlto(sh,asp){return[sh*asp,sh]}function porAncho(sw,asp){return[sw,sw/asp]}
var aspA=AW/AH,aspB=W/H;
var fr=$(".l-frase").getBoundingClientRect();
var chicoH=movil?Math.min(H*.13,120):Math.min(H*.16,150);
var d0s=tA==="compu"?porAlto(chicoH*.8,aspA):porAlto(chicoH,aspA);
var gap=movil?26:30,bloque=fr.height+gap+chicoH+(tA==="compu"?10:0);
var sube=fr.top-(H-bloque)/2;
var s0=caja(d0s[0],d0s[1],tA,W/2,fr.bottom-sube+gap+chicoH/2);
var s1d=tA==="compu"?porAncho(Math.min(W*.86,1100),aspA):porAlto(Math.min(H*.7,700),aspA);if(s1d[1]>H*.66){s1d=porAlto(H*.66,aspA)}
var s1=caja(s1d[0],s1d[1],tA,W/2,H*.47);
var s2d=tB==="celu"?porAlto(H*.68,aspB):porAncho(Math.min(W*.6,1000),aspB);if(s2d[1]>H*.66){s2d=porAlto(H*.66,aspB)}
var s2=caja(s2d[0],s2d[1],tB,W/2,H*.47);
var s3={x:0,y:0,w:W,h:H,b:0,r:0,sw:W,sh:H,tipo:tB};
function kd(s){return{left:s.x+"px",top:s.y+"px",width:s.w+"px",height:s.h+"px",padding:s.b+"px",borderRadius:s.r+"px"}}
function kp(s){return{borderRadius:Math.max(0,s.r-s.b)+"px"}}
function esc(s,IW,IH,cubre){var k=cubre?Math.max(s.sw/IW,s.sh/IH):s.sw/IW;return{transform:"translate("+((s.sw-IW*k)/2)+"px,0) scale("+k+")"}}
function kb(s){var bw=s.w*1.16,bh=Math.max(4,s.w*.028);return{left:(s.x+s.w/2-bw/2)+"px",top:(s.y+s.h-1)+"px",width:bw+"px",height:bh+"px"}}
function kn(s){var nw=s.sw*.3,nh=Math.max(3,s.sw*.045);return{left:(s.w/2-nw/2)+"px",top:(s.b+s.sh*.012)+"px",width:nw+"px",height:nh+"px"}}
var parTam=s0.h*1.35;
$$(".d-par").forEach(function(p,k){p.style.fontSize=parTam+"px";p.style.top=(s0.y+s0.h/2)+"px";p.style.left=(k?s0.x+s0.w+parTam*.08:s0.x-parTam*.42)+"px"});

/* motor */
var LENTO=1.2,momentos={},lista=[],heroLista=[],usados=new Set(),relojes=[];
function A(el,kf,t,d,ease,fill,enHero){if(!el)return;var f=fill||(usados.has(el)?"forwards":"both");usados.add(el);var an=el.animate(kf,{duration:Math.max(1,d*LENTO),delay:t*LENTO,easing:ease||"linear",fill:f});lista.push(an);if(enHero)heroLista.push(an)}
function AA(els,kf,t,d,ease,paso,fill){els.forEach(function(e,k){A(e,kf,t+k*(paso||0),d,ease,fill)})}
var E1="cubic-bezier(.16,1,.3,1)",E2="cubic-bezier(.7,0,.2,1)",REBOTE="cubic-bezier(.3,1.6,.5,1)";
var avisos=[];function C(t,f){avisos.push([t*LENTO,f])}
var capas={p:$(".c-persiana"),l:$(".c-luz")},seq=["p","l"];
seq.forEach(function(k,z){capas[k].style.zIndex=z+1});
function circulo(capa,t){A(capa,[{clipPath:"circle(0% at 50% 50%)"},{clipPath:"circle(75% at 50% 50%)"}],t,520,E2)}

function persiana(t){
 var tablas=$$(".tabla");
 AA(tablas,[{transform:"rotateY(0deg) scaleY(0)"},{transform:"rotateY(0deg) scaleY(1)"}],t,420,E2,28);
 $$(".sw-marca").forEach(function(m){
  AA($$(".studio span",m),[{transform:"translateY(110%)"},{transform:"none"}],t+380,520,E1,28);
  AA($$(".nombre span",m),[{transform:"translateY(105%)"},{transform:"none"}],t+520,760,E1,45);
 });
 var pto=$(".solo-punto .pto"),r=pto.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 var lejos=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))*2.2/Math.max(r.width,4);
 pto.style.transformOrigin="50% 50%";
 A(pto,[{transform:"translateY(105%)",opacity:0},{transform:"none",opacity:1}],t+520+7*45,760,E1);
 AA($$(".p-fondo .p-respaldo,.p-fondo .p-mosaico"),[{opacity:1,transform:"scale(1.12)"},{opacity:1,transform:"scale(1)"}],t+1050,1600,E1,0,"forwards");
 AA(tablas,[{transform:"rotateY(0deg) scaleY(1)"},{transform:"rotateY(66deg) scaleY(1)"}],t+1350,620,E2,30);
 AA(tablas,[{transform:"rotateY(66deg) scaleY(1)"},{transform:"rotateY(90deg) scaleY(1)"}],t+2250,380,E2,22);
 A(pto,[{transform:"scale(1)"},{transform:"scale("+lejos+")"}],t+2420,560,"cubic-bezier(.8,0,.6,1)");
 return 2950;
}
function pantallas(t){
 var capa=capas.l;circulo(capa,t);
 A($(".l-lockup .l-hueco"),[{transform:"scale(0)"},{transform:"scale(1.25)",offset:.7},{transform:"scale(1)"}],t+260,520,"ease-out");
 AA($$(".l-frase .w>span"),[{transform:"translateY(110%) rotate(6deg)"},{transform:"none"}],t+420,760,E1,70);
 var pa=$(".l-frase .forma");pa.style.display="inline-block";
 A(pa,[{color:"#f4f3ee"},{color:"#ff2e7e"}],t+1050,360,"linear");
 A(pa,[{transform:"none"},{transform:"scale(1.08) rotate(-2deg)"},{transform:"none"}],t+1050,600,"ease-out");
 A($(".l-frase .subrayado"),[{transform:"scaleX(0)"},{transform:"scaleX(1)"}],t+1180,440,E2);
 /* la frase sube y aparece el otro dispositivo entre paréntesis */
 var T=t+1600;momentos.T=T;
 A($(".l-lockup svg"),[{opacity:1},{opacity:0}],T,320,E2);
 A($(".l-texto"),[{transform:"none"},{transform:"translateY("+(-sube)+"px)"}],T,620,E2);
 A(dev,[Object.assign(kd(s0),{opacity:0,transform:"translateY(24px) scale(.7)"}),Object.assign(kd(s0),{opacity:1,transform:"none"})],T+300,620,E1);
 A(pant,[kp(s0),kp(s0)],T+300,1,"linear");
 A(ia,[esc(s0,AW,AH),esc(s0,AW,AH)],T+300,1,"linear");
 A(ib,[{opacity:0},{opacity:0}],T,1,"linear");
 if(tA==="compu")A(base,[Object.assign(kb(s0),{opacity:0}),Object.assign(kb(s0),{opacity:1})],T+500,420,E1);
 else A(notch,[Object.assign(kn(s0),{opacity:0}),Object.assign(kn(s0),{opacity:1})],T+500,420,E1);
 AA($$(".d-par"),[{opacity:0,transform:"translateY(-50%) scale(.6)"},{opacity:1,transform:"translateY(-50%)"}],T+380,560,REBOTE,90);
 /* el otro dispositivo crece al centro */
 var U=T+1000;
 A($(".l-texto"),[{opacity:1},{opacity:0}],U,380,E2);
 AA($$(".d-par"),[{opacity:1},{opacity:0}],U,260,"linear");
 A(dev,[kd(s0),kd(s1)],U,700,E2);A(pant,[kp(s0),kp(s1)],U,700,E2);A(ia,[esc(s0,AW,AH),esc(s1,AW,AH)],U,700,E2);
 if(tA==="compu")A(base,[Object.assign(kb(s0),{opacity:1}),Object.assign(kb(s1),{opacity:1})],U,700,E2);
 else A(notch,[kn(s0),kn(s1)],U,700,E2);
 A($(".l-fondo"),[{backgroundColor:"#0f3d2e"},{backgroundColor:"#07110d"}],U,700,E2);
 /* se acomoda al dispositivo de quien mira */
 var V=U+1250;momentos.V=V;
 A(dev,[kd(s1),kd(s2)],V,750,E2);A(pant,[kp(s1),kp(s2)],V,750,E2);
 /* rediseño: el cambio de dispositivo es un giro 3D completo */
 if(nuevoE){A(dev,[{transform:"perspective(1600px) rotateY(0deg) rotateX(0deg) scale(1)"},{transform:"perspective(1600px) rotateY(190deg) rotateX(8deg) scale(.78)",offset:.5},{transform:"perspective(1600px) rotateY(360deg) rotateX(0deg) scale(1)"}],V-80,980,"cubic-bezier(.65,0,.25,1)")}
 A(ia,[Object.assign(esc(s1,AW,AH),{opacity:1}),Object.assign(esc(s2,AW,AH,true),{opacity:0})],V,750,E2);
 A(ib,[Object.assign(esc(s1,W,H,true),{opacity:0}),Object.assign(esc(s2,W,H),{opacity:1})],V,750,E2);
 if(tA==="compu"){A(base,[Object.assign(kb(s1),{opacity:1}),Object.assign(kb(s2),{opacity:0})],V,500,E2);A(notch,[Object.assign(kn(s2),{opacity:0}),Object.assign(kn(s2),{opacity:1})],V+600,350,E1)}
 else{A(notch,[Object.assign(kn(s1),{opacity:1}),Object.assign(kn(s2),{opacity:0})],V,400,E2);A(base,[Object.assign(kb(s2),{opacity:0}),Object.assign(kb(s2),{opacity:1})],V+600,350,E1)}
 /* zoom hasta que desaparecen los bordes y queda la página */
 var Z=V+1250;
 A(dev,[kd(s2),kd(s3)],Z,650,E2);A(pant,[kp(s2),kp(s3)],Z,650,E2);A(ib,[esc(s2,W,H),esc(s3,W,H)],Z,650,E2);
 if(tB==="celu")A(notch,[Object.assign(kn(s2),{opacity:1}),Object.assign(kn(s3),{opacity:0})],Z,500,E2);
 else A(base,[Object.assign(kb(s2),{opacity:1}),Object.assign(kb(s3),{opacity:0})],Z,500,E2);
 return Z+650-t;
}
/* cierre: la página real ya está debajo, igual a la pantalla; se va el telón */
function cierre(t){
 C(t-900,function(){raiz.classList.remove("entrando");despertar()});
 A(show,[{opacity:1},{opacity:0}],t+60,260,"linear");
 return 340;
}

var fn={p:persiana,l:pantallas},t=200,inicios=[];
seq.forEach(function(k){inicios.push(t);t+=fn[k](t)});
seq.forEach(function(k,z){if(z<seq.length-1)A(capas[k],[{opacity:0},{opacity:0}],inicios[z+1]+820,1,"linear","forwards")});
/* las pantallitas cargan la portada recién cuando termina la persiana (primero la que aparece antes y después la otra):
   así no le sacan fuerza al celu mientras corre la persiana ni bajan dos veces lo que la página todavía está bajando.
   Igual sobran más de dos segundos hasta que se ven. */
var cargoB=false;function cargarB(){if(cargoB)return;cargoB=true;ib.src=url}
C(inicios[1],function(){ia.addEventListener("load",cargarB);ia.src=url});
C(momentos.T,cargarB);
/* cuando la persiana ya no se ve, se suelta el video para liberar memoria del celu */
C(inicios[1]+900,function(){try{videoPersianaEl.pause();videoPersianaEl.removeAttribute("autoplay");[].slice.call(videoPersianaEl.querySelectorAll("source")).forEach(function(x){x.remove()});videoPersianaEl.load()}catch(e){}});
var total=(t+cierre(t))*LENTO;
/* lo que todavía no se ve (o ya no se ve) queda con visibility:hidden: el celu no lo pinta mientras tanto.
   No cambia nada a la vista: en esos tramos ya está tapado, recortado o con opacidad 0. */
var fin=total/LENTO;
function oculto(el,a,b){if(!el)return;var kf=[];
 if(a>0)kf.push({visibility:"visible",offset:0},{visibility:"visible",offset:a/fin});
 kf.push({visibility:"hidden",offset:a/fin},{visibility:"hidden",offset:Math.min(b,fin)/fin});
 if(b<fin)kf.push({visibility:"visible",offset:b/fin},{visibility:"visible",offset:1});
 A(el,kf,0,fin,"linear","both")}
oculto(capas.l,0,inicios[1]);                              /* la capa de las pantallas, hasta que abre su círculo */
oculto(capas.p,inicios[1]+820,fin);                        /* la persiana, desde que queda con opacidad 0 */
oculto(dev,0,momentos.T+300);                              /* el dispositivo, hasta que aparece */
oculto(ib,0,momentos.V);                                   /* la pantalla de quien mira, hasta que empieza a fundirse */
oculto(ia,momentos.V+750,fin);                             /* la otra pantalla, desde que terminó de irse */

/* mientras la intro tapa la página, las animaciones que se repiten sin fin debajo (el halo del foco, los brillos de los botones,
   la cinta...) quedan en pausa: nadie las ve y el celu no las dibuja. Siguen solas antes de que se vaya el telón. */
var dormidas=[];
function dormir(){if(!document.getAnimations)return;document.getAnimations().forEach(function(a){try{var tg=a.effect&&a.effect.target;
 if(a.playState==="running"&&tg&&!show.contains(tg)&&a.effect.getComputedTiming().iterations===Infinity){a.pause();dormidas.push(a)}}catch(e){}})}
function despertar(){var d=dormidas;dormidas=[];d.forEach(function(a){try{a.play()}catch(e){}})}
C(inicios[1],dormir);
/* si el video no arrancó solo al cargar, se intenta de nuevo justo antes de que aparezca */
C(inicios[0]+1000,function(){try{if(videoPersianaEl.paused){var pv=videoPersianaEl.play();if(pv&&pv.catch)pv.catch(function(){})}}catch(e){}});
var cerrado=false;
function limpiar(){if(cerrado)return;cerrado=true;despertar();relojes.forEach(clearTimeout);heroLista.forEach(function(a){try{a.cancel()}catch(e){}});raiz.classList.remove("entrando","mostrando");try{sessionStorage.setItem("entrada2","1")}catch(e){}show.remove();arriba();if("scrollRestoration" in history)history.scrollRestoration="auto";removeEventListener("keydown",tecla)}
function saltar(){if(cerrado)return;despertar();heroLista.forEach(function(a){try{a.cancel()}catch(e){}});raiz.classList.remove("entrando");lista.forEach(function(a){try{a.pause()}catch(e){}});var f=show.animate([{opacity:1},{opacity:0}],{duration:380,easing:"ease-out",fill:"forwards"});f.onfinish=limpiar;relojes.push(setTimeout(limpiar,600))}
function tecla(e){if(e.key==="Escape"||e.key===" "||e.key==="Enter"){e.preventDefault();saltar()}}
$(".s-saltar").addEventListener("click",saltar);
addEventListener("keydown",tecla);

if(en!=null){lista.forEach(function(a){a.pause();a.currentTime=en});avisos.forEach(function(c){if(c[0]<=en)c[1]()});return}
lista.forEach(function(a){a.pause()});
var arranco=false;function arrancar(){if(arranco||cerrado)return;arranco=true;dormir();lista.forEach(function(a){a.play()});avisos.forEach(function(c){relojes.push(setTimeout(c[1],c[0]))});relojes.push(setTimeout(limpiar,total+80))}
Promise.all([document.fonts?document.fonts.ready:0].concat($$(".p-fondo img,.l-marco img").slice(0,6).map(function(i){return i.decode?i.decode().catch(function(){}):0}))).then(arrancar);
relojes.push(setTimeout(arrancar,1200));
})();
