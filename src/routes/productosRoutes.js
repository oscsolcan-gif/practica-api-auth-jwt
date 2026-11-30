// Rutas de productos, montadas también bajo /api/v1.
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
