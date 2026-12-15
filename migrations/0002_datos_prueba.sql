-- Migración 0002: Datos de PRUEBA marcados explícitamente como [PRUEBA]
-- No representan clientes reales. Sirven para probar el MVP y los 3 límites de plan (3, 5 y 10 fotos).

INSERT OR IGNORE INTO usuarios (id, email, nombre, es_admin, creado_en) VALUES
  ('usr_creadora_nodenda', 'studionodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z'),
  ('usr_sistema_nodenda', 'sistemanodenda@gmail.com', 'Creadora Studio Nodenda', 1, '2026-12-01T00:00:00.000Z'),
  ('usr_admin_prueba', 'admin@nodenda.shop', 'Administradora Studio Nodenda [PRUEBA]', 1, '2026-12-01T00:00:00.000Z'),
  ('usr_alfa_prueba', 'alfa@prueba.nodenda.shop', 'Sofía Panadería [PRUEBA]', 0, '2026-12-01T00:00:00.000Z'),
  ('usr_beta_prueba', 'beta@prueba.nodenda.shop', 'Martín Indumentaria [PRUEBA]', 0, '2026-12-01T00:00:00.000Z'),
  ('usr_pro_prueba', 'pro@prueba.nodenda.shop', 'Lucía Cerámica [PRUEBA]', 0, '2026-12-01T00:00:00.000Z');

INSERT OR IGNORE INTO proyectos (
  id, nombre, slug, clave_publica, plan, limite_productos, limite_fotos, proporcion_fotos,
  direccion_sitio, direcciones_extra, estado, es_prueba, version_publicada, creado_en, actualizado_en
) VALUES
  (
    'proy_alfa_prueba',
    'Panadería Masa Madre [PRUEBA]',
    'panaderia-prueba',
    'pub_alfa_prueba',
    'Catálogo Básico',
    30,
    3,
    '4:5',
    'http://127.0.0.1:8787',
    'same-origin,http://localhost:8787',
    'activo',
    1,
    1,
    '2026-12-01T00:00:00.000Z',
    '2026-12-01T00:00:00.000Z'
  ),
  (
    'proy_beta_prueba',
    'Indumentaria Sur [PRUEBA]',
    'indumentaria-prueba',
    'pub_beta_prueba',
    'Catálogo Completo',
    100,
    5,
    '1:1',
    'http://127.0.0.1:8787',
    'same-origin,http://localhost:8787',
    'activo',
    1,
    1,
    '2026-12-01T00:00:00.000Z',
    '2026-12-01T00:00:00.000Z'
  ),
  (
    'proy_pro_prueba',
    'Cerámica Andina [PRUEBA]',
    'ceramica-prueba',
    'pub_pro_prueba',
    'Catálogo Premium',
    150,
    10,
    '4:5',
    'http://127.0.0.1:8787',
    'same-origin,http://localhost:8787',
    'activo',
    1,
    1,
    '2026-12-01T00:00:00.000Z',
    '2026-12-01T00:00:00.000Z'
  );

INSERT OR IGNORE INTO usuarios_proyecto (proyecto_id, email, creado_en) VALUES
  ('proy_alfa_prueba', 'alfa@prueba.nodenda.shop', '2026-12-01T00:00:00.000Z'),
  ('proy_beta_prueba', 'beta@prueba.nodenda.shop', '2026-12-01T00:00:00.000Z'),
  ('proy_pro_prueba', 'pro@prueba.nodenda.shop', '2026-12-01T00:00:00.000Z');

INSERT OR IGNORE INTO categorias (id, proyecto_id, nombre, orden, creado_en) VALUES
  ('cat_alfa_1', 'proy_alfa_prueba', 'Panes artesanales [PRUEBA]', 0, '2026-12-01T00:00:00.000Z'),
  ('cat_alfa_2', 'proy_alfa_prueba', 'Facturas y budines [PRUEBA]', 1, '2026-12-01T00:00:00.000Z'),
  ('cat_beta_1', 'proy_beta_prueba', 'Remeras y buzos [PRUEBA]', 0, '2026-12-01T00:00:00.000Z'),
  ('cat_beta_2', 'proy_beta_prueba', 'Pantalones [PRUEBA]', 1, '2026-12-01T00:00:00.000Z'),
  ('cat_pro_1', 'proy_pro_prueba', 'Tazas y bowls [PRUEBA]', 0, '2026-12-01T00:00:00.000Z');

