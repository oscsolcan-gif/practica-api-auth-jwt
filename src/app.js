/**
 * Servidor: prepara Express, publica la documentación, monta las rutas y escucha.
 * La conexión con la base no se abre aquí: pg la abre en la primera consulta.
 * Los middlewares se ejecutan en el orden en el que se escriben.
 * @module app
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { opcionesCors } from "./config/cors.js";
import { ficherosSwagger } from "./config/swagger.js";
import serviciosRoutes from "./routes/serviciosRoutes.js";
import productosRoutes from "./routes/productosRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();
const port = process.env.PORT || 3000;

// Todavía no se usa un manejador de errores propio (indicación del curso).
// Un fallo al leer la petición, como un JSON mal escrito, lo contesta Express.
// En modo "production" contesta solo el nombre del error y deja el detalle en la terminal;
// en modo desarrollo enviaría al cliente las rutas internas del servidor.
app.set("env", process.env.NODE_ENV || "production");

// La especificación de la API está en docs/swagger.json, con el resto de la documentación
const documentacion = JSON.parse(
  readFileSync(new URL("../docs/swagger.json", import.meta.url), "utf8")
);

app.use(helmet());             // añade cabeceras de seguridad, por eso va antes de las rutas
app.use(cors(opcionesCors));   // antes de las rutas, para que sus cabeceras salgan también en los errores
app.use(express.json());       // sin esto, req.body no llega
app.use(cookieParser());       // sin esto, req.cookies no existe (tema 3.13)

// Documentación con Swagger (tema 3.15)
// La página pide sus ficheros con rutas relativas: sin la barra final no los encontraría
app.use("/api-docs", (req, resp, next) => {
  if (req.originalUrl === "/api-docs") return resp.redirect(301, "/api-docs/");
  next();
});
app.use("/api-docs", ficherosSwagger);   // antes que swagger-ui-express, ver config/swagger.js
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(documentacion));
// Quien abre la dirección principal llega a la documentación
app.get("/", (req, resp) => resp.redirect("/api-docs/"));

app.use("/api/v1", serviciosRoutes);
app.use("/api/v1", productosRoutes);
app.use("/api/auth", authRoutes);   // usuarios y token (tema 3.10)

// En Express 5, si el puerto no se puede abrir, el error llega a esta función
app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor a la escucha del puerto ${port}`);
});
