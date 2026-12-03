# API REST con usuarios y JWT

Práctica del tema 3.10 (JWT y protección de rutas): API con **Node.js**, **Express** y **PostgreSQL** (**pg**) con registro, login, token en cookie `HttpOnly` y rutas protegidas por token y por rol. Parte de la API de servicios y productos de las prácticas anteriores. Versión 1.3.0 ([cambios](CHANGELOG.md)).

> **Esta versión no está desplegada.** La API publicada en https://practica-api-postgresql.vercel.app es la 1.1.0 y no tiene usuarios.

## La práctica 3.10, punto por punto
| Punto | Qué pide | Dónde está |
|---|---|---|
| 1 | Rutas de autenticación con sus validaciones | `src/routes/authRoutes.js` |
| 2 | Registro, login y renovación del token | `src/controllers/authController.js`, `src/utils/jwt.js` |
| 3 | `validarJWT` y `esAdminRole` | `src/middlewares/` |
| 4 | Modelo de usuario | `src/bbdd/tablas.sql`, `src/models/userModel.js` |
| 5 | Rutas protegidas | `src/routes/productosRoutes.js` |

## Usuarios y rutas protegidas
| Verbo | Ruta | Quién entra | Respuestas |
|---|---|---|---|
| POST | `/api/auth/new` | cualquiera | 201 · 400 · 500 |
| POST | `/api/auth` | cualquiera | 200 · 400 · 500 |
| GET | `/api/auth/renew` | con token | 200 · 401 · 500 |
| GET | `/api/auth/profile` | solo `admin` | 200 · 401 · 403 · 404 · 500 |
| GET | `/api/v1/productos` y `/:id` | cualquiera | 200 · 400 · 404 · 500 |
| POST | `/api/v1/productos` | con token | 201 · 400 · 401 · 409 · 500 |
| PUT | `/api/v1/productos/:id` | con token | 200 · 400 · 401 · 404 · 409 · 500 |
| DELETE | `/api/v1/productos/:id` | solo `admin` | 200 · 400 · 401 · 403 · 404 · 500 |

- El token va en la cabecera `Authorization: Bearer <token>` o en la cookie `token` (si vienen las dos, manda la cabecera). Dura 2 horas.
- **401** es «no sé quién eres» y **403** es «sé quién eres y no puedes».
- Todos se registran como `user`. Para hacer a alguien administrador, en pgAdmin: `UPDATE users SET role = 'admin' WHERE email = '...';` y volver a hacer login.
- El enunciado no nombra el `PUT`: se protege como el `POST`.
- Las rutas de `servicios` siguen abiertas: la práctica pide un archivo de rutas protegidas y pone `productos` de ejemplo.
- La práctica pone `/api/productos` como ejemplo; aquí las rutas de productos siguen en `/api/v1/productos`, donde ya estaban.

### Registro y login: qué se envía y qué responde
| Campo | En | Reglas |
|---|---|---|
| `name` | registro | texto, no vacío, hasta 100; se guarda sin espacios en los extremos |
| `email` | registro y login | texto con forma de correo, hasta 150; único |
| `password` | registro y login | texto de 6 a 10 caracteres; se guarda cifrada (bcrypt) y nunca se devuelve |

Body de `POST /api/auth/new` (raw, JSON):
```json
{ "name": "Ana", "email": "ana@ejemplo.test", "password": "secreto1" }
```
Body de `POST /api/auth`:
```json
{ "email": "ana@ejemplo.test", "password": "secreto1" }
```

| Caso | Código y `msg` |
|---|---|
| Registro correcto | 201 · «usuario registrado», con `token` y la cookie |
| Email ya registrado | 400 · «Ya existe un usuario con ese email» |
| Login correcto | 200 · «login de usuario», con `user`, `token` y la cookie |
| Email que no existe | 400 · «No hay usuario con ese email» |
| Contraseña que no es | 400 · «La contraseña no es válida» |
| Sin token · token que no vale | 401 · «No hay token en la petición» · «Token no válido» |
| Rol `user` en una ruta de admin | 403 · «No tienes permisos de administrador» |

