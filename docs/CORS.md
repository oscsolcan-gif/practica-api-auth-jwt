# CORS: qué es, qué había, cómo queda y cómo se pidió

## 1. Para qué sirve
Un **origen** es protocolo, dominio y puerto. Por defecto, el navegador no deja que el código de una web lea las respuestas de un servidor de otro origen. **CORS** son las cabeceras con las que ese servidor lo autoriza. Antes de un `DELETE`, un `PUT` o un Body en JSON, el navegador pregunta con una petición `OPTIONS` (*preflight*).

**Qué no hace:** no protege la API. Postman, `curl` u otro servidor no son navegadores y llaman igual. Para controlar quién entra hace falta autenticación, que esta práctica no tiene.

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
| Sin la variable, `*` | No hay todavía una web propia ni se usan cookies. Cuando haya una, se escribe su dirección |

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

## 5. Cómo se lo pedimos a la IA
Formato del tema 5.1: rol, contexto, tarea y formato. Es la versión ordenada de lo pedido de palabra en clase.

| Paso | Prompt | Por qué se pide así |
|---|---|---|
| Comprobar y planificar | «Actúa como desarrollador backend. API Express 5 en ESM con `helmet` y `express.json()`. Quiero que una web de otro origen pueda leer las respuestas. Antes de tocar nada: dime si `cors` ya está instalado y usado, cítame el tema del curso y propón el cambio mínimo. No abras `.env`.» | Obliga a mirar antes de instalar y a apoyarse en el curso |
| Ejecutar | «Instala `cors`, impórtalo con `import` y aplícalo después de `helmet` y antes de las rutas. Los orígenes, en una variable de entorno. Un comentario con el porqué. No cambies nada más.» | Limita el alcance y fija el orden |
| Comprobar | «Enséñame las cabeceras de una petición `OPTIONS` y de una con error desde otro origen, prepara la prueba en el navegador y dime qué no has probado.» | Instalado no es lo mismo que funcionando |

## 6. Fuentes
Temas `middlewares_en_express.md` y `3.15-multer.md` del curso · [cors en Express](https://expressjs.com/en/resources/middleware/cors.html) · [CORS en MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
