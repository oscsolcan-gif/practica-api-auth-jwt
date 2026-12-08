# API REST con subida de fotos y rutas protegidas

API con **Node.js**, **Express 5** y **PostgreSQL** (**pg**): servicios, productos y usuarios con JWT. La versión 1.4.0 ([cambios](CHANGELOG.md)) añade la subida de la foto de un servicio con **Multer** y **Cloudinary** (tema 3.15) y protege las rutas de servicios.

> **Esta versión no está desplegada.** La API publicada en https://practica-api-postgresql.vercel.app es la 1.1.0: no tiene usuarios ni fotos.

## Qué se pidió y dónde está
| Qué | Dónde |
|---|---|
| Recibir el archivo con Multer | `src/middlewares/subirFoto.js`, `src/routes/serviciosRoutes.js` |
| Guardarlo en Cloudinary | `src/config/cloudinary.js`, `src/utils/imagenes.js` |
| Guardar su referencia en la base | `src/bbdd/tablas.sql`, `src/bbdd/consultas.js`, `src/models/servicioModel.js`, `src/controllers/serviciosController.js` |
| Rutas protegidas por token y por rol | `src/routes/serviciosRoutes.js`, `src/routes/productosRoutes.js`, `src/middlewares/validarJWT.js` y `esAdminRole.js` |

## Cómo ponerla en marcha
Hace falta Node 24, 25 o 26 (`engines` de `package.json`), PostgreSQL y una cuenta de Cloudinary (sirve el plan gratuito).

1. Instalar las dependencias: `npm install`
2. En pgAdmin, crear la base `api_node_pg` y ejecutar en ella `src/bbdd/tablas.sql`. **Si la base ya existía, hay que ejecutarlo otra vez:** añade a `servicios` las columnas que falten (`precio`, `categoria`, `foto_url`, `foto_id`) sin borrar filas.
3. Copiar `.env.template` como `.env` y rellenar:
   - `PGPASSWORD`: la contraseña de PostgreSQL.
   - `JWT_SECRET_KEY`: una clave larga al azar (`node -p "require('crypto').randomBytes(32).toString('hex')"`).
   - `CLOUDINARY_URL`: la «API environment variable» del panel de Cloudinary, con la forma `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`. Se escribe solo el valor, a continuación del `=`.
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
| `CLOUDINARY_URL` | guardar las fotos | la API arranca, pero subir una foto da 502. Si no empieza por `cloudinary://`, no arranca |
| `PORT` | puerto del servidor | 3000 |
| `CORS_ORIGIN` | webs que pueden leer la API desde un navegador, separadas por comas | todas |
| `NODE_ENV` | con `production`, la cookie del token sale con `Secure` (solo HTTPS) | la cookie sale sin `Secure`, que es lo que interesa en local |

## Rutas
Consultar es público; crear, editar y subir la foto pide token; borrar pide el rol `admin`.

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
| **POST** | **`/api/v1/servicios/:id/foto`** | **con token** | **201 · 400 · 401 · 404 · 413 · 500 · 502** |
| DELETE | `/api/v1/servicios/:id` | solo `admin` | 200 · 400 · 401 · 403 · 404 · 500 |
| GET | `/api/v1/productos` | cualquiera | 200 · 500 |
| GET | `/api/v1/productos/:id` | cualquiera | 200 · 400 · 404 · 500 |
| POST | `/api/v1/productos` | con token | 201 · 400 · 401 · 409 · 500 |
| PUT | `/api/v1/productos/:id` | con token | 200 · 400 · 401 · 404 · 409 · 500 |
| DELETE | `/api/v1/productos/:id` | solo `admin` | 200 · 400 · 401 · 403 · 404 · 500 |

## Subir una foto
En Postman: `POST http://localhost:3000/api/v1/servicios/1/foto`, en **Authorization** el token (Bearer Token) y en **Body → form-data** una sola fila con la clave `foto`, de tipo **File**. La cabecera `Content-Type` la pone Postman.

Se admite JPG, PNG o WEBP de hasta 4 MB. La respuesta es el servicio con `foto_url` (dirección `https` de la imagen) y `foto_id` (su `public_id` en Cloudinary). Un servicio sin foto tiene los dos a `null`.

