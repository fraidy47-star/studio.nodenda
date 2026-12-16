/* Entrada del inicio: intro, persiana, frase y luz por los servicios, y el signo cae en el logo.
   Se ve una vez por visita (?entrada la fuerza, ?en=ms la congela para revisarla). */
(function(){
"use strict";
var raiz=document.documentElement,show=document.querySelector(".show");if(!show)return;
var q=new URLSearchParams(location.search),en=q.has("en")?+q.get("en"):null,forzar=q.has("entrada")||en!=null;
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,ya=false;
try{ya=sessionStorage.getItem("entrada2")==="1"}catch(e){}
if((ya&&!forzar)||quieto){show.remove();return}
raiz.classList.add("entrando","mostrando");

/* Cuando esté el video de branding, poné acá su ruta, por ejemplo "video/branding-nodenda.mp4". Mientras tanto se usan las fotos. */
var VIDEO_PERSIANA="";

var $=function(s,c){return(c||show).querySelector(s)},$$=function(s,c){return[].slice.call((c||show).querySelectorAll(s))};
var W=innerWidth,H=innerHeight,movil=W<=760;
var ARCO="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z";
var F="img/proyectos/",S=[
 {id:"branding",n:"01",nombre:"Branding",txt:"Logo y variantes · Paleta y tipografías · Manual de uso",fotos:["branding-4","branding-5","branding-2"]},
 {id:"web",n:"02",nombre:"Sitios web",txt:"Diseño a medida · Celular y computadora · Hosting incluido",fotos:["web-1"]},
 {id:"tienda",n:"03",nombre:"Tiendas online",txt:"Tienda Negocio, Tiendanube o Shopify · Pagos y envíos",fotos:["tienda-1"]},
 {id:"redes",n:"04",nombre:"Contenido para redes",txt:"Grilla mensual · Reels y TikToks · Copys listos",fotos:["redes-1","redes-2"]}];
var todas=[];S.forEach(function(s){s.fotos.forEach(function(f){todas.push(f)})});
var montaje=["branding-1","branding-4","web-1","branding-5","tienda-1","branding-2","redes-1","branding-3","redes-2"];

/* armado */
show.innerHTML='<section class="capa c-persiana" aria-hidden="true"><div class="p-fondo"></div><div class="tablas"></div><div class="solo-punto"></div></section>'+
 '<section class="capa c-intro" aria-hidden="true"><div class="sw-verde"></div><div class="lockup"><svg viewBox="0 0 100 100"><path class="i-arco" fill="currentColor" d="'+ARCO+'"/><circle class="i-punto" cx="80" cy="80" r="13" fill="#ff2e7e"/></svg><strong>studio <b>nodenda</b></strong><div class="debajo i-lista"><span>Branding</span><span>Sitios web</span><span>Tiendas online</span><span>Contenido para redes</span></div></div></section>'+
 '<section class="capa c-luz" aria-hidden="true"><div class="l-fondo"></div><div class="lockup l-lockup"><svg viewBox="0 0 100 100"><path class="l-arco" fill="currentColor" d="'+ARCO+'"/><circle class="l-hueco" cx="80" cy="80" r="13" fill="none"/></svg><div class="l-texto"><p class="l-frase"></p></div></div>'+
 '<div class="l-riel"><i></i><i></i><i></i><i></i></div><svg class="l-rayos"></svg><div class="l-marco"></div><div class="l-ventana"></div><div class="l-punto"></div></section>'+
 '<div class="s-signo" aria-hidden="true"><svg viewBox="0 0 100 100"><path fill="currentColor" d="'+ARCO+'"/><circle class="s-punto" cx="80" cy="80" r="13" fill="#ff2e7e"/></svg></div>'+
 '<button class="s-saltar sw-micro" type="button">Saltar intro</button>';
var marcaHTML='<div class="sw-marca"><span class="studio">'+"Studio".split("").map(function(c){return"<span>"+c+"</span>"}).join("")+'</span><span class="nombre">'+"nodenda".split("").map(function(c){return"<span>"+c+"</span>"}).join("")+'<span class="pto"></span></span></div>';
var tablasHTML="";for(var i=0;i<10;i++)tablasHTML+='<div class="tabla" style="--i:'+i+'">'+marcaHTML+'</div>';
$(".tablas").innerHTML=tablasHTML;$(".solo-punto").innerHTML=marcaHTML;
var pf=$(".p-fondo");
if(VIDEO_PERSIANA)pf.innerHTML='<video src="'+VIDEO_PERSIANA+'" muted playsinline autoplay loop preload="auto"></video>';
else pf.innerHTML=montaje.map(function(f){return'<img src="'+F+f+'.jpg" alt="" decoding="async">'}).join("");
$(".l-marco").innerHTML=todas.map(function(f){return'<img src="'+F+f+'.jpg" alt="" decoding="async">'}).join("");
$(".l-ventana").innerHTML=S.map(function(s){return'<div class="tarjeta t-'+s.id+'"><p class="sw-micro"><span>'+s.n+'</span><span>Servicio</span></p><h3>'+s.nombre+'</h3><p>'+s.txt+'</p></div>'}).join("");
$(".l-frase").innerHTML=[["¿Y","si","tu","marca"],["se","viera","bien"],["en","todas","las"],['<em class="forma">pantallas?<i class="subrayado"></i></em>']].map(function(r){return'<span class="r">'+r.map(function(w){return'<span class="w"><span>'+w+"</span></span>"}).join(" ")+"</span>"}).join("");

/* medidas */
var marco=$(".l-marco"),ventana=$(".l-ventana"),riel=$(".l-riel");
var mh,mw,mx,my,vx,vy,vw,vh,rx,ry,rw;
if(movil){mh=Math.min(H*.42,380);mw=mh*.8;mx=(W-mw)/2;my=H*.17;vw=W-2*Math.max(18,W*.045);vx=(W-vw)/2;vh=150;vy=my+mh+18;rx=vx;rw=vw;ry=H*.11}
else{mh=Math.min(H*.6,560);mw=mh*.8;mx=W*.6-mw/2;my=(H-mh)/2+H*.04;vx=W*.08;vw=Math.min(W*.32,440);vh=200;vy=my+mh-vh;rx=W*.08;rw=W*.84;ry=H*.15}
marco.style.cssText="left:"+mx+"px;top:"+my+"px;width:"+mw+"px;height:"+mh+"px";
ventana.style.cssText="left:"+vx+"px;top:"+vy+"px;width:"+vw+"px;height:"+vh+"px";
riel.style.cssText="left:"+rx+"px;top:"+ry+"px;width:"+rw+"px";
var paradas=[.125,.375,.625,.875].map(function(f){return[rx+rw*f,ry+1]});
$$(".l-riel i").forEach(function(e,k){e.style.left=(paradas[k][0]-rx)+"px"});
var svg=$(".l-rayos");svg.setAttribute("viewBox","0 0 "+W+" "+H);
svg.innerHTML=paradas.map(function(p){var x2=mx+mw/2,y2=my-8,cy=(p[1]+y2)/2;return'<path d="M'+p[0]+" "+p[1]+" C"+p[0]+" "+cy+" "+x2+" "+cy+" "+x2+" "+y2+'"/>'}).join("");

/* motor */
var LENTO=1.2,lista=[],usados=new Set(),relojes=[];
function A(el,kf,t,d,ease,fill){if(!el)return;var f=fill||(usados.has(el)?"forwards":"both");usados.add(el);lista.push(el.animate(kf,{duration:Math.max(1,d*LENTO),delay:t*LENTO,easing:ease||"linear",fill:f}))}
function AA(els,kf,t,d,ease,paso,fill){els.forEach(function(e,k){A(e,kf,t+k*(paso||0),d,ease,fill)})}
var E1="cubic-bezier(.16,1,.3,1)",E2="cubic-bezier(.7,0,.2,1)",REBOTE="cubic-bezier(.3,1.6,.5,1)";
var avisos=[];function C(t,f){avisos.push([t*LENTO,f])}
var capas={p:$(".c-persiana"),i:$(".c-intro"),l:$(".c-luz")},seq=["i","p","l"];
seq.forEach(function(k,z){capas[k].style.zIndex=z+1});
function circulo(capa,t){A(capa,[{clipPath:"circle(0% at 50% 50%)"},{clipPath:"circle(75% at 50% 50%)"}],t,520,E2)}

function persiana(t){
 var tablas=$$(".tabla");
 AA(tablas,[{transform:"rotateY(0deg) scaleY(0)"},{transform:"rotateY(0deg) scaleY(1)"}],t,420,E2,28);
 $$(".sw-marca").forEach(function(m){
  AA($$(".studio span",m),[{transform:"translateY(110%)"},{transform:"none"}],t+380,520,E1,28);
  AA($$(".nombre span",m),[{transform:"translateY(105%)"},{transform:"none"}],t+520,760,E1,45);
 });
 var fotos=$$(".p-fondo img");
 fotos.forEach(function(img,k){var s=t+1150+k*95;A(img,[{opacity:1,transform:"scale(1.18)"},{opacity:1,transform:"scale(1.04)"}],s,95,"linear","forwards");if(k<fotos.length-1)A(img,[{opacity:0},{opacity:0}],s+95,1,"linear","forwards")});
 AA(tablas,[{transform:"rotateY(0deg) scaleY(1)"},{transform:"rotateY(66deg) scaleY(1)"}],t+1350,620,E2,30);
 AA(tablas,[{transform:"rotateY(66deg) scaleY(1)"},{transform:"rotateY(90deg) scaleY(1)"}],t+2250,380,E2,22);
 var pto=$(".solo-punto .pto"),r=pto.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 var lejos=Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))*2.2/Math.max(r.width,4);
 pto.style.transformOrigin="50% 50%";
 A(pto,[{transform:"scale(1)"},{transform:"scale("+lejos+")"}],t+2420,560,"cubic-bezier(.8,0,.6,1)");
 return 2950;
}
function intro(t){
 circulo(capas.i,t);
 A($(".i-arco"),[{clipPath:"inset(100% 0 0 0)"},{clipPath:"inset(0)"}],t+220,620,E2);
 var p=$(".i-punto");p.style.transformBox="fill-box";p.style.transformOrigin="50% 50%";
 A(p,[{transform:"translateY(-500%)",opacity:0},{transform:"none",opacity:1}],t+620,560,REBOTE);
 A(p,[{fill:"#ff2e7e"},{fill:"#c9bff0"},{fill:"#a8e6c3"},{fill:"#f3e3a6"},{fill:"#ff2e7e"}],t+1200,1100,"linear","forwards");
 A($(".c-intro strong"),[{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],t+820,520,E1);
 var items=$$(".i-lista span");
 AA(items,[{opacity:0,transform:"translateY(34px)"},{opacity:1,transform:"none"}],t+1100,420,E1,190);
 AA(items,[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-18px)"}],t+2250,280,E2,40);
 return 2550;
}
function luz(t){
 var capa=capas.l;circulo(capa,t);
 var fondo=$(".l-fondo"),dot=$(".l-punto"),hueco=$(".l-hueco").getBoundingClientRect();
 var d0=[hueco.left+hueco.width/2,hueco.top+hueco.height/2];
 var pos=function(p,s){return"translate("+p[0]+"px,"+p[1]+"px) scale("+(s||1)+")"};
 A(dot,[{opacity:1,transform:pos(d0,hueco.width/26)},{opacity:1,transform:pos(d0,hueco.width/26)}],t,1,"linear");
 AA($$(".l-frase .w>span"),[{transform:"translateY(110%) rotate(6deg)"},{transform:"none"}],t+420,760,E1,70);
 var pant=$(".l-frase .forma");pant.style.display="inline-block";
 A(pant,[{color:"#f4f3ee"},{color:"#ff2e7e"}],t+1350,400,"linear");
 A(pant,[{transform:"none"},{transform:"scale(1.08) rotate(-2deg)"},{transform:"none"}],t+1350,700,"ease-out");
 A($(".l-frase .subrayado"),[{transform:"scaleX(0)"},{transform:"scaleX(1)"}],t+1500,520,E2);
 A($(".l-arco"),[{opacity:1},{opacity:0}],t+2900,320,E2);
 A($(".l-frase"),[{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-30px)"}],t+2950,420,E2);
 A(fondo,[{backgroundColor:"#0f3d2e"},{backgroundColor:"#07110d"}],t+2900,600,E2);
 var t0=t+3250,paso=1900;
 var corte=function(f){return{clipPath:"inset(-8px "+(100-f*100)+"% -8px 0)"}};
 A(riel,[corte(0),corte(.125)],t0,320,E2);
 A(dot,[{opacity:1,transform:pos(d0,hueco.width/26)},{opacity:1,transform:pos(paradas[0])}],t0-60,460,E2);
 var rayos=$$(".l-rayos path"),fotos=$$(".l-marco img"),tarjetas=$$(".tarjeta"),j=0;
 A(marco,[{opacity:0,transform:"scale(.86)"},{opacity:1,transform:"none"}],t0+260,520,E1);
 S.forEach(function(s,k){
  var B=t0+k*paso;
  if(k>0){A(dot,[{transform:pos(paradas[k-1])},{transform:pos(paradas[k])}],B,360,E2);A(riel,[corte(.125+.25*(k-1)),corte(.125+.25*k)],B,360,E2)}
  A(dot,[{transform:pos(paradas[k],1)},{transform:pos(paradas[k],1.7)},{transform:pos(paradas[k],1)}],B+330,360,"ease-out");
  var ray=rayos[k],L=ray.getTotalLength();ray.style.strokeDasharray=L;
  A(ray,[{strokeDashoffset:L,opacity:1},{strokeDashoffset:0,opacity:1}],B+300,260,E2);
  A(ray,[{opacity:1},{opacity:.22}],B+700,400,"linear");
  A(marco,[{outlineColor:"transparent"},{outlineColor:getComputedStyle(tarjetas[k]).backgroundColor}],B+420,120,"linear","forwards");
  var n=s.fotos.length,dur=(paso-80)/n;
  s.fotos.forEach(function(f,m){var img=fotos[j++],st=B+420+m*dur,ex=(m===n-1?120:0);A(img,[{opacity:1,transform:"scale(1.14)"},{opacity:1,transform:"scale(1.0)"}],st,dur+ex,"ease-out","forwards");if(!(k===S.length-1&&m===n-1))A(img,[{opacity:0},{opacity:0}],st+dur+ex,1,"linear","forwards")});
  A(tarjetas[k],[{transform:"translateY(130%)"},{transform:"none"}],B+380,560,E1);
  if(k>0)A(tarjetas[k-1],[{transform:"none",opacity:1},{transform:"translateY(-125%)",opacity:0}],B+380,560,E1);
 });
 return 3250+S.length*paso;
}
/* cierre: el signo empuja la última tarjeta, se ve el inicio y el signo se va al logo de la barra */
function cierre(t){
 var tarjetas=$$(".tarjeta"),ult=tarjetas[tarjetas.length-1];
 A(ult,[{transform:"none",opacity:1},{transform:"translateY(-125%)",opacity:0}],t+120,560,E1);
 A(marco,[{opacity:1,transform:"none"},{opacity:0,transform:"scale(.9) translateY(-30px)"}],t+80,520,E2);
 A($(".l-punto"),[{opacity:1},{opacity:0}],t,260,"linear");
 A(riel,[{opacity:1},{opacity:0}],t,300,"linear");
 A($(".l-rayos"),[{opacity:1},{opacity:0}],t,300,"linear");
 A($(".l-fondo"),[{opacity:1},{opacity:0}],t+250,600,"linear");
 A(show,[{backgroundColor:"rgba(15,61,46,1)"},{backgroundColor:"rgba(15,61,46,0)"}],t+250,600,"linear");
 var sg=$(".s-signo"),sp=$(".s-punto");sp.style.transformBox="fill-box";sp.style.transformOrigin="50% 50%";
 var sw=movil?Math.min(W*.4,200):Math.min(W*.3,430),sx=movil?(W-sw)/2:W*.93-sw,sy=movil?92:H*.16;
 sg.style.width=sw+"px";sg.style.transformOrigin="0 0";
 var logo=document.querySelector(".barra .marca svg"),lr=logo?logo.getBoundingClientRect():null;
 var en_=function(x,y,k){return"translate("+x+"px,"+y+"px) scale("+(k||1)+")"};
 A(sg,[{opacity:1,transform:en_(sx,sy+H*.85,1.25)},{opacity:1,transform:en_(sx,sy)}],t,900,E1);
 A(sp,[{transform:"translateY(-600%)",opacity:0},{transform:"none",opacity:1}],t+700,560,REBOTE);
 if(lr&&lr.height){var k=lr.height/sw;A(sg,[{transform:en_(sx,sy),opacity:1},{transform:en_(lr.left,lr.top+2*lr.height/100,k),opacity:1}],t+1450,720,E2);A(sg,[{opacity:1},{opacity:0}],t+2170,160,"linear")}
 else A(sg,[{opacity:1},{opacity:0}],t+1450,400,E2);
 C(t+420,function(){raiz.classList.remove("entrando")});
 return 2350;
}

var fn={p:persiana,i:intro,l:luz},t=200,inicios=[];
seq.forEach(function(k){inicios.push(t);t+=fn[k](t)});
seq.forEach(function(k,z){if(z<seq.length-1)A(capas[k],[{opacity:0},{opacity:0}],inicios[z+1]+820,1,"linear","forwards")});
var total=(t+cierre(t))*LENTO;

var cerrado=false;
function limpiar(){if(cerrado)return;cerrado=true;relojes.forEach(clearTimeout);raiz.classList.remove("entrando","mostrando");try{sessionStorage.setItem("entrada2","1")}catch(e){}show.remove();removeEventListener("keydown",tecla)}
function saltar(){if(cerrado)return;raiz.classList.remove("entrando");lista.forEach(function(a){try{a.pause()}catch(e){}});var f=show.animate([{opacity:1},{opacity:0}],{duration:380,easing:"ease-out",fill:"forwards"});f.onfinish=limpiar;relojes.push(setTimeout(limpiar,600))}
function tecla(e){if(e.key==="Escape"||e.key===" "||e.key==="Enter"){e.preventDefault();saltar()}}
$(".s-saltar").addEventListener("click",saltar);
addEventListener("keydown",tecla);

if(en!=null){lista.forEach(function(a){a.pause();a.currentTime=en});avisos.forEach(function(c){if(c[0]<=en)c[1]()});return}
lista.forEach(function(a){a.pause()});
var arranco=false;function arrancar(){if(arranco||cerrado)return;arranco=true;lista.forEach(function(a){a.play()});avisos.forEach(function(c){relojes.push(setTimeout(c[1],c[0]))});relojes.push(setTimeout(limpiar,total+80))}
Promise.all([document.fonts?document.fonts.ready:0].concat($$(".p-fondo img,.l-marco img").slice(0,6).map(function(i){return i.decode?i.decode().catch(function(){}):0}))).then(arrancar);
relojes.push(setTimeout(arrancar,1200));
})();
