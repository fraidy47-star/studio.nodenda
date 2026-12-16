/* Studio Nodenda · inicio como experiencia
   Intro: un punto de luz que se abre en líneas, dibuja la "n" y se abre como una persiana.
   Portada: el logo en 3D (WebGL, sin librerías) que sigue al puntero y gira al bajar.
   Todo el texto sale de datos.js. Con "reducir movimiento" no hay intro ni 3D en movimiento. */
(function(){
"use strict";
var D=window.DATOS,H=null,quieto=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var fino=window.matchMedia("(pointer:fine)").matches;
function uno(s,c){return (c||document).querySelector(s)}
function todos(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))}
function lim(n){return Math.max(0,Math.min(1,n))}
function e(t){return H.esc(t)}
function palabras(t,clase){return String(t).split(" ").map(function(w,i){return '<span class="xw'+(clase?" "+clase:"")+'"><span style="--i:'+i+'">'+e(w)+'</span></span>'}).join(" ")}
function flecha(){return '<span class="xf" aria-hidden="true">→</span>'}
var VIDEO={branding:"identidad",web:"web",tienda:"tienda",redes:"redes"};
function video(n,clase){return '<video class="auto '+(clase||"")+'" src="video/'+n+'.mp4" poster="video/'+n+'.jpg" muted loop playsinline preload="none" aria-hidden="true"></video>'}

