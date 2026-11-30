// Rutas de servicios: qué verbo y qué camino llevan a cada controlador.
// En app.js se montan bajo /api/v1, así que "/servicios" es /api/v1/servicios.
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
router.put("/servicios/:id", updateServiceById);
router.delete("/servicios/:id", deleteServiceById);

export default router;
