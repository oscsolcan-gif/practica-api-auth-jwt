-- Tablas de la API. En local se ejecutan en pgAdmin y en Supabase, en el SQL Editor.
-- En local, si la base no existe:  CREATE DATABASE api_node_pg;  (Supabase ya trae la suya)
-- Después se ejecuta lo de abajo sobre esa base.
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

-- Seguridad por filas (RLS). Supabase puede publicar las tablas del esquema public
-- por su propia API; con RLS activada y sin políticas, por esa vía no se lee ni se
-- escribe. Nuestra API entra como dueña de las tablas y sigue funcionando.
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;

-- Si una tabla ya existía sin UNIQUE, IF NOT EXISTS no la cambia. Se añade así:
-- ALTER TABLE servicios ADD CONSTRAINT servicios_nombre_unico UNIQUE (nombre);
