# API REST con usuarios, JWT y rutas protegidas

Práctica del tema 3.10 (JWT y protección de rutas): API con **Node.js**, **Express 5** y **PostgreSQL** (**pg**) con servicios, productos y usuarios. La versión 1.3.1 ([cambios](CHANGELOG.md)) protege también las rutas de servicios que escriben.

> **Esta versión no está desplegada.** La API publicada en https://practica-api-postgresql.vercel.app es la 1.1.0 y no tiene usuarios.

## La práctica 3.10, punto por punto
| Punto | Qué pide | Dónde está |
|---|---|---|
| 1 | Rutas de autenticación con sus validaciones | `src/routes/authRoutes.js` |
| 2 | Registro, login y renovación del token | `src/controllers/authController.js`, `src/utils/jwt.js` |
| 3 | `validarJWT` y `esAdminRole` | `src/middlewares/` |
| 4 | Modelo de usuario | `src/bbdd/tablas.sql`, `src/models/userModel.js` |
| 5 | Rutas protegidas | `src/routes/productosRoutes.js`, `src/routes/serviciosRoutes.js` |

- El enunciado pone `productos` de ejemplo; `servicios` se protege igual desde la 1.3.1, por decisión propia.
- El enunciado no nombra el `PUT`: se protege como el `POST`.
- La práctica pone `/api/productos` como ejemplo; aquí las rutas siguen en `/api/v1`, donde ya estaban.

## Cómo ponerla en marcha
Hace falta Node 24, 25 o 26 (`engines` de `package.json`) y PostgreSQL.

1. Instalar las dependencias: `npm install`
2. En pgAdmin, crear la base `api_node_pg` y ejecutar en ella `src/bbdd/tablas.sql`. Si la base ya existía, se ejecuta otra vez: añade lo que falte sin borrar filas.
3. Copiar `.env.template` como `.env` y rellenar `PGPASSWORD` (la contraseña de PostgreSQL) y `JWT_SECRET_KEY`, una clave larga al azar (`node -p "require('crypto').randomBytes(32).toString('hex')"`).
4. Comprobar la conexión: `node src/probar.js`. Los modelos: `node src/probar-modelo.js` (crea una fila en `servicios` y otra en `productos` y las borra).
5. Arrancar: `npm start` y abrir `http://localhost:3000`, que lleva a Swagger.

El `.env` no se sube a Git.