| Caso | Código | `msg` |
|---|---|---|
| Foto subida (o sustituida) | 201 | «Foto subida» |
| El `id` no es válido | 400 | formato de [validación](#el-error-400-de-validación): `errors.id` |
| No llega archivo, su tipo no es JPG, PNG o WEBP, o el cuerpo no es `form-data` | 400 | «Falta la foto: un JPG, PNG o WEBP» |
| Otro nombre de campo, más de un archivo o un campo de texto | 400 | «Envía un solo archivo en el campo "foto"» |
| Cloudinary rechaza el contenido | 400 | «El archivo no es una imagen JPG, PNG o WEBP» |
| Sin token · token que no vale | 401 | «No hay token en la petición» · «Token no válido» |
| No existe el servicio | 404 | «No existe el servicio» |
| Imagen de más de 4 MB | 413 | «La foto no puede pesar más de 4 MB» |
| Falla Cloudinary (sin conexión, credenciales) | 502 | «No se ha podido subir la foto, inténtalo más tarde» |
| Falla la base de datos | 500 | «Error de servidor, ponerse en contacto con el administrador» |

### Decisiones de la subida
| Decisión | Por qué |
|---|---|
| `memoryStorage` y no `diskStorage` (el del tema) | El archivo va directo a Cloudinary: no hace falta escribirlo en el servidor ni limpiarlo después |
| Límites: un archivo, 4 MB y ningún campo de texto | Lo que está en memoria ocupa RAM, y la documentación de Multer avisa de que puede agotarse. 4 MB queda además por debajo de los 4,5 MB que [admite por petición una función de Vercel](https://vercel.com/docs/functions/limitations) |
| Lista de tipos y no `image/*` | `image/*` dejaría entrar un SVG, que puede llevar código |
| Cloudinary comprueba el contenido (`allowed_formats`) | El tipo que ve Multer lo declara quien envía; no demuestra qué hay dentro |
| Se guarda reducida (máximo 1200 px de lado, calidad automática) | Ocupa menos |
| En la base solo `foto_url` y `foto_id` | La imagen la sirve Cloudinary; el `id` hace falta para borrarla |
| Primero token, `id` y que el servicio exista; después se sube | Sin token o con un `id` malo, Multer no lee el archivo |
| Al sustituir la foto o borrar el servicio, se borra la imagen; si falla el guardado, también la recién subida | Para no dejar imágenes sueltas |
| Los errores de Multer se recogen en `subirFoto` | Contestan 413 o 400 y no 500 |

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
- `foto_url` y `foto_id` no se pueden escribir con `POST` ni `PUT`: solo con la ruta de la foto.
- Productos no tiene `precio`, `categoria` ni foto.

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
Las colecciones están en la raíz y los archivos de prueba para la subida, en `pruebas/archivos/`.

| Colección | Qué prueba |
|---|---|
| `API-AUTH.postman_collection.json` | usuarios y protección de rutas por token y por rol, en productos y servicios |
| `API-SERVICIOS-PRODUCTOS.postman_collection.json` | servicios (con la subida de la foto) y productos |

Antes de lanzarlas: la API arrancada sobre una **base de pruebas**, `CLOUDINARY_URL` rellena y un administrador `admin@prueba.test` con la contraseña de prueba que figura en las variables de cada colección.

- **Postman:** importar las colecciones y pulsar **Run** en cada una, entera y en orden. Para que encuentre los archivos, poner la carpeta del repositorio como *Working directory* (**Settings → General**) o elegirlos a mano en el Body.
- **newman** (se instala aparte), desde la raíz del repositorio: `newman run API-SERVICIOS-PRODUCTOS.postman_collection.json` y lo mismo con la otra.

Resultados en [docs/PRUEBAS.md](docs/PRUEBAS.md); los de esta versión, en el apartado 7.

## Estructura
```
src/
  app.js         servidor, middlewares, documentación y rutas
  config/        base de datos, CORS, Swagger y Cloudinary
  bbdd/          creación de las tablas y consultas SQL
  models/        ejecutan las consultas y devuelven los datos
  controllers/   llaman al modelo y eligen el código de respuesta
  routes/        verbo, camino, protección y reglas de validación
  middlewares/   validateInputs, validarJWT, esAdminRole y subirFoto
  utils/         respuestas comunes, token (jwt.js) e imágenes (imagenes.js)
pruebas/         archivos para la subida y guiones de CORS y Supabase
docs/            Swagger, JSDoc, seguridad, CORS, pruebas y prompts
```

## Decisiones generales
| Decisión | Por qué |
|---|---|
| Capas: ruta → controlador → modelo → consulta | Cada parte hace una sola cosa, y se usa el mismo nombre en las tres últimas |
| Consultas aparte y con `$1`, `$2` | Se evita la inyección SQL |
| Validación en las rutas con `express-validator` | Un dato mal es un 400 y no un 500; no se usa `escape()` porque la API contesta JSON y no pinta HTML |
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
2. Definir en Vercel `PGHOST`, `PGPORT=6543`, `PGUSER`, `PGDATABASE`, `PGPASSWORD`, `PGSSL_CA=certs/supabase-ca.crt`, `JWT_SECRET_KEY`, `CLOUDINARY_URL` y `NODE_ENV=production`.

`vercel.json` fija la región e incluye los ficheros que la API lee del disco. La conexión con Supabase se puede probar desde el equipo con `npm run probar:supabase` (datos en `.env.supabase`, que Git ignora; pide la contraseña sin guardarla).

## Lo que todavía no hace
- Cualquiera se puede registrar, y con eso ya puede crear, editar y cambiar la foto de cualquier servicio: no hay dueño de cada recurso.
- No limita los intentos de login ni las subidas. La contraseña tiene como máximo 10 caracteres (lo pide el enunciado).
- No hay cierre de sesión ni forma de anular un token. `renew` copia el rol del token anterior sin mirar la base.
- No hay ruta para quitar la foto sin borrar el servicio.
- Dos subidas simultáneas al mismo servicio pueden dejar una imagen suelta en Cloudinary.
- El email y los nombres distinguen mayúsculas y minúsculas.
- Una ruta que no existe contesta la página 404 de Express, no un JSON.
- Las listas se devuelven enteras, sin paginar.
