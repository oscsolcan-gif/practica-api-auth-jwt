/**
 * Autenticación (tema 3.10): ¿quién eres?
 * @module middlewares/validarJWT
 */
import { verifyJWT } from "../utils/jwt.js";

/**
 * Busca el token en la cabecera "Authorization: Bearer <token>" y, si no viene,
 * en la cookie "token". Con la cabecera puesta, manda la cabecera.
 * Si el token es bueno deja uid, name y role en req y pasa al siguiente.
 * @param {Object} req
 * @param {Object} resp
 * @param {Function} next
 * @returns {Object|undefined} La respuesta 401 si falta el token o no es válido.
 * @method validarJWT
 * @memberof module:middlewares/validarJWT
 */
export const validarJWT = (req, resp, next) => {
  // 1 · Buscar el token: primero la cabecera, después la cookie
  const auth = req.header("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : req.cookies?.token;

  // 2 · Sin token no se sigue
  if (!token) {
    return resp.status(401).json({ ok: false, msg: "No hay token en la petición" });
  }

  // 3 · Comprobar la firma y la caducidad, y dejar quién es en req
  try {
    const { uid, name, role } = verifyJWT(token);
    req.uid = uid;
    req.name = name;
    req.role = role;
  } catch (error) {
    console.error("Token rechazado:", error.message); // el motivo, solo en la terminal
    return resp.status(401).json({ ok: false, msg: "Token no válido" });
  }

  // Fuera del try: un fallo de lo que venga después no es un "token no válido"
  next();
};