## Variables de entorno
| Variable | Para qué | Sin ella |
|---|---|---|
| `PGPASSWORD` | contraseña de la base | no conecta |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE` | dónde está la base | `127.0.0.1`, `5432`, `postgres`, `api_node_pg` |
| `PGSSL_CA` | certificado raíz de una base fuera del equipo | la API no arranca si la base no es local |
| `JWT_SECRET_KEY` | firmar los tokens | no hay login: el registro guarda el usuario y contesta 500 |
| `PORT` | puerto del servidor | 3000 |
| `CORS_ORIGIN` | webs que pueden leer la API desde un navegador, separadas por comas | todas |
| `NODE_ENV` | con `production`, la cookie del token sale con `Secure` (solo HTTPS) | la cookie sale sin `Secure`, que es lo que interesa en local |

## Rutas
Consultar es público; crear y editar pide token; borrar pide el rol `admin`.

| Verbo | Ruta | Quién entra | Respuestas |
|---|---|---|---|
| POST | `/api/auth/new` | cualquiera | 201 · 400 · 500 |
| POST | `/api/auth` | cualquiera | 200 · 400 · 500 |
| GET | `/api/auth/renew` | con token | 200 · 401 · 500 |
| GET | `/api/auth/profile` | solo `admin` | 200 · 401 · 403 · 404 · 500 |
| GET | `/api/v1/servicios` | cualquiera | 200 · 500 |
| GET | `/api/v1/servicios/:id` | cualquiera | 200 · 400 · 404 · 500 |
| POST | `/api/v1/servicios` | con token | 201 · 400 · 401 · 409 · 500 |
| PUT | `/api/v1/servicios/:id` | con token | 200 · 400 · 401 · 404 · 409 · 500 |
| DELETE | `/api/v1/servicios/:id` | solo `admin` | 200 · 400 · 401 · 403 · 404 · 500 |
| GET | `/api/v1/productos` | cualquiera | 200 · 500 |
| GET | `/api/v1/productos/:id` | cualquiera | 200 · 400 · 404 · 500 |
| POST | `/api/v1/productos` | con token | 201 · 400 · 401 · 409 · 500 |
| PUT | `/api/v1/productos/:id` | con token | 200 · 400 · 401 · 404 · 409 · 500 |
| DELETE | `/api/v1/productos/:id` | solo `admin` | 200 · 400 · 401 · 403 · 404 · 500 |

## Usuarios y token
- El token va en `Authorization: Bearer <token>` o en la cookie `token` (`HttpOnly`); si vienen los dos, manda la cabecera. Dura 2 horas y solo se admite firmado con HS256.
- **401** es «no sé quién eres» y **403** es «sé quién eres y no puedes».
- Todos se registran como `user`. Para hacer a alguien administrador, en pgAdmin: `UPDATE users SET role = 'admin' WHERE email = '...';` y volver a hacer login.

| Campo | En | Reglas |
|---|---|---|
| `name` | registro | texto, no vacío, hasta 100; se guarda sin espacios en los extremos |
| `email` | registro y login | texto con forma de correo, hasta 150; único |
| `password` | registro y login | texto de 6 a 10 caracteres; se guarda cifrada (bcrypt) y nunca se devuelve |

```json
{ "name": "Ana", "email": "ana@ejemplo.test", "password": "secreto1" }
```
El login lleva solo `email` y `password`. Un email ya registrado, un email que no existe o una contraseña que no es dan 400 con `ok` y `msg`.

## Datos de servicios y productos
| Campo | En | Reglas | Si no se envía al crear |
|---|---|---|---|
| `nombre` | servicios y productos | texto, no vacío, hasta 150; se guarda sin espacios en los extremos; único | obligatorio |
| `descripcion` | servicios y productos | texto, no vacío, hasta 1000; se guarda sin espacios en los extremos | obligatorio |
| `precio` | solo servicios | número o texto, de 0 a 99999999.99 | 0 |
| `categoria` | solo servicios | texto, no vacío, hasta 50; se guarda sin espacios en los extremos | «Sin categoría» |
| `id` (en la URL) | servicios y productos | entero de 1 a 2147483647, sin ceros delante; se admite `+5` | |

```json
{ "nombre": "Diseño web", "descripcion": "Hacemos tu página web", "precio": 12.5, "categoria": "Web" }
```

- Al editar todos los campos son opcionales, pero tiene que llegar al menos uno. Enviar `null` no es lo mismo que no enviar el campo: da 400.
- `precio` admite número o texto (`"7.5"`); `true`, `null`, una lista o un objeto dan 400. Con más de dos decimales la base redondea. La respuesta lo devuelve como texto (`"12.50"`).
- Productos no tiene `precio` ni `categoria`.

### El error 400 de validación
No lleva `msg` arriba. `errors` (de `errors.mapped()`) tiene una clave por cada campo que falla, con su primer error:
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
`value` no aparece si el dato no se envió. En los errores del `id`, `location` es `params`. El de «editar sin datos» sale en `errors[""]`. Un JSON mal escrito da 400 con la respuesta de Express, que no es JSON.

## Pruebas
Las colecciones están en la raíz.

| Colección | Qué prueba |
|---|---|
| `API-AUTH.postman_collection.json` | usuarios y protección de rutas por token y por rol |
| `API-SERVICIOS-PRODUCTOS.postman_collection.json` | servicios y productos |

Antes de lanzarlas: la API arrancada sobre una **base de pruebas** y un administrador `admin@prueba.test` con la contraseña de prueba que figura en las variables de cada colección.

- **Postman:** importar las colecciones y pulsar **Run** en cada una, entera y en orden.
- **newman** (se instala aparte), desde la raíz del repositorio: `newman run API-SERVICIOS-PRODUCTOS.postman_collection.json` y lo mismo con la otra.

Resultados en [docs/PRUEBAS.md](docs/PRUEBAS.md); los de esta versión, en el apartado 6.

## Estructura
```
src/
  app.js         servidor, middlewares, documentación y rutas
  config/        base de datos, CORS y Swagger
  bbdd/          creación de las tablas y consultas SQL
  models/        ejecutan las consultas y devuelven los datos
  controllers/   llaman al modelo y eligen el código de respuesta
  routes/        verbo, camino, protección y reglas de validación
  middlewares/   validateInputs, validarJWT y esAdminRole
  utils/         respuestas comunes y token (jwt.js)
