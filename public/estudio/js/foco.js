/* Foco colgante en la primera pantalla del inicio: cuelga de un cable, hace un cortocircuito y queda prendido.
   Arranca cuando termina la entrada (o enseguida si no hay entrada). En ?vista queda apagado. */
(function(){
"use strict";
var hero=document.querySelector('body[data-pagina=inicio] .hero');if(!hero)return;
var raiz=document.documentElement,q=new URLSearchParams(location.search),vista=q.has("vista");
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
var amb=document.createElement("div");amb.className="f-ambiente";amb.setAttribute("aria-hidden","true");
var f=document.createElement("div");f.className="foco";f.setAttribute("aria-hidden","true");
f.innerHTML='<div class="f-cable"></div><div class="f-agarre"></div><div class="f-bulbo"><div class="f-halo"></div><img class="f-off" src="img/foco-apagado.png" alt="" decoding="async"><img class="f-on" src="img/foco-prendido.png" alt="" decoding="async"></div>';
hero.insertBefore(amb,hero.firstChild);hero.insertBefore(f,amb.nextSibling);
var on=f.querySelector(".f-on"),off=f.querySelector(".f-off"),halo=f.querySelector(".f-halo"),bulbo=f.querySelector(".f-bulbo");

function ubicar(){var hr=hero.getBoundingClientRect(),br=bulbo.getBoundingClientRect();hero.style.setProperty("--fx",((br.left+br.width/2-hr.left)/hr.width*100).toFixed(1)+"%");hero.style.setProperty("--fy",((br.top+br.height*.6-hr.top)/hr.height*100).toFixed(1)+"%")}
ubicar();addEventListener("resize",ubicar,{passive:true});

function luz(v,ms){ms=ms||0;
 var o={duration:ms,fill:"forwards",easing:"linear"};
 on.animate([{opacity:v}],o);off.animate([{opacity:1-v*.85}],o);halo.animate([{opacity:v}],o);amb.animate([{opacity:v}],o);
}
function prendido(){f.classList.add("encendido");hero.classList.add("f-prendido")}
if(vista)return;
if(quieto){luz(1);prendido();return}

function chispas(n){
 for(var i=0;i<n;i++){var c=document.createElement("i");c.className="chispa";bulbo.appendChild(c);
  var a=Math.random()*Math.PI*2,v=30+Math.random()*60,dx=Math.cos(a)*v,dy=Math.sin(a)*v*.6-10,cae=70+Math.random()*80,t=380+Math.random()*320;
  var an=c.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.7+"px,"+dy+"px) scale(.8)",opacity:1,offset:.45},{transform:"translate("+dx+"px,"+(dy+cae)+"px) scale(.3)",opacity:0}],{duration:t,easing:"cubic-bezier(.2,.6,.4,1)"});
  an.onfinish=function(){this.effect.target.remove()};
 }
}
function temblor(){bulbo.animate([{transform:"translateX(0)"},{transform:"translateX(-1.5px) rotate(-.6deg)"},{transform:"translateX(1.5px) rotate(.6deg)"},{transform:"translateX(0)"}],{duration:140})}
function vaiven(){f.animate([{transform:"rotate(0)"},{transform:"rotate(2.4deg)"},{transform:"rotate(-1.8deg)"},{transform:"rotate(1.1deg)"},{transform:"rotate(-.6deg)"},{transform:"rotate(.25deg)"},{transform:"rotate(0)"}],{duration:3400,easing:"cubic-bezier(.37,0,.63,1)"})}

/* cortocircuito: [nivel de luz, ms que dura] */
var pasos=[[.9,70,4],[0,110],[.5,45,2],[0,300],[1,90,6],[.15,60],[.8,40,3],[0,420],[.35,60],[0,140],[1,0,5]];
function encender(){
 var t=0;
 pasos.forEach(function(p,k){setTimeout(function(){
  luz(p[0],p[0]>0?20:40);
  if(p[2]){chispas(p[2]);temblor()}
  if(k===pasos.length-1){luz(1,500);prendido();vaiven();ubicar()}
 },t);t+=p[1]});
}

var listo=false;function arrancar(){if(listo)return;listo=true;setTimeout(encender,350)}
if(raiz.classList.contains("mostrando")){
 var mo=new MutationObserver(function(){if(!raiz.classList.contains("mostrando")){mo.disconnect();arrancar()}});
 mo.observe(raiz,{attributes:true,attributeFilter:["class"]});
}else{(document.readyState==="complete"?arrancar():addEventListener("load",arrancar))}
setTimeout(arrancar,30000);

/* en compu, el foco se mueve apenas con el mouse */
if(matchMedia("(pointer:fine)").matches){var rot=0,obj=0,corre=false;
 hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();obj=((e.clientX-r.left)/r.width-.5)*-3;if(!corre){corre=true;requestAnimationFrame(paso)}},{passive:true});
 hero.addEventListener("pointerleave",function(){obj=0});
 function paso(){rot+=(obj-rot)*.06;bulbo.parentNode.style.rotate=rot.toFixed(3)+"deg";if(Math.abs(obj-rot)>.01)requestAnimationFrame(paso);else corre=false}
}
})();
