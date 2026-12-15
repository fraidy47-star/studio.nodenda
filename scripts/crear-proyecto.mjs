#!/usr/bin/env node
import path from 'node:path';
import { crearD1DesdeNodeSqlite, aplicarMigracionesLocales, crearR2Local } from '../src/local-bindings.mjs';
import { crearStoreD1 } from '../src/store-d1.mjs';
import { PLANES, PROPORCIONES_VALIDAS, crearSlug, normalizarEmail, normalizarUrlSitio, esEmailValido } from '../src/utils.mjs';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[k] = v;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.nombre || !args.email) {
  console.log(`Uso:
  node scripts/crear-proyecto.mjs --nombre "Café Sur" --email "hola@cafesur.com" [opciones]

Opciones:
  --plan        "Catálogo Básico" | "Catálogo Completo" | "Catálogo Pro" | "Landing" | "Profesional" | "Premium"
  --sitio       URL del sitio del cliente (ej: https://cafesur.nodenda.shop)
  --proporcion  4:5 | 1:1 | 16:9 (por defecto 4:5)
  --fotos       Límite de fotos por producto (3, 5 o 10)
  --productos   Límite de productos (30, 100 o 150)
  --categorias  Categorías iniciales separadas por coma
  --db          Ruta SQLite local (por defecto data/nodenda.sqlite)
`);
  process.exit(args.help ? 0 : 1);
}

const plan = PLANES[args.plan] ? args.plan : 'Catálogo Básico';
const defaults = PLANES[plan];
const limite_productos = Number(args.productos || defaults.limite_productos);
const limite_fotos = Number(args.fotos || defaults.limite_fotos);
const proporcion_fotos = PROPORCIONES_VALIDAS.includes(args.proporcion) ? args.proporcion : '4:5';
const email = normalizarEmail(args.email);
if (!esEmailValido(email)) {
  console.error('Error: correo inválido:', args.email);
  process.exit(1);
}
const direccion_sitio = normalizarUrlSitio(args.sitio || `https://${crearSlug(args.nombre)}.nodenda.shop`);
const categorias_iniciales = String(args.categorias || 'General')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const dbPath = path.resolve(process.cwd(), args.db || 'data/nodenda.sqlite');
const d1 = crearD1DesdeNodeSqlite(dbPath);
aplicarMigracionesLocales(d1, { conDatosPrueba: false });
const store = crearStoreD1(d1, crearR2Local());

const proyecto = await store.crearProyectoAdmin({
  nombre: args.nombre.trim(),
  slug: crearSlug(args.nombre),
  plan,
  limite_productos,
  limite_fotos,
  proporcion_fotos,
  direccion_sitio,
  categorias_iniciales,
  correos: [email],
  es_prueba: args.prueba === 'true'
});

console.log('Proyecto creado con éxito:');
console.log(JSON.stringify({
  id: proyecto.id,
  nombre: proyecto.nombre,
  clave_publica: proyecto.clave_publica,
  plan: proyecto.plan,
  limite_productos: proyecto.limite_productos,
  limite_fotos: proyecto.limite_fotos,
  proporcion_fotos: proyecto.proporcion_fotos,
  direccion_sitio: proyecto.direccion_sitio,
  correo_habilitado: email
}, null, 2));
