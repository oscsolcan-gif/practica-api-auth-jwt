# Cómo se trabajó con IA

El ejercicio pedía entender **qué se le pide a la IA, cómo y por qué**. Este documento cuenta cómo se hizo el 01-12-2026, con ejemplos reales de cada ciclo de **plan** y de **construcción**, y cómo encaja con lo visto en clase (temas 5.1 y 5.2).

## Con qué se hizo
- **Herramienta:** Claude Code, un agente de IA de Anthropic, usado desde su aplicación de escritorio.
- **Modelo:** Claude Sonnet 5.5, con esfuerzo alto, según consta en los registros de las sesiones de trabajo del 30-11 y del 01-12.
- **Uso:** interactivo. El agente trabajaba a la vista, paso a paso, y la persona aprobaba cada cambio importante y cada subida.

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

## 6. Cómo se gobierna el trabajo (el concepto)
Lo que se hizo aquí sigue un método que se puede resumir en cinco ideas:
1. **Plan escrito antes de ejecutar**, con el punto de partida comprobado.
2. **Cada decisión razonada:** se acepta (VA), se aparca (NEVERA) o se descarta (FUERA), con lo que gana y lo que cuesta.
3. **Una fase cada vez, con su prueba:** no se pasa a la siguiente con la anterior en rojo.
4. **El humano manda:** decide, aprueba cada subida y teclea las claves.
5. **Antes de decir «entregado» se comprueba en el destino**, y cada fallo encontrado se anota para no repetirlo.

## 7. Cómo encaja con lo visto en clase (temas 5.1 y 5.2)
| Lo que enseña la clase | En este ejercicio |
|---|---|
| **Pirámide de autonomía (5.2):** el agente es el nivel de más autonomía | Se usó un agente, de forma interactiva y no en segundo plano |
| **«La IA propone, el humano dispone» (5.2):** el trabajo del agente termina en una revisión humana | Cada subida a GitHub llevó el OK de la persona, y el envío en el campus lo hizo ella |
| **Soberanía técnica y director de orquesta (5.1 y 5.2)** | La persona fijó las reglas y el plan, y decidió en cada desvío (Render por Vercel, sin manejador de errores, qué se sube) |
| **Verificación crítica (5.1, punto 4):** la IA puede equivocarse y la persona valida | Banco de pruebas, newman contra la API publicada, clon limpio de GitHub; así se encontraron dos fallos propios |
| **Prompts con rol, contexto, tarea y formato (5.1)** | Se aplicaron en la documentación de CORS ([docs/CORS.md](CORS.md), sección 5), reconstruidos de lo pedido en la sesión |
| **Aprendizaje activo, método socrático y «lucha productiva» (5.1)** | **No se hizo así.** Aquí el agente escribió casi todo el código y la documentación |

Ese último punto es la diferencia más grande con lo que se enseña, y el tema 5.1 la nombra: la «ilusión de competencia», creer que se entiende algo porque la IA lo ha hecho. Lo siguiente es entender cada pieza (CORS, Swagger, JSDoc, la conexión con la base, la colección) para poder explicarla sin la IA.

## 8. Qué haría distinto la próxima vez
- Probar el despliegue real antes de dar por buena una simulación.
- Revisar el `.gitignore` al empezar, no al final.
- Si algo pide tarjeta, decidir la alternativa en el plan y no a mitad del trabajo.
- Añadir inicio de sesión con JWT: hecho en la versión 1.3.0 (apartado 11).

## 9. 02-12-2026: validaciones con express-validator (versión 1.2.0)
- **Con qué:** Claude Code con Claude Sonnet 5.5.
- **Qué se pedía:** validar con `express-validator` la práctica del 01-12 y, añadido en clase, `precio` y `categoria` solo en `servicios`. Fuente: tema `03-node.js/express_validator.md` del repositorio del curso; no hubo enunciado escrito.
- **Reparto:** la IA escribió el código, las pruebas, la colección y la documentación. La persona validó el plan, copió el `.env`, ejecutó el `ALTER` en pgAdmin y lanzó el Run en Postman.
- **Plan antes de ejecutar:** antes de escribir las reglas se midió qué dejaba pasar cada validador (por ejemplo, `trim().notEmpty()` admitía números y listas) y se decidió el arreglo de cada caso.
- **Lo que salió mal:** `precio: "1e-100000"` pasaba `isFloat()` y daba un error 500. Se arregló con `.toFloat()`: de 2 fallos en 231 casos a 0.
- **Comprobaciones:** 231 casos con Node en una base `scratch_` borrada al terminar, y Run de la colección en Postman, 253 de 253. Tras el cierre (apartado 10), 70 peticiones y 293 comprobaciones con Newman ([pruebas](PRUEBAS.md)).
- **Estado:** la 1.2.0 está en la rama `ejercicio-express-validator` y no está en producción; la API publicada sigue en la 1.1.0.

## 10. Cierre de la 1.2.0: cómo se ha trabajado

