# Prompts y flujo de trabajo con la IA

**Validaciones con express-validator; precio y categoría en servicios (versión 1.2.0)**

Trabajo del 02-12-2026 · Código: [rama ejercicio-express-validator](https://github.com/oscsolcan-gif/practica-api-postgresql/tree/ejercicio-express-validator), commit `0409730` · Probado en local, sin desplegar.

## Herramienta

Claude Code (aplicación de escritorio) con el modelo Claude Sonnet 5.5. En la pirámide de autonomía del tema 5.2 es un **agente**; aquí trabajé conversando con él, no en segundo plano.

## Flujo de trabajo

1. **Encargo.** Di el contexto: qué se pedía, el tema del curso en que se basa y el añadido dicho en clase.
2. **Plan.** La IA propuso los pasos antes de tocar código y yo lo validé.
3. **Construcción.** La IA escribió el código, las pruebas y la documentación.
4. **Verificación crítica** (5.1). Pruebas y revisión contra el tema; lo que fallaba se corregía y se volvía a probar (conversación iterativa).
5. **Decisión humana** (5.2: «la IA propone, el humano dispone»). Decidí el alcance, los criterios y qué se subía.

## Prompts representativos

Fragmentos literales de mis mensajes, sin corregir; [...] marca lo recortado. La última columna valora el mensaje completo con R-C-T-F: rol, contexto, tarea y formato (tema 5.1).

| Para qué | Lo que escribí | R-C-T-F |
|---|---|---|
| Dar contexto | *la practica de hoy es aplicar las validaciones sobre el ejercicio de ayer con el express validator. [...]* | R no · C sí · T sí · F parte |
| Cambiar el alcance | *hay un añadido hay que meter precio y categoria a la tabla de servicios [...]* | R no · C parte · T sí · F parte |
| Revisar contra el temario | *[...] ya hemos validado como han pedido hoy? [...] hemos tocado todos y cada uno de los que se enumeran? [...] tener en cuenta la diferencia entre errors.array() y errors.mapped() [...]* | R no · C sí · T sí · F parte |

## Qué se comprobó

- 231 casos con Node en una base de pruebas: 2 fallos, corregidos.
- Newman con la colección final: 70 peticiones, 293 comprobaciones, 0 fallos. Con el código roto a propósito: 33 fallos, así que las pruebas detectan el error.
- Run en la aplicación Postman, lanzado por mí: 253 de 253, con la colección anterior a los últimos cambios.
- Columnas nuevas: ejecuté el `ALTER` en pgAdmin y se comprobaron las columnas en la base.
- `npm audit` sin vulnerabilidades y ningún `.env` subido (02-12).
- Corregido además: dos valores de `precio` y algunos emojis provocaban un error 500.
- Pendiente de comprobar: el Run en la aplicación Postman con la colección final. La API no tiene login.

## Quién hizo qué

La IA escribió el código, las pruebas, la colección y la documentación. Yo planteé el encargo, validé el plan, ejecuté el `ALTER`, lancé el Run y decidí qué subir.

## Qué mejoro en la próxima

No di un rol a la IA y el formato quedó a medias. Es lo primero a mejorar, junto con decir de entrada cómo se va a comprobar.
