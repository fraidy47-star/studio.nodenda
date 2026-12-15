import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const DIST_DIR = path.join(ROOT, 'dist');
const MIGRATIONS_DIR = path.join(ROOT, 'migrations');
const EMBED_OUT = path.join(ROOT, 'src', 'migraciones-embebidas.mjs');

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
  // La web del estudio va en la raíz del dominio y el panel en /panel.
  fs.mkdirSync(path.join(DIST_DIR, 'panel'), { recursive: true });
  fs.renameSync(path.join(DIST_DIR, 'index.html'), path.join(DIST_DIR, 'panel', 'index.html'));
  copiarRecursivo(path.join(PUBLIC_DIR, 'estudio'), DIST_DIR);
  fs.rmSync(path.join(DIST_DIR, 'estudio'), { recursive: true, force: true });

  const schemaSql = fs.readFileSync(path.join(MIGRATIONS_DIR, '0001_inicial.sql'), 'utf8')
    .replace(/^--.*$/gm, '')
    .trim();
  const seedSql = fs.readFileSync(path.join(MIGRATIONS_DIR, '0002_datos_prueba.sql'), 'utf8')
    .replace(/^--.*$/gm, '')
    .trim();

  const contenido = `// Archivo generado automáticamente por scripts/build.mjs desde migrations/*.sql
export const SCHEMA_SQL = ${JSON.stringify(schemaSql)};
export const SEED_PRUEBA_SQL = ${JSON.stringify(seedSql)};
`;
  fs.writeFileSync(EMBED_OUT, contenido, 'utf8');
}

buildProyecto();
console.log('Build completo en dist/ y src/migraciones-embebidas.mjs');
