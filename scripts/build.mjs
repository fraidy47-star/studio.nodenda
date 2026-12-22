import fs from 'node:fs';
import path from 'node:path';

// dist/ = la web del estudio en la raíz (public/sitio) + la bandeja de pedidos en /editar (public/editar).
// Las tres webs prototipo: la página en dist/_sitios (solo se ve desde su subdominio) y sus archivos en dist/marcas.
const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

export function buildProyecto() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'public', 'sitio'), DIST, { recursive: true });
  fs.cpSync(path.join(ROOT, 'public', 'editar'), path.join(DIST, 'editar'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'public', 'sitios'), path.join(DIST, '_sitios'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'public', 'marcas'), path.join(DIST, 'marcas'), { recursive: true });
}

buildProyecto();
console.log(`Build completo en dist/ (${fs.readdirSync(DIST).filter((f) => f.endsWith('.html')).length} páginas)`);
