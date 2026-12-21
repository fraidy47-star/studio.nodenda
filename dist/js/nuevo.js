/* STUDIO NODENDA · Rediseño en revisión (?nuevo): movimiento 3D con el scroll, mascota en video y limpieza del menú. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  if (!raiz.classList.contains('con-nuevo')) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Branding deja de ser servicio principal: sale del menú (queda como "otros proyectos") */
  [].forEach.call(document.querySelectorAll('.barra a[href="branding.html"], #menu a[href="branding.html"], .pie a[href="branding.html"]'), function (a) { a.remove(); });

  if (quieto) return;

  /* las fotos de los servicios, el diagnóstico y los combos giran en 3D al entrar y salir de la pantalla */
  var objetivos = [].slice.call(document.querySelectorAll('.servicio .foto, .p-diag-nodo, .equipos, .p-nodo-arte, .op-arte'));
  objetivos.forEach(function (el, i) { el.setAttribute('data-tres', ''); el.dataset.lado = i % 2 ? '-1' : '1'; });
  var pide = false;
  function pintar() {
    pide = false;
    var H = innerHeight;
    objetivos.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      var p = ((r.top + r.height / 2) - H / 2) / (H / 2 + r.height / 2); /* -1 arriba, 0 centro, 1 abajo */
      p = Math.max(-1, Math.min(1, p));
      var lado = +el.dataset.lado;
      el.style.setProperty('--rx', (p * 14).toFixed(2) + 'deg');
      el.style.setProperty('--ry', (p * 18 * lado).toFixed(2) + 'deg');
      el.style.setProperty('--sc', (1 - Math.abs(p) * 0.08).toFixed(3));
    });
  }
  function pedir() { if (!pide) { pide = true; requestAnimationFrame(pintar); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  pintar();
})();
/* videos de Nodo fuera de la portada: se cargan y reproducen recién al verse */
(function(){var vs=document.querySelectorAll("video[data-perezoso]");if(!vs.length)return;
if(!("IntersectionObserver" in window)){vs.forEach(function(v){v.play&&v.play().catch(function(){})});return}
var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.play().catch(function(){})}else if(!v.paused)v.pause()})},{rootMargin:"200px 0px"});
vs.forEach(function(v){io.observe(v)})})();
/* cinta de confianza en movimiento: se duplica el contenido para que el bucle no tenga cortes */
(function(){var c=document.querySelector(".confianza");if(!c||c.classList.contains("cinta-mueve"))return;
var items=c.innerHTML;c.innerHTML='<div class="cinta-pista">'+items+'</div><div class="cinta-pista cinta-copia" aria-hidden="true">'+items+'</div>';c.classList.add("cinta-mueve")})();