/* ---------- contenido ---------- */
function html(helpers){
  H=helpers;var P=D.portada,h="";
  /* portada */
  h+='<section class="xp-hero" data-seccion="hola"><canvas class="xp-3d" aria-hidden="true"></canvas><div class="xp-respaldo" aria-hidden="true">'+logoSolo()+'</div>'+
    '<div class="xp-hero-arriba"><p class="micro">'+e(P.etiqueta)+'</p><p class="micro xp-lista">'+D.servicios.map(function(s){return '<span>'+e(s.nombre)+'</span>'}).join("")+'</p></div>'+
    '<h1 class="xp-titulo"><span class="sr">'+e(P.titulo.join(" ")+" "+P.final)+'</span><span aria-hidden="true">'+
      P.titulo.map(function(l,i){return '<span class="xl"><span style="--i:'+i+'">'+e(l)+'</span></span>'}).join("")+
      '<span class="xl"><span class="forma" style="--i:'+P.titulo.length+'">'+e(P.final)+'</span></span></span></h1>'+
    '<div class="xp-hero-abajo"><p class="xp-bajada">'+e(P.bajada)+'</p><div class="xp-botones"><a class="xp-boton lleno iman" href="contacto.html"><span>'+e(P.boton1)+'</span>'+flecha()+'</a><a class="xp-boton linea iman" href="#xp-servicios"><span>'+e(P.boton2)+'</span><span class="xf" aria-hidden="true">↓</span></a></div></div>'+
    '<p class="micro xp-sello">'+e(P.sello)+'</p><div class="xp-baja" aria-hidden="true"><i></i></div></section>';
  /* manifiesto: las palabras se encienden al bajar */
  h+='<section class="xp-manifiesto" data-seccion="hola"><p class="micro xp-rotulo"><span class="pc"></span>'+e(D.intro.titulo)+'</p><p class="xp-frase">'+String(D.intro.texto).split(" ").map(function(w){return '<span class="xm">'+e(w)+'</span>'}).join(" ")+'</p></section>';
  /* servicios */
  h+='<section class="xp-servicios" id="xp-servicios" data-seccion="servicios"><div class="xp-cab"><p class="micro">('+D.servicios.length+') Servicios</p><h2 class="rev">'+palabras(D.elegir.titulo)+'</h2></div><ol class="xp-filas">'+
    D.servicios.map(function(s,i){var op=(D.elegir.opciones||[])[i]||{};return '<li class="xp-fila c-'+s.color+'" data-video="'+(VIDEO[s.id]||s.id)+'"><a href="'+s.pagina+'"><span class="micro xp-num">'+e(s.numero)+'</span><span class="xp-nombre">'+e(s.nombre)+'</span><span class="xp-que">'+e(op.frase||"")+'</span><span class="xp-ir" aria-hidden="true">→</span><span class="xp-detalle">'+e(s.frase)+'</span></a><div class="xp-mini">'+video(VIDEO[s.id]||s.id)+'</div></li>'}).join("")+
    '</ol><a class="xp-enlace" href="servicios.html">Ver todos los servicios '+flecha()+'</a></section>';
  /* recorrido horizontal: marca + web + tienda + redes */
  var W=String(D.flotantes).split(" + "),L=[["web","Video de tu web"],["historia","Historias"],["publicacion","Publicaciones"],["carrusel","Carruseles"],["banners","Banners"],["identidad","Identidad de marca"]];
  h+='<section class="xp-tira" data-seccion="combos" aria-label="'+e(D.flotantes)+'"><div class="xp-tira-fija"><p class="micro xp-tira-rotulo">'+e(D.intro.titulo)+'</p><div class="xp-tira-pista">'+
    W.map(function(w,i){var a=L[i*2]||L[0],b=L[i*2+1];return '<span class="xp-gran'+(i===W.length-1?" forma":"")+'">'+e(w)+(i<W.length-1?' <b>+</b>':'')+'</span><figure class="xp-pieza p'+i+'">'+video(a[0])+'<figcaption class="micro">'+e(a[1])+'</figcaption></figure>'+(b&&i<W.length-1?'<figure class="xp-pieza chica p'+i+'b">'+video(b[0])+'<figcaption class="micro">'+e(b[1])+'</figcaption></figure>':'')}).join("")+
    '</div><div class="xp-tira-barra" aria-hidden="true"><i></i></div></div></section>';
  /* combos */
  var C=D.combos;
  h+='<section class="xp-combos" data-seccion="combos"><div class="xp-cab"><p class="micro">Combos</p><h2 class="rev">'+palabras(C.titulo)+'</h2><p class="xp-texto rev-s">'+e(C.bajada)+'</p></div><div class="xp-tarjetas">'+
    C.lista.map(function(c,i){return '<article class="xp-combo rev-s" style="--n:'+i+'"><div class="xp-combo-in"><span class="micro">Combo '+(i<9?"0":"")+(i+1)+'</span><h3>'+e(c.nombre)+'</h3><p>'+e(c.texto)+'</p><div class="xp-puntos" aria-hidden="true">'+(c.servicios||[]).map(function(id){var s=D.servicios.filter(function(x){return x.id===id})[0];return s?'<i class="c-'+s.color+'"></i>':''}).join("")+'</div><a href="'+H.wa("Hola, quiero un presupuesto del Combo "+c.nombre+".")+'" target="_blank" rel="noopener">Pedir este combo '+flecha()+'</a></div></article>'}).join("")+
    '</div></section>';
  /* cómo pedís el presupuesto */
  var F=D.flujo;
  h+='<section class="xp-flujo" data-seccion="proceso"><div class="xp-cab"><p class="micro">Presupuesto a medida</p><h2 class="rev">'+palabras(F.titulo)+'</h2></div><ol class="xp-pasos">'+
    F.pasos.map(function(p,i){return '<li class="rev-s" style="--n:'+i+'"><span class="xp-paso-num">0'+(i+1)+'</span><div><h3>'+e(p[0])+'</h3><p>'+e(p[1])+'</p></div></li>'}).join("")+'</ol><div class="xp-flujo-linea" aria-hidden="true"><i></i></div></section>';
  /* reseñas en dos cintas */
  if(D.resenas&&D.resenas.length){
    var R=D.resenas,tarjeta=function(r){return '<figure class="xp-resena"><span class="micro">'+e(r.servicio)+'</span><p class="xp-estrellas" aria-label="'+r.estrellas+' de 5 estrellas">'+"★★★★★".slice(0,r.estrellas)+'</p><blockquote>“'+e(r.texto)+'”</blockquote><figcaption><b>'+e(r.autor)+'</b> · '+e(r.ciudad)+'</figcaption></figure>'};
    var mitad=Math.ceil(R.length/2),a=R.slice(0,mitad),b=R.slice(mitad).concat(R.slice(0,Math.max(0,mitad-(R.length-mitad))));
    h+='<section class="xp-resenas" data-seccion="hola"><div class="xp-cab"><p class="micro">Reseñas</p><h2 class="rev">'+palabras("Lo que dicen nuestros clientes")+'</h2></div>'+
      '<div class="xp-cinta"><div class="xp-cinta-in">'+a.map(tarjeta).join("")+'</div><div class="xp-cinta-in" aria-hidden="true">'+a.map(tarjeta).join("")+'</div></div>'+
      '<div class="xp-cinta al-reves"><div class="xp-cinta-in">'+b.map(tarjeta).join("")+'</div><div class="xp-cinta-in" aria-hidden="true">'+b.map(tarjeta).join("")+'</div></div></section>';
  }
  /* otros proyectos */
  var O=D.otros;
  h+='<section class="xp-otros" data-seccion="otros"><p class="micro">'+e(O.rotulo)+'</p><h2 class="rev">'+palabras(O.titulo)+'</h2><div class="xp-otros-pie rev-s"><p>'+e(O.texto)+'</p><ul>'+O.ejemplos.map(function(x){return '<li>'+e(x)+'</li>'}).join("")+'</ul><a class="xp-boton linea oscuro iman" href="'+H.wa(O.wa)+'" target="_blank" rel="noopener"><span>'+e(O.boton)+'</span>'+flecha()+'</a></div></section>';
  /* cierre con Nodo */
  h+='<section class="xp-cierre" data-seccion="contacto"><p class="micro">'+e(D.cierre.titulo)+'</p><h2 class="xp-cierre-t"><span class="xl"><span>¿Qué idea</span></span><span class="xl"><span class="forma">tenés?</span></span></h2><div class="xp-nodo" aria-hidden="true">'+H.nodeSvg("xp-node")+'</div><div class="xp-botones"><a class="xp-boton lleno oscuro iman" href="contacto.html"><span>'+e(D.cierre.boton)+'</span>'+flecha()+'</a><a class="xp-boton linea oscuro iman" href="'+H.wa("Hola, vengo de la web de Studio Nodenda.")+'" target="_blank" rel="noopener"><span>Escribinos por WhatsApp</span>'+flecha()+'</a></div></section>';
  return h;
}
function logoSolo(){return '<svg viewBox="0 0 100 100"><path fill="currentColor" d="M8 92V46C8 22.8 26.8 4 50 4s42 18.8 42 42v14H68V46c0-9.941-8.059-18-18-18s-18 8.059-18 18v46z"/><circle cx="80" cy="80" r="13" fill="#FF2E7E"/></svg>'}

