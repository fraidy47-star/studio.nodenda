/* La luz del foco recorre el inicio (ver css/luz.css).
   - Hilo de la página: capa fija; en cada cuadro se arma la curva (Catmull-Rom pasada a Bézier) con la posición real
     de la punta del foco, el margen derecho de la portada, cada palabra de "Marca + web + tienda + redes",
     el centro de la cinta y la entrada a "Tu negocio, en todas las pantallas". La chispa queda cerca del 60 % del alto
     de la pantalla. En la compu las palabras se mueven de costado: cada una se prende cuando pasa por el centro.
   - Hilo de "pantallas": la sección queda fija ~2,5 pantallas y su propio hilo recorre los íconos
     (corazón, celular, tablet, Instagram, chat, laptop) y termina en el punto de "pantallas.".
   Todo sale de cuánto se scrolleó, así que al subir vuelve atrás. Con movimiento reducido no corre (se ve todo prendido). */
(function(){
"use strict";
var raiz=document.documentElement;
if(document.body.getAttribute("data-pagina")!=="inicio"||raiz.classList.contains("mini"))return;
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var hero=document.querySelector(".hero"),bulbo=document.querySelector(".foco .f-bulbo"),flota=document.querySelector(".flota"),
    cinta=document.querySelector(".cinta"),curva=document.querySelector(".curva");
if(!hero||!bulbo||!flota||!cinta||!curva||!document.createElementNS)return;
var NS="http://www.w3.org/2000/svg",celu=flota.classList.contains("flota-celu");
function lim(v){return v<0?0:v>1?1:v}
function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function capa(cls,id){
  var s=el("svg",{"class":cls,"aria-hidden":"true",focusable:"false"}),d=el("defs",{}),g=el("radialGradient",{id:id});
  [["0",".95"],[".45",".35"],["1","0"]].forEach(function(p){g.appendChild(el("stop",{offset:p[0],"stop-color":"#ffcf7a","stop-opacity":p[1]}))});
  d.appendChild(g);s.appendChild(d);
  var o={svg:s};["guia","medida","fondo","halo","nucleo"].forEach(function(n){o[n]=s.appendChild(el("path",{"class":"lz-"+n}))});
  o.medida.setAttribute("style","stroke:none;opacity:0");
  o.halo2=s.appendChild(el("circle",{"class":"lz-chispa-halo",r:"13"}));o.chispa=s.appendChild(el("circle",{"class":"lz-chispa",r:"2.4"}));
  return o;
}
function verChispa(o,x,y,ver){
  o.chispa.setAttribute("cx",x.toFixed(1));o.chispa.setAttribute("cy",y.toFixed(1));o.halo2.setAttribute("cx",x.toFixed(1));o.halo2.setAttribute("cy",y.toFixed(1));
  o.chispa.classList.toggle("lz-apagada",!ver);o.halo2.classList.toggle("lz-apagada",!ver);
}
/* curva suave: cada punto tiene una dirección (la que se le da, o la que va del anterior al siguiente)
   y los tirantes miden un tercio de la cuerda de cada tramo, así no hace rulos ni quiebres.
   Un punto es [x,y] o [x,y,dx,dy] -> tramos Bézier cúbicos [p0,c1,c2,p1] */
function dir(P,i){
  var q=P[i];if(q.length>3)return unit(q[2],q[3]);
  var a=P[i-1]||q,b=P[i+1]||q;return unit(b[0]-a[0],b[1]-a[1]);
}
function unit(x,y){var l=Math.hypot(x,y)||1;return [x/l,y/l]}
function tramos(P){
  var T=[],n=P.length,D=P.map(function(_,i){return dir(P,i)});
  for(var i=0;i<n-1;i++){
    var b=P[i],c=P[i+1],k=Math.hypot(c[0]-b[0],c[1]-b[1])*.38;
    T.push([[b[0],b[1]],[b[0]+D[i][0]*k,b[1]+D[i][1]*k],[c[0]-D[i+1][0]*k,c[1]-D[i+1][1]*k],[c[0],c[1]]]);
  }
  return T;
}
function f1(v){return v.toFixed(1)}
function dTramos(T,hasta){var s="";for(var i=0;i<hasta&&i<T.length;i++){var t=T[i];if(!s)s="M"+f1(t[0][0])+" "+f1(t[0][1]);s+="C"+f1(t[1][0])+" "+f1(t[1][1])+" "+f1(t[2][0])+" "+f1(t[2][1])+" "+f1(t[3][0])+" "+f1(t[3][1])}return s}
function mezcla(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
/* primera parte de un tramo cortado en t (de Casteljau) */
function corte(t3,t){var p01=mezcla(t3[0],t3[1],t),p12=mezcla(t3[1],t3[2],t),p23=mezcla(t3[2],t3[3],t),a=mezcla(p01,p12,t),b=mezcla(p12,p23,t),c=mezcla(a,b,t);return [t3[0],p01,a,c]}

/* ---------- armado ---------- */
raiz.classList.add("luz-ok");
var hilo=capa("lz-hilo","lz-g1");document.body.appendChild(hilo.svg);

var palabras=[],figuras=[].slice.call(flota.querySelectorAll("figure")),A=[];
function ancho(){return document.documentElement.clientWidth||innerWidth}
function margen(){return Math.max(8,Math.min(30,ancho()*.022))}
function rect(e){return e.getBoundingClientRect()}
/* puntos del hilo de la página. pin "y": se alcanza cuando ese punto llega al 60 % de la pantalla;
   pin "x": palabra de la compu, se alcanza cuando pasa por el centro; sin pin: se reparte entre sus vecinos */
A.push({f:function(){var r=rect(bulbo);return [r.left+r.width/2,r.bottom-r.height*.035]},pin:"y",t:[0,1]});
A.push({f:function(){var b=A[0].p,h=rect(hero);return [ancho()-margen(),b[1]+Math.min(150,Math.max(40,(h.bottom-b[1])*.3))]},pin:"y",t:[0,1]});
A.push({f:function(){var h=rect(hero);return [ancho()-margen(),h.bottom-24]},pin:"y",t:[0,1]});
if(celu){
  var lineas=[].slice.call(flota.querySelectorAll(".fl"));
  lineas.forEach(function(L,k){
    var s=L.querySelector("span")||L,der=k%2===0; /* la primera va de derecha a izquierda, la segunda al revés, y así */
    L.classList.add("lw");palabras.push({el:L,a:[]});
    if(k>0){var ant=lineas[k-1].querySelector("span")||lineas[k-1],izq=!der;
      A.push({f:function(){var r1=rect(ant),r2=rect(s),y=(r1.bottom+r2.bottom)/2+4;
        return izq?[Math.max(6,Math.min(r1.left,r2.left)-22),y]:[Math.min(ancho()-6,Math.max(r1.right,r2.right)+22),y]},t:[0,1]});}
    var h0=[der?-1:1,0],ini={f:function(){var r=rect(s);return [der?r.right+2:r.left-2,r.bottom+4]},palabra:k,t:h0},fin={f:function(){var r=rect(s);return [der?r.left-2:r.right+2,r.bottom+4]},palabra:k,t:h0};
    A.push(ini);A.push(fin);palabras[k].a=[ini,fin];
  });
}else{
  var palabra=flota.querySelector(".palabra"),bs=[].slice.call(flota.querySelectorAll(".palabra b"));
  bs.forEach(function(b,k){
    b.classList.add("lw");
    var punto={f:function(){var r=rect(b);return [r.left+r.width/2,r.bottom-r.height*.1]},pin:"x",b:b,palabra:k};
    if(k>0){var i=A.length-1;A.push({mitad:[i,i+2,k%2?.07:.2]})}
    A.push(punto);palabras.push({el:b,a:[punto]});
  });
}
A.push({f:function(){var r=rect(cinta);return [entradaX(),r.top+r.height/2]},pin:"y",t:[0,1]});
/* la sección de pantallas: queda fija dentro de una pista más alta */
var pista=document.createElement("div");pista.className="lz-pista";curva.parentNode.insertBefore(pista,curva);pista.appendChild(curva);
var entrada={f:function(){return [entradaX(),rect(curva).top+2]},pin:"y",curva:true,t:[0,1]};A.push(entrada);

/* fotos: cada una se prende con la palabra que le queda más cerca */
function repartirFotos(){
  if(celu){figuras.forEach(function(f){var r=rect(f),c=r.top+r.height/2,mejor=0,dm=1e9;palabras.forEach(function(p,k){var q=rect(p.el),d=Math.abs(q.top+q.height/2-c);if(d<dm){dm=d;mejor=k}});f._lz=mejor})}
  else{var orden=figuras.slice().sort(function(a,b){return parseFloat(a.style.left)-parseFloat(b.style.left)});orden.forEach(function(f,i){f._lz=Math.min(palabras.length-1,Math.floor(i*palabras.length/orden.length))})}
}

/* pantallas: sombra, hilo propio, íconos en orden y el punto de "pantallas." */
var sombra=document.createElement("div");sombra.className="lz-sombra";sombra.setAttribute("aria-hidden","true");
var cv=capa("lz-curva","lz-g2");curva.insertBefore(cv.svg,curva.firstChild);curva.insertBefore(sombra,curva.firstChild);
var iconos=[].slice.call(curva.querySelectorAll(".pantallas i")),ordenIco=[4,0,2,5,3,1].map(function(i){return iconos[i]}).filter(Boolean);
var tit=curva.querySelector("h2"),ult=tit&&tit.querySelector("span:last-child"),punto=null;
function off(e){var x=0,y=0;while(e&&e!==curva){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return [x,y]}
function cen(e,fy){var o=off(e);return [o[0]+e.offsetWidth/2,o[1]+e.offsetHeight*(fy||.5)]}
/* x por donde el hilo entra en la sección: en el celu, justo arriba del primer ícono de la fila */
function enFila(){return ordenIco.length>1&&Math.abs(cen(ordenIco[0])[1]-cen(ordenIco[ordenIco.length-1])[1])<60&&cen(ordenIco[0])[0]<cen(ordenIco[ordenIco.length-1])[0]}
function entradaX(){var r=rect(curva);if(enFila())return r.left+Math.max(6,off(ordenIco[0])[0]-8);return r.left+r.width/2-Math.min(90,r.width*.16)}
if(ult&&/\.$/.test(ult.textContent)){var tx=ult.textContent;ult.textContent=tx.slice(0,-1);punto=document.createElement("span");punto.className="lz-punto";punto.textContent=".";ult.appendChild(punto)}

/* ---------- medidas (al cargar, al cambiar el ancho, cuando cargan letras o fotos) ---------- */
var C={L:0,largos:[],sEntrada:0,R:1,fin:0},pantH=innerHeight,anchoPrev=0,sucio=true;
function posiciones(){
  A.forEach(function(a){if(a.f){a.p=a.f();if(a.t)a.p.push(a.t[0],a.t[1])}});
  A.forEach(function(a){if(a.mitad){var p=A[a.mitad[0]].p,q=A[a.mitad[1]].p,h=a.mitad[2]*(rect(A[a.mitad[1]].b).height);a.p=[(p[0]+q[0])/2,Math.max(p[1],q[1])+h]}});
}
function medir(){
  sucio=false;
  var vh=innerHeight,S=scrollY;
  /* pantallas: alto de una pantalla (fijo en el celu, para que no salte con las barras del navegador) */
  curva.style.minHeight=pantH+"px";
  var cH=curva.offsetHeight,mt=parseFloat(getComputedStyle(curva).marginTop)||0,topCss=Math.min(0,pantH-cH);
  curva.style.top=topCss+"px";
  var alto=Math.round(mt+cH+2.5*pantH);if(pista.style.height!==alto+"px")pista.style.height=alto+"px";
  var pistaTop=rect(pista).top+S;
  posiciones();
  /* disparadores fijos */
  A.forEach(function(a){
    if(a.pin==="y"){a.s=(a.curva?pistaTop+mt:a.p[1]+S)-vh*.6}
    else if(a.pin==="x"){var W=palabra.offsetWidth+innerWidth*.1,cx=a.b.offsetLeft+a.b.offsetWidth/2,p=lim((innerWidth*.05+cx)/W),fr=rect(flota).top+S;a.s=fr+p*(flota.offsetHeight-vh)}
    else a.s=null;
  });
  A[0].s=Math.max(0,A[0].s);
  var ult=null;A.forEach(function(a,i){if(a.s!==null){if(ult!==null&&a.s<A[ult].s+20)a.s=A[ult].s+20;ult=i}});
  /* los puntos sin pin se reparten según la distancia entre sus vecinos */
  for(var i=0;i<A.length;i++){if(A[i].s!==null)continue;var j=i;while(A[j].s===null)j++;var a0=i-1,tot=0,ac=[];
    for(var k=a0;k<j;k++){tot+=Math.hypot(A[k+1].p[0]-A[k].p[0],A[k+1].p[1]-A[k].p[1]);ac.push(tot)}
    for(k=i;k<j;k++)A[k].s=A[a0].s+(A[j].s-A[a0].s)*(tot?ac[k-a0-1]/tot:(k-a0)/(j-a0));
    i=j;}
  palabras.forEach(function(p){p.s=p.a.length>1?(p.a[0].s+p.a[1].s)/2:p.a[0].s});
  repartirFotos();
  /* hilo de pantallas */
  C.sEntrada=entrada.s;C.fin=pistaTop+alto-(topCss+cH);C.R=Math.max(1,C.fin-C.sEntrada);
  /* medidas dentro de la sección sin las animaciones (los íconos flotan y el título entra cayendo) */
  var W=curva.offsetWidth,fila=enFila();
  var to=off(tit),tTop=to[1],tBot=to[1]+tit.offsetHeight,P=[[entradaX()-rect(curva).left,0,0,1]],idx=[];
  ordenIco.forEach(function(ic,n){
    var c=cen(ic);if(fila)c=[c[0],off(ic)[1]+ic.offsetHeight+9]; /* en la fila, el hilo pasa por debajo de cada ícono */
    if(n===2&&!fila&&P.length>1){var prev=P[P.length-1];if(prev[1]<tTop&&c[1]>tBot)P.push([Math.max(8,Math.min(prev[0],c[0])*.2),(tTop+tBot)/2,0,1])}
    if(fila&&n===0){P.push([P[0][0],c[1]-30,0,1]);c.push(1,0)} /* baja derecho por la izquierda y dobla suave por debajo del primero */
    P.push(c);idx.push(P.length-1);
  });
  if(punto){var d=cen(punto,.74),lap=P[P.length-1],mx=W-Math.max(12,margen());
    if(fila&&lap[1]<tTop){P.push([mx,(tTop+d[1])/2,0,1]);d.push(-1,.25)}
    else if(lap[1]>tBot)P.push([mx,d[1]+(lap[1]-d[1])*.18,0,-1]);
    P.push(d)}
  C.T=tramos(P);var dd=dTramos(C.T,C.T.length);cv.guia.setAttribute("d",dd);["fondo","halo","nucleo"].forEach(function(n){cv[n].setAttribute("d",dd)});
  C.L=cv.nucleo.getTotalLength()||1;
  C.largos=idx.map(function(i){cv.medida.setAttribute("d",dTramos(C.T,i));return i?cv.medida.getTotalLength():0});
  ["fondo","halo","nucleo"].forEach(function(n){cv[n].style.strokeDasharray=C.L+" "+(C.L+10)});
  C.hasta=C.fin+vh;
}

/* ---------- cada cuadro ---------- */
var estadoPal=[],estadoIco=[],estadoFin=null,oculto=false;
function cuadro(){
  if(sucio)medir();
  var S=scrollY,n=A.length;
  if(S>C.hasta+innerHeight){if(!oculto){hilo.svg.style.visibility="hidden";oculto=true}}
  else{
    if(oculto){hilo.svg.style.visibility="";oculto=false}
    posiciones();
    var P=A.map(function(a){return a.p}),T=tramos(P),k,t=0;
    if(S<=A[0].s)k=-1;else if(S>=A[n-1].s)k=n-1;else{for(k=0;k<n-1&&S>=A[k+1].s;k++);t=lim((S-A[k].s)/(A[k+1].s-A[k].s))}
    var dl="",fin=null;
    if(k>=0){
      if(k>=n-1){dl=dTramos(T,T.length);fin=P[n-1]}
      else{var c=corte(T[k],t);dl=dTramos(T,k);if(!dl)dl="M"+f1(c[0][0])+" "+f1(c[0][1]);dl+="C"+f1(c[1][0])+" "+f1(c[1][1])+" "+f1(c[2][0])+" "+f1(c[2][1])+" "+f1(c[3][0])+" "+f1(c[3][1]);fin=c[3]}
    }
    hilo.guia.setAttribute("d",k>=0?dTramos(T,T.length):"");
    hilo.fondo.setAttribute("d",dl);hilo.halo.setAttribute("d",dl);hilo.nucleo.setAttribute("d",dl);
    if(fin)verChispa(hilo,fin[0],fin[1],k>=0&&k<n-1);else verChispa(hilo,-99,-99,false);
  }
  /* palabras y fotos */
  palabras.forEach(function(p,i){var on=S>=p.s;if(estadoPal[i]!==on){estadoPal[i]=on;p.el.classList.toggle("on",on);figuras.forEach(function(f){if(f._lz===i)f.classList.toggle("on",on)})}});
  /* pantallas */
  var f=lim((S-C.sEntrada)/(C.R*.85)),largo=C.L*f,prendidos=0;
  ["fondo","halo","nucleo"].forEach(function(nm){cv[nm].style.strokeDashoffset=(C.L-largo).toFixed(1)});
  if(f>0&&f<1){var pt=cv.nucleo.getPointAtLength(largo);verChispa(cv,pt.x,pt.y,true)}else verChispa(cv,-99,-99,false);
  ordenIco.forEach(function(ic,i){var on=f>0&&largo>=C.largos[i]-1;if(on)prendidos++;if(estadoIco[i]!==on){estadoIco[i]=on;ic.classList.toggle("on",on)}});
  var listo=f>=1;
  if(estadoFin!==listo){estadoFin=listo;curva.classList.toggle("fin",listo)}
  curva.style.setProperty("--osc",listo?"0":(.55*(1-.6*prendidos/Math.max(1,ordenIco.length))).toFixed(3));
}
var pendiente=false;
function pedir(){if(!pendiente){pendiente=true;requestAnimationFrame(function(){pendiente=false;cuadro()})}}
function remedir(){sucio=true;pedir()}
addEventListener("scroll",pedir,{passive:true});
addEventListener("resize",function(){var a=innerWidth;if(celu&&Math.abs(a-anchoPrev)<2){pedir();return}anchoPrev=a;pantH=innerHeight;remedir()},{passive:true});
addEventListener("orientationchange",function(){anchoPrev=0;setTimeout(function(){pantH=innerHeight;remedir()},250)});
addEventListener("load",remedir);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remedir);
figuras.forEach(function(f){var im=f.querySelector("img");if(im&&!im.complete)im.addEventListener("load",remedir,{once:true})});
if(window.ResizeObserver){var altoPrev=0;new ResizeObserver(function(){var h=document.body.offsetHeight;if(Math.abs(h-altoPrev)>1){altoPrev=h;remedir()}}).observe(document.body)}
anchoPrev=innerWidth;cuadro();
})();
