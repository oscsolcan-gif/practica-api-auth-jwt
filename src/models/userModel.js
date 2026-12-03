/**
 * Modelo de usuarios: un método por cada consulta.
 * No sabe nada de req ni de resp. Los nombres son los que se usan en clase.
 * @module models/userModel
 */
import { pool } from "../config/db.js";
import { usersQueries } from "../bbdd/consultas.js";

/**
 * Operaciones sobre la tabla users.
 * @namespace userModel
 */
export const userModel = {
  /**
   * Busca un usuario por su email. Es para el login: trae el hash de la
   * contraseña, así que esta fila no se envía nunca al cliente.
   * @param {string} email
   * @returns {Promise<Object|null>} El usuario, o null si no existe.
   * @method findUserByEmail
   * @async
   * @memberof module:models/userModel.userModel
   * @throws Si la consulta falla.
   */
  async findUserByEmail(email) {
    const { rows } = await pool.query(usersQueries.findUserByEmail, [email]);
    return rows[0] || null;
  },

  /**
   * Busca un usuario por su id, sin la contraseña.
   * @param {number} id
   * @returns {Promise<Object|null>} El usuario, o null si no existe.
   * @method findUserById
   * @async
   * @memberof module:models/userModel.userModel
   * @throws Si la consulta falla.
   */
  async findUserById(id) {
    const { rows } = await pool.query(usersQueries.findUserById, [id]);
    return rows[0] || null;
  },

  /**
   * Crea un usuario. La contraseña llega ya cifrada (hash) desde el controlador.
   * El role no se toma de req.body: cualquiera podría registrarse como admin.
   * @param {Object} datos
   * @param {string} datos.name
   * @param {string} datos.email
   * @param {string} datos.password - Hash, nunca la contraseña en claro.
   * @param {string} [datos.role] - "user" si no se indica.
   * @returns {Promise<Object>} El usuario creado, sin la contraseña.
   * @method createNewUser
   * @async
   * @memberof module:models/userModel.userModel
   * @throws Si la consulta falla; con un email repetido, error.code 23505.
   */
  async createNewUser({ name, email, password, role = "user" }) {
    const { rows } = await pool.query(usersQueries.createNewUser, [name, email, password, role]);
    return rows[0];
  }
};
