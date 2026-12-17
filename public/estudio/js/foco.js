/* Foco colgante en la primera pantalla del inicio: cuelga de un cable, hace un cortocircuito y queda prendido.
   Al lado hay un interruptor ON/OFF que lo prende y lo apaga.
   Arranca cuando termina la entrada (o enseguida si no hay entrada). En ?vista queda apagado. */
(function(){
"use strict";
var hero=document.querySelector('body[data-pagina=inicio] .hero');if(!hero)return;
var raiz=document.documentElement,q=new URLSearchParams(location.search),vista=q.has("vista");
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;
var amb=document.createElement("div");amb.className="f-ambiente";amb.setAttribute("aria-hidden","true");
var f=document.createElement("div");f.className="foco";f.setAttribute("aria-hidden","true");
f.innerHTML='<div class="f-cable"></div><div class="f-agarre"></div><div class="f-bulbo"><div class="f-halo"></div><img class="f-off" src="img/foco-apagado.png" alt="" decoding="async"><img class="f-on" src="img/foco-prendido.png" alt="" decoding="async"></div>';
var sw=document.createElement("button");sw.type="button";sw.className="f-switch";sw.setAttribute("role","switch");sw.setAttribute("aria-checked","false");sw.setAttribute("aria-label","Luz del foco");
sw.innerHTML='<span class="fs-txt fs-on" aria-hidden="true">ON</span><span class="fs-palanca" aria-hidden="true"><i></i></span><span class="fs-txt fs-off" aria-hidden="true">OFF</span>';
if(vista)sw.tabIndex=-1;
hero.insertBefore(amb,hero.firstChild);hero.insertBefore(f,amb.nextSibling);hero.appendChild(sw);
var on=f.querySelector(".f-on"),off=f.querySelector(".f-off"),halo=f.querySelector(".f-halo"),bulbo=f.querySelector(".f-bulbo");
var texto=hero.querySelector(".hero-texto"),celu=matchMedia("(max-width:760px)");

/* en el celu, el foco llena el hueco que queda arriba del título: el cable se alarga o se acorta y,
   si el hueco es chico, la lamparita se achica para no pisar el texto */
function medir(){
 hero.style.removeProperty("--f-largo");hero.style.removeProperty("--f-w");
 if(!celu.matches||!texto)return;
 var hr=hero.getBoundingClientRect(),hueco=texto.getBoundingClientRect().top-hr.top-18;
 var w=bulbo.getBoundingClientRect().width||140,alto=217/149-.12;
 var minCable=Math.max(58,hr.height*.075);
 if(hueco-minCable<w*alto)w=Math.max(80,(hueco-minCable)/alto);
 var cable=Math.min(320,Math.max(minCable,hueco-w*alto));
 hero.style.setProperty("--f-w",w.toFixed(1)+"px");hero.style.setProperty("--f-largo",cable.toFixed(1)+"px");
}
function ubicar(){medir();var hr=hero.getBoundingClientRect(),br=bulbo.getBoundingClientRect();hero.style.setProperty("--fx",((br.left+br.width/2-hr.left)/hr.width*100).toFixed(1)+"%");hero.style.setProperty("--fy",((br.top+br.height*.6-hr.top)/hr.height*100).toFixed(1)+"%")}
ubicar();addEventListener("resize",ubicar,{passive:true});addEventListener("load",ubicar);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(ubicar);

function luz(v,ms){ms=ms||0;
 var o={duration:ms,fill:"forwards",easing:"linear"};
 on.animate([{opacity:v}],o);off.animate([{opacity:1-v*.85}],o);halo.animate([{opacity:v}],o);amb.animate([{opacity:v}],o);
}
var prendida=false,relojes=[];
function marcar(v){prendida=v;sw.setAttribute("aria-checked",v?"true":"false");f.classList.toggle("encendido",v);hero.classList.toggle("f-prendido",v)}
function chispas(n){
 for(var i=0;i<n;i++){var c=document.createElement("i");c.className="chispa";bulbo.appendChild(c);
  var a=Math.random()*Math.PI*2,v=30+Math.random()*60,dx=Math.cos(a)*v,dy=Math.sin(a)*v*.6-10,cae=70+Math.random()*80,t=380+Math.random()*320;
  var an=c.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:"translate("+dx*.7+"px,"+dy+"px) scale(.8)",opacity:1,offset:.45},{transform:"translate("+dx+"px,"+(dy+cae)+"px) scale(.3)",opacity:0}],{duration:t,easing:"cubic-bezier(.2,.6,.4,1)"});
  an.onfinish=function(){this.effect.target.remove()};
 }
}
function temblor(){bulbo.animate([{transform:"translateX(0)"},{transform:"translateX(-1.5px) rotate(-.6deg)"},{transform:"translateX(1.5px) rotate(.6deg)"},{transform:"translateX(0)"}],{duration:140})}
function vaiven(k){k=k||1;f.animate([{transform:"rotate(0)"},{transform:"rotate("+2.4*k+"deg)"},{transform:"rotate("+-1.8*k+"deg)"},{transform:"rotate("+1.1*k+"deg)"},{transform:"rotate("+-.6*k+"deg)"},{transform:"rotate("+.25*k+"deg)"},{transform:"rotate(0)"}],{duration:3400,easing:"cubic-bezier(.37,0,.63,1)"})}

/* cortocircuito: [nivel de luz, ms que dura, chispas] */
var pasos=[[.9,70,4],[0,110],[.5,45,2],[0,300],[1,90,6],[.15,60],[.8,40,3],[0,420],[.35,60],[0,140],[1,0,5]];
function encender(){
 var t=0;
 pasos.forEach(function(p,k){relojes.push(setTimeout(function(){
  luz(p[0],p[0]>0?20:40);
  if(p[2]){chispas(p[2]);temblor()}
  if(k===pasos.length-1){luz(1,500);marcar(true);vaiven();ubicar()}
 },t));t+=p[1]});
}

/* el interruptor: prende con un chispazo corto, apaga al toque */
sw.addEventListener("click",function(){
 relojes.forEach(clearTimeout);relojes=[];listo=true;
 if(prendida){luz(0,quieto?0:160);marcar(false)}
 else if(quieto){luz(1);marcar(true)}
 else{luz(.7,25);chispas(2);temblor();relojes.push(setTimeout(function(){luz(.2,30)},70));relojes.push(setTimeout(function(){luz(1,260);marcar(true)},130));vaiven(.5)}
});

if(vista)return;
var listo=false;
if(quieto){luz(1);marcar(true);return}
function arrancar(){if(listo)return;listo=true;relojes.push(setTimeout(encender,350))}
if(raiz.classList.contains("mostrando")){
 var mo=new MutationObserver(function(){if(!raiz.classList.contains("mostrando")){mo.disconnect();arrancar()}});
 mo.observe(raiz,{attributes:true,attributeFilter:["class"]});
}else{(document.readyState==="complete"?arrancar():addEventListener("load",arrancar))}
setTimeout(arrancar,30000);

/* en compu, el foco se mueve apenas con el mouse */
if(matchMedia("(pointer:fine)").matches){var rot=0,obj=0,corre=false;
 hero.addEventListener("pointermove",function(e){var r=hero.getBoundingClientRect();obj=((e.clientX-r.left)/r.width-.5)*-3;if(!corre){corre=true;requestAnimationFrame(paso)}},{passive:true});
 hero.addEventListener("pointerleave",function(){obj=0});
 function paso(){rot+=(obj-rot)*.06;f.style.rotate=rot.toFixed(3)+"deg";if(Math.abs(obj-rot)>.01)requestAnimationFrame(paso);else corre=false}
}
})();
