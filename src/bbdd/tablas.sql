-- Tablas de la API. En local se ejecutan en pgAdmin y en Supabase, en el SQL Editor.
-- En local, si la base no existe:  CREATE DATABASE api_node_pg;  (Supabase ya trae la suya)
-- Después se ejecuta lo de abajo sobre esa base.
-- En PostgreSQL la estructura se define en la base de datos, no en el código (tema 3.7.b).

-- SERIAL: la base pone el id sola. VARCHAR(150): un nombre es corto.
-- TEXT: la descripción puede ser larga.
-- UNIQUE impide dos filas con el mismo nombre (la API contesta 409)
-- NUMERIC(10,2): para precios, guarda los decimales exactos (tema 3.7.b).
-- CHECK impide un precio negativo. Solo servicios lleva precio y categoría.
CREATE TABLE IF NOT EXISTS servicios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL UNIQUE,
  descripcion TEXT DEFAULT 'Sin descripción',
  precio NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio >= 0),
  categoria VARCHAR(50) NOT NULL DEFAULT 'Sin categoría',
  -- La foto (tema 3.15) está en Cloudinary: aquí solo su dirección y su identificador
  foto_url TEXT,
  foto_id TEXT
);

-- Si servicios ya existía sin precio ni categoría, IF NOT EXISTS no la cambia.
-- Esto añade las columnas: las filas que hubiera quedan con el valor por defecto.
-- Se puede repetir sin error.
ALTER TABLE servicios
  ADD COLUMN IF NOT EXISTS precio NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (precio >= 0),
  ADD COLUMN IF NOT EXISTS categoria VARCHAR(50) NOT NULL DEFAULT 'Sin categoría',
  ADD COLUMN IF NOT EXISTS foto_url TEXT,
  ADD COLUMN IF NOT EXISTS foto_id TEXT;

CREATE TABLE IF NOT EXISTS productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL UNIQUE,
  descripcion TEXT DEFAULT 'Sin descripción'
);

-- Usuarios (tema 3.10). password guarda el hash de bcrypt, nunca la contraseña.
-- UNIQUE en email: no puede haber dos cuentas con el mismo correo.
-- role empieza en 'user'. Un administrador solo se pone a mano, con SQL:
--   UPDATE users SET role = 'admin' WHERE email = 'correo@ejemplo.com';
-- y después hay que volver a entrar, porque el token lleva el rol de cuando se creó.
-- CHECK: role solo puede ser 'user' o 'admin'.
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seguridad por filas (RLS). Supabase puede publicar las tablas del esquema public
-- por su propia API; con RLS activada y sin políticas, por esa vía no se lee ni se
-- escribe. Nuestra API entra como dueña de las tablas y sigue funcionando.
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Si una tabla ya existía sin UNIQUE, IF NOT EXISTS no la cambia. Se añade así:
-- ALTER TABLE servicios ADD CONSTRAINT servicios_nombre_unico UNIQUE (nombre);
