-- Agrega soporte de contraseña verificada y cuentas creadoras studionodenda@gmail.com y sistemanodenda@gmail.com
ALTER TABLE usuarios ADD COLUMN password_hash TEXT;

INSERT OR IGNORE INTO usuarios (id, email, nombre, es_admin, creado_en) VALUES
  ('usr_creadora_nodenda', 'studionodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z'),
  ('usr_sistema_nodenda', 'sistemanodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z');

UPDATE usuarios SET es_admin = 1 WHERE email IN ('studionodenda@gmail.com', 'sistemanodenda@gmail.com');
