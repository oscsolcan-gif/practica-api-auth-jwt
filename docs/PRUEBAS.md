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

## 5. Run del 02-12-2026 sobre la versión 1.2.0
Las secciones 1 a 4 son del 30-11 y se dejan como estaban.

Lanzado por la persona en la aplicación Postman el 02-12-2026 a las 16:13, contra la API en local y la base local real. La colección tiene ahora **62 peticiones y 253 comprobaciones**: cada regla de validación tiene su caso y hay pruebas de `precio` y `categoria`.

**Resultado: 253 pruebas, 253 correctas, 0 fallidas, 0 errores.** 1 iteración, 6 s 399 ms, tiempo medio de respuesta 12 ms. Después del Run, `servicios` y `productos` quedaron con 0 filas.

![Resultado del Run: 253 de 253 (captura histórica)](capturas/10-postman-run-253-de-253.png)

*Captura histórica: corresponde a la colección de 62 peticiones, antes de los cambios del apartado 6.*

## 6. Run con Newman del 02-12-2026 tras descripcion obligatoria y precio solo número o texto

- **Contra el código nuevo, la colección anterior** (62 peticiones, 253 comprobaciones) dio **26 fallos** en 12 casos: altas sin `descripcion`, el mensaje nuevo de la descripción y listas exactas de `errors`.
- **Colección ajustada:** las altas válidas llevan `descripcion`, se actualizan los mensajes y hay 8 casos nuevos: `precio` `{"toString":0}` en POST y PUT de servicios; POST sin `descripcion` y con solo espacios y PUT con `descripcion` `""`, en servicios y productos.
- **Resultado: 70 peticiones, 293 comprobaciones, 0 fallos** (Newman 6.2.3, en local, contra una base `scratch_` creada con `src/bbdd/tablas.sql` y borrada al terminar; una fila centinela confirmó que la API estaba en esa base antes de crear nada). La base real quedó con las mismas filas.
- **Mutación:** en una copia temporal con la descripción opcional al crear, sin `notEmpty` y sin la regla de tipo de `precio`, **33 fallos**: caen los 8 casos nuevos.
- No lanzado todavía desde la aplicación Postman.

### Casos de validación con Node
Aparte de la colección, la IA lanzó con Node 231 casos contra una base de pruebas `scratch_`, que se borró al terminar. Había 2 fallos: `precio: "1e-100000"` (texto) pasaba `isFloat()` y daba un error 500. Se añadió `.toFloat()` y quedaron **231 casos, 0 fallos**.


## 7. Versión 1.3.0: usuarios con JWT y rutas protegidas (03-12-2026)
Con Newman 6.2.3 (el ejecutor de Postman por línea de comandos, no la aplicación), sobre una base local de usar y tirar que se borra al terminar, con las dos colecciones seguidas y la primera repetida.

| Colección | Peticiones | Pruebas | Fallos |
|---|---|---|---|
| `API-AUTH` | 58 | 117 | 0 |
| `API-SERVICIOS-PRODUCTOS` | 71 | 295 | 0 |
| `API-AUTH`, segunda pasada | 58 | 117 | 0 |

**En la aplicación Postman** (03-12-2026), sobre otra base local de usar y tirar. Los dos Run los lanzó la IA desde la aplicación, a petición de la persona.

| Colección | Hora | Pruebas | Pasan | Fallan | Errores |
|---|---|---|---|---|---|
| `API-AUTH` | 22:45 | 117 | 117 | 0 | 0 |
| `API-SERVICIOS-PRODUCTOS` | 22:46 | 295 | 295 | 0 | 0 |

![Run de API-AUTH en Postman: 117 de 117](capturas/run-postman-api-auth-1.3.0.jpg)
![Run de API-SERVICIOS-PRODUCTOS en Postman: 295 de 295](capturas/run-postman-servicios-1.3.0.jpg)

**Pruebas de las pruebas.** En una copia del código se rompe una protección cada vez; la colección tiene que ponerse en rojo.

| Rotura | Pruebas en rojo |
|---|---|
| `renew` sin `validarJWT` | 9 |
| `profile` sin `esAdminRole` | 3 |
| login sin comparar la contraseña | 2 |
| registro sin el límite de 6 a 10 | 3 |
| `POST` de productos sin token | 7 |
| `PUT` de productos sin token | 3 |
| `DELETE` sin rol `admin` | 12 |
| `DELETE` sin ninguna protección | 16 |
| `validarJWT` sin leer la cookie | 10 |

La comprobación que pide el punto 5 (token por `Authorization: Bearer` y por cookie `HttpOnly`, con 200, 401 y 403) está en la carpeta «5 · Productos protegidos» de `API-AUTH`.
