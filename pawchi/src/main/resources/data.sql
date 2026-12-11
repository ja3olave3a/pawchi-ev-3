INSERT INTO rol (nombre)
SELECT 'ADMIN'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE LOWER(TRIM(nombre)) = 'admin');

INSERT INTO rol (nombre)
SELECT 'CLIENTE'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE LOWER(TRIM(nombre)) = 'cliente');

INSERT INTO rol (nombre)
SELECT 'VENDEDOR'
WHERE NOT EXISTS (SELECT 1 FROM rol WHERE LOWER(TRIM(nombre)) = 'vendedor');

INSERT INTO region (nombre)
SELECT 'Metropolitana'
WHERE NOT EXISTS (SELECT 1 FROM region WHERE nombre = 'Metropolitana');

INSERT INTO comuna (nombre, region_id)
SELECT 'Maipu', region.id
FROM region
WHERE region.nombre = 'Metropolitana'
  AND region.id = (SELECT MIN(id) FROM region WHERE nombre = 'Metropolitana')
  AND NOT EXISTS (
      SELECT 1 FROM comuna
      WHERE comuna.nombre = 'Maipu' AND comuna.region_id = region.id
  );

INSERT INTO comuna (nombre, region_id)
SELECT 'Santiago', region.id
FROM region
WHERE region.nombre = 'Metropolitana'
  AND region.id = (SELECT MIN(id) FROM region WHERE nombre = 'Metropolitana')
  AND NOT EXISTS (
      SELECT 1 FROM comuna
      WHERE comuna.nombre = 'Santiago' AND comuna.region_id = region.id
  );

INSERT INTO estado (nombre)
SELECT 'PENDIENTE'
WHERE NOT EXISTS (SELECT 1 FROM estado WHERE LOWER(TRIM(nombre)) = 'pendiente');

INSERT INTO estado (nombre)
SELECT 'PAGADA'
WHERE NOT EXISTS (SELECT 1 FROM estado WHERE LOWER(TRIM(nombre)) = 'pagada');

INSERT INTO estado (nombre)
SELECT 'ENVIADA'
WHERE NOT EXISTS (SELECT 1 FROM estado WHERE LOWER(TRIM(nombre)) = 'enviada');

INSERT INTO metodo_pago (nombre)
SELECT 'Debito'
WHERE NOT EXISTS (SELECT 1 FROM metodo_pago WHERE LOWER(TRIM(nombre)) = LOWER('Debito'));

INSERT INTO metodo_pago (nombre)
SELECT 'Credito'
WHERE NOT EXISTS (SELECT 1 FROM metodo_pago WHERE LOWER(TRIM(nombre)) = LOWER('Credito'));

INSERT INTO metodo_pago (nombre)
SELECT 'Transferencia'
WHERE NOT EXISTS (SELECT 1 FROM metodo_pago WHERE LOWER(TRIM(nombre)) = LOWER('Transferencia'));

INSERT INTO metodo_envio (nombre)
SELECT 'Retiro en tienda'
WHERE NOT EXISTS (SELECT 1 FROM metodo_envio WHERE LOWER(TRIM(nombre)) = LOWER('Retiro en tienda'));

INSERT INTO metodo_envio (nombre)
SELECT 'Envio a domicilio'
WHERE NOT EXISTS (SELECT 1 FROM metodo_envio WHERE LOWER(TRIM(nombre)) = LOWER('Envio a domicilio'));

INSERT INTO coleccion (nombre, descripcion)
SELECT 'Pawchi Serie 1', 'Coleccion inicial de blind boxes'
WHERE NOT EXISTS (SELECT 1 FROM coleccion WHERE nombre = 'Pawchi Serie 1');

CREATE TABLE IF NOT EXISTS catalogo_demo_seed (
    id INT PRIMARY KEY
);

