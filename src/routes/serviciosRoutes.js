/**
 * Rutas de servicios: qué verbo y qué camino llevan a cada controlador.
 * En app.js se montan bajo /api/v1, así que "/servicios" es /api/v1/servicios.
 * Las rutas solo reparten: la lógica está en el controlador. Un fichero por recurso.
 *
 * | Verbo | Ruta (bajo /api/v1) | Controlador |
 * |---|---|---|
 * | GET | /servicios | getAllServices |
 * | GET | /servicios/:id | getServiceById |
 * | POST | /servicios | createService |
 * | PUT | /servicios/:id | updateServiceById |
 * | DELETE | /servicios/:id | deleteServiceById |
 *
 * @module routes/serviciosRoutes
 */
import express from "express";
import {
  getAllServices,
  getServiceById,
  createService,
  updateServiceById,
  deleteServiceById
} from "../controllers/serviciosController.js";

const router = express.Router();

router.get("/servicios", getAllServices);
router.get("/servicios/:id", getServiceById);
router.post("/servicios", createService);
// PUT es el verbo de editar. Solo cambia los campos que se envían.
router.put("/servicios/:id", updateServiceById);
router.delete("/servicios/:id", deleteServiceById);

export default router;
