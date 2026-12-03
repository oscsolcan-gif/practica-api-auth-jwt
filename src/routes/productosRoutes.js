/**
 * Rutas de productos, montadas también bajo /api/v1. Son las rutas protegidas de la práctica 3.10.
 * Como en servicios, cada ruta que recibe datos lleva sus reglas y, el último, validateInputs.
 *
 * | Verbo | Ruta (bajo /api/v1) | Controlador | Quién entra |
 * |---|---|---|---|
 * | GET | /productos | getAllProducts | cualquiera (ruta pública) |
 * | GET | /productos/:id | getProductById | cualquiera (ruta pública) |
 * | POST | /productos | createProduct | quien tenga un token válido |
 * | PUT | /productos/:id | updateProductById | quien tenga un token válido |
 * | DELETE | /productos/:id | deleteProductById | solo rol admin |
 *
 * El token llega en la cabecera "Authorization: Bearer <token>" o en la cookie "token".
 * El orden de cada lista es: quién eres (401), qué puedes (403), qué envías (400).
 * Así quien no puede entrar no recibe pistas sobre los datos.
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
import { validarJWT } from "../middlewares/validarJWT.js";
import { esAdminRole } from "../middlewares/esAdminRole.js";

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

// Rutas públicas (sin token)
router.get("/productos", getAllProducts);
router.get("/productos/:id", [reglaId, validateInputs], getProductById);

// Ruta protegida: cualquier usuario autenticado
router.post("/productos", [validarJWT, reglaNombre(), reglaDescripcion(), validateInputs], createProduct);
// PUT es el verbo de editar. Solo cambia los campos que se envían.
// El enunciado no lo nombra; se protege como el POST para que no se pueda editar sin identificarse.
router.put(
  "/productos/:id",
  [validarJWT, reglaId, reglaHayDatos, reglaNombre().optional(), reglaDescripcion().optional(), validateInputs],
  updateProductById
);

// Ruta protegida por rol: solo usuarios con rol admin.
// esAdminRole va siempre después de validarJWT, que es quien deja req.role.
router.delete("/productos/:id", [validarJWT, esAdminRole, reglaId, validateInputs], deleteProductById);

export default router;
