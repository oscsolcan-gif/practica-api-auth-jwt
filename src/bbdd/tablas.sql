-- Tablas de la API. Se ejecutan en pgAdmin.
-- 1) Si la base no existe:  CREATE DATABASE api_node_pg;
-- 2) Abrir una consulta sobre api_node_pg y ejecutar lo de abajo.
-- En PostgreSQL la estructura se define en la base de datos, no en el código (tema 3.7.b).

-- SERIAL: la base pone el id sola. VARCHAR(150): un nombre es corto.
-- TEXT: la descripción puede ser larga.
-- UNIQUE impide dos filas con el mismo nombre (la API contesta 409)
CREATE TABLE IF NOT EXISTS servicios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL UNIQUE,
  descripcion TEXT DEFAULT 'Sin descripción'
);

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL UNIQUE,
  descripcion TEXT DEFAULT 'Sin descripción'
);

-- Si una tabla ya existía sin UNIQUE, IF NOT EXISTS no la cambia. Se añade así:
-- ALTER TABLE servicios ADD CONSTRAINT servicios_nombre_unico UNIQUE (nombre);
