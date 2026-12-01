# Cambios

Las versiones siguen el [versionado semántico](https://semver.org/lang/es/).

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
