/* El objeto de la marca: el arco y el punto del logo en 3D (three.js, MIT).
   Sigue al cursor (o la inclinación del celular), el punto se separa al bajar y se dibuja solo cuando está a la vista. */
import * as THREE from 'three';
import { RoomEnvironment } from './js/RoomEnvironment.js';

const lienzo = document.getElementById('lienzo');
const caja = lienzo && lienzo.parentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

function hayWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

if (caja && hayWebGL()) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const celu = matchMedia('(max-width: 760px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celu ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camara.position.set(0, 0, 9);

  /* el arco: mismo trazo que el logo (viewBox 100x100), extruido con bisel */
  const s = new THREE.Shape();
  const k = 0.03; // 100 unidades del logo = 3 unidades de escena
  const P = (x, y) => [ (x - 50) * k, (50 - y) * k ];
  s.moveTo(...P(8, 92)); s.lineTo(...P(8, 46));
  s.absarc(...P(50, 46), 42 * k, Math.PI, 0, true);
  s.lineTo(...P(92, 60)); s.lineTo(...P(68, 60)); s.lineTo(...P(68, 46));
  s.absarc(...P(50, 46), 18 * k, 0, Math.PI, false);
  s.lineTo(...P(32, 92)); s.lineTo(...P(8, 92));
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.55, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 10, curveSegments: 64 });
  geo.computeBoundingBox();
  const centro = geo.boundingBox.getCenter(new THREE.Vector3());
  geo.translate(-centro.x, -centro.y, -centro.z);
  const arcoMat = new THREE.MeshPhysicalMaterial({ color: 0x151515, roughness: 0.32, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.3, sheenColor: 0x444444 });
  const arco = new THREE.Mesh(geo, arcoMat);
  const puntoMat = new THREE.MeshPhysicalMaterial({ color: 0xff2e7e, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
  const punto = new THREE.Mesh(new THREE.SphereGeometry(13 * k * 1.12, 64, 48), puntoMat);
  const puntoBase = new THREE.Vector3(...P(80, 80), 0).sub(new THREE.Vector3(centro.x, centro.y, 0));
  punto.position.copy(puntoBase);

  const grupo = new THREE.Group();
  grupo.add(arco, punto);
  escena.add(grupo);
  const luz = new THREE.DirectionalLight(0xffffff, 1.6); luz.position.set(3, 4, 6); escena.add(luz);
  const contra = new THREE.DirectionalLight(0xff6aa0, 0.6); contra.position.set(-4, -2, -3); escena.add(contra);

  function medir() {
    const r = caja.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camara.aspect = r.width / Math.max(1, r.height);
    camara.position.z = camara.aspect < 0.9 ? 11 : 9;
    camara.updateProjectionMatrix();
  }
  medir(); addEventListener('resize', medir);

  let mx = 0, my = 0, tx = 0, ty = 0, visible = true, scrollP = 0;
  addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('deviceorientation', (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); }, { passive: true });
  addEventListener('scroll', () => { scrollP = Math.min(1, scrollY / Math.max(1, innerHeight)); }, { passive: true });
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) seguir(); }, { threshold: 0 }).observe(caja);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) seguir(); });

  const reloj = new THREE.Clock();
  let corriendo = false;
  function cuadro() {
    if (!visible || document.hidden) { corriendo = false; return; }
    const t = reloj.getElapsedTime();
    mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
    grupo.rotation.y = -0.45 + Math.sin(t * 0.35) * 0.18 + mx * 0.5;
    grupo.rotation.x = 0.08 + my * 0.25;
    grupo.position.y = Math.sin(t * 0.8) * 0.05 + scrollP * 0.6;
    /* al bajar, el punto se separa del arco y cae: es el que acompaña el recorrido */
    punto.position.set(puntoBase.x + scrollP * 0.9, puntoBase.y - scrollP * 2.2 - Math.sin(t * 1.3) * 0.03, puntoBase.z + scrollP * 1.2);
    renderer.render(escena, camara);
    requestAnimationFrame(cuadro);
  }
  function seguir() { if (quieto) { renderer.render(escena, camara); return; } if (!corriendo) { corriendo = true; requestAnimationFrame(cuadro); } }
  /* entrada: el objeto se arma (el arco sube y el punto cae en su lugar) */
  if (!quieto) {
    const t0 = performance.now();
    const armar = (now) => {
      const p = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - p, 4);
      arco.position.y = (1 - e) * -1.2; arco.rotation.z = (1 - e) * 0.25;
      if (p < 1) requestAnimationFrame(armar);
    };
    requestAnimationFrame(armar);
  }
  caja.classList.add('listo');
  seguir();
} else if (caja) {
  caja.classList.add('sin-3d');
}
