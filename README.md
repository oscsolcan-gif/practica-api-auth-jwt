# API REST de servicios y productos

API REST básica con **Node.js**, **Express** y **PostgreSQL** usando **pg**, para gestionar servicios y productos. Versión 1.1.0 ([cambios](CHANGELOG.md)).

| Qué | Dónde |
|---|---|
| API publicada | https://practica-api-postgresql.vercel.app |
| Documentación Swagger | [https://practica-api-postgresql.vercel.app/api-docs/](https://practica-api-postgresql.vercel.app/api-docs/) |
| Documentación del código (JSDoc) | Ya generada en [docs/jsdoc](docs/jsdoc/index.html) (se abre descargándola); se rehace con `npm run docs` |
| CORS: para qué sirve, configuración y prompts | [docs/CORS.md](docs/CORS.md) |
| Cómo se trabajó con IA: plan, construcción y errores | [docs/PROCESO-CON-IA.md](docs/PROCESO-CON-IA.md) |
| Base de datos | Supabase (PostgreSQL), Frankfurt |
| Back | Vercel, Frankfurt ([por qué no Render](#por-qué-el-back-está-en-vercel-y-no-en-render)) |

## Cómo ponerla en marcha en local
Hace falta Node 24 o superior y PostgreSQL.

1. Instalar las dependencias: `npm install`
2. En pgAdmin, crear la base `api_node_pg` y ejecutar en ella `src/bbdd/tablas.sql`.
3. Copiar `.env.template` como `.env` y escribir la contraseña de PostgreSQL en `PGPASSWORD`. El `.env` no se sube a Git.
4. Comprobar la conexión: `node src/probar.js`
5. Comprobar los modelos: `node src/probar-modelo.js` (crea una fila en cada tabla y la borra).
6. Arrancar: `npm start` y abrir `http://localhost:3000`, que lleva a la documentación.

## Variables de entorno
| Variable | Para qué | Sin ella |
|---|---|---|
| `PGPASSWORD` | contraseña de la base | no conecta |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE` | dónde está la base | `127.0.0.1`, `5432`, `postgres`, `api_node_pg` |
| `PGSSL_CA` | certificado raíz de una base fuera del equipo | la API no arranca si la base no es local |
| `PORT` | puerto del servidor | 3000 |
| `CORS_ORIGIN` | webs que pueden leer la API desde un navegador, separadas por comas | todas |
| `NODE_ENV` | detalle de los errores de Express | `production`: no enseña rutas internas |

## Despliegue
**Supabase (base de datos)**
1. Proyecto en la región de Frankfurt, con la Data API apagada: aquí solo entra nuestra API.
2. En el **SQL Editor**, ejecutar `src/bbdd/tablas.sql` (crea las tablas y activa la seguridad por filas).
3. En **Database Settings**, descargar el certificado SSL y guardarlo como `certs/supabase-ca.crt`. Es público.
4. En **Connect**, usar los datos del pooler: **Session** (puerto 5432) para probar desde el equipo y **Transaction** (puerto 6543) para Vercel, que ejecuta la API como una función.
5. En **Database Settings**, activar **Enforce SSL on incoming connections**: la base rechaza conexiones sin cifrar.
6. Para probar desde el equipo: crear `.env.supabase` (Git lo ignora) con `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE`, `PGSSL_CA=certs/supabase-ca.crt` y `PGPASSWORD=""`, y ejecutar `npm run probar:supabase`. Pide la contraseña sin mostrarla, no la guarda, y comprueba la conexión y las dos tablas.

**Vercel (back)**
1. Nuevo proyecto importando este repositorio con la rama `ejercicio-ia-vercel`, plan Hobby (gratuito).
2. Marcar esa rama como rama de producción (**Settings → Environments → Production**).
3. Variables: `PGHOST`, `PGPORT=6543`, `PGUSER`, `PGDATABASE`, `PGPASSWORD` y `PGSSL_CA=certs/supabase-ca.crt`. La contraseña solo se escribe allí.
4. `vercel.json` ya fija la región Frankfurt e incluye los ficheros que la API lee del disco.

Supabase pausa un proyecto gratuito con poca actividad durante 7 días: si la API da un error 500, hay que reactivarlo.

## Por qué el back está en Vercel y no en Render
- **Qué pedía el ejercicio:** desplegar el back en Render.
- **Qué pasó (01-12-2026):** lo intenté cinco veces con el plan gratuito (0 $/mes) y al crear el servicio salía el aviso **«Add Card»**, que pide registrar una tarjeta: «Render will perform a temporary authorization for $1 USD. You won't be charged».
- **Por qué sale:** es un control de verificación que no sale a todas las cuentas. A la mía le ha salido y Render no indica el motivo.
- **Decisión:** no poner una tarjeta de crédito y desplegar el back en **Vercel**, la otra alternativa que nos enseñaron, también gratuita. Lo he comentado en clase con el equipo docente.
- **Qué se mantiene:** la base de datos en Supabase. La versión preparada para Render está en la rama `ejercicio-ia`.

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
  bbdd/tablas.sql      creación de las tablas
  bbdd/consultas.js    las consultas SQL
  models/              ejecutan las consultas y devuelven los datos
  controllers/         comprueban los datos y eligen el código de respuesta
  routes/              verbo y camino de cada operación
  utils/               validaciones y respuestas que se usan en varios sitios
pruebas/               probar-supabase.js y otra-web.js (CORS en el navegador)
docs/                  swagger.json, CORS y pruebas en pgAdmin y Postman, con capturas
```

## Cómo viaja una petición
Ruta → controlador → modelo → consulta → PostgreSQL. La respuesta vuelve por el mismo camino.

## Rutas
Todas empiezan por `/api/v1` (en local, `http://localhost:3000/api/v1`).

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
- Un JSON mal escrito da **400** con la respuesta de Express, que no es JSON

## Decisiones de diseño
| Decisión | Por qué |
|---|---|
| Capas: ruta → controlador → modelo → consulta | Cada parte hace una sola cosa: si cambia el SQL, no se toca Express |
| `Pool` en lugar de `Client` | Una API recibe varias peticiones a la vez y el Pool reutiliza conexiones |
| Consultas aparte y con `$1`, `$2` | Se evita la inyección SQL y se leen juntas |
| El mismo nombre en consulta, modelo y controlador | Se sigue una petición de principio a fin sin perderse |
| Un modelo y un controlador por recurso | Se entienden por separado; lo común está en `utils` |
| Los datos se comprueban en el controlador | Un dato mal es un fallo de quien pide (400), no del servidor (500) |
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
- No tiene inicio de sesión: quien conozca la dirección puede leer, crear, editar y borrar. Es una decisión consciente: el ejercicio no pedía autenticación y los datos son de prueba, sin datos personales. CORS no lo evita, porque solo limita lo que lee un navegador y Postman o `curl` llaman igual (ver [docs/CORS.md](docs/CORS.md)).
- `Diseño web` y `diseño web` cuentan como nombres distintos.
- Una ruta que no existe contesta la página 404 de Express, no un JSON.
- Las listas se devuelven enteras, sin paginar.
- `getServicesByName` y `getProductsByName` no tienen ruta propia.

### Cómo se corregiría en la próxima versión
Con lo que explica el tema 3.10 (JWT), sin cambiar las rutas actuales de lectura:
1. Crear la tabla `usuarios` y guardar la contraseña cifrada con `bcrypt`, nunca en claro.
2. Añadir las rutas `POST /auth/new` (registro) y `POST /auth` (inicio de sesión), que devuelven un token firmado con `jsonwebtoken`.
3. Guardar la clave de firma del token como variable de entorno (`JWT_SECRET`), como el resto de claves.
4. Escribir el middleware `validarJWT`: sin token contesta **401**, con token no válido también, y con token válido pasa al controlador con `next()`.
5. Ponerlo delante de `POST`, `PUT` y `DELETE`, y dejar `GET` público. Más adelante se podría separar por roles (el ejemplo `isAdmin` de clase).
6. Añadir a `docs/swagger.json` el esquema de seguridad `bearerAuth` y a la colección de Postman los casos «sin token» (401) y «con token» (200).

## Pruebas con Postman
Importar `API-SERVICIOS-PRODUCTOS.postman_collection.json` y pulsar **Run**. Contra la API publicada, cambiar la variable `raiz` de la colección por `https://practica-api-postgresql.vercel.app` (sin barra final) y guardar. La colección crea sus propios datos y los borra al terminar.

Las capturas de la versión 1.0.0 están en [docs/PRUEBAS.md](docs/PRUEBAS.md).

## Nombres
Verbo + recurso (en singular si es uno y en plural si son varios) y, si hace falta, `By` + el criterio. Se usa el mismo nombre en la consulta, en el modelo y en el controlador.
