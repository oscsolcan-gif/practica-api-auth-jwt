# Cambios

Las versiones siguen el [versionado semántico](https://semver.org/lang/es/).

## 1.4.0 · 09-12-2026
Subida de archivos (tema 3.15). No está desplegada.

### Añadido
- `POST /api/v1/servicios/:id/foto`: `multipart/form-data` con el campo `foto`. Multer en memoria (JPG, PNG o WEBP, hasta 4 MB, un archivo) y Cloudinary.
- Columnas `foto_url` y `foto_id` en `servicios`. Hay que volver a ejecutar `src/bbdd/tablas.sql`.
- Variable `CLOUDINARY_URL`.
- Paquetes `multer` y `cloudinary`.
- Al sustituir la foto o borrar el servicio, se borra la imagen anterior de Cloudinary.
- La ruta nueva en Swagger.

### Cambiado
- Pruebas: las colecciones llevan los casos de la subida. 168 peticiones y 503 comprobaciones sin fallos con Newman, en local y con Cloudinary simulado.

## 1.3.1 · 09-12-2026
Corrección de la 1.3.0. No está desplegada.

### Cambiado
- **No es compatible con lo anterior:** en servicios, `POST` y `PUT` piden token y `DELETE` pide rol `admin`. `GET` sigue público.
- La comprobación del token solo admite HS256.
- Documentación y Swagger al día, y documentos de prompts en `docs/`.
- Pruebas: las colecciones llevan el token y los casos 401 y 403 de servicios. 150 peticiones y 447 comprobaciones sin fallos con Newman, en local.

## 1.3.0 · 03-12-2026
Práctica del tema 3.10. No está desplegada.

### Añadido
- Usuarios: tabla `users`, registro, login, renovación del token y perfil bajo `/api/auth`, con `bcryptjs`, `jsonwebtoken` y cookie `HttpOnly`.
- Middlewares `validarJWT` (401) y `esAdminRole` (403).
- Variable `JWT_SECRET_KEY`.
- En Swagger, las rutas de usuarios y el botón Authorize.
- Colección `API-AUTH` de Postman: 58 peticiones y 117 pruebas, con las rutas protegidas por cabecera y por cookie.
- Paquetes `bcryptjs`, `jsonwebtoken` y `cookie-parser`.
- Comentarios JSDoc de los ficheros nuevos y documentación generada.

### Cambiado
- **No es compatible con lo anterior:** en productos, `POST` y `PUT` piden token y `DELETE` pide rol `admin`. `GET` sigue público y servicios no cambia.
- La colección de servicios y productos entra como administrador y manda su token en productos: 71 peticiones y 295 pruebas.

## 1.2.0 · 02-12-2026
En la rama `ejercicio-express-validator`, no en producción: la API publicada sigue en la 1.1.0.

### Añadido
- Validación de los datos con `express-validator`: reglas y mensajes en `src/routes/` y middleware `src/middlewares/validateInputs.js`.
- Columnas `precio` (`NUMERIC(10,2)`) y `categoria` (`VARCHAR(50)`), solo en `servicios`. Son opcionales al crear (0 y «Sin categoría»). `src/bbdd/tablas.sql` las añade también a una tabla que ya exista.
- En Swagger, esquemas propios de servicio y del error de validación.
- Límite de 1000 en `descripcion`, contado como el de `nombre`.
- Colección de Postman: 70 peticiones y 293 comprobaciones, pasadas con Newman.

### Cambiado
- **El 400 de validación cambia de forma y no es compatible con el anterior:** ya no trae `msg` arriba, sino `errors` con un error por campo. Editar sin datos sale en `errors[""]`.
- `nombre` admite hasta 150 caracteres contados como los cuenta la base.
- El `id` admite además el signo + (`+5`).
- **`descripcion` es obligatoria al crear** (servicios y productos), con `trim` y no vacía; al editar es opcional pero nunca vacía. Por la API ya no se crea con «Sin descripción».
- `precio` solo admite número o texto: `{"toString":0}` daba un error 500 en HTML y ahora da 400.
- Se borra `src/utils/validaciones.js`: los controladores reciben los datos ya validados.

## 1.1.0 · 01-12-2026

### Añadido
- Documentación con JSDoc (`npm run docs`, con la salida ya generada en `docs/jsdoc`) y con Swagger en `/api-docs`.
- CORS configurable con `CORS_ORIGIN`.
- Conexión por variables de entorno, con certificado obligatorio si la base no es local.
- Seguridad por filas (RLS) en las dos tablas.
- Pruebas de documentación y CORS en la colección de Postman.

### Cambiado
- El back se publica en Vercel en lugar de Render, que pedía una tarjeta también en el plan gratuito. La interfaz de Swagger se entrega desde la propia API.
- Se quita el manejador de errores propio, que en el curso aún no se usa. Un JSON mal escrito sigue dando **400**, ahora con la respuesta por defecto de Express (texto en HTML, no JSON) y sin rutas internas.

## 1.0.0 · 30-11-2026
- API de servicios y productos con Express y `pg`.
