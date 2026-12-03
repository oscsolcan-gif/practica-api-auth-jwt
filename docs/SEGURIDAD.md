# Seguridad de la API (versión 1.2.0)

> **Versión 1.3.0 (03-12-2026):** esta revisión es de antes del inicio de sesión. Ahora hay usuarios con JWT y productos está protegido; servicios sigue abierto. Lo que queda sin cubrir está en el [README](../README.md#lo-que-todavía-no-hace). La revisión OWASP no se ha rehecho entera: abajo van solo las dos categorías que cambian.

## Qué cambia en la 1.3.0

| Categoría | Estado en la 1.3.0 | Evidencia |
|---|---|---|
| A01 Broken Access Control | Con reparos | `POST` y `PUT` de productos piden token y `DELETE` rol `admin` (`src/routes/productosRoutes.js`). Servicios sigue abierto |
| A07 Authentication Failures | Con reparos | Contraseña cifrada con bcrypt, token de 2 horas y cookie `HttpOnly` (`src/controllers/authController.js`, `src/utils/jwt.js`). Sin límite de intentos, sin cierre de sesión y contraseña de 10 como máximo, que es lo que pide el enunciado |

Revisión de solo lectura del código de `src/`, `vercel.json`, `package.json`, `.gitignore`, `.env.template`, `pruebas/` y el historial de Git, hecha el 02-12-2026. Solo se cita lo que se ha leído.

## Resumen

- No hay contraseñas, tokens ni claves privadas en el código ni en ningún commit. Git ignora `.env` y sus variantes (`.gitignore:5-7`); solo se sube `.env.template`, con los valores vacíos.
- `certs/supabase-ca.crt` es el certificado raíz público de Supabase, sin clave privada.
- `npm audit`: 0 vulnerabilidades.
- Lo pendiente más importante: la API no tiene login ni límite de peticiones. Cualquiera puede crear, editar y borrar.

## OWASP Top 10:2025, categoría a categoría

Fuente: <https://top10.owasp.org/2025/> (web de OWASP: <https://owasp.org/>).

| Categoría | Estado | Evidencia |
|---|---|---|
| [A01 Broken Access Control](https://top10.owasp.org/2025/A01_2025-Broken_Access_Control/) | No cumple | No hay autenticación ni permisos: POST, PUT y DELETE son públicos (`src/routes/serviciosRoutes.js:92-105`, `src/routes/productosRoutes.js:64-73`) |
| [A02 Security Misconfiguration](https://top10.owasp.org/2025/A02_2025-Security_Misconfiguration/) | Con reparos | `helmet()` (`src/app.js:32`); modo production por defecto para no enseñar rutas internas (`src/app.js:25`). Reparo: si falta `CORS_ORIGIN`, se permite cualquier origen (`src/config/cors.js:16-17`) |
| [A03 Software Supply Chain Failures](https://top10.owasp.org/2025/A03_2025-Software_Supply_Chain_Failures/) | Cumple | `npm audit` sin vulnerabilidades; `package-lock.json` en el repositorio |
| [A04 Cryptographic Failures](https://top10.owasp.org/2025/A04_2025-Cryptographic_Failures/) | Cumple | Fuera del equipo la conexión con la base va cifrada y verifica el certificado; sin él, la API no arranca (`src/config/db.js:16-20`) |
| [A05 Injection](https://top10.owasp.org/2025/A05_2025-Injection/) | Cumple | Todas las consultas usan `$1, $2...` con los valores aparte (`src/bbdd/consultas.js:14-69`) |
| [A06 Insecure Design](https://top10.owasp.org/2025/A06_2025-Insecure_Design/) | Con reparos | Validación de cada campo con express-validator (`src/routes/serviciosRoutes.js:34-90`). Reparo: sin límite de peticiones y los listados devuelven todas las filas |
| [A07 Authentication Failures](https://top10.owasp.org/2025/A07_2025-Authentication_Failures/) | No aplica | No hay autenticación (ver A01) |
| [A08 Software or Data Integrity Failures](https://top10.owasp.org/2025/A08_2025-Software_or_Data_Integrity_Failures/) | Cumple | La interfaz de Swagger se sirve desde `node_modules` con una lista cerrada de ficheros (`src/config/swagger.js:16-22`) |
| [A09 Security Logging and Alerting Failures](https://top10.owasp.org/2025/A09_2025-Security_Logging_and_Alerting_Failures/) | Con reparos | Los errores se registran en el servidor (`src/utils/respuestas.js:27`), pero no hay alertas |
| [A10 Mishandling of Exceptional Conditions](https://top10.owasp.org/2025/A10_2025-Mishandling_of_Exceptional_Conditions/) | Cumple | try/catch en cada controlador; al cliente solo le llega 409 o un 500 genérico (`src/utils/respuestas.js:26-36`) |

Además, con RLS activada y sin políticas, la API pública de Supabase no puede leer ni escribir las tablas (`src/bbdd/tablas.sql:35-36`).

## Qué dicen los apuntes del curso

- Tema 3.7.b, apartado 1.5: nunca concatenar variables dentro del SQL y usar `$1, $2...`. Se cumple (`src/bbdd/consultas.js`).
- Tema 3.7.b: los datos de conexión van en `.env` en producción y, para máxima seguridad, el certificado `.crt` del proveedor se pasa con `ssl: { ca }`. Se cumple (`src/config/db.js:20`).
- Middlewares en Express: cors, helmet y express-validator aparecen como middlewares de terceros. Se usan los tres.
- Tema 3.4 (SQL) incluye un ejemplo marcado como «Código vulnerable». No se ha encontrado en los apuntes ningún enlace a OWASP ni a otro catálogo de vulnerabilidades.

## Express: buenas prácticas de seguridad

Fuente: <https://expressjs.com/en/advanced/best-practice-security.html>

- Versión mantenida: Express 5. Cumple.
- TLS: lo pone Vercel con HTTPS. Cumple en la versión publicada.
- No fiarse de la entrada del usuario: express-validator en cada ruta que recibe datos. Las redirecciones van solo a rutas fijas (`src/app.js:39`, `src/app.js:45`), así que no hay redirección abierta. Cumple.
- Helmet: cumple; además quita la cabecera `X-Powered-By`.
- Reducir la huella: las respuestas 404 y de error son las que trae Express por defecto. Con reparos.
- Fuerza bruta y límite de peticiones: no cumple (no hay login ni límite).
- Dependencias seguras: `npm audit` sin vulnerabilidades. Cumple.

## Vercel: ramas y variables de entorno

Fuente: <https://vercel.com/docs/deployments/environments>

- Subir una rama que no es la de producción crea un despliegue de vista previa con su propia dirección. No cambia producción: producción solo se actualiza al subir o fusionar en la rama de producción.
- La vista previa usa solo las variables del entorno Preview, no las de Production. Si las variables de la base y `CORS_ORIGIN` están solo en Production, la vista previa no llegará a la base.
- En proyectos nuevos, la vista previa pide iniciar sesión en Vercel; producción sigue pública.

## OWASP Developer Guide: desarrollo seguro

Fuente: <https://devguide.owasp.org/es/02-foundations/02-secure-development/>

La guía pide meter la seguridad en el mismo ciclo de desarrollo: requisitos de seguridad, modelado de amenazas en el diseño, controles proactivos al programar, revisión de dependencias y pruebas automáticas. En esta práctica:

- Requisitos e implementación: validación de entrada, consultas parametrizadas y conexión cifrada. Hecho.
- Dependencias: revisadas con `npm audit`; no hay SBOM ni análisis continuo. Parcial.
- Modelado de amenazas y pruebas SAST/DAST automáticas: no se han hecho.

## Código escrito con IA

Fuente: <https://code.claude.com/docs/en/security>

La documentación de Claude Code dice que la persona es responsable de revisar el código y los comandos propuestos antes de aprobarlos, y recomienda revisar todos los cambios y comprobar los de ficheros críticos. Ofrece el comando `/security-review` para revisar los cambios de una rama.

## Pendiente

1. Autenticación (JWT) en POST, PUT y DELETE, cuando se vea en el curso.
2. Límite de peticiones (por ejemplo `express-rate-limit`).
3. Fijar `CORS_ORIGIN` en Vercel también para Preview, o que por defecto no se permita ningún origen.
4. Respuestas 404 y de error propias, cuando se use un manejador de errores.

## No comprobado

- OWASP API Security Top 10.
- Documentación oficial de express-validator, helmet y node-postgres.
- Los temas de JWT y express-validator de los apuntes.
- Configuración real del proyecto en Vercel (rama de producción, variables por entorno y protección de las vistas previas).
- Pruebas de ataque contra la API publicada.
