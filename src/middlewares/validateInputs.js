/**
 * Recoge los errores de express-validator. Las reglas están en las rutas y no
 * paran la petición solas: solo apuntan los fallos en req. Por eso este
 * middleware va el último, justo antes del controlador.
 * @module middlewares/validateInputs
 */
import { validationResult } from "express-validator";

/**
 * Si alguna regla ha fallado responde 400 y el controlador no se ejecuta.
 * errors.mapped() devuelve un objeto con el nombre de cada campo y su primer error.
 * Cada error trae también el valor enviado (value): el de la contraseña se quita.
 * @param {Object} req - Petición de Express, con los fallos apuntados.
 * @param {Object} resp - Respuesta de Express.
 * @param {Function} next - Pasa al controlador.
 * @returns {Object|undefined} La respuesta 400 si hay errores.
 * @method validateInputs
 * @memberof module:middlewares/validateInputs
 */
export const validateInputs = (req, resp, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const errores = errors.mapped();
    // La contraseña no se devuelve nunca, tampoco cuando está mal escrita
    if (errores.password) delete errores.password.value;

    return resp.status(400).json({ ok: false, errors: errores });
  }

  next();
};