### Flujo
```mermaid
flowchart TD
  A[Tema express_validator.md del curso] --> B[Plan propuesto por la IA]
  B --> C{La persona valida o corrige}
  C --> D[La IA escribe reglas y comentarios]
  D --> E[Pruebas en base scratch_ que se borra al salir]
  E -->|falla| D
  E --> F[Colección ajustada y Run con Newman]
  F --> G[Mutación en una copia: los casos nuevos tienen que caer]
  G --> H[Documentos al día: README, Swagger, CHANGELOG, PRUEBAS]
  H --> I[La persona decide subir a la rama ejercicio-express-validator]
```

### Cocreación
La IA propuso las reglas y los casos de prueba y explicó el motivo de cada uno; la persona decidió el alcance, cortó lo que no pedía el tema y fijó dónde se sube. Ninguna decisión de las de abajo la tomó la IA sola: o la decidió la persona, o es una propuesta de la IA que la persona aceptó.

### Decisiones
| Decisión | Opciones | Elegida | Por qué | Fuente | Quién decide |
|---|---|---|---|---|---|
| `descripcion` al crear | opcional con «Sin descripción» por defecto / obligatoria | obligatoria, con `trim` y `notEmpty`; al editar opcional pero nunca vacía | es lo que hace el ejemplo de rutas del tema | `MATERIAL/fs_ft_octubre_26`, tema `03-node.js/express_validator.md`, ejemplo de rutas (hacia las líneas 190-230) | la persona |
| Largo máximo de `descripcion` | `isLength()` / contar caracteres como `nombre` | 1000, con la misma función que `nombre` | `isLength()` no cuenta algunos caracteres como los cuenta la base | `src/routes/serviciosRoutes.js` (comentario de `cabeEn`) | propuesta de la IA aceptada |
| Tipo de `precio` | solo `isFloat()` / exigir antes número o texto | número o texto, después `isFloat()` | `{"toString":0}` daba un 500 en HTML (comprobado); `false`, `null` y `true` ya daban 400 | prueba con la API en base `scratch_` | propuesta de la IA aceptada |
| `escape()` | aplicarlo / no aplicarlo | no | la API contesta JSON y no pinta HTML; el dato se guarda como se escribe; escapar corresponde a quien lo pinte | el tema lo lista entre los sanitizadores, pero su ejemplo de rutas no lo usa | la persona |
| Forma del 400 | `errors.array()` / `errors.mapped()` | `mapped()` | un solo error por campo y un objeto con clave por campo, cómodo para el front | `src/middlewares/validateInputs.js`; documentación oficial de express-validator, `validationResult` (https://express-validator.github.io/docs/api/validation-result; página no vuelta a abrir en este cierre) | propuesta de la IA aceptada |
| Dónde se sube | repositorio nuevo / rama nueva del de ayer | rama `ejercicio-express-validator` de `practica-api-postgresql` | mismo proyecto, se ve la diferencia, conserva el historial y no toca `ejercicio-ia-vercel` | — | la persona |
| Cómo se pasa la colección | aplicación Postman / Newman | Newman | se puede repetir sin manos y contra una base `scratch_` | — | la persona |

### Lo que hay que decir con honestidad
- Las páginas oficiales de express-validator se contrastaron **después** de escribir el código, no antes. La comparación curso frente a documentación oficial está en el informe de auditoría de esta sesión, fuera del repositorio.
- No se ha comprobado: el Run desde la aplicación Postman con la colección nueva (la captura 10 es histórica, de 253); la versión 1.2.0 desplegada en Vercel; el número de línea exacto del ejemplo del tema, que se cita por aproximación.
- Seguridad: se revisa en una auditoría aparte, en [SEGURIDAD.md](SEGURIDAD.md); aquí no se sacan conclusiones.


## 11. 03-12-2026: usuarios con JWT y rutas protegidas (versión 1.3.0)
- **Con qué:** Claude Code con Claude Sonnet 5.5.
- **Qué se pedía:** los cinco puntos de la práctica del tema 3.10 del curso.
- **Reparto:** la persona decidió el alcance (incluido el punto 5 y un repositorio nuevo), validó cada paso y lanzó la colección de usuarios (puntos 1 a 4) en Postman; por la noche pidió a la IA lanzar las dos colecciones finales desde la aplicación; la IA escribió el código, los comentarios, las colecciones, las pruebas y la documentación.
- **Orden:** tabla `users` → token y cookie → esqueleto de las cuatro rutas → registro → validaciones → login → `validarJWT` y renovación → `esAdminRole` y perfil → colección → rutas protegidas de productos.
- **Diseño antes de probar:** para el punto 5 se escribieron 17 salidas esperadas (quién entra, con qué y qué responde) antes de probarlas.
- **Lo que salió mal y se corrigió:** el 400 de validación devolvía la contraseña enviada; los límites de las reglas no coincidían con las columnas; Postman guardaba la cookie sola y una prueba «sin token» podía dar 200.
- **Revisión independiente:** un segundo agente, sin acceso a escribir, comparó el código y la documentación con el enunciado. Dio los cinco puntos por cumplidos y encontró frases desfasadas en README, CORS y este documento, que se corrigieron.
- **Comprobaciones:** Newman sobre una base local de usar y tirar y nueve protecciones rotas a propósito en una copia, las nueve detectadas ([pruebas](PRUEBAS.md), apartado 7).
- **No comprobado:** la versión 1.3.0 no está desplegada.
