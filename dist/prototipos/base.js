/* Pasos con tiempo, saltear con toque o tecla, y repetir */
window.PROTO=function(pasos,fin){
  var b=document.body,quieto=matchMedia("(prefers-reduced-motion: reduce)").matches,hechos=[],terminado=false;
  function terminar(){if(terminado)return;terminado=true;hechos.forEach(clearTimeout);pasos.forEach(function(p){b.classList.add(p[1])});b.classList.add("listo");if(fin)fin()}
  var en=/[?&]en=(\d+)/.exec(location.search);
  if(en){var hasta=+en[1];window.PROTO_EN=hasta;pasos.forEach(function(p){if(p[0]<=hasta)b.classList.add(p[1])});if(pasos.every(function(p){return p[0]<=hasta})){b.classList.add("listo");if(fin)fin()}return}
  if(quieto){terminar();return}
  pasos.forEach(function(p){hechos.push(setTimeout(function(){b.classList.add(p[1])},p[0]))});
  var ultimo=pasos.length?pasos[pasos.length-1][0]:0;hechos.push(setTimeout(terminar,ultimo+50));
  var s=document.querySelector(".p-saltar");if(s)s.addEventListener("click",terminar);
  addEventListener("keydown",function(e){if(e.key==="Escape"||e.key===" "||e.key==="Enter")terminar()});
};
document.addEventListener("click",function(e){if(e.target.closest("[data-otra-vez]"))location.reload()});
