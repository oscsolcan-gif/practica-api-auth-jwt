/**
 * Controlador de autenticación (tema 3.10): alta, entrada, renovación y perfil.
 * Los datos llegan ya validados (rutas y validateInputs) y, en las rutas privadas,
 * validarJWT ya ha dejado uid, name y role en req.
 * El modelo llama "id" a lo que el token y las respuestas llaman "uid".
 * @module controllers/authController
 */
import bcrypt from "bcryptjs";
import { userModel } from "../models/userModel.js";
import { generateJWT, setTokenCookie } from "../utils/jwt.js";
import { contestarNoExiste, contestarError } from "../utils/respuestas.js";

const RECURSO = "usuario";
const CODIGO_VALOR_REPETIDO = "23505"; // código de PostgreSQL cuando se incumple un UNIQUE

// Un alta con un correo que ya existe es un 400, como pide la práctica
const contestarEmailRepetido = (resp) =>
  resp.status(400).json({ ok: false, msg: "Ya existe un usuario con ese email" });

/**
 * POST /api/auth/new. Guarda la contraseña cifrada y entrega el token.
 * El role no se lee de req.body: cualquiera podría registrarse como admin.
 * @param {Object} req - req.body lleva name, email y password.
 * @param {Object} resp
 * @method createUser
 * @async
 * @memberof module:controllers/authController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const createUser = async (req, resp) => {
  try {
    // 1 · Recoger: solo estos tres campos, uno a uno
    const { name, email, password } = req.body;

    // 2 · Comprobar: si el correo ya está, se corta aquí
    const existe = await userModel.findUserByEmail(email);
    if (existe) return contestarEmailRepetido(resp);

    // 3 · Transformar. El hash no se puede deshacer; el 10 es lo que cuesta calcularlo
    const hash = bcrypt.hashSync(password, 10);
    // 4 · Guardar
    const usuario = await userModel.createNewUser({ name, email, password: hash });

    // 5 · Responder: el token va en la cookie y en el JSON
    const token = generateJWT({ uid: usuario.id, name: usuario.name, role: usuario.role });
    setTokenCookie(resp, token);

    return resp.status(201).json({ ok: true, msg: "usuario registrado", token });
  } catch (error) {
    // Dos altas a la vez pasan las dos la comprobación de arriba: la segunda la para el UNIQUE
    if (error.code === CODIGO_VALOR_REPETIDO) return contestarEmailRepetido(resp);

    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /api/auth. Comprueba el correo y la contraseña y entrega un token.
 * La práctica pide decir cuál de las dos cosas falla; eso permite saber si un
 * correo está registrado. Se hace como pide el enunciado.
 * @param {Object} req - req.body lleva email y password.
 * @param {Object} resp
 * @method loginUser
 * @async
 * @memberof module:controllers/authController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const loginUser = async (req, resp) => {
  try {
    // 1 · Recoger
    const { email, password } = req.body;

    // 2 · ¿Existe ese correo?
    const usuario = await userModel.findUserByEmail(email);
    if (!usuario) {
      return resp.status(400).json({ ok: false, msg: "No hay usuario con ese email" });
    }

    // 3 · ¿La contraseña es la suya? usuario.password es el hash guardado
    const passwordOk = bcrypt.compareSync(password, usuario.password);
    if (!passwordOk) {
      return resp.status(400).json({ ok: false, msg: "La contraseña no es válida" });
    }

    // 4 · Token nuevo, en la cookie y en el JSON
    const token = generateJWT({ uid: usuario.id, name: usuario.name, role: usuario.role });
    setTokenCookie(resp, token);

    // 5 · Responder. Se elige campo a campo: "usuario" lleva el hash y no puede salir entero
    const user = { name: usuario.name, email, uid: usuario.id, role: usuario.role };

    return resp.status(200).json({ ok: true, msg: "login de usuario", user, token });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * GET /api/auth/renew. Entrega un token nuevo, con otras dos horas, a quien ya
 * tiene uno válido. Los datos salen del token anterior, no de la base: un cambio
 * de rol no se nota hasta volver a entrar.
 * @param {Object} req - validarJWT ha dejado uid, name y role.
 * @param {Object} resp
 * @method renewToken
 * @async
 * @memberof module:controllers/authController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const renewToken = async (req, resp) => {
  try {
    const { uid, name, role } = req;

    const token = generateJWT({ uid, name, role });

    return resp.status(200).json({ ok: true, msg: "renew del token", user: { uid, name, role }, token });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * GET /api/auth/profile. Solo llega aquí un administrador. La práctica no dice
 * qué devolver: se envían sus datos leídos de la base, sin la contraseña.
 * @param {Object} req - validarJWT ha dejado uid.
 * @param {Object} resp
 * @method getUserProfile
 * @async
 * @memberof module:controllers/authController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const getUserProfile = async (req, resp) => {
  try {
    const usuario = await userModel.findUserById(req.uid);
    // El token sigue valiendo aunque la fila se haya borrado después
    if (!usuario) return contestarNoExiste(resp, RECURSO);

    const { id: uid, name, email, role } = usuario;

    return resp.status(200).json({ ok: true, msg: "perfil de usuario", user: { uid, name, email, role } });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};
