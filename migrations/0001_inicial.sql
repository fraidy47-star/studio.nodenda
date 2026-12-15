-- Migración 0001: Esquema inicial del Panel de Autogestión de Studio Nodenda
-- Cumple Ley 25.326: en usuarios solo se almacena correo electrónico y nombre.

CREATE TABLE IF NOT EXISTS usuarios (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  es_admin INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT,
  creado_en TEXT NOT NULL
);

INSERT OR IGNORE INTO usuarios (id, email, nombre, es_admin, creado_en) VALUES
  ('usr_creadora_nodenda', 'studionodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z'),
  ('usr_sistema_nodenda', 'sistemanodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z');

CREATE TABLE IF NOT EXISTS proyectos (
  id TEXT PRIMARY KEY,
  nombre TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  clave_publica TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL DEFAULT 'Catálogo Básico',
  limite_productos INTEGER NOT NULL DEFAULT 30,
  limite_fotos INTEGER NOT NULL DEFAULT 3,
  proporcion_fotos TEXT NOT NULL DEFAULT '4:5',
  direccion_sitio TEXT NOT NULL,
  direcciones_extra TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'activo',
  es_prueba INTEGER NOT NULL DEFAULT 0,
  version_publicada INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  actualizado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS usuarios_proyecto (
  proyecto_id TEXT NOT NULL,
  email TEXT NOT NULL,
  creado_en TEXT NOT NULL,
  PRIMARY KEY (proyecto_id, email),
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS codigos_acceso (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  codigo_hash TEXT NOT NULL,
  intentos INTEGER NOT NULL DEFAULT 0,
  expira_en TEXT NOT NULL,
  usado INTEGER NOT NULL DEFAULT 0,
  ip TEXT NOT NULL DEFAULT '',
  creado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sesiones (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  email TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  csrf_token TEXT NOT NULL,
  modo_soporte_proyecto_id TEXT,
  expira_en TEXT NOT NULL,
  creado_en TEXT NOT NULL,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS categorias (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT NOT NULL,
  nombre TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS productos (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT NOT NULL,
  categoria_id TEXT NOT NULL,
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL DEFAULT '',
  precio INTEGER NOT NULL DEFAULT 0,
  precio_anterior INTEGER,
  talles_json TEXT NOT NULL DEFAULT '[]',
  colores_json TEXT NOT NULL DEFAULT '[]',
  disponible INTEGER NOT NULL DEFAULT 1,
  visible INTEGER NOT NULL DEFAULT 1,
  destacado INTEGER NOT NULL DEFAULT 0,
  orden INTEGER NOT NULL DEFAULT 0,
  eliminado_en TEXT,
  creado_en TEXT NOT NULL,
  actualizado_en TEXT NOT NULL,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS fotos_producto (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT NOT NULL,
  producto_id TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  url TEXT NOT NULL,
  orden INTEGER NOT NULL DEFAULT 0,
  ancho INTEGER NOT NULL DEFAULT 0,
  alto INTEGER NOT NULL DEFAULT 0,
  peso_bytes INTEGER NOT NULL DEFAULT 0,
  pendiente_borrar INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lotes_precios (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT NOT NULL,
  porcentaje REAL NOT NULL,
  categoria_id TEXT,
  snapshot_precios_json TEXT NOT NULL,
  revertido INTEGER NOT NULL DEFAULT 0,
  creado_en TEXT NOT NULL,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS publicaciones (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  autor_email TEXT NOT NULL,
  autor_nombre TEXT NOT NULL,
  resumen TEXT NOT NULL,
  datos_json TEXT NOT NULL,
  creado_en TEXT NOT NULL,
  FOREIGN KEY (proyecto_id) REFERENCES proyectos(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS auditoria (
  id TEXT PRIMARY KEY,
  proyecto_id TEXT,
  usuario_email TEXT NOT NULL,
  modo_soporte INTEGER NOT NULL DEFAULT 0,
  accion TEXT NOT NULL,
  detalle TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '',
  creado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  clave TEXT PRIMARY KEY,
  conteo INTEGER NOT NULL DEFAULT 0,
  ventana_fin TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_usuarios_proyecto_email ON usuarios_proyecto(email);
CREATE INDEX IF NOT EXISTS idx_codigos_email ON codigos_acceso(email, usado);
CREATE INDEX IF NOT EXISTS idx_sesiones_token ON sesiones(token_hash);
CREATE INDEX IF NOT EXISTS idx_categorias_proyecto ON categorias(proyecto_id, orden);
CREATE INDEX IF NOT EXISTS idx_productos_proyecto ON productos(proyecto_id, eliminado_en, orden);
CREATE INDEX IF NOT EXISTS idx_fotos_producto ON fotos_producto(proyecto_id, producto_id, pendiente_borrar, orden);
CREATE INDEX IF NOT EXISTS idx_publicaciones_proyecto ON publicaciones(proyecto_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_auditoria_proyecto ON auditoria(proyecto_id, creado_en DESC);
