/* El foco baja (ver css/luz.css).
   - El foco de la portada pasa a una capa fija: al scrollear se va al costado, se achica un poco y el cable se estira,
     así la lamparita acompaña la lectura.
   - Lo que entra en su luz se prende: en el celu, cada palabra y cada foto cuando pasa por debajo de la lamparita;
     en la compu, las palabras cuando llegan al centro (se mueven de costado) y cada foto con su palabra.
   - En "Tu negocio, en todas las pantallas" el foco se queda asomado arriba, derecho como venía, y alumbra con un cono
     de luz una compu, una tablet y un celular; "pantallas." hace un micro zoom con luz desde atrás y queda normal.
     Ahí termina: si se sigue bajando, el foco sube con la sección.
   - Arriba, quieto, el foco se toca: si la persona lo apaga, la home pierde el color (html.luz-apagada).
   Todo sale de cuánto se scrolleó, así que al subir vuelve atrás. Con movimiento reducido el foco no baja y todo queda prendido. */
(function(){
"use strict";
var raiz=document.documentElement;
if(document.body.getAttribute("data-pagina")!=="inicio"||raiz.classList.contains("mini"))return;
var hero=document.querySelector(".hero"),f=document.querySelector(".hero .foco"),flota=document.querySelector(".flota"),curva=document.querySelector(".curva");
if(!hero||!f||!flota||!curva)return;
var bulbo=f.querySelector(".f-bulbo"),cable=f.querySelector(".f-cable"),sw=f.querySelector(".f-toque"),amb=hero.querySelector(".f-ambiente");
if(!bulbo||!cable||!sw)return;
var quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,celu=flota.classList.contains("flota-celu");
raiz.classList.add("lz");
function lim(v){return v<0?0:v>1?1:v}
function suave(t){return t*t*(3-2*t)}
function mezcla(a,b,t){return a+(b-a)*t}
function rect(e){return e.getBoundingClientRect()}
function ancho(){return document.documentElement.clientWidth||innerWidth}

/* apagado por la persona: la home pierde el color */
var tocado=false;
function apagada(){return tocado&&sw.getAttribute("aria-checked")!=="true"}
function estadoLuz(){raiz.classList.toggle("luz-apagada",apagada())}
sw.addEventListener("click",function(){tocado=true;setTimeout(estadoLuz,0)});
new MutationObserver(estadoLuz).observe(sw,{attributes:true,attributeFilter:["aria-checked"]});

/* palabras y fotos */
var palabras=[].slice.call(flota.querySelectorAll(celu?".fl":".palabra b")),figuras=[].slice.call(flota.querySelectorAll("figure"));
palabras.forEach(function(p){p.classList.add("lw")});
if(!celu){var orden=figuras.slice().sort(function(a,b){return parseFloat(a.style.left)-parseFloat(b.style.left)});
  orden.forEach(function(fg,i){fg._lz=Math.min(palabras.length-1,Math.floor(i*palabras.length/orden.length))})}
var tit=curva.querySelector("h2"),eq=curva.querySelector(".equipos");
if(quieto){palabras.concat(figuras).forEach(function(e){e.classList.add("on")});if(eq)eq.classList.add("on");return}

/* la capa fija del foco y la luz que lo rodea */
var capa=document.createElement("div");capa.className="lz-lampara";document.body.appendChild(capa);capa.appendChild(f);
var res=document.createElement("div");res.className="lz-resplandor";res.setAttribute("aria-hidden","true");document.body.appendChild(res);
/* en la sección de las pantallas: el cono de luz y la penumbra */
var pen=document.createElement("div");pen.className="lz-penumbra";pen.setAttribute("aria-hidden","true");
var cono=document.createElement("div");cono.className="lz-cono";cono.setAttribute("aria-hidden","true");cono.appendChild(document.createElement("i"));
curva.insertBefore(cono,curva.firstChild);curva.insertBefore(pen,cono);
var desp=0;

var base=null,pantH=innerHeight,anchoPrev=innerWidth,sucio=true,enBase=false;
function copiar(){var cs=getComputedStyle(hero);["--f-x","--f-w","--f-largo"].forEach(function(v){capa.style.setProperty(v,cs.getPropertyValue(v).trim())});enBase=true}
function medir(){
  sucio=false;copiar();
  var w=f.offsetWidth;base={w:w,largo:cable.offsetHeight,x:f.offsetLeft+w*.493};
}
/* adónde va: al costado derecho, con la lamparita a un tercio del alto de la pantalla */
function destino(){
  var W=ancho(),ch=W<761,w=ch?50:Math.min(92,Math.max(68,W*.055)),by=pantH*(ch?.3:.33);
  return {w:w,x:W-(ch?30:Math.max(54,W*.045)),largo:Math.max(w*.6,by-w*.608)};
}

var est={pal:[],fig:[],luz:null,alum:null};
function cuadro(){
  if(sucio)medir();
  var S=scrollY,vh=innerHeight,W=ancho();
  /* el foco baja: 0 en la portada, 1 cuando ya se fue al costado */
  var t=suave(lim(S/Math.max(1,hero.offsetHeight*.55)));
  if(t<=0){if(!enBase)copiar()}
  var er=eq?rect(eq):null;
  if(t>0){var d=destino(),x=d.x;enBase=false;
    /* cerca de los equipos, en la compu el foco se arrima a ellos (sigue colgando derecho) */
    if(er){var u=suave(lim((vh*1.05-er.top)/(vh*.6)));x=mezcla(d.x,Math.min(d.x,er.right+d.w*.15),u)}
    capa.style.setProperty("--f-w",mezcla(base.w,d.w,t).toFixed(1)+"px");
    capa.style.setProperty("--f-largo",mezcla(base.largo,d.largo,t).toFixed(1)+"px");
    capa.style.setProperty("--f-x",mezcla(base.x,x,t).toFixed(1)+"px");}
  capa.classList.toggle("lz-baja",t>0.01);if(t>0.01&&document.activeElement===sw)sw.blur(); /* el foco solo se toca arriba */
  if(amb)amb.style.filter="opacity("+(1-t).toFixed(3)+")";
  /* el foco se queda arriba de los equipos: cuando la sección sube, sube con ella (queda asomado y después se va) */
  var b=rect(bulbo),fijoAbajo=b.bottom-desp,nuevo=0;
  if(er&&t>0)nuevo=Math.min(0,er.top-(W<761?14:26)-fijoAbajo);
  if(nuevo!==desp){capa.style.transform=nuevo?"translate3d(0,"+nuevo.toFixed(1)+"px,0)":"";b={left:b.left,top:b.top+nuevo-desp,width:b.width,height:b.height,bottom:b.bottom+nuevo-desp};desp=nuevo}
  var bx=b.left+b.width/2,by=b.top+b.height*.58;
  /* la luz alcanza un poco más abajo de la lamparita */
  var alcance=by+vh*.2;
  palabras.forEach(function(p,i){var r=rect(p),on;
    if(celu)on=r.top+r.height/2<alcance;
    else{var fr=rect(flota);on=fr.top<vh*.35&&r.left+r.width/2<W*.62}
    if(est.pal[i]!==on){est.pal[i]=on;p.classList.toggle("on",on)}});
  figuras.forEach(function(fg,i){var on;
    if(celu){var r=rect(fg);on=r.top+r.height*.45<alcance}else on=!!est.pal[fg._lz];
    if(est.fig[i]!==on){est.fig[i]=on;fg.classList.toggle("on",on)}});
  /* "pantallas.": micro zoom con luz desde atrás */
  var tr=rect(tit),tc=tr.top+tr.height/2,luz=est.luz?tc<vh*.74:tc<vh*.6;
  if(est.luz!==luz){est.luz=luz;curva.classList.toggle("lz-luz",luz)}
  /* los equipos: el foco los alumbra con un cono de luz */
  var alum=false;
  if(er){var ec=er.top+er.height/2;alum=t>.5&&(est.alum?ec<vh*.8:ec<vh*.66);
    if(est.alum!==alum){est.alum=alum;curva.classList.toggle("lz-alumbra",alum);eq.classList.toggle("on",alum)}
    var cr=rect(curva),ax=bx-cr.left,ay=b.top+b.height*.72-cr.top,abajo=er.bottom-cr.top+10,h=Math.max(10,abajo-ay),
      bw=b.width*.2,iz=er.left-cr.left-er.width*.06,de=er.right-cr.left+er.width*.06;
    cono.style.top=ay.toFixed(1)+"px";cono.style.height=h.toFixed(1)+"px";
    cono.firstChild.style.clipPath="polygon("+(ax-bw).toFixed(1)+"px 0,"+(ax+bw).toFixed(1)+"px 0,"+de.toFixed(1)+"px 100%,"+iz.toFixed(1)+"px 100%)";
    pen.style.setProperty("--lx",((er.left+er.width/2-cr.left)/cr.width*100).toFixed(1)+"%");
    pen.style.setProperty("--ly",((er.top+er.height*.4-cr.top)/cr.height*100).toFixed(1)+"%");}
  res.style.transform="translate("+bx.toFixed(1)+"px,"+by.toFixed(1)+"px)";
  res.style.opacity=(apagada()?0:t*(alum?.6:.95)).toFixed(3);
}
var pendiente=false;
function pedir(){if(!pendiente){pendiente=true;requestAnimationFrame(function(){pendiente=false;cuadro()})}}
function remedir(){sucio=true;pedir()}
addEventListener("scroll",pedir,{passive:true});
addEventListener("resize",function(){var a=innerWidth;if(celu&&Math.abs(a-anchoPrev)<2){pedir();return}anchoPrev=a;pantH=innerHeight;remedir()},{passive:true});
addEventListener("orientationchange",function(){anchoPrev=0;setTimeout(function(){pantH=innerHeight;remedir()},250)});
addEventListener("load",remedir);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(remedir);
/* foco.js vuelve a medir el foco de la portada en el celu: solo entonces hay que copiar de nuevo */
var firma="";function firmaHero(){var st=hero.style;return st.getPropertyValue("--f-w")+"|"+st.getPropertyValue("--f-largo")}
firma=firmaHero();new MutationObserver(function(){var n=firmaHero();if(n!==firma){firma=n;remedir()}}).observe(hero,{attributes:true,attributeFilter:["style"]});
sw.addEventListener("click",function(){setTimeout(pedir,0)});
cuadro();
})();
