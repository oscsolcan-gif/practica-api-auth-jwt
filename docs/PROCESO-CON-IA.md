# Cómo se trabajó con IA

El ejercicio pedía entender **qué se le pide a la IA, cómo y por qué**. Este documento cuenta cómo se hizo el 01-12-2026, con ejemplos reales de cada ciclo de **plan** y de **construcción**.

## 1. Reparto de papeles
| La IA | La persona |
|---|---|
| Lee los temas y la documentación oficial, propone y escribe el código y la documentación | Decide, revisa y manda el criterio |
| Prueba en local y contra la API publicada | Teclea las contraseñas y las claves: la IA no las ve ni las escribe |
| Prepara cada subida a GitHub | Da el OK a cada subida y hace el envío en el campus |

## 2. Cómo se le pidió el trabajo
Cuatro reglas dadas desde el principio:
1. **Plan antes de ejecutar**, de menos a más y paso a paso: una fase cada vez, y no se pasa a la siguiente sin su prueba.
2. **Solo el material del curso** como fuente: los temas del profesor y los enlaces que ellos traen. Lo demás se contrasta.
3. **Plan gratuito siempre** en el bootcamp. Si un servicio pide tarjeta, se para y se busca otra vía.
4. **Nada de claves en el código, en Git ni en la conversación**, y no se dice «entregado» hasta leer el estado en el campus.

## 3. Ciclo de plan
Antes de tocar código se escribió un plan con tres partes:
- **Punto de partida comprobado:** qué repositorio, qué rama, qué había y qué no (sin Swagger, sin CORS, datos de conexión fijos en el código).
- **Una tabla de decisiones**, cada una con veredicto **VA**, **NEVERA** o **FUERA**, lo que gana, lo que cuesta y su fuente. Ejemplos:
  - `swagger-jsdoc`: **FUERA**. Con la especificación en `docs/swagger.json` no hacía falta, y su versión 6.3.0 traía 4 vulnerabilidades según `npm audit`.
  - Cifrar la conexión comprobando el certificado de Supabase: **VA**. `rejectUnauthorized: false`: **FUERA**.
  - Inicio de sesión: **FUERA**, porque no se pedía; se declara como límite.
- **Fases con su criterio de «hecho»:** rama, CORS, JSDoc, Swagger, base en Supabase, colección de Postman, subida, despliegue, pruebas y envío.

## 4. Ciclos de construcción, con lo que salió mal
| Ciclo | Qué pasó | Qué se hizo |
|---|---|---|
| Despliegue | Render pidió una tarjeta aun en el plan gratuito, cinco veces | No se puso. Se escribió una alternativa en el plan (Vercel), se probó y se explicó el motivo en el README |
| Swagger | En Vercel la página de Swagger salía en blanco: la carpeta `public/` creada al construir no se publica. La simulación local había salido en verde | Se corrigió haciendo que la propia API entregue los ficheros de Swagger (`src/config/swagger.js`) y se volvió a probar en Vercel |
| Errores | En clase se indicó no usar todavía un manejador global de errores | Se quitó. Un JSON mal escrito devuelve 400 con la respuesta de Express, sin rutas internas |
| Revisión final | Dos fallos: la salida de JSDoc no estaba subida y el `.gitignore` no cubría `.env.local` ni `.env.production` | Se subió el JSDoc y se amplió el `.gitignore`; se revisó el historial y no había claves |

La lección que se repite: **una prueba en un entorno simulado no sustituye a la prueba en el real**, y «hecho» no es «entregado» hasta leerlo en el destino.

## 5. Comprobaciones
- **Banco de pruebas** de 18 casos y una prueba que se rompe a propósito para ver que la prueba falla cuando debe.
- **Colección de Postman:** 29 peticiones y 61 comprobaciones, contra la API publicada. Se ejecutó con **newman**, el ejecutor de Postman por línea de comandos, que lee el mismo fichero de colección y ejecuta los mismos tests. Lo lanzó la IA a petición de la persona. La base quedó vacía antes y después.
- **CORS:** permitido y bloqueado vistos en el navegador en local; en la API publicada se comprobó la petición previa (`OPTIONS`, 204).
- **Seguridad:** ninguna clave en el repositorio ni en la documentación; las variables están en Vercel.

## 6. Qué haría distinto la próxima vez
- Probar el despliegue real antes de dar por buena una simulación.
- Revisar el `.gitignore` al empezar, no al final.
- Si algo pide tarjeta, decidir la alternativa en el plan y no a mitad del trabajo.
- Añadir inicio de sesión con JWT; los pasos están en el [README](../README.md#cómo-se-corregiría-en-la-próxima-versión).