/* ---------- intro ---------- */
function intro(listo){
  var el=uno(".xp-intro");if(!el){listo();return}
  var forzar=/[?&]intro=1/.test(location.search),ya=false;try{ya=sessionStorage.getItem("xp-intro")==="1"}catch(x){}
  if(quieto||(ya&&!forzar)){el.remove();listo();return}
  var raiz=document.documentElement;raiz.classList.add("xp-entrando");
  var cv=uno(".xp-rayos",el),cx=cv.getContext("2d"),dpr=Math.min(2,devicePixelRatio||1),w,h0,t0=performance.now(),vivo=true,terminado=false;
  function medir(){w=cv.width=innerWidth*dpr;h0=cv.height=innerHeight*dpr}
  medir();addEventListener("resize",medir);
  var N=innerWidth<700?26:42,R=[];for(var i=0;i<N;i++)R.push({a:i/N*Math.PI*2+Math.random()*.12,v:.55+Math.random()*.7,l:.18+Math.random()*.3,g:Math.random()<.22});
  function dibujar(now){
    if(!vivo)return;var t=(now-t0)/1000;cx.clearRect(0,0,w,h0);
    var c={x:w/2,y:h0/2},m=Math.hypot(w,h0)*.55;
    /* el punto de luz late antes de abrirse */
    if(t<1.7){var k=t<.55?t/.55:1,f=Math.max(0,1-(t-.9)/.8);var g=cx.createRadialGradient(c.x,c.y,0,c.x,c.y,90*dpr*k);g.addColorStop(0,"rgba(255,46,126,"+(.85*f)+")");g.addColorStop(1,"rgba(255,46,126,0)");cx.fillStyle=g;cx.beginPath();cx.arc(c.x,c.y,90*dpr*k,0,7);cx.fill()}
    /* se abre en líneas */
    var s=t-.62;
    if(s>0&&s<1.6){R.forEach(function(r){var p=Math.min(1,s*r.v*1.4),q=Math.max(0,s*r.v*1.4-r.l*2.2),d1=m*q*q,d2=m*Math.pow(p,1.6);if(d2<=d1)return;
      cx.strokeStyle=r.g?"rgba(255,46,126,"+(.9-.5*p)+")":"rgba(244,243,238,"+(.65-.45*p)+")";cx.lineWidth=(r.g?2:1)*dpr;
      cx.beginPath();cx.moveTo(c.x+Math.cos(r.a)*d1,c.y+Math.sin(r.a)*d1);cx.lineTo(c.x+Math.cos(r.a)*d2,c.y+Math.sin(r.a)*d2);cx.stroke()})}
    if(t<2.4)requestAnimationFrame(dibujar);else cx.clearRect(0,0,w,h0);
  }
  requestAnimationFrame(dibujar);
  requestAnimationFrame(function(){el.classList.add("a1")});
  var pasos=[setTimeout(function(){el.classList.add("a2")},950),setTimeout(function(){el.classList.add("a3")},1900),setTimeout(fin,3050)];
  function fin(){
    if(terminado)return;terminado=true;pasos.forEach(clearTimeout);
    el.classList.add("a2","a3","sale");try{sessionStorage.setItem("xp-intro","1")}catch(x){}
    setTimeout(function(){raiz.classList.remove("xp-entrando");listo()},380);
    setTimeout(function(){vivo=false;removeEventListener("resize",medir);el.remove()},1500);
  }
  el.addEventListener("click",fin);addEventListener("keydown",function k(ev){if(ev.key==="Escape"||ev.key==="Enter"||ev.key===" "){removeEventListener("keydown",k);fin()}});
}

