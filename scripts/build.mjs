import fs from 'node:fs';
import path from 'node:path';

// dist/ = la web del estudio en la raíz (public/sitio) + la bandeja de pedidos en /editar (public/editar).
const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

export function buildProyecto() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'public', 'sitio'), DIST, { recursive: true });
  fs.cpSync(path.join(ROOT, 'public', 'editar'), path.join(DIST, 'editar'), { recursive: true });
}

buildProyecto();
console.log(`Build completo en dist/ (${fs.readdirSync(DIST).filter((f) => f.endsWith('.html')).length} páginas)`);
