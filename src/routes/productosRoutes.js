/**
 * Rutas de productos, montadas también bajo /api/v1.
 *
 * | Verbo | Ruta (bajo /api/v1) | Controlador |
 * |---|---|---|
 * | GET | /productos | getAllProducts |
 * | GET | /productos/:id | getProductById |
 * | POST | /productos | createProduct |
 * | PUT | /productos/:id | updateProductById |
 * | DELETE | /productos/:id | deleteProductById |
 *
 * @module routes/productosRoutes
 */
import express from "express";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProductById,
  deleteProductById
} from "../controllers/productosController.js";

const router = express.Router();

router.get("/productos", getAllProducts);
router.get("/productos/:id", getProductById);
router.post("/productos", createProduct);
// PUT es el verbo de editar. Solo cambia los campos que se envían.
router.put("/productos/:id", updateProductById);
router.delete("/productos/:id", deleteProductById);

export default router;
