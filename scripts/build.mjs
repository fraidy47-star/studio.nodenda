import fs from 'node:fs';
import path from 'node:path';
import { prerenderDist } from './prerender.mjs';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');

function copiarRecursivo(src, dst) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const item of fs.readdirSync(src)) {
      if (item === '_headers') continue;
      copiarRecursivo(path.join(src, item), path.join(dst, item));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

export function buildProyecto() {
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  copiarRecursivo(PUBLIC_DIR, DIST_DIR);
  // La web del estudio va en la raíz del dominio.
  copiarRecursivo(path.join(PUBLIC_DIR, 'estudio'), DIST_DIR);
  fs.rmSync(path.join(DIST_DIR, 'estudio'), { recursive: true, force: true });
}

buildProyecto();
const prerenderizadas = prerenderDist(DIST_DIR);
console.log(`Build completo en dist/ (${prerenderizadas} páginas con texto para buscadores)`);
