/* Foco colgante en la primera pantalla del inicio: cuelga de un cable con la luz prendida.
   Está siempre prendido: no se apaga al tocarlo. */
(function(){
"use strict";
var hero=document.querySelector('body[data-pagina=inicio] .hero');if(!hero)return;
var raiz=document.documentElement,q=new URLSearchParams(location.search),vista=q.has("vista");
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
var amb=document.createElement("div");amb.className="f-ambiente";amb.setAttribute("aria-hidden","true");
var f=document.createElement("div");f.className="foco";
f.innerHTML='<div class="f-cable" aria-hidden="true"></div><div class="f-agarre" aria-hidden="true"><svg viewBox="0 0 100 110" preserveAspectRatio="none"><defs><linearGradient id="fa-m" x1="0" x2="1"><stop offset="0" stop-color="#010302"/><stop offset=".12" stop-color="#121a16"/><stop offset=".27" stop-color="#5a6862"/><stop offset=".35" stop-color="#2b3732"/><stop offset=".6" stop-color="#0c1310"/><stop offset=".86" stop-color="#040706"/><stop offset="1" stop-color="#1b2520"/></linearGradient><linearGradient id="fa-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="fa-l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffb35a" stop-opacity="0"/><stop offset="1" stop-color="#ffbe6e" stop-opacity=".75"/></linearGradient></defs><rect x="41" y="0" width="18" height="20" rx="2.5" fill="url(#fa-m)"/><path d="M40 17H60C77 18 87 25 89 35V37H11V35C13 25 23 18 40 17Z" fill="url(#fa-m)"/><path d="M40 17H60C77 18 87 25 89 35V37H11V35C13 25 23 18 40 17Z" fill="url(#fa-t)"/><rect x="11" y="36" width="78" height="62" fill="url(#fa-m)"/><rect x="11" y="55" width="78" height="1.6" fill="#000" opacity=".6"/><rect x="11" y="56.6" width="78" height="1" fill="#fff" opacity=".07"/><rect x="11" y="72" width="78" height="1.6" fill="#000" opacity=".6"/><rect x="11" y="73.6" width="78" height="1" fill="#fff" opacity=".07"/><rect x="8" y="95" width="84" height="15" rx="2.5" fill="url(#fa-m)"/><rect x="8" y="95" width="84" height="2" fill="#fff" opacity=".1"/><rect class="ag-luz" x="8" y="97" width="84" height="13" rx="2.5" fill="url(#fa-l)"/></svg></div><div class="f-bulbo"><div class="f-halo" aria-hidden="true"></div><img class="f-off" src="img/foco-apagado.png" alt="" decoding="async"><img class="f-on" src="img/foco-prendido.png" alt="" decoding="async"></div>';
hero.insertBefore(amb,hero.firstChild);hero.insertBefore(f,amb.nextSibling);
var on=f.querySelector(".f-on"),off=f.querySelector(".f-off"),halo=f.querySelector(".f-halo"),bulbo=f.querySelector(".f-bulbo");
var texto=hero.querySelector(".hero-texto"),celu=matchMedia("(max-width:760px)");

/* en el celu, el foco llena el hueco que queda arriba del título: el cable se alarga o se acorta y,
   si el hueco es chico, la lamparita se achica para no pisar el texto.
   La portada del celu tiene un alto fijo (el de la pantalla al entrar, o más si hace falta para que el foco
   quepa entero), así no cambia cuando el navegador esconde o muestra sus barras al scrollear.
   Todo se mide con el layout (offset*), que no lo afectan las animaciones ni el scroll. */
var alto=217/149-.12,anchoPrev=0,pantallaH=innerHeight;
function barraAlto(){return (document.querySelector(".barra")||{}).offsetHeight||72}
function medir(){
 hero.style.removeProperty("--f-largo");hero.style.removeProperty("--f-w");
 if(!celu.matches||!texto){hero.style.removeProperty("min-height");return}
 var vw=document.documentElement.clientWidth||innerWidth,barraH=barraAlto();
 var cs=getComputedStyle(hero),padAbajo=parseFloat(cs.paddingBottom)||0;
 /* tamaño buscado del foco y lugar que necesita: cable visible, portalámparas debajo de la barra y la lamparita */
 var meta=Math.max(96,Math.min(150,vw*.29));
 /* en celus bajitos el foco se achica (hasta 64px) para que el título y los botones entren en la primera pantalla */
 var entra=(pantallaH-texto.offsetHeight-padAbajo-barraH-40)/(.38+alto);
 if(entra<meta)meta=Math.max(64,entra);
 var lugar=barraH+meta*.38+18+meta*alto+22;
 var necesita=Math.ceil(lugar+texto.offsetHeight+padAbajo);
 hero.style.minHeight=Math.max(pantallaH,necesita)+"px";
 var hueco=texto.offsetTop-22;
 var w=meta,minCable=function(w){return Math.max(58,barraH+w*.38+18)};
 if(hueco-minCable(w)<w*alto){var k=Math.max(80,(hueco-barraH-18)/(alto+.38));w=Math.min(w,k)}
 var cable=Math.min(320,Math.max(minCable(w),hueco-w*alto));
 hero.style.setProperty("--f-w",w.toFixed(1)+"px");hero.style.setProperty("--f-largo",cable.toFixed(1)+"px");
}
function ubicar(){medir();var hW=hero.offsetWidth||1,hH=hero.offsetHeight||1,bx=f.offsetLeft+bulbo.offsetLeft+bulbo.offsetWidth/2,by=f.offsetTop+bulbo.offsetTop+bulbo.offsetHeight*.6;hero.style.setProperty("--fx",(bx/hW*100).toFixed(1)+"%");hero.style.setProperty("--fy",(by/hH*100).toFixed(1)+"%")}
function alCambiar(){var a=innerWidth;if(celu.matches&&Math.abs(a-anchoPrev)<2)return;anchoPrev=a;pantallaH=innerHeight;ubicar()}
anchoPrev=innerWidth;ubicar();addEventListener("resize",alCambiar,{passive:true});addEventListener("orientationchange",function(){anchoPrev=0;setTimeout(alCambiar,250)});addEventListener("load",ubicar);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ubicar);

function luz(v,ms){ms=ms||0;
 var o={duration:ms,fill:"forwards",easing:"linear"};
 on.animate([{opacity:v}],o);off.animate([{opacity:1-v*.85}],o);halo.animate([{opacity:v}],o);amb.animate([{opacity:v}],o);
}
var prendida=false;
function marcar(v){prendida=v;f.classList.toggle("encendido",v);hero.classList.toggle("f-prendido",v)}

/* el foco está siempre prendido: no se apaga */
luz(1);marcar(true);

/* en compu, el foco se mueve apenas con el mouse */
if(matchMedia("(pointer:fine)").matches){var rot=0,obj=0,corre=false;
 hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();obj=((e.clientX-r.left)/r.width-.5)*-3;if(!corre){corre=true;requestAnimationFrame(paso)}},{passive:true});
 hero.addEventListener("pointerleave",function(){obj=0});
 function paso(){rot+=(obj-rot)*.06;f.style.rotate=rot.toFixed(3)+"deg";if(Math.abs(obj-rot)>.01)requestAnimationFrame(paso);else corre=false}
}
})();