INSERT OR IGNORE INTO productos (
  id, proyecto_id, categoria_id, nombre, descripcion, precio, precio_anterior,
  talles_json, colores_json, disponible, visible, destacado, orden, eliminado_en, creado_en, actualizado_en
) VALUES
  (
    'prod_alfa_1', 'proy_alfa_prueba', 'cat_alfa_1',
    'Hogaza de campo [PRUEBA]', 'Fermentación natural de 24 horas con harina orgánica.',
    6500, 7200, '["750 g","1 kg"]', '["Integral","Blanco"]', 1, 1, 1, 0, NULL,
    '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z'
  ),
  (
    'prod_alfa_2', 'proy_alfa_prueba', 'cat_alfa_2',
    'Medialunas de manteca x 6 [PRUEBA]', 'Horneadas cada mañana con almíbar cítrico.',
    5400, NULL, '[]', '["Dulces","Saladas"]', 1, 1, 0, 1, NULL,
    '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z'
  ),
  (
    'prod_beta_1', 'proy_beta_prueba', 'cat_beta_1',
    'Buzo Oversize Río [PRUEBA]', 'Frisa peinada 100% algodón, corte amplio.',
    42900, 48000, '["S","M","L","XL"]', '["Tinta","Arena"]', 1, 1, 1, 0, NULL,
    '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z'
  ),
  (
    'prod_pro_1', 'proy_pro_prueba', 'cat_pro_1',
    'Taza Greda 320 ml [PRUEBA]', 'Cerámica artesanal esmaltada a mano, apta horno y lavavajillas.',
    14500, NULL, '[]', '["Menta","Tinta","Papel"]', 1, 1, 1, 0, NULL,
    '2026-12-01T00:00:00.000Z', '2026-12-01T00:00:00.000Z'
  );

INSERT OR IGNORE INTO publicaciones (id, proyecto_id, version, autor_email, autor_nombre, resumen, datos_json, creado_en) VALUES
  (
    'pub_alfa_v1', 'proy_alfa_prueba', 1, 'admin@nodenda.shop', 'Administradora Studio Nodenda [PRUEBA]',
    'Publicación inicial de prueba (2 productos)',
    '{"version":1,"generado_en":"2026-12-01T00:00:00.000Z","proyecto":{"id":"proy_alfa_prueba","nombre":"Panadería Masa Madre [PRUEBA]","slug":"panaderia-prueba","plan":"Catálogo Básico","proporcion_fotos":"4:5"},"categorias":[{"id":"cat_alfa_1","nombre":"Panes artesanales [PRUEBA]","orden":0},{"id":"cat_alfa_2","nombre":"Facturas y budines [PRUEBA]","orden":1}],"productos":[{"id":"prod_alfa_1","categoria_id":"cat_alfa_1","categoria_nombre":"Panes artesanales [PRUEBA]","nombre":"Hogaza de campo [PRUEBA]","descripcion":"Fermentación natural de 24 horas con harina orgánica.","precio":6500,"precio_anterior":7200,"talles":["750 g","1 kg"],"colores":["Integral","Blanco"],"disponible":true,"visible":true,"destacado":true,"orden":0,"fotos":[]},{"id":"prod_alfa_2","categoria_id":"cat_alfa_2","categoria_nombre":"Facturas y budines [PRUEBA]","nombre":"Medialunas de manteca x 6 [PRUEBA]","descripcion":"Horneadas cada mañana con almíbar cítrico.","precio":5400,"precio_anterior":null,"talles":[],"colores":["Dulces","Saladas"],"disponible":true,"visible":true,"destacado":false,"orden":1,"fotos":[]}]}',
    '2026-12-01T00:00:00.000Z'
  ),
  (
    'pub_beta_v1', 'proy_beta_prueba', 1, 'admin@nodenda.shop', 'Administradora Studio Nodenda [PRUEBA]',
    'Publicación inicial de prueba (1 producto)',
    '{"version":1,"generado_en":"2026-12-01T00:00:00.000Z","proyecto":{"id":"proy_beta_prueba","nombre":"Indumentaria Sur [PRUEBA]","slug":"indumentaria-prueba","plan":"Catálogo Completo","proporcion_fotos":"1:1"},"categorias":[{"id":"cat_beta_1","nombre":"Remeras y buzos [PRUEBA]","orden":0},{"id":"cat_beta_2","nombre":"Pantalones [PRUEBA]","orden":1}],"productos":[{"id":"prod_beta_1","categoria_id":"cat_beta_1","categoria_nombre":"Remeras y buzos [PRUEBA]","nombre":"Buzo Oversize Río [PRUEBA]","descripcion":"Frisa peinada 100% algodón, corte amplio.","precio":42900,"precio_anterior":48000,"talles":["S","M","L","XL"],"colores":["Tinta","Arena"],"disponible":true,"visible":true,"destacado":true,"orden":0,"fotos":[]}]}',
    '2026-12-01T00:00:00.000Z'
  ),
  (
    'pub_pro_v1', 'proy_pro_prueba', 1, 'admin@nodenda.shop', 'Administradora Studio Nodenda [PRUEBA]',
    'Publicación inicial de prueba (1 producto)',
    '{"version":1,"generado_en":"2026-12-01T00:00:00.000Z","proyecto":{"id":"proy_pro_prueba","nombre":"Cerámica Andina [PRUEBA]","slug":"ceramica-prueba","plan":"Catálogo Premium","proporcion_fotos":"4:5"},"categorias":[{"id":"cat_pro_1","nombre":"Tazas y bowls [PRUEBA]","orden":0}],"productos":[{"id":"prod_pro_1","categoria_id":"cat_pro_1","categoria_nombre":"Tazas y bowls [PRUEBA]","nombre":"Taza Greda 320 ml [PRUEBA]","descripcion":"Cerámica artesanal esmaltada a mano, apta horno y lavavajillas.","precio":14500,"precio_anterior":null,"talles":[],"colores":["Menta","Tinta","Papel"],"disponible":true,"visible":true,"destacado":true,"orden":0,"fotos":[]}]}',
    '2026-12-01T00:00:00.000Z'
  );