| Documentación | Dónde |
|---|---|
| Swagger | `/api-docs/` con la API arrancada |
| JSDoc | [docs/jsdoc](docs/jsdoc/index.html), se rehace con `npm run docs` |
| Pruebas de usuarios y rutas protegidas | `API-AUTH.postman_collection.json` |
| Pruebas de servicios y productos | `API-SERVICIOS-PRODUCTOS.postman_collection.json` |
| Seguridad · CORS · proceso con IA | [docs/SEGURIDAD.md](docs/SEGURIDAD.md) · [docs/CORS.md](docs/CORS.md) · [docs/PROCESO-CON-IA.md](docs/PROCESO-CON-IA.md) |

## Cómo ponerla en marcha en local
Hace falta Node 24, 25 o 26 (`engines` de `package.json`: `>=24 <27`) y PostgreSQL.

1. Instalar las dependencias: `npm install`
2. En pgAdmin, crear la base `api_node_pg` y ejecutar en ella `src/bbdd/tablas.sql`. Si la base ya existía de la 1.1.0, se vuelve a ejecutar: añade `precio` y `categoria` a `servicios` sin borrar filas.
3. Copiar `.env.template` como `.env` y escribir la contraseña de PostgreSQL en `PGPASSWORD` y una clave larga al azar en `JWT_SECRET_KEY` (se genera con `node -p "require('crypto').randomBytes(32).toString('hex')"`). El `.env` no se sube a Git.
4. Comprobar la conexión: `node src/probar.js`
5. Comprobar los modelos: `node src/probar-modelo.js` (crea una fila en `servicios` y otra en `productos` y las borra).
6. Arrancar: `npm start` y abrir `http://localhost:3000`, que lleva a la documentación.