/* ---------- logo en 3D: raymarching de la "n" extruida y el punto fucsia ---------- */
var FRAG=[
"precision highp float;",
"uniform vec2 uRes;uniform float uT;uniform mat3 uM;uniform vec2 uOff;uniform float uZoom;uniform float uLuz;",
"vec3 SP;",
"float box2(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}",
"float n2(vec2 q){float ring=abs(length(q-vec2(50.,46.))-30.)-12.;float arch=max(ring,q.y-46.);",
" float l=box2(q-vec2(20.,69.),vec2(12.,23.));float r=box2(q-vec2(80.,53.),vec2(12.,7.));return min(arch,min(l,r));}",
"float sdN(vec3 p){vec2 q=vec2(p.x,-p.y)*50.+vec2(50.,48.);float d=n2(q)/50.+.04;vec2 w=vec2(d,abs(p.z)-.2);return min(max(w.x,w.y),0.)+length(max(w,0.))-.04;}",
"vec2 map(vec3 p){float a=sdN(p);float b=length(p-SP)-.26;return a<b?vec2(a,1.):vec2(b,2.);}",
"vec3 nor(vec3 p){vec2 k=vec2(1.,-1.)*.0015;return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x);}",
"float sombra(vec3 ro,vec3 rd){float r=1.,t=.02;for(int i=0;i<22;i++){float h=map(ro+rd*t).x;r=min(r,10.*h/t);t+=clamp(h,.02,.2);if(r<.01||t>2.5)break;}return clamp(r,0.,1.);}",
"float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<=4;i++){float h=.03*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-3.*o,0.,1.);}",
"void main(){",
" vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;uv=(uv-uOff)/uZoom;",
" vec3 ro=vec3(0.,0.,4.2),rd=normalize(vec3(uv,-2.3));",
" SP=vec3(.6,-.64,.2+.06*sin(uT*1.4));",
" vec3 o=uM*ro,d=uM*rd;",
" float b=dot(o,d),c=dot(o,o)-2.,hh=b*b-c;vec4 col=vec4(0.);float glow=0.;",
" if(hh>0.){float t=max(-b-sqrt(hh),0.),tm=-b+sqrt(hh),m=0.;",
"  for(int i=0;i<90;i++){vec3 p=o+d*t;vec2 h=map(p);glow+=.018/(1.+pow(max(length(p-SP)-.26,0.)*9.,2.));if(h.x<.0012){m=h.y;break;}t+=h.x*.92;if(t>tm)break;}",
"  if(m>0.){vec3 p=o+d*t,n=nor(p);vec3 L=normalize(uM*vec3(-.55,.75,.9));vec3 L2=normalize(uM*vec3(.8,-.3,.4));",
"   float dif=clamp(dot(n,L),0.,1.),sh=sombra(p+n*.004,L),oc=ao(p,n),fr=pow(1.-clamp(dot(n,-d),0.,1.),3.);",
"   vec3 base=m<1.5?vec3(.9,.89,.85):vec3(1.,.03,.22);",
"   vec3 amb=mix(vec3(.01,.09,.05),vec3(.85,.86,.8),clamp(dot(n,uM*vec3(0.,1.,0.))*.5+.5,0.,1.));",
"   vec3 cc=base*(amb*.5*oc+vec3(1.,.96,.9)*dif*sh*uLuz)+base*vec3(.05,.3,.2)*clamp(dot(n,L2),0.,1.)*.6;",
"   vec3 hv=normalize(L-d);cc+=pow(max(dot(n,hv),0.),m<1.5?30.:90.)*(m<1.5?.22:1.)*sh;",
"   cc+=fr*(m<1.5?vec3(1.,.18,.5)*.28:vec3(1.,.7,.85)*.5);",
"   col=vec4(pow(cc,vec3(.4545)),1.);}",
" }",
" glow=clamp(glow,0.,1.);col.rgb+=vec3(1.,.18,.49)*glow*.55;col.a=max(col.a,glow*.55);",
" gl_FragColor=col;",
"}"].join("\n");
function logo3d(cv,hero){
  var gl=null;try{gl=cv.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:"high-performance"})}catch(x){}
  if(!gl){XP.motivo="sin webgl";return null}
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){XP.motivo="shader: "+gl.getShaderInfoLog(o);console.warn(XP.motivo);return null}return o}
  var v=sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"),f=sh(gl.FRAGMENT_SHADER,FRAG);if(!v||!f)return null;
  var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){XP.motivo="link: "+gl.getProgramInfoLog(pr);return null}XP.motivo="webgl ok: "+(gl.getParameter(gl.VERSION)||"");
  gl.useProgram(pr);var bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  var la=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
  var U={};["uRes","uT","uM","uOff","uZoom","uLuz"].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var escala=innerWidth<700?.62:.78,cw=0,ch=0,visible=true,t0=performance.now(),tiempos=[],ultimo=0;
  var est={yaw:-.5,pitch:.12,ty:0,tp:0,mx:0,my:0,scroll:0,entra:0};
  function medir(){var dpr=Math.min(1.5,devicePixelRatio||1),r=cv.getBoundingClientRect();cw=Math.max(2,Math.round(r.width*dpr*escala));ch=Math.max(2,Math.round(r.height*dpr*escala));cv.width=cw;cv.height=ch;gl.viewport(0,0,cw,ch)}
  medir();addEventListener("resize",medir);
  if(fino)addEventListener("pointermove",function(ev){est.mx=ev.clientX/innerWidth-.5;est.my=ev.clientY/innerHeight-.5},{passive:true});
  if("IntersectionObserver" in window)new IntersectionObserver(function(x){visible=x[0].isIntersecting;if(visible)requestAnimationFrame(cuadro)}).observe(hero);
  function mat(y,p,r){var cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r);
    /* R = Rz(r)*Rx(p)*Ry(y), en columnas para WebGL */
    var a=[cy,0,-sy, 0,1,0, sy,0,cy],b=[1,0,0, 0,cp,sp, 0,-sp,cp],c=[cr,sr,0, -sr,cr,0, 0,0,1];
    function mul(A,B){var o=[];for(var j=0;j<3;j++)for(var i=0;i<3;i++){var s=0;for(var k=0;k<3;k++)s+=A[k*3+i]*B[j*3+k];o.push(s)}return o}
    return mul(c,mul(b,a))}
  function cuadro(now){
    if(!visible||document.hidden){return}
    var t=(now-t0)/1000,dt=Math.min(.05,(now-(ultimo||now))/1000);ultimo=now;
    est.entra=Math.min(1,est.entra+dt*.9);var en=1-Math.pow(1-est.entra,3);
    var celu=innerWidth<900,auto=quieto?0:Math.sin(t*.35)*.35;
    est.ty+=((est.mx*.9+auto)-est.ty)*.06;est.tp+=((est.my*.5)-est.tp)*.06;
    var giro=est.scroll*Math.PI*1.1;
    gl.uniform2f(U.uRes,cw,ch);gl.uniform1f(U.uT,quieto?0:t);
    gl.uniformMatrix3fv(U.uM,false,new Float32Array(mat(-.42+est.ty+giro+(1-en)*-1.4,.14+est.tp+(1-en)*.5,-.08+est.ty*.1)));
    gl.uniform2f(U.uOff,celu?0:.32*(cw/ch)/1.6,celu?.17-est.scroll*.25:-.02+est.scroll*.1);
    gl.uniform1f(U.uZoom,(celu?.78:1.02)*(.82+.18*en)*(1-est.scroll*.25));gl.uniform1f(U.uLuz,1.05);
    gl.drawArrays(gl.TRIANGLES,0,3);
    /* si el equipo va lento, baja la resolución */
    tiempos.push(dt);if(tiempos.length>40){var m=tiempos.reduce(function(a,b){return a+b},0)/tiempos.length;tiempos=[];if(m>.028&&escala>.4){escala-=.12;medir()}}
    if(!quieto)requestAnimationFrame(cuadro);
  }
  document.addEventListener("visibilitychange",function(){if(!document.hidden&&visible)requestAnimationFrame(cuadro)});
  requestAnimationFrame(cuadro);
  return est;
}

