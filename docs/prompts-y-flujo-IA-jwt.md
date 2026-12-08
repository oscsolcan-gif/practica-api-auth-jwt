# Prompts y flujo de trabajo con la IA

**Usuarios con JWT y rutas protegidas: práctica del tema 3.10 (versión 1.3.1)**

Trabajo del 03-12-2026, subida el 04-12 y corregida el 09-12 · Código: [practica-api-auth-jwt](https://github.com/oscsolcan-gif/practica-api-auth-jwt), rama `main` · Probado en local, sin desplegar.

## Herramienta

Claude Code (aplicación de escritorio) con el modelo Claude Sonnet 5.5. En la pirámide de autonomía del tema 5.2 es un **agente**; aquí trabajé conversando con él, no en segundo plano.

## Flujo de trabajo

1. **Encargo.** Pegué el apartado «Práctica» del tema 3.10 y pedí un plan antes de construir.
2. **Plan.** La IA propuso nombres, respuestas de cada ruta y orden de los pasos; yo decidí.
3. **Construcción.** La IA escribió primero los puntos 1 a 4 y después el 5, con sus comentarios JSDoc, Swagger y colecciones.
4. **Verificación crítica** (5.1). Pruebas y revisión contra el enunciado; lo que fallaba se corregía y se volvía a probar (conversación iterativa).
5. **Decisión humana** (5.2: «la IA propone, el humano dispone»). Decidí qué se hacía y qué se subía.

## Prompts representativos

Fragmentos literales de mis mensajes, sin corregir; [...] marca lo recortado. La última columna valora el mensaje completo con R-C-T-F: rol, contexto, tarea y formato (tema 5.1).

| Para qué | Lo que escribí | R-C-T-F |
|---|---|---|
| Planificar sobre el enunciado | *[...] planificar la tarea que tenemos que hacer para esta tarde [...] exactamente esto: [apartado «Práctica» del tema 3.10, pegado] [...] proponme el plan [...]* | R no · C sí · T sí · F parte |
| Ceñirse al curso | *[...] con el metodo de comentario que nos ha enseñado en el curso [...]* | R no · C parte · T sí · F parte |
| Comprobar y documentar | *[...] comprobar que está todo realizado comprobar con newman y completar todo lo que pide la practica [...] despues comprueba que este documentada como se indica en la documentacion del curso [...]* | R no · C sí · T sí · F parte |

## Qué se comprobó

- Versión 1.3.0. Newman, dos colecciones: 117 y 295 comprobaciones, 0 fallos.
- Nueve protecciones rotas a propósito: las pruebas detectaron las nueve.
- Aplicación Postman: puntos 1 a 4, lanzado por mí, 71 de 71. Colecciones finales, 117 de 117 y 295 de 295, lanzadas por la IA a petición mía.
- `npm audit` sin vulnerabilidades (03-12) y el `.env` fuera del repositorio.
- Corregido: el error 400 de validación devolvía la contraseña enviada; los límites de las reglas no coincidían con las columnas de la tabla; Postman guardaba la cookie y una prueba «sin token» podía dar 200.
- Corrección 1.3.1: crear y editar servicios pide token y borrar, el rol `admin`. Comprobación: Newman, 152 y 295 comprobaciones, 0 fallos; al quitar una a una esas protecciones, las pruebas lo detectaron.
- Límite: no hay límite de intentos de login.

## Quién hizo qué

La IA escribió el código, las pruebas, las colecciones y la documentación. Yo planteé el encargo, tomé las decisiones, creé el repositorio, lancé el Run de los puntos 1 a 4, pedí los finales y decidí qué subir.

## Qué mejoro en la próxima

Casi nunca di un rol a la IA y el formato quedó a medias. Ayudó pegar el enunciado literal. Lo primero a mejorar son el rol y el formato, y decir en cada encargo cómo se va a comprobar.