## Variables de entorno
| Variable | Para qué | Sin ella |
|---|---|---|
| `PGPASSWORD` | contraseña de la base | no conecta |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE` | dónde está la base | `127.0.0.1`, `5432`, `postgres`, `api_node_pg` |
| `PGSSL_CA` | certificado raíz de una base fuera del equipo | la API no arranca si la base no es local |
| `PORT` | puerto del servidor | 3000 |
| `CORS_ORIGIN` | webs que pueden leer la API desde un navegador, separadas por comas | todas |
| `JWT_SECRET_KEY` | clave con la que se firman los tokens | no hay login: el registro guarda el usuario y contesta 500 |
| `NODE_ENV` | con `production`, la cookie del token sale con `Secure` (solo HTTPS) y Express no enseña rutas internas | Express se comporta como en `production`, pero la cookie sale **sin** `Secure`: en local es lo que interesa; publicada tiene que valer `production` |

## Despliegue
Lo publicado es la **1.1.0**, desde el repositorio de la práctica anterior ([practica-api-postgresql](https://github.com/oscsolcan-gif/practica-api-postgresql)); los pasos de abajo son los que se siguieron allí, y las ramas que se citan son de ese repositorio, no de este. Para publicar esta versión haría falta además `JWT_SECRET_KEY`, `NODE_ENV=production` y ejecutar `src/bbdd/tablas.sql` en Supabase: sin las columnas nuevas ni la tabla `users`, daría errores 500. Como `ejercicio-ia-vercel` es la rama de producción de aquel repositorio, subir cambios a ella los publica.

**Supabase (base de datos)**
1. Proyecto en la región de Frankfurt, con la Data API apagada: aquí solo entra nuestra API.
2. En el **SQL Editor**, ejecutar `src/bbdd/tablas.sql` (crea las tablas y activa la seguridad por filas).
3. En **Database Settings**, descargar el certificado SSL y guardarlo como `certs/supabase-ca.crt`. Es público.
4. En **Connect**, usar los datos del pooler: **Session** (puerto 5432) para probar desde el equipo y **Transaction** (puerto 6543) para Vercel, que ejecuta la API como una función.
5. En **Database Settings**, activar **Enforce SSL on incoming connections**: la base rechaza conexiones sin cifrar.
6. Para probar desde el equipo: crear `.env.supabase` (Git lo ignora) con `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE`, `PGSSL_CA=certs/supabase-ca.crt` y `PGPASSWORD=""`, y ejecutar `npm run probar:supabase`. Pide la contraseña sin mostrarla, no la guarda, y comprueba la conexión y las dos tablas.

**Vercel (back)**
1. Nuevo proyecto importando `practica-api-postgresql` con la rama `ejercicio-ia-vercel`, plan Hobby (gratuito).
2. Marcar esa rama como rama de producción (**Settings → Environments → Production**).
3. Variables: `PGHOST`, `PGPORT=6543`, `PGUSER`, `PGDATABASE`, `PGPASSWORD` y `PGSSL_CA=certs/supabase-ca.crt`. La contraseña solo se escribe allí.
4. `vercel.json` ya fija la región Frankfurt e incluye los ficheros que la API lee del disco.

Supabase pausa un proyecto gratuito con poca actividad durante 7 días: si la API da un error 500, hay que reactivarlo.

## Por qué el back está en Vercel y no en Render
- **Qué pedía el ejercicio:** desplegar el back en Render.
- **Qué pasó (01-12-2026):** lo intenté cinco veces con el plan gratuito (0 $/mes) y al crear el servicio salía el aviso **«Add Card»**, que pide registrar una tarjeta: «Render will perform a temporary authorization for $1 USD. You won't be charged».
- **Por qué sale:** es un control de verificación que no sale a todas las cuentas. A la mía le ha salido y Render no indica el motivo.
- **Decisión:** no poner una tarjeta de crédito y desplegar el back en **Vercel**, la otra alternativa que nos enseñaron, también gratuita. Lo he comentado en clase con el equipo docente.
- **Qué se mantiene:** la base de datos en Supabase. La versión preparada para Render está en la rama `ejercicio-ia` de `practica-api-postgresql`.

| Cambio para Vercel | Por qué |
|---|---|
| `src/config/swagger.js` | Vercel [no sirve ficheros con `express.static()`](https://vercel.com/docs/frameworks/backend/express), que es lo que usa la interfaz de Swagger |
| `vercel.json` | Región Frankfurt, junto a la base, e incluir el certificado, `swagger.json` y la interfaz |
| `PGPORT=6543` | Supabase [recomienda el modo transacción](https://supabase.com/docs/guides/database/connecting-to-postgres) para funciones |
| `/api-docs` lleva a `/api-docs/` | La página pide sus ficheros con rutas relativas |

## Documentación
**JSDoc** (temas 2.0 y 3.15): comentarios `/** */` en el código, `jsdoc.json` y `npm run docs`. La salida va a `docs/jsdoc` (no a `docs/`, que ya guarda las pruebas) y se sube a Git ya generada, para poder consultarla sin instalar nada: GitHub enseña esas páginas como código, así que para verlas se descarga el repositorio y se abre `docs/jsdoc/index.html`. `jsconfig.json` hace que el editor señale errores de tipos.

**Swagger** (tema 3.15): la especificación es [docs/swagger.json](docs/swagger.json), en OpenAPI 3.0.3, y `swagger-ui-express` la publica en `/api-docs`. Se puede revisar en [editor.swagger.io](https://editor.swagger.io/). No se instala `swagger-jsdoc`, que sirve para generar la especificación desde comentarios: aquí se escribe en el fichero y su versión 6.3.0 añadía 4 vulnerabilidades según `npm audit` (1 crítica, 01-12-2026).

## Estructura
```
src/
  app.js               servidor, middlewares, documentación y rutas
  config/db.js         conexión con PostgreSQL (Pool)
  config/cors.js       webs que pueden leer la API
  config/swagger.js    ficheros de la interfaz de Swagger
  bbdd/tablas.sql      creación de las tablas (y columnas añadidas después)
  bbdd/consultas.js    las consultas SQL
  models/              ejecutan las consultas y devuelven los datos
  controllers/         llaman al modelo y eligen el código de respuesta
  routes/              verbo, camino y reglas de validación de cada operación
  middlewares/         validateInputs (400), validarJWT (401) y esAdminRole (403)
  utils/               respuestas de error comunes y jwt.js (token y cookie)
pruebas/               probar-supabase.js y otra-web.js (CORS en el navegador)
docs/                  swagger.json, CORS y pruebas en pgAdmin y Postman, con capturas
```

## Cómo viaja una petición
Ruta → reglas de `express-validator` → `validateInputs` → controlador → modelo → consulta → PostgreSQL. La respuesta vuelve por el mismo camino. Si una regla falla, `validateInputs` contesta 400 y no se llega al controlador. Las dos rutas que traen la lista entera no tienen reglas.

## Rutas
Las de servicios y productos empiezan por `/api/v1` (en local, `http://localhost:3000/api/v1`).