INSERT INTO producto (nombre, descripcion, precio, stock, coleccion_id)
SELECT 'Lineup Everyday Chaos',
       'Serie completa en una sola caja.',
       39990,
       25,
       coleccion.id
FROM coleccion
WHERE coleccion.nombre = 'Pawchi Serie 1'
  AND coleccion.id = (SELECT MIN(id) FROM coleccion WHERE nombre = 'Pawchi Serie 1')
  AND NOT EXISTS (SELECT 1 FROM producto WHERE producto.nombre = 'Lineup Everyday Chaos')
  AND NOT EXISTS (SELECT 1 FROM catalogo_demo_seed WHERE id = 1);

INSERT INTO producto (nombre, descripcion, precio, stock, coleccion_id)
SELECT 'Fantasy Pups',
       'Perritos con alas, coronas y capas de cuento.',
       12990,
       25,
       coleccion.id
FROM coleccion
WHERE coleccion.nombre = 'Pawchi Serie 1'
  AND coleccion.id = (SELECT MIN(id) FROM coleccion WHERE nombre = 'Pawchi Serie 1')
  AND NOT EXISTS (SELECT 1 FROM producto WHERE producto.nombre = 'Fantasy Pups')
  AND NOT EXISTS (SELECT 1 FROM catalogo_demo_seed WHERE id = 1);

INSERT INTO producto (nombre, descripcion, precio, stock, coleccion_id)
SELECT 'Foodies',
       'Perritos disfrazados de tu comida favorita.',
       12990,
       25,
       coleccion.id
FROM coleccion
WHERE coleccion.nombre = 'Pawchi Serie 1'
  AND coleccion.id = (SELECT MIN(id) FROM coleccion WHERE nombre = 'Pawchi Serie 1')
  AND NOT EXISTS (SELECT 1 FROM producto WHERE producto.nombre = 'Foodies')
  AND NOT EXISTS (SELECT 1 FROM catalogo_demo_seed WHERE id = 1);

UPDATE imagen
SET url = '/images/blindbox-fantasy-pups.png'
WHERE id = (
    SELECT MIN(imagen.id)
    FROM imagen
    JOIN producto ON producto.id = imagen.producto_id
    WHERE producto.nombre = 'Fantasy Pups'
);

INSERT INTO imagen (url, producto_id)
SELECT '/images/blindbox-fantasy-pups.png', producto.id
FROM producto
WHERE producto.nombre = 'Fantasy Pups'
  AND producto.id = (SELECT MIN(id) FROM producto WHERE nombre = 'Fantasy Pups')
  AND NOT EXISTS (
      SELECT 1 FROM imagen
      WHERE imagen.producto_id = producto.id
  );

UPDATE imagen
SET url = '/images/blindbox-foodies.png'
WHERE id = (
    SELECT MIN(imagen.id)
    FROM imagen
    JOIN producto ON producto.id = imagen.producto_id
    WHERE producto.nombre = 'Foodies'
);

INSERT INTO imagen (url, producto_id)
SELECT '/images/blindbox-foodies.png', producto.id
FROM producto
WHERE producto.nombre = 'Foodies'
  AND producto.id = (SELECT MIN(id) FROM producto WHERE nombre = 'Foodies')
  AND NOT EXISTS (
      SELECT 1 FROM imagen
      WHERE imagen.producto_id = producto.id
  );

INSERT INTO catalogo_demo_seed (id)
SELECT 1
WHERE NOT EXISTS (SELECT 1 FROM catalogo_demo_seed WHERE id = 1);

INSERT INTO imagen (url, producto_id)
SELECT '/images/blindbox-everyday-chaos.png', producto.id
FROM producto
WHERE producto.nombre = 'Lineup Everyday Chaos'
  AND producto.id = (SELECT MIN(id) FROM producto WHERE nombre = 'Lineup Everyday Chaos')
  AND NOT EXISTS (
      SELECT 1 FROM imagen
      WHERE imagen.producto_id = producto.id
  );
