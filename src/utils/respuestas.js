/**
 * Respuestas de error que comparten los dos controladores.
 * @module utils/respuestas
 */

const CODIGO_VALOR_REPETIDO = "23505"; // código de PostgreSQL cuando se incumple un UNIQUE

/**
 * Responde 400 cuando el id de la URL no es un entero positivo.
 * @param {Object} resp - Respuesta de Express.
 * @returns {Object} La respuesta enviada.
 */
export const contestarIdNoValido = (resp) =>
  resp.status(400).json({ ok: false, msg: "El id no es válido" });

/**
 * Responde 404 cuando no hay ninguna fila con ese id.
 * @param {Object} resp - Respuesta de Express.
 * @param {string} recurso - "servicio" o "producto".
 * @returns {Object} La respuesta enviada.
 */
export const contestarNoExiste = (resp, recurso) =>
  resp.status(404).json({ ok: false, msg: `No existe el ${recurso}` });

/**
 * Respuesta para los catch. El detalle del error se ve solo en la terminal,
 * porque enseñarlo al cliente daría pistas sobre la base de datos.
 * @param {Object} resp - Respuesta de Express.
 * @param {Object} error - El error capturado; pg pone su código en `code`.
 * @param {string} recurso - "servicio" o "producto", para el mensaje.
 * @returns {Object} La respuesta enviada: 409 si el nombre se repite y 500 en el resto.
 */
export const contestarError = (resp, error, recurso) => {
  console.error(error);

  if (error.code === CODIGO_VALOR_REPETIDO) {
    return resp.status(409).json({ ok: false, msg: `El ${recurso} ya existe` });
  }

  return resp.status(500).json({
    ok: false,
    msg: "Error de servidor, ponerse en contacto con el administrador"
  });
};