| Verbo | Ruta | Qué hace | Respuestas |
|---|---|---|---|
| GET | `/servicios` | `getAllServices` | 200 · 500 |
| GET | `/servicios/:id` | `getServiceById` | 200 · 400 · 404 · 500 |
| POST | `/servicios` | `createService` | 201 · 400 · 409 · 500 |
| PUT | `/servicios/:id` | `updateServiceById` | 200 · 400 · 404 · 409 · 500 |
| DELETE | `/servicios/:id` | `deleteServiceById` | 200 · 400 · 404 · 500 |
| GET | `/productos` | `getAllProducts` | 200 · 500 |
| GET | `/productos/:id` | `getProductById` | 200 · 400 · 404 · 500 |
| POST | `/productos` | `createProduct` | 201 · 400 · 401 · 409 · 500 |
| PUT | `/productos/:id` | `updateProductById` | 200 · 400 · 401 · 404 · 409 · 500 |
| DELETE | `/productos/:id` | `deleteProductById` | 200 · 400 · 401 · 403 · 404 · 500 |

Los modelos tienen además `getServicesByName` y `getProductsByName`, que se prueban con `probar-modelo.js`.

Ejemplo de Body para POST y PUT (formato raw, JSON), de un servicio y de un producto:
```json
{ "nombre": "Diseño web", "descripcion": "Hacemos tu página web", "precio": 12.5, "categoria": "Web" }
```
```json
{ "nombre": "Teclado", "descripcion": "Teclado mecánico" }
```

## Datos que se admiten
| Campo | En | Reglas | Si no se envía al crear |
|---|---|---|---|
| `nombre` | servicios y productos | texto, no vacío, hasta 150; se guarda sin espacios en los extremos; único | obligatorio |
| `descripcion` | servicios y productos | texto, no vacío, hasta 1000; se guarda sin espacios en los extremos | obligatorio |
| `precio` | solo servicios | número o texto, de 0 a 99999999.99 | 0 |
| `categoria` | solo servicios | texto, no vacío, hasta 50; se guarda sin espacios en los extremos | «Sin categoría» |
| `id` (en la URL) | servicios y productos | entero de 1 a 2147483647, sin ceros delante; se admite `+5` | |

- Al editar todos los campos son opcionales, pero tiene que llegar al menos uno, y `nombre` y `descripcion` nunca pueden quedar vacíos. Enviar `null` no es lo mismo que no enviar el campo: da 400.
- `precio` se admite solo como número o como texto (`"7.5"`); `true`, `null`, una lista o un objeto como `{"toString":0}` dan 400. Con más de dos decimales, la base redondea, y un número ínfimo como `"1e-100000"` se guarda como 0.00. La respuesta lo devuelve como texto (`"12.50"`).
- Productos no tiene `precio` ni `categoria`: si se envían, se ignoran. Un `PUT` que solo traiga esos campos cuenta como «sin datos».

### El error 400 de validación
No lleva `msg` arriba. `errors` tiene una clave por cada campo que falla, con su primer error. Se usa `errors.mapped()` y no `errors.array()`: un solo error por campo y un objeto con clave por campo, cómodo para el front (`errors.precio.msg`).

No se aplica `escape()`: la API contesta JSON y no pinta HTML, así que el dato se guarda como se escribe; escaparlo corresponde a quien lo pinte. El tema lo lista entre los sanitizadores, pero su ejemplo de rutas no lo usa.

Ejemplo:
```json
{
  "ok": false,
  "errors": {
    "precio": {
      "type": "field",
      "value": -1,
      "msg": "El precio tiene que ser un número entre 0 y 99999999.99",
      "path": "precio",
      "location": "body"
    }
  }
}
```
`value` no aparece si el dato no se envió. En los errores del `id`, `location` es `params`. El error de «editar sin datos» es del cuerpo entero y sale en `errors[""]`.

