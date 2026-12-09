# Pruebas

Los apartados 1 a 4 son del 30-11-2026 (versión 1.0.0), en local, con PostgreSQL en Docker, pgAdmin y Postman. Los de la versión actual están en el apartado 7.

## 1. Las tablas, en pgAdmin
Sobre la base `api_node_pg` se ejecutan las consultas de [`src/bbdd/tablas.sql`](../src/bbdd/tablas.sql).

**Tabla `servicios`**
![Creación de la tabla servicios en pgAdmin](capturas/01-pgadmin-tabla-servicios.png)

**Tabla `productos`**
![Creación de la tabla productos en pgAdmin](capturas/02-pgadmin-tabla-productos.png)

**Las dos tablas creadas**
![Las dos tablas en pgAdmin](capturas/03-pgadmin-dos-tablas.png)

## 2. Las cinco operaciones, a mano en Postman
Petición a petición, sobre la primera versión de la API (solo servicios), antes de añadir los productos. Las rutas son las mismas hoy, pero desde la 1.4.0 crear y editar piden token y eliminar, el rol `admin`.

| Operación | Petición | Respuesta |
|---|---|---|
| Traer todos | `GET /api/v1/servicios` | 200 |
| Crear | `POST /api/v1/servicios` | 201 |
| Traer uno | `GET /api/v1/servicios/3` | 200 |
| Editar | `PUT /api/v1/servicios/3` | 200 |
| Eliminar | `DELETE /api/v1/servicios/3` | 200 |

**Traer todos** (la tabla todavía está vacía)
![GET de todos los servicios, 200](capturas/04-postman-traer-todos-200.png)

**Crear**
![POST de un servicio, 201](capturas/05-postman-crear-201.png)

**Traer uno**
![GET de un servicio, 200](capturas/06-postman-traer-uno-200.png)

**Editar**
![PUT de un servicio, 200](capturas/07-postman-editar-200.png)

**Eliminar**
![DELETE de un servicio, 200](capturas/08-postman-eliminar-200.png)

## 3. La colección completa sobre la 1.0.0 (Run)
[`API-SERVICIOS-PRODUCTOS.postman_collection.json`](../API-SERVICIOS-PRODUCTOS.postman_collection.json): 24 peticiones, la mitad de servicios y la mitad de productos.

**Resultado: 50 pruebas, 50 correctas, 0 fallidas.**

| Caso (en servicios y en productos) | Código esperado |
|---|---|
| Traer todos y traer uno | 200 |
| Crear | 201 |
| Crear sin nombre, editar sin datos, id mal formado | 400 |
| Traer, editar o eliminar uno que no existe | 404 |
| Crear uno repetido | 409 |
| Editar y eliminar | 200 |

Los códigos 400, 404 y 409 salen en rojo en Postman, pero la prueba es correcta: es lo que la API debe contestar en esos casos. La colección borra lo que crea.

![Resultado del Run: 50 de 50](capturas/09-postman-run-50-de-50.png)

## 4. Conexión
`node src/probar.js` contesta `Conectado:` con la fecha y la hora de la base.

## 5. Versiones anteriores
Las colecciones han cambiado desde entonces: estas cifras y capturas son de cada versión.

**1.2.0 (02-12-2026), validaciones.** En la aplicación Postman: 253 de 253 pruebas (colección de 62 peticiones). Tras hacer obligatoria `descripcion` y limitar el tipo de `precio`, con Newman 6.2.3: 70 peticiones, 293 pruebas, 0 fallos.

![Resultado del Run: 253 de 253](capturas/10-postman-run-253-de-253.png)

**1.3.0 (03-12-2026), usuarios y rutas protegidas.** Con Newman 6.2.3 y en la aplicación Postman, sobre bases locales de pruebas.

| Colección | Peticiones | Pruebas | Fallos |
|---|---|---|---|
| `API-AUTH` | 58 | 117 | 0 |
| `API-SERVICIOS-PRODUCTOS` | 71 | 295 | 0 |

![Run de API-AUTH en Postman: 117 de 117](capturas/run-postman-api-auth-1.3.0.jpg)
![Run de API-SERVICIOS-PRODUCTOS en Postman: 295 de 295](capturas/run-postman-servicios-1.3.0.jpg)

## 6. Versión 1.3.1: servicios protegidos
Cómo lanzar las colecciones: [README](../README.md#pruebas).

09-12-2026, con Newman 6.2.3 sobre una base local desechable que se borra al terminar.

| Colección | Peticiones | Pruebas | Fallos |
|---|---|---|---|
| `API-AUTH` | 79 | 152 | 0 |
| `API-SERVICIOS-PRODUCTOS` | 71 | 295 | 0 |

| Caso, en servicios | Esperado | Resultado |
|---|---|---|
| Consultar sin token | 200 | Cumple |
| Crear, editar o borrar sin token | 401 | Cumple |
| Token que no vale | 401 | Cumple |
| Crear y editar con token de usuario | 201 y 200 | Cumple |
| Borrar con token de usuario | 403 | Cumple |
| Borrar como `admin` | 200 | Cumple |

## 7. Versión 1.4.0: subida de la foto
Cómo lanzar las colecciones: [README](../README.md#pruebas). Los archivos de prueba están en `pruebas/archivos/`.

09-12-2026, con Newman 6.2.3 sobre una base local desechable que se borra al terminar. Las colecciones se lanzaron dos veces: con Cloudinary simulado en el propio equipo y **contra una cuenta real de Cloudinary** (plan gratuito, credencial solo en el `.env`). Las dos veces, el mismo resultado:

| Colección | Peticiones | Pruebas | Fallos |
|---|---|---|---|
| `API-AUTH` | 79 | 152 | 0 |
| `API-SERVICIOS-PRODUCTOS` | 89 | 351 | 0 |

Con la cuenta real, al terminar no quedó ningún servicio ni producto en la base: las colecciones borran lo que crean, y con el servicio se borra su foto.

| Caso, con Cloudinary simulado | Esperado | Resultado |
|---|---|---|
| Subir un JPG, PNG o WEBP | 201 con `foto_url` y `foto_id` | Cumple (probado con PNG) |
| Sustituir la foto | 201; la anterior se borra de Cloudinary | Cumple |
| Sin archivo o con un tipo no admitido | 400 | Cumple |
| Otro nombre de campo, dos archivos o un campo de texto | 400 | Cumple |
| Archivo que dice ser imagen y no lo es | 400 | Cumple |
| Imagen de más de 4 MB | 413 | Cumple |
| Sin token | 401 | Cumple |
| Servicio que no existe | 404 | Cumple |
| Borrar un servicio con foto | 200; la foto se borra de Cloudinary | Cumple |

Fuera de las colecciones, otras 17 comprobaciones sin fallos (502 si Cloudinary falla, 500 con borrado de la imagen, límite exacto de 4 MB y token con otro algoritmo), también con Cloudinary simulado.
