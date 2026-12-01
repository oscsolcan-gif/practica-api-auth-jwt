/**
 * Copia a public/api-docs/ los ficheros de la interfaz de Swagger.
 * Solo lo usa Vercel al construir: allí express.static() no sirve ficheros
 * y lo estático tiene que estar en la carpeta public/.
 * @module scripts/copiar-swagger-ui
 */
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// Se busca desde swagger-ui-express, que es quien trae swagger-ui-dist
const requerir = createRequire(import.meta.url);
const desdeLibreria = createRequire(requerir.resolve("swagger-ui-express"));
const origen = desdeLibreria("swagger-ui-dist/absolute-path")();
const carpeta = fileURLToPath(new URL("../public/api-docs/", import.meta.url));

// Los ficheros que pide la página que genera swagger-ui-express.
// swagger-ui-init.js no está: ese lo contesta la propia API.
const ficheros = [
  "swagger-ui.css",
  "swagger-ui-bundle.js",
  "swagger-ui-standalone-preset.js",
  "favicon-32x32.png",
  "favicon-16x16.png"
];

mkdirSync(carpeta, { recursive: true });
for (const fichero of ficheros) {
  copyFileSync(join(origen, fichero), join(carpeta, fichero));
}
console.log(`Interfaz de Swagger copiada en public/api-docs (${ficheros.length} ficheros)`);