pruebas/         guiones de CORS y Supabase
docs/            Swagger, JSDoc, seguridad, CORS, pruebas y prompts
```

## Decisiones generales
| Decisión | Por qué |
|---|---|
| Capas: ruta → controlador → modelo → consulta | Cada parte hace una sola cosa, y se usa el mismo nombre en las tres últimas |
| Consultas aparte y con `$1`, `$2` | Se evita la inyección SQL |
| Validación en las rutas con `express-validator` | Un dato mal es un 400 y no un 500; no se usa `escape()` porque la API contesta JSON y no pinta HTML |
| El token se comprueba antes que los datos | Sin sesión no se llega ni a validar |
| `UNIQUE` en `nombre` | La base impide repetidos y la API lo traduce a 409 |
| `PUT` cambia solo lo que se envía | `COALESCE` conserva el resto. En sentido estricto, un cambio parcial es un `PATCH` |
| Sin manejador de errores propio | El curso aún no lo usa; cada controlador tiene su `try/catch` |
| `helmet`, `cors` y RLS en las tablas | Cabeceras de seguridad, orígenes configurables y sin acceso por la API pública de Supabase |

## Documentación
| Documentación | Dónde |
|---|---|
| Swagger | `/api-docs/` con la API arrancada; la especificación es [docs/swagger.json](docs/swagger.json) |
| JSDoc | [docs/jsdoc](docs/jsdoc/index.html), se rehace con `npm run docs`. Para verlo se descarga el repositorio y se abre `index.html` |
| Seguridad · CORS · pruebas · uso de IA | [SEGURIDAD](docs/SEGURIDAD.md) · [CORS](docs/CORS.md) · [PRUEBAS](docs/PRUEBAS.md) · [uso de IA](docs/PROCESO-CON-IA.md) |
| Prompts y flujo de trabajo | [express-validator](docs/prompts-y-flujo-IA-express-validator.md) · [JWT](docs/prompts-y-flujo-IA-jwt.md) |

## Despliegue
Lo publicado es la **1.1.0**, en Vercel con la base en Supabase (se usó Vercel porque Render pedía registrar una tarjeta también en el plan gratuito). Para publicar esta versión:

1. Ejecutar `src/bbdd/tablas.sql` en Supabase.
2. Definir en Vercel `PGHOST`, `PGPORT=6543`, `PGUSER`, `PGDATABASE`, `PGPASSWORD`, `PGSSL_CA=certs/supabase-ca.crt`, `JWT_SECRET_KEY` y `NODE_ENV=production`.

`vercel.json` fija la región e incluye los ficheros que la API lee del disco. La conexión con Supabase se puede probar desde el equipo con `npm run probar:supabase` (datos en `.env.supabase`, que Git ignora; pide la contraseña sin guardarla).

## Lo que todavía no hace
- Cualquiera se puede registrar, y con eso ya puede crear y editar cualquier servicio o producto: no hay dueño de cada recurso.
- No limita los intentos de login. La contraseña tiene como máximo 10 caracteres (lo pide el enunciado).
- No hay cierre de sesión ni forma de anular un token. `renew` copia el rol del token anterior sin mirar la base.
- El email y los nombres distinguen mayúsculas y minúsculas.
- Una ruta que no existe contesta la página 404 de Express, no un JSON.
- Las listas se devuelven enteras, sin paginar.
