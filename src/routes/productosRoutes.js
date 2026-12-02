/**
 * Rutas de productos, montadas también bajo /api/v1.
 * Como en servicios, cada ruta que recibe datos lleva sus reglas y, el último, validateInputs.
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
import { body, param } from "express-validator";
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProductById,
  deleteProductById
} from "../controllers/productosController.js";
import { validateInputs } from "../middlewares/validateInputs.js";

const router = express.Router();

// Las reglas siguen la misma forma que las de servicios, donde está explicado el porqué.
// Productos no tiene precio ni categoría.

// El id es un entero de 1 a 2147483647, el más alto que admite un SERIAL
const reglaId = param("id")
  .isInt({ min: 1, max: 2147483647, allow_leading_zeroes: false })
  .withMessage("El id no es válido");

// PostgreSQL no puede guardar el carácter nulo (\u0000) dentro de un texto
const sinCaracterNulo = (texto) => !texto.includes("\u0000");

// Cuenta caracteres igual que VARCHAR
const cabeEn = (maximo) => (texto) => [...texto].length <= maximo;

// Es una función porque al crear el nombre es obligatorio y al editar se le añade optional()
const reglaNombre = () => body("nombre")
  .isString().withMessage("Escribe el nombre: tiene que ser un texto").bail()
  .trim()
  .notEmpty().withMessage("El nombre no puede estar vacío")
  .custom(cabeEn(150)).withMessage("El nombre admite hasta 150 letras")
  .custom(sinCaracterNulo).withMessage("El nombre tiene un carácter no permitido");

// Como el nombre: obligatoria al crear y, al editar, opcional pero nunca vacía
const reglaDescripcion = () => body("descripcion")
  .isString().withMessage("Escribe la descripción: tiene que ser un texto").bail()
  .trim()
  .notEmpty().withMessage("La descripción no puede estar vacía")
  .custom(cabeEn(1000)).withMessage("La descripción admite hasta 1000 letras")
  .custom(sinCaracterNulo).withMessage("La descripción tiene un carácter no permitido");

// Al editar tiene que llegar al menos un campo; este error sale en errors[""]
const CAMPOS = ["nombre", "descripcion"];
const reglaHayDatos = body()
  .custom((cuerpo) => CAMPOS.some((campo) => cuerpo?.[campo] !== undefined))
  .withMessage("No hay nada que cambiar: envía nombre o descripcion");

router.get("/productos", getAllProducts);
router.get("/productos/:id", [reglaId, validateInputs], getProductById);
router.post("/productos", [reglaNombre(), reglaDescripcion(), validateInputs], createProduct);
// PUT es el verbo de editar. Solo cambia los campos que se envían.
router.put(
  "/productos/:id",
  [reglaId, reglaHayDatos, reglaNombre().optional(), reglaDescripcion().optional(), validateInputs],
  updateProductById
);
router.delete("/productos/:id", [reglaId, validateInputs], deleteProductById);

export default router;
