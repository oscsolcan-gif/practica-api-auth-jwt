# CORS: qué es, qué había y cómo queda

## 1. Para qué sirve

**Como para 10 años.** Mi API es una casa que guarda datos. Una página web es alguien que viene de otra casa a pedirlos. El navegador hace de mensajero: solo le deja leer la respuesta si mi casa ha puesto una nota que diga «a ti te dejo». Esa nota es la cabecera `Access-Control-Allow-Origin`, y quien la escribe es **CORS**.

**Con más precisión.** Un **origen** es protocolo, dominio y puerto: `http://localhost:5500` y `http://localhost:3000` son distintos porque cambia el puerto. El navegador aplica la [política del mismo origen](https://developer.mozilla.org/es/docs/Web/Security/Same-origin_policy) y CORS son las cabeceras con las que el servidor autoriza a otro. Antes de un `DELETE`, un `PUT` o un Body en JSON, pregunta primero con una petición `OPTIONS` (*preflight*).

**Lo que no hace:** no es un candado. Postman, `curl` u otro servidor no son navegadores y reciben la respuesta igual. Para decidir quién entra hace falta autenticación (token JWT): desde la 1.4.0, crear, editar, borrar y subir una foto la piden; consultar servicios y productos es público.

### Por qué lo he puesto así
| Nº | Lo que he hecho | Por qué | Qué gano | Dónde lo he visto |
|---|---|---|---|---|
| 1 | Usar el paquete `cors` | Es un middleware **de terceros**: ya resuelve las cabeceras | Menos código propio y menos errores | Tema `middlewares_en_express.md`, tipos de middleware |
| 2 | `app.use(...)`, para toda la API | Es un middleware **de aplicación**: vale para todas las rutas | No hay que repetirlo ruta a ruta | Mismo tema |
| 3 | Ponerlo **antes de las rutas** | Express ejecuta los middlewares en el orden en que se escriben | Las cabeceras salen también cuando se responde con un error | Mismo tema, «Middlewares globales previos» |
| 4 | Leer los orígenes de `CORS_ORIGIN` | El dato cambia según dónde se publique | Se cambia sin tocar el código | Variables de entorno, tema `3.15-multer.md` |
| 5 | Sin la variable, permitir todos (`*`) | Aún no hay una web propia. La cookie del token (1.3.0) no viaja desde otro origen: es `SameSite=Strict` y no se activa `credentials` | Swagger y las pruebas funcionan; cuando haya web, se limita a su dirección | [cors en Express](https://expressjs.com/en/resources/middleware/cors.html) |

### Ventajas de este componente
- Una línea de uso y una opción (`origin`) cubren lo que pide esta práctica.
- Contesta por sí mismo la petición previa `OPTIONS`.
- Permite pasar de «todos» a una lista de webs concretas sin reescribir las rutas.

## 2. Qué había
| Pregunta | Respuesta |
|---|---|
| ¿Estaba instalado? | No: ni en `package.json` ni en el código de la versión 1.0.0 |
| ¿Por qué no se notaba? | Las pruebas se hacían con Postman, que no aplica CORS |

## 3. Instalación y configuración
```
npm install cors
```
`src/config/cors.js` lee la variable `CORS_ORIGIN` y `src/app.js` lo aplica así:
```js
app.use(helmet());
app.use(cors(opcionesCors));
app.use(express.json());
```

| Decisión | Por qué |
|---|---|
| Paquete `cors` | Es el middleware de terceros que enseña el curso y el que documenta Express |
| Con `app.use`, para toda la API | Todas las rutas son de la misma API |
| Antes de las rutas | Las cabeceras salen también en las respuestas de error |
| `CORS_ORIGIN` en el entorno | Se cambian las webs permitidas sin tocar el código |
| Sin la variable, `*` | No hay todavía una web propia. Cuando haya una, se escribe su dirección; si además usara la cookie del token, habría que activar `credentials` |

## 4. Cómo se comprueba
**Postman** (peticiones `DOC Y CORS` de la colección): el `OPTIONS` responde 204 con `Access-Control-Allow-Origin` y una respuesta de error también la trae.

**Navegador:**
1. Arrancar la API: `npm start`.
2. En otra terminal: `npm run otra-web` y abrir `http://localhost:5500`.
3. Pulsar **Pedir los datos**: «Permitido».
4. Parar la API, escribir en `.env` `CORS_ORIGIN=http://otra.example`, arrancar y repetir: el navegador **no deja leer** la respuesta. En Postman la misma petición sigue contestando.
5. Dejar `CORS_ORIGIN` como estaba.

**Comprobado en local el 01-12-2026:**

| Caso | Resultado |
|---|---|
| Navegador, desde `localhost:5500`, sin `CORS_ORIGIN` | permitido |
| Navegador, con `CORS_ORIGIN` de otra web | bloqueado: «No 'Access-Control-Allow-Origin' header» |
| La misma ruta sin navegador, con el origen restringido | contesta igual |

**Comprobado en la API publicada el 01-12-2026:** un `OPTIONS` a `https://practica-api-postgresql.vercel.app/api/v1/servicios/1` desde otro origen responde **204** con `Access-Control-Allow-Origin: *`. La prueba de bloqueo en navegador está hecha solo en local.

## 5. Fuentes
Temas `middlewares_en_express.md` y `3.15-multer.md` del curso · [cors en Express](https://expressjs.com/en/resources/middleware/cors.html) · [CORS en MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
