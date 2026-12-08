/**
 * Rutas de servicios: qué verbo y qué camino llevan a cada controlador, y qué datos se admiten.
 * En app.js se montan bajo /api/v1, así que "/servicios" es /api/v1/servicios.
 * Las rutas reparten y validan (express-validator); la lógica está en el controlador.
 * Un fichero por recurso.
 * Cada ruta que recibe datos lleva un array con sus reglas y, el último, validateInputs: las reglas
 * apuntan los fallos y él contesta 400 antes de llegar al controlador.
 *
 * | Verbo | Ruta (bajo /api/v1) | Controlador |
 * |---|---|---|
 * | GET | /servicios | getAllServices |
 * | GET | /servicios/:id | getServiceById |
 * | POST | /servicios | createService |
 * | PUT | /servicios/:id | updateServiceById |
 * | POST | /servicios/:id/foto | updateServicePhotoById |
 * | DELETE | /servicios/:id | deleteServiceById |
 *
 * @module routes/serviciosRoutes
 */
import express from "express";
import { body, param } from "express-validator";
import {
  getAllServices,
  getServiceById,
  createService,
  updateServiceById,
  updateServicePhotoById,
  deleteServiceById
} from "../controllers/serviciosController.js";
import { validateInputs } from "../middlewares/validateInputs.js";
import { subirFoto } from "../middlewares/subirFoto.js";
import { validarJWT } from "../middlewares/validarJWT.js";
import { esAdminRole } from "../middlewares/esAdminRole.js";

const router = express.Router();

// El id es un entero de 1 a 2147483647, el más alto que admite un SERIAL.
// Con "abc" o con un número mayor, PostgreSQL daría un error 500.
const reglaId = param("id")
  .isInt({ min: 1, max: 2147483647, allow_leading_zeroes: false })
  .withMessage("El id no es válido");

// PostgreSQL no puede guardar el carácter nulo (\u0000) dentro de un texto
const sinCaracterNulo = (texto) => !texto.includes("\u0000");

// VARCHAR cuenta caracteres Unicode, igual que [...texto]. isLength() no cuenta algunos
// (el que acompaña a muchos emojis) y dejaría pasar textos que no caben: error 500.
const cabeEn = (maximo) => (texto) => [...texto].length <= maximo;

// En el cuerpo se usa body() y no check(): check() también mira la URL,
// y un cuerpo vacío con ?nombre=x pasaría.
// isString().bail() va antes de trim(): trim() convertiría 25 en "25" y se colaría.
// optional() solo salta el campo que no se envía: un null sí se comprueba y falla.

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

// Solo número o texto: isFloat() mira cada elemento de una lista (dejaría pasar [5] y []),
// y con un objeto como {"toString":0} la validación falla por dentro y sale un error 500.
// El máximo es lo que cabe en NUMERIC(10,2). Con más de dos decimales, la base redondea.
// toFloat() entrega un número: con el texto "1e-100000", que isFloat() admite, la base daría un error 500.
const reglaPrecio = body("precio")
  .optional()
  .custom((valor) => typeof valor === "number" || typeof valor === "string")
  .withMessage("El precio tiene que ser un número").bail()
  .isFloat({ min: 0, max: 99999999.99 }).withMessage("El precio tiene que ser un número entre 0 y 99999999.99")
  .toFloat();

const reglaCategoria = body("categoria")
  .optional()
  .isString().withMessage("La categoría tiene que ser un texto").bail()
  .trim()
  .notEmpty().withMessage("La categoría no puede estar vacía")
  .custom(cabeEn(50)).withMessage("La categoría admite hasta 50 letras")
  .custom(sinCaracterNulo).withMessage("La categoría tiene un carácter no permitido");

// Al editar todo es opcional, pero tiene que llegar al menos un campo.
// body() sin nombre mira el cuerpo entero; su error sale en errors[""].
const CAMPOS = ["nombre", "descripcion", "precio", "categoria"];
const reglaHayDatos = body()
  .custom((cuerpo) => CAMPOS.some((campo) => cuerpo?.[campo] !== undefined))
  .withMessage("No hay nada que cambiar: envía nombre, descripcion, precio o categoria");

// Rutas públicas (sin token): consultar
router.get("/servicios", getAllServices);
router.get("/servicios/:id", [reglaId, validateInputs], getServiceById);
// Rutas protegidas: cualquier usuario con sesión (tema 3.10), igual que en productos
router.post(
  "/servicios",
  [validarJWT, reglaNombre(), reglaDescripcion(), reglaPrecio, reglaCategoria, validateInputs],
  createService
);
// PUT es el verbo de editar. Solo cambia los campos que se envían.
router.put(
  "/servicios/:id",
  [validarJWT, reglaId, reglaHayDatos, reglaNombre().optional(), reglaDescripcion().optional(), reglaPrecio, reglaCategoria, validateInputs],
  updateServiceById
);
// Subir la foto pide token. El orden importa: sin token o con un id malo, Multer ni lee el archivo
router.post("/servicios/:id/foto", [validarJWT, reglaId, validateInputs, subirFoto], updateServicePhotoById);
// Ruta protegida por rol: solo admin
router.delete("/servicios/:id", [validarJWT, esAdminRole, reglaId, validateInputs], deleteServiceById);

export default router;
