/* Nodenda v2 · capa de movimiento: carga, scroll suave, cursor, botones, títulos, servicios apilados */
(function () {
  'use strict';
  var raiz = document.documentElement;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var compu = matchMedia('(min-width: 901px)');

  /* 1 · carga: contador 000→100 una vez por visita */
  var carga = document.querySelector('.carga');
  var visto = false; try { visto = sessionStorage.getItem('nd-carga') === '1'; } catch (e) {}
  if (carga && !quieto && !visto) {
    try { sessionStorage.setItem('nd-carga', '1'); } catch (e) {}
    raiz.classList.add('cargando');
    var num = carga.querySelector('.carga-num'), barra = carga.querySelector('.carga-barra i'), t0 = performance.now(), dur = 1500;
    (function paso(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3), v = Math.round(e * 100);
      num.textContent = ('00' + v).slice(-3); barra.style.transform = 'scaleX(' + e + ')';
      if (p < 1) requestAnimationFrame(paso);
      else setTimeout(function () { carga.classList.add('fuera'); raiz.classList.remove('cargando'); setTimeout(function () { carga.remove(); }, 1000); }, 180);
    })(t0);
  } else if (carga) carga.remove();

  /* 2 · scroll suave (Lenis) solo en compu; el celu mantiene el scroll nativo */
  var lenis = null;
  if (window.Lenis && !quieto && fino) {
    raiz.style.scrollBehavior = 'auto';
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'); if (!a || a.getAttribute('href').length < 2) return;
      var dest = document.querySelector(a.getAttribute('href')); if (!dest) return;
      e.preventDefault(); lenis.scrollTo(dest, { offset: -72, duration: 1.2 });
    });
  }

  /* 3 · barra de progreso y botón para volver arriba */
  var subir = document.querySelector('.subir');
  if (subir) subir.addEventListener('click', function () { if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' }); document.querySelector('.marca').focus({ preventScroll: true }); });
  var prog = document.querySelector('.progreso i');

  /* 4 · botones: el texto rueda y aparece la flecha */
  [].forEach.call(document.querySelectorAll('.boton span, .barra-cta'), function (s) {
    if (s.querySelector('.rueda')) return;
    var t = s.textContent.trim();
    var txt = [].filter.call(s.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    txt.forEach(function (n) { n.remove(); });
    var r = document.createElement('span'); r.className = 'rueda'; r.setAttribute('data-t', t);
    var a = document.createElement('span'); a.textContent = t; r.appendChild(a); s.appendChild(r);
  });

  /* 5 · botones magnéticos */
  if (fino && !quieto) [].forEach.call(document.querySelectorAll('.boton, .barra-cta'), function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = 'translate(' + (x * 0.22).toFixed(1) + 'px,' + (y * 0.35).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* 6 · cursor propio */
  if (fino && !quieto) {
    var cur = document.createElement('div'); cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<i></i><span></span>'; document.body.appendChild(cur); raiz.classList.add('con-cursor');
    var et = cur.querySelector('span'), mx = -100, my = -100, cx = -100, cy = -100;
    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var v = e.target.closest('.pjc-foto, .sp-foto'), l = e.target.closest('a, button, summary');
      cur.classList.toggle('ver', !!v); cur.classList.toggle('link', !v && !!l);
      et.textContent = v ? 'Ver' : '';
    });
    document.addEventListener('pointerleave', function () { cur.classList.add('oculto'); });
    document.addEventListener('pointerenter', function () { cur.classList.remove('oculto'); });
    (function mov() { cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2; cur.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)'; requestAnimationFrame(mov); })();
  }

  /* 7 · portada letra por letra */
  function partirLetras(el, base) {
    var i = base || 0;
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var f = document.createDocumentFragment();
        n.textContent.split('').forEach(function (c) {
          if (c === ' ') { f.appendChild(document.createTextNode(' ')); return; }
          var s = document.createElement('span'); s.className = 'l'; s.textContent = c; s.style.setProperty('--i', i++); f.appendChild(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && !n.classList.contains('punto')) i = partirLetras(n, i);
      else if (n.nodeType === 1) { n.style.setProperty('--i', i++); n.classList.add('l'); }
    });
    return i;
  }
  if (!quieto && document.querySelector('.p-titulo')) {
    var n0 = 0;
    [].forEach.call(document.querySelectorAll('.p-titulo .pl > span'), function (s) {
      s.setAttribute('aria-hidden', 'true'); n0 = partirLetras(s, n0);
    });
    document.querySelector('.p-titulo').setAttribute('aria-label', 'El diseño no pide permiso.');
    raiz.classList.add('letras');
  }

  /* 8 · títulos h2 palabra por palabra al entrar */
  function partirPalabras(el) {
    var i = 0;
    (function rec(nodo) {
      [].slice.call(nodo.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = 'pw';
            var s = document.createElement('span'); s.textContent = w; s.style.setProperty('--i', i++); o.appendChild(s); f.appendChild(o);
          });
          n.replaceWith(f);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') rec(n);
      });
    })(el);
  }
  var h2s = [].slice.call(document.querySelectorAll('main h2:not([data-encender]), .cierre h2, .sp-titulo'));
  if (!quieto && 'IntersectionObserver' in window) {
    h2s.forEach(function (h) { partirPalabras(h); h.classList.add('partido'); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } }); }, { threshold: 0.3 });
    h2s.forEach(function (h) { io.observe(h); });
    /* fotos que se destapan */
    var fotos = [].slice.call(document.querySelectorAll('.pjc-foto, .sp-foto'));
    fotos.forEach(function (f) { f.classList.add('tapa'); });
    var io2 = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('destapa'); io2.unobserve(x.target); } }); }, { threshold: 0.2 });
    fotos.forEach(function (f) { io2.observe(f); });
  }

  /* 9 · cinta que acelera con el scroll + servicios apilados + progreso */
  var pista = document.querySelector('.cinta-pista'), off = 0, ultY = scrollY, vel = 0, ancho = 0;
  if (pista) { pista.style.animation = 'none'; ancho = pista.scrollWidth / 2; addEventListener('resize', function () { ancho = pista.scrollWidth / 2; }); }
  var svs = [].slice.call(document.querySelectorAll('.sv'));
  (function bucle() {
    var y = scrollY, d = y - ultY; ultY = y;
    vel += (d - vel) * 0.12;
    if (pista && !quieto && ancho) {
      off -= 0.6 + Math.min(12, Math.abs(vel) * 0.35);
      if (off <= -ancho) off += ancho;
      pista.style.transform = 'translate3d(' + off.toFixed(1) + 'px,0,0)';
    }
    if (subir) subir.classList.toggle('ve', y > innerHeight * 1.5);
    if (prog) { var max = document.documentElement.scrollHeight - innerHeight; prog.style.transform = 'scaleX(' + (max > 0 ? y / max : 0).toFixed(4) + ')'; }
    if (compu.matches && !quieto) {
      svs.forEach(function (s, i) {
        var sig = svs[i + 1]; if (!sig) { s.style.setProperty('--hundir', 0); return; }
        var r = sig.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - (r.top - 72) / innerHeight));
        s.style.setProperty('--hundir', p.toFixed(3));
      });
    }
    requestAnimationFrame(bucle);
  })();
})();
/* frase: palabra que rota y fotos sueltas con profundidad */
(function () {
  var q = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var r = document.querySelector('.rota');
  if (r && !q) {
    var w = r.getAttribute('data-palabras').split('|'), i = 0;
    setInterval(function () {
      r.classList.add('sale');
      setTimeout(function () { i = (i + 1) % w.length; r.textContent = w[i]; r.classList.remove('sale'); r.classList.add('entra-p'); requestAnimationFrame(function () { requestAnimationFrame(function () { r.classList.remove('entra-p'); }); }); }, 380);
    }, 2200);
  }
  var sec = document.querySelector('.frase'); if (!sec || q) return;
  var fs = [].slice.call(sec.querySelectorAll('.fs')), mx = 0, my = 0;
  sec.addEventListener('pointermove', function (e) { var b = sec.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; });
  (function loop() {
    var b = sec.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) {
      var c = (b.top + b.height / 2 - innerHeight / 2);
      fs.forEach(function (f, k) { var v = parseFloat(f.dataset.v); f.style.transform = 'translate3d(' + (mx * v * 160).toFixed(1) + 'px,' + (c * v + my * v * 120).toFixed(1) + 'px,0) rotate(' + ((k % 2 ? 1 : -1) * (3 + k)) + 'deg)'; });
    }
    requestAnimationFrame(loop);
  })();
})();
/* v2.4 · letras que ruedan, índice lateral y tarjetas apiladas */
(function () {
  var q = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* letras que ruedan al pasar el mouse (como Axus) */
  if (!q) [].forEach.call(document.querySelectorAll('.rodar, .barra-nav a, .menu nav a, .pie-datos a'), function (el) {
    var nodos = [].slice.call(el.childNodes), i = 0;
    el.setAttribute('aria-label', el.textContent.trim());
    nodos.forEach(function (n) {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (w) {
        if (!w) return;
        if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
        var pal = document.createElement('span'); pal.className = 'rp';
        w.split('').forEach(function (c) {
          var s = document.createElement('span'); s.className = 'rl'; s.setAttribute('aria-hidden', 'true');
          var b = document.createElement('b'); b.setAttribute('data-c', c); b.textContent = c; b.style.setProperty('--j', i++);
          s.appendChild(b); pal.appendChild(s);
        });
        f.appendChild(pal);
      });
      n.replaceWith(f);
    });
    el.classList.add('rueda-l');
  });
  /* índice lateral: marca la sección en pantalla */
  var ind = document.querySelector('.indice'), secs = [].slice.call(document.querySelectorAll('[data-indice]'));
  if (ind && secs.length > 2) {
    ind.innerHTML = secs.map(function (s) { return '<a href="#' + s.id + '"><i></i><span>' + s.getAttribute('data-indice') + '</span></a>'; }).join('');
    var links = [].slice.call(ind.children);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { var k = secs.indexOf(x.target); links.forEach(function (l, j) { l.classList.toggle('on', j === k); }); document.documentElement.setAttribute('data-oscuro', /proyectos|diagnostico|contacto/.test(x.target.id) ? '1' : '0'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }
  /* tarjetas de servicio: la de atrás se achica cuando llega la siguiente */
  var st = [].slice.call(document.querySelectorAll('.st'));
  if (st.length && !q) (function loop() {
    st.forEach(function (s, i) {
      var sig = st[i + 1], c = s.firstChild;
      if (!sig) { c.style.transform = ''; return; }
      var r = sig.getBoundingClientRect(), p = Math.max(0, Math.min(1, 1 - (r.top - 120) / (innerHeight * .8)));
      c.style.transform = 'scale(' + (1 - p * .05).toFixed(4) + ')'; c.style.filter = 'brightness(' + (1 - p * .25).toFixed(3) + ')';
    });
    requestAnimationFrame(loop);
  })();
})();
