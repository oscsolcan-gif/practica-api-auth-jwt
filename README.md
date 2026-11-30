# API REST de servicios y productos

API REST básica con **Node.js**, **Express** y **PostgreSQL** usando **pg**, para gestionar servicios y productos.

## Cómo ponerla en marcha
1. Instalar las dependencias: `npm install`
2. En pgAdmin, crear la base `api_node_pg` y ejecutar en ella `src/bbdd/tablas.sql`.
3. Copiar `.env.template` como `.env` y escribir la contraseña de PostgreSQL en `PGPASSWORD`. El `.env` no se sube a Git.
4. Comprobar la conexión: `node src/probar.js`
5. Comprobar los modelos: `node src/probar-modelo.js` (crea una fila en cada tabla y la borra).
6. Arrancar el servidor: `npm start` (puerto `PORT` o 3000).

La conexión usa el usuario `postgres` en `127.0.0.1:5432`. Si es otro, se cambia en `src/config/db.js`.

## Estructura
```
src/
  app.js               servidor, rutas y manejador de errores
  config/db.js         conexión con PostgreSQL (Pool)
  bbdd/tablas.sql      creación de las tablas
  bbdd/consultas.js    las consultas SQL
  models/              ejecutan las consultas y devuelven los datos
  controllers/         comprueban los datos y eligen el código de respuesta
  routes/              verbo y camino de cada operación
  utils/               validaciones y respuestas que se usan en varios sitios
```

## Cómo viaja una petición
Ruta → controlador → modelo → consulta → PostgreSQL. La respuesta vuelve por el mismo camino.

## Rutas
Todas empiezan por `http://localhost:3000/api/v1`.

| Verbo | Ruta | Qué hace | Respuestas |
|---|---|---|---|
| GET | `/servicios` | `getAllServices` | 200 · 500 |
| GET | `/servicios/:id` | `getServiceById` | 200 · 400 · 404 · 500 |
| POST | `/servicios` | `createService` | 201 · 400 · 409 · 500 |
| PUT | `/servicios/:id` | `updateServiceById` | 200 · 400 · 404 · 409 · 500 |
| DELETE | `/servicios/:id` | `deleteServiceById` | 200 · 400 · 404 · 500 |
| GET | `/productos` | `getAllProducts` | 200 · 500 |
| GET | `/productos/:id` | `getProductById` | 200 · 400 · 404 · 500 |
| POST | `/productos` | `createProduct` | 201 · 400 · 409 · 500 |
| PUT | `/productos/:id` | `updateProductById` | 200 · 400 · 404 · 409 · 500 |
| DELETE | `/productos/:id` | `deleteProductById` | 200 · 400 · 404 · 500 |

Los modelos tienen además `getServicesByName` y `getProductsByName`, que se prueban con `probar-modelo.js`.

Ejemplo de Body para POST y PUT (formato raw, JSON):
```json
{ "nombre": "Diseño web", "descripcion": "Hacemos tu página web" }
```

## Qué significa cada código
- **200** todo correcto · **201** creado
- **400** faltan datos o no son válidos
- **404** no existe ese id
- **409** ya hay uno con ese nombre
- **500** error del servidor (el detalle se ve en la terminal)

## Pruebas con Postman
Importar `API-SERVICIOS-PRODUCTOS.postman_collection.json` y pulsar **Run**. Si el puerto no es 3000, cambiar la variable `base` de la colección.

## Nombres
Verbo + recurso (en singular si es uno y en plural si son varios) y, si hace falta, `By` + el criterio. Se usa el mismo nombre en la consulta, en el modelo y en el controlador.
