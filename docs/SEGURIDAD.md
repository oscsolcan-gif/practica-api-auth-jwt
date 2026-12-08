# Seguridad de la API (versión 1.4.0)

Revisión de lectura del código, hecha el 08-12-2026. `npm audit` ese día: 0 vulnerabilidades. Lo que se ha ejecutado contra la API está en [PRUEBAS.md](PRUEBAS.md).

## Claves
- Las claves (`PGPASSWORD`, `JWT_SECRET_KEY`, `CLOUDINARY_URL`) se leen del entorno. Git ignora `.env` y sus variantes; solo se sube `.env.template`, con las claves vacías.
- `certs/supabase-ca.crt` es el certificado raíz público de Supabase, sin clave privada.
- Las colecciones de Postman llevan contraseñas de usuarios de prueba, pensadas solo para una base de pruebas.

## La subida de archivos
| Riesgo | Medida | Dónde |
|---|---|---|
| Subir sin permiso | El token se comprueba antes de que Multer lea el archivo | `src/routes/serviciosRoutes.js` |
| Agotar la memoria | Un archivo, 4 MB, sin campos de texto | `src/middlewares/subirFoto.js` |
| Un archivo que no es una imagen admitida | Lista cerrada de tipos (sin SVG) y, como el tipo lo declara quien envía, `allowed_formats` en Cloudinary | `subirFoto.js`, `src/utils/imagenes.js` |
| Archivos en el servidor | No se escriben en disco | `subirFoto.js` |
| Nombre de archivo malicioso | El nombre original no se usa | `imagenes.js` |
| Contar demasiado en un error | Al cliente, un mensaje fijo; el detalle, en la terminal | `src/controllers/serviciosController.js` |

## OWASP Top 10:2025
Fuente: <https://top10.owasp.org/2025/>. Es una valoración propia, no una certificación.

| Categoría | Estado | Evidencia |
|---|---|---|
| A01 Broken Access Control | Con reparos | Crear, editar y subir la foto piden token y borrar pide `admin`. El registro es libre y no hay dueño de cada recurso: cualquier usuario puede editar cualquiera |
| A02 Security Misconfiguration | Con reparos | `helmet` y modo `production` por defecto en Express. Sin `CORS_ORIGIN` se permite cualquier origen |
| A03 Software Supply Chain Failures | Cumple | `npm audit` sin vulnerabilidades y `package-lock.json` en el repositorio |
| A04 Cryptographic Failures | Cumple | Contraseñas con bcrypt, token firmado y verificado solo con HS256 y, fuera del equipo, conexión con la base cifrada y con certificado verificado |
| A05 Injection | Cumple | Consultas con `$1, $2...` y los valores aparte |
| A06 Insecure Design | Con reparos | Validación de cada campo y límites en la subida. Sin límite de peticiones y listados sin paginar |
| A07 Authentication Failures | Con reparos | Token de 2 horas y cookie `HttpOnly` y `SameSite=Strict`. Sin límite de intentos ni cierre de sesión; contraseña de 10 como máximo (enunciado); el login dice si el correo existe (enunciado) |
| A08 Software or Data Integrity Failures | Cumple | Las fotos se comprueban al subirlas y la interfaz de Swagger se sirve con una lista cerrada de ficheros |
| A09 Security Logging and Alerting Failures | Con reparos | Los errores se registran en la terminal; no hay alertas |
| A10 Mishandling of Exceptional Conditions | Cumple | Cada controlador tiene `try/catch`; los fallos de Multer dan 400 o 413 y los de Cloudinary, 400 o 502 |

## Pendiente
1. Límite de peticiones (login y subidas).
2. Que cada usuario solo pueda cambiar lo suyo.
3. Fijar `CORS_ORIGIN` al publicar.
4. Respuestas 404 y de error propias, cuando se use un manejador de errores.

## No comprobado
- Si la imagen guardada conserva metadatos de la original (EXIF, ubicación).
- OWASP API Security Top 10.
- Pruebas de ataque y la configuración del proyecto en Vercel.