## Qué significa cada código
- **200** todo correcto · **201** creado
- **401** falta el token o no vale · **403** el rol no permite esa operación
- **400** faltan datos o no son válidos ([formato](#el-error-400-de-validación)). Los 401, 403, 404, 409 y 500 llevan `ok` y `msg`; en usuarios, el email repetido y los datos de acceso que no cuadran son 400 con `ok` y `msg`
- **404** no existe ese id
- **409** ya hay uno con ese nombre
- **500** error del servidor (el detalle se ve en la terminal)
- Un JSON mal escrito da **400** con la respuesta de Express, que no es JSON

## Decisiones de diseño
| Decisión | Por qué |
|---|---|
| Capas: ruta → controlador → modelo → consulta | Cada parte hace una sola cosa: si cambia el SQL, no se toca Express |
| `Pool` en lugar de `Client` | Una API recibe varias peticiones a la vez y el Pool reutiliza conexiones |
| Consultas aparte y con `$1`, `$2` | Se evita la inyección SQL y se leen juntas |
| El mismo nombre en consulta, modelo y controlador | Se sigue una petición de principio a fin sin perderse |
| Un modelo y un controlador por recurso | Se entienden por separado; las respuestas comunes están en `utils` |
| Los datos se comprueban en las rutas con `express-validator` | Un dato mal es un fallo de quien pide (400), no del servidor (500), y el controlador recibe los datos ya validados |
| `precio` en `NUMERIC(10,2)` | Guarda los decimales exactos |
| `UNIQUE` en `nombre` | La base impide repetidos y la API lo traduce a 409 |
| `PUT` cambia solo lo que se envía | `COALESCE` conserva el resto. En sentido estricto, un cambio parcial es un `PATCH` |
| `RETURNING *` | Devuelve la fila sin otra consulta y, si no hay fila, se contesta 404 |
| `helmet` | Cabeceras de seguridad |
| Sin manejador de errores propio | El curso aún no lo usa. Los controladores tienen su `try/catch` y Express, en modo producción, no enseña rutas internas |
| `cors` con `CORS_ORIGIN` | Se cambian las webs permitidas sin tocar el código |
| Variables `PG*` | El mismo código sirve en local y publicado |
| Certificado obligatorio fuera del equipo | Cifra y comprueba con quién se habla |
| La contraseña nunca está en el código | `db.js` la lee del entorno: se pide al probar en local y en Vercel es una variable del proyecto |
| Seguridad por filas (RLS) | La base no se puede leer por la API pública de Supabase |
| Contraseña en `.env` | No se sube a GitHub |

## Lo que todavía no hace
- Las rutas de `servicios` no piden token: quien conozca la dirección puede crear, editar y borrar servicios.
- No limita los intentos de login, y la contraseña tiene como máximo 10 caracteres (lo pide el enunciado).
- No hay cierre de sesión ni forma de anular un token. Además, `renew` copia el rol del token anterior sin mirar la base: a quien se le quite el rol (o se le borre) lo conserva mientras renueve antes de que caduque.
- Sin `JWT_SECRET_KEY`, el registro guarda el usuario y contesta 500.
- El email distingue mayúsculas y minúsculas.
- `Diseño web` y `diseño web` cuentan como nombres distintos.
- Una ruta que no existe contesta la página 404 de Express, no un JSON.
- Las listas se devuelven enteras, sin paginar.
- `getServicesByName` y `getProductsByName` no tienen ruta propia.

## Pruebas con Postman
Con la API arrancada en local sobre una base de pruebas y con un administrador `admin@prueba.test` (contraseña de prueba en las variables de cada colección), importar las dos colecciones y pulsar **Run** en cada una, enteras y en orden. `API-AUTH` prueba usuarios y rutas protegidas; `API-SERVICIOS-PRODUCTOS` hace primero login como ese administrador y manda su token al crear, editar y borrar productos.

Comprobado el 03-12-2026 con Newman 6.2.3 sobre una base local de usar y tirar: `API-AUTH`, 58 peticiones y 117 pruebas; `API-SERVICIOS-PRODUCTOS`, 71 peticiones y 295 pruebas; sin fallos. El mismo día, en la aplicación Postman: 117 de 117 y 295 de 295. Detalle y capturas en [docs/PRUEBAS.md](docs/PRUEBAS.md), apartado 7.

## Nombres
Verbo + recurso (en singular si es uno y en plural si son varios) y, si hace falta, `By` + el criterio. Se usa el mismo nombre en la consulta, en el modelo y en el controlador.
