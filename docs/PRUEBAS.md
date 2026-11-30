# Pruebas

Hechas el 30-11-2026, en local, con PostgreSQL en Docker, pgAdmin y Postman.

## 1. Las tablas, en pgAdmin
Sobre la base `api_node_pg` se ejecutan las consultas de [`src/bbdd/tablas.sql`](../src/bbdd/tablas.sql).

**Tabla `servicios`**
![Creación de la tabla servicios en pgAdmin](capturas/01-pgadmin-tabla-servicios.png)

**Tabla `productos`**
![Creación de la tabla productos en pgAdmin](capturas/02-pgadmin-tabla-productos.png)

**Las dos tablas creadas**
![Las dos tablas en pgAdmin](capturas/03-pgadmin-dos-tablas.png)

## 2. Las cinco operaciones, a mano en Postman
Petición a petición, sobre la primera versión de la API (solo servicios), antes de añadir los productos. Las rutas son las mismas que en esta versión.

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

## 3. La colección completa sobre esta versión (Run)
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