/* ---------- arranque ---------- */
function iniciar(){
  var hero=uno(".xp-hero");if(!hero)return;
  document.body.classList.add("xp");
  var cv=uno(".xp-3d",hero),tres=null;
  try{tres=logo3d(cv,hero)}catch(x){tres=null}
  if(!tres)hero.classList.add("sin-3d");
  if(/[?&]debug=1/.test(location.search)){var dbg=document.createElement("p");dbg.setAttribute("role","status");dbg.style.cssText="position:fixed;left:8px;bottom:8px;z-index:200;background:#000;color:#0f0;font:11px monospace;padding:4px 6px;max-width:90vw";dbg.textContent="3D: "+(XP.motivo||"?");document.body.appendChild(dbg)}
  intro(function(){hero.classList.add("ve")});

  /* aparecen al entrar en pantalla */
  var obs="IntersectionObserver" in window?new IntersectionObserver(function(x){x.forEach(function(k){if(k.isIntersecting){k.target.classList.add("ve");obs.unobserve(k.target)}})},{rootMargin:"0px 0px -12% 0px"}):null;
  todos(".rev,.rev-s,.xp-cierre,.xp-flujo").forEach(function(el){if(obs&&!quieto)obs.observe(el);else el.classList.add("ve")});

  /* barra: clara sobre la portada oscura, papel después */
  var barra=uno(".barra");
  if("IntersectionObserver" in window)new IntersectionObserver(function(x){document.body.classList.toggle("xp-sobre",x[0].isIntersecting)},{rootMargin:"-60px 0px 0px 0px"}).observe(hero);

  /* movimiento ligado al desplazamiento */
  var man=uno(".xp-manifiesto"),pal=todos(".xm",man),tira=uno(".xp-tira"),pista=uno(".xp-tira-pista"),barraT=uno(".xp-tira-barra i"),flujo=uno(".xp-flujo"),lineaF=uno(".xp-flujo-linea i"),cierre=uno(".xp-cierre"),nodo=uno(".xp-nodo"),titulo=uno(".xp-titulo",hero);
  function altoTira(){if(!tira||quieto)return;var extra=Math.max(0,pista.scrollWidth-innerWidth);tira.style.height=(innerHeight+extra)+"px"}
  altoTira();addEventListener("resize",altoTira);addEventListener("load",altoTira);
  function mover(){
    var vh=innerHeight,r;
    r=hero.getBoundingClientRect();var ph=lim(-r.top/r.height);if(tres)tres.scroll=ph;
    if(!quieto){hero.style.setProperty("--ph",ph.toFixed(3));
      r=man.getBoundingClientRect();var pm=lim((vh*.85-r.top)/(r.height*.9));var on=Math.round(pm*pal.length);pal.forEach(function(w,i){w.classList.toggle("on",i<on)});
      if(tira){r=tira.getBoundingClientRect();var pt=lim(-r.top/Math.max(1,r.height-vh));pista.style.transform="translate3d("+(-pt*Math.max(0,pista.scrollWidth-innerWidth)).toFixed(1)+"px,0,0)";barraT.style.transform="scaleX("+pt.toFixed(3)+")";
        todos(".xp-pieza",pista).forEach(function(f,i){f.style.setProperty("--y",((i%2?1:-1)*Math.sin(pt*Math.PI*2+i)*24).toFixed(1)+"px")})}
      if(flujo){r=flujo.getBoundingClientRect();lineaF.style.transform="scaleY("+lim((vh*.7-r.top)/r.height).toFixed(3)+")"}
      if(cierre){r=cierre.getBoundingClientRect();nodo.style.setProperty("--c",lim((vh-r.top)/(vh*.9)).toFixed(3))}
    }else pal.forEach(function(w){w.classList.add("on")});
  }
  var pend=false;function pedir(){if(!pend){pend=true;requestAnimationFrame(function(){pend=false;mover()})}}
  addEventListener("scroll",pedir,{passive:true});addEventListener("resize",pedir);mover();

  /* servicios: con mouse, un video sigue al puntero sobre cada fila */
  var filas=todos(".xp-fila");
  if(fino&&!quieto&&filas.length){
    var ojo=document.createElement("div");ojo.className="xp-ojo";ojo.setAttribute("aria-hidden","true");ojo.innerHTML='<video muted loop playsinline preload="none"></video>';document.body.appendChild(ojo);
    var vo=uno("video",ojo),ox=innerWidth/2,oy=innerHeight/2,tx=ox,ty=oy,andando=false;
    function seguir(){ox+=(tx-ox)*.14;oy+=(ty-oy)*.14;ojo.style.transform="translate3d("+(ox-140).toFixed(1)+"px,"+(oy-180).toFixed(1)+"px,0) rotate("+((tx-ox)*.04).toFixed(2)+"deg)";if(andando)requestAnimationFrame(seguir)}
    filas.forEach(function(f){
      f.addEventListener("pointerenter",function(){var n=f.dataset.video;if(vo.dataset.n!==n){vo.dataset.n=n;vo.poster="video/"+n+".jpg";vo.src="video/"+n+".mp4"}var p=vo.play();if(p)p.catch(function(){});ojo.className="xp-ojo ve "+f.className.replace("xp-fila","");if(!andando){andando=true;requestAnimationFrame(seguir)}});
      f.addEventListener("pointerleave",function(){ojo.classList.remove("ve");andando=false;vo.pause()});
      f.addEventListener("pointermove",function(ev){tx=ev.clientX;ty=ev.clientY},{passive:true});
    });
  }

  /* botones con imán y combos que se inclinan */
  if(fino&&!quieto){
    todos(".iman").forEach(function(b){b.addEventListener("pointermove",function(ev){var r=b.getBoundingClientRect();b.style.transform="translate("+((ev.clientX-r.left-r.width/2)*.22).toFixed(1)+"px,"+((ev.clientY-r.top-r.height/2)*.3).toFixed(1)+"px)"});b.addEventListener("pointerleave",function(){b.style.transform=""})});
    todos(".xp-combo").forEach(function(c){var i=uno(".xp-combo-in",c);c.addEventListener("pointermove",function(ev){var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width-.5,y=(ev.clientY-r.top)/r.height-.5;i.style.transform="rotateX("+(-y*9).toFixed(2)+"deg) rotateY("+(x*11).toFixed(2)+"deg) translateZ(0)";c.style.setProperty("--gx",((x+.5)*100).toFixed(0)+"%");c.style.setProperty("--gy",((y+.5)*100).toFixed(0)+"%")});c.addEventListener("pointerleave",function(){i.style.transform=""})});
    /* cursor propio */
    var cur=document.createElement("div");cur.className="xp-cursor";cur.setAttribute("aria-hidden","true");document.body.appendChild(cur);
    var cx=0,cy=0,kx=0,ky=0;addEventListener("pointermove",function(ev){cx=ev.clientX;cy=ev.clientY;cur.classList.add("ve")},{passive:true});
    (function anda(){kx+=(cx-kx)*.25;ky+=(cy-ky)*.25;cur.style.transform="translate3d("+kx.toFixed(1)+"px,"+ky.toFixed(1)+"px,0)";requestAnimationFrame(anda)})();
    document.addEventListener("pointerover",function(ev){cur.classList.toggle("grande",!!ev.target.closest("a,button"))});
    document.addEventListener("pointerleave",function(){cur.classList.remove("ve")});
  }
}
window.XP={html:html};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
})();
