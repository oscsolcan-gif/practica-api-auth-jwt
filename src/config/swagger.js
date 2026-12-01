/**
 * Entrega los ficheros de la interfaz de Swagger (estilos, programas e iconos).
 * swagger-ui-express los sirve con express.static(), que en Vercel no funciona,
 * así que se envían uno a uno y solo los de esta lista.
 * @module config/swagger
 */
import { createRequire } from "node:module";
import { Router } from "express";

// Se busca desde swagger-ui-express, que es quien trae swagger-ui-dist
const requerir = createRequire(import.meta.url);
const desdeLibreria = createRequire(requerir.resolve("swagger-ui-express"));
const carpeta = desdeLibreria("swagger-ui-dist/absolute-path")();

// swagger-ui-init.js no está: ese lo genera swagger-ui-express
const ficheros = [
  "swagger-ui.css",
  "swagger-ui-bundle.js",
  "swagger-ui-standalone-preset.js",
  "favicon-32x32.png",
  "favicon-16x16.png"
];

/**
 * Rutas de los ficheros de la interfaz. Lo que no esté en la lista sigue adelante.
 * @type {Object}
 */
export const ficherosSwagger = Router();

for (const fichero of ficheros) {
  ficherosSwagger.get(`/${fichero}`, (req, resp) => resp.sendFile(fichero, { root: carpeta }));
}
