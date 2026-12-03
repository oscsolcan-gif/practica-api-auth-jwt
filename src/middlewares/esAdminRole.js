/**
 * Autorización (tema 3.10): ¿qué puedes hacer?
 * @module middlewares/esAdminRole
 */

/**
 * Solo deja pasar al rol admin. Va siempre después de validarJWT, que es quien
 * deja req.role. 401 es "no sé quién eres"; 403 es "sé quién eres y no puedes".
 * @param {Object} req
 * @param {Object} resp
 * @param {Function} next
 * @returns {Object|undefined} La respuesta 403 si no es administrador.
 * @method esAdminRole
 * @memberof module:middlewares/esAdminRole
 */
export const esAdminRole = (req, resp, next) => {
  if (req.role !== "admin") {
    return resp.status(403).json({ ok: false, msg: "No tienes permisos de administrador" });
  }

  next();
};
