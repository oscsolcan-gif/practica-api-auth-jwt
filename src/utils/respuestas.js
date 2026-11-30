// Respuestas de error que comparten los dos controladores.

const CODIGO_VALOR_REPETIDO = "23505"; // código de PostgreSQL cuando se incumple un UNIQUE

export const contestarIdNoValido = (resp) =>
  resp.status(400).json({ ok: false, msg: "El id no es válido" });

export const contestarNoExiste = (resp, recurso) =>
  resp.status(404).json({ ok: false, msg: `No existe el ${recurso}` });

/**
 * Respuesta para los catch. El detalle del error se ve solo en la terminal,
 * porque enseñarlo al cliente daría pistas sobre la base de datos.
 * @param {object} resp - Respuesta de Express.
 * @param {Error} error
 * @param {string} recurso - "servicio" o "producto", para el mensaje.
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
