// Servidor: prepara Express, monta las rutas y se pone a escuchar.
// La conexión con la base no se abre aquí: pg la abre en la primera consulta.
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import serviciosRoutes from "./routes/serviciosRoutes.js";
import productosRoutes from "./routes/productosRoutes.js";

const app = express();
const port = process.env.PORT || 3000;

app.use(helmet());       // añade cabeceras de seguridad, por eso va antes de las rutas
app.use(express.json()); // sin esto, req.body no llega

app.use("/api/v1", serviciosRoutes);
app.use("/api/v1", productosRoutes);

// Manejador de errores: tiene 4 parámetros y va después de las rutas.
// Sin él, un Body con el JSON mal escrito devolvería una página con rutas internas del servidor.
app.use((error, req, resp, next) => {
  if (error.type === "entity.parse.failed") {
    return resp.status(400).json({ ok: false, msg: "El Body no es un JSON válido" });
  }
  // Otros fallos de la petición, por ejemplo un Body demasiado grande
  if (error.status >= 400 && error.status < 500) {
    return resp.status(error.status).json({ ok: false, msg: "Petición no válida" });
  }
  console.error(error);
  return resp.status(500).json({
    ok: false,
    msg: "Error de servidor, ponerse en contacto con el administrador"
  });
});

// En Express 5, si el puerto no se puede abrir, el error llega a esta función
app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Servidor a la escucha del puerto ${port}`);
});
