/**
 * Comprobaciones que usan los dos controladores: se escriben una sola vez.
 * @module utils/validaciones
 */

const LONGITUD_MAXIMA_NOMBRE = 150; // lo que admite VARCHAR(150)
const ID_MAXIMO = 2147483647;       // el número más alto que admite un SERIAL

/**
 * Un id válido es un número entero positivo. Si se enviara "abc" a PostgreSQL
 * daría un error 500, cuando el fallo es de quien hace la petición.
 * @param {string} id - Llega de la URL, siempre como texto.
 * @returns {boolean}
 */
export const esIdValido = (id) => /^[1-9]\d*$/.test(id) && Number(id) <= ID_MAXIMO;

// PostgreSQL no puede guardar el carácter nulo (\u0000) dentro de un texto
const esTexto = (valor) => typeof valor === "string" && !valor.includes("\u0000");

/**
 * El nombre es un texto, no puede estar vacío y tiene que caber en la columna.
 * @param {*} nombre
 * @returns {boolean}
 */
export const esNombreValido = (nombre) =>
  esTexto(nombre) &&
  nombre.trim() !== "" &&
  nombre.trim().length <= LONGITUD_MAXIMA_NOMBRE;

/**
 * La descripción es opcional, pero si llega tiene que ser un texto.
 * @param {*} descripcion
 * @returns {boolean}
 */
export const esDescripcionValida = (descripcion) =>
  descripcion === undefined || esTexto(descripcion);
