/**
 * Rutas de autenticación (tema 3.10). En app.js se montan bajo /api/auth.
 * Las rutas reparten y validan (express-validator); la lógica está en el controlador.
 *
 * | Verbo | Ruta (bajo /api/auth) | Controlador | Quién entra |
 * |---|---|---|---|
 * | POST | /new | createUser | cualquiera |
 * | POST | / | loginUser | cualquiera |
 * | GET | /renew | renewToken | quien tenga un token válido |
 * | GET | /profile | getUserProfile | solo rol admin |
 *
 * @module routes/authRoutes
 */
import express from "express";
import { body } from "express-validator";
import { createUser, loginUser, renewToken, getUserProfile } from "../controllers/authController.js";
import { validateInputs } from "../middlewares/validateInputs.js";
import { validarJWT } from "../middlewares/validarJWT.js";
import { esAdminRole } from "../middlewares/esAdminRole.js";

const router = express.Router();

// Los mismos dos cuidados que en servicios: lo que no cabe o lleva \u0000 daría un error 500.
// Los máximos son los de las columnas de la tabla users (tablas.sql).
const sinCaracterNulo = (texto) => !texto.includes("\u0000");
const cabeEn = (maximo) => (texto) => [...texto].length <= maximo;

// isString().bail() va primero en los tres: con un número o una lista, lo que viene
// después (trim, bcrypt) fallaría o aceptaría lo que no debe.
const reglaName = body("name")
  .isString().withMessage("Escribe el nombre: tiene que ser un texto").bail()
  .trim()
  .notEmpty().withMessage("El nombre no puede estar vacío")
  .custom(cabeEn(100)).withMessage("El nombre admite hasta 100 letras")
  .custom(sinCaracterNulo).withMessage("El nombre tiene un carácter no permitido");

const reglaEmail = body("email")
  .isString().withMessage("Escribe el email: tiene que ser un texto").bail()
  .isEmail().withMessage("El email no es válido")
  .custom(cabeEn(150)).withMessage("El email admite hasta 150 letras");

// Sin trim(): los espacios también son parte de la contraseña
const reglaPassword = body("password")
  .isString().withMessage("Escribe la contraseña: tiene que ser un texto").bail()
  .isLength({ min: 6, max: 10 }).withMessage("La contraseña debe tener entre 6 y 10 caracteres");

router.post("/new", [reglaName, reglaEmail, reglaPassword, validateInputs], createUser);
router.post("/", [reglaEmail, reglaPassword, validateInputs], loginUser);
router.get("/renew", validarJWT, renewToken);
router.get("/profile", [validarJWT, esAdminRole], getUserProfile);

export default router;
