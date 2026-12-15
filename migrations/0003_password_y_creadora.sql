-- Agrega soporte de contraseña verificada y cuenta creadora studionodenda@gmail.com
ALTER TABLE usuarios ADD COLUMN password_hash TEXT;

INSERT OR IGNORE INTO usuarios (id, email, nombre, es_admin, creado_en) VALUES
  ('usr_creadora_nodenda', 'studionodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z');

UPDATE usuarios SET es_admin = 1 WHERE email = 'studionodenda@gmail.com';
