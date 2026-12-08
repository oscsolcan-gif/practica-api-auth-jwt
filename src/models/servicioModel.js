/**
 * Modelo de servicios: un método por cada consulta.
 * No sabe nada de req ni de resp, así el SQL no se mezcla con Express.
 * rows[0] || null: así el controlador sabe que el id no existe y contesta 404.
 * @module models/servicioModel
 */
import { pool } from "../config/db.js";
import { serviciosQueries } from "../bbdd/consultas.js";

/**
 * Operaciones sobre la tabla servicios.
 * @namespace servicioModel
 */
export const servicioModel = {
  /**
   * Trae todos los servicios.
   * @returns {Promise<Object[]>} Lista de servicios (vacía si no hay ninguno).
   */
  async getAllServices() {
    const { rows } = await pool.query(serviciosQueries.getAllServices);
    return rows;
  },

  /**
   * Busca servicios por su nombre exacto.
   * @param {string} nombre
   * @returns {Promise<Object[]>} Los que se llamen así (lista vacía si ninguno).
   */
  async getServicesByName(nombre) {
    const { rows } = await pool.query(serviciosQueries.getServicesByName, [nombre]);
    return rows;
  },

  /**
   * Busca un servicio por su id.
   * @param {string} id
   * @returns {Promise<Object|null>} El servicio, o null si no existe.
   */
  async getServiceById(id) {
    const { rows } = await pool.query(serviciosQueries.getServiceById, [id]);
    return rows[0] || null;
  },

  /**
   * Crea un servicio.
   * @param {string} nombre
   * @param {string} [descripcion] - Sin ella, la base pone "Sin descripción" (la API la exige al crear).
   * @param {number} [precio] - Sin él, 0.
   * @param {string} [categoria] - Sin ella, "Sin categoría".
   * @returns {Promise<Object>} El servicio creado, ya con su id. El precio llega
   * como texto ("12.50"): así entrega pg las columnas NUMERIC.
   */
  async createService(nombre, descripcion, precio, categoria) {
    const { rows } = await pool.query(serviciosQueries.createService, [nombre, descripcion, precio, categoria]);
    return rows[0];
  },

  /**
   * Cambia un servicio. Lo que no se envía se queda como estaba.
   * @param {string} id
   * @param {string} [nombre]
   * @param {string} [descripcion]
   * @param {number} [precio] - El 0 también se guarda.
   * @param {string} [categoria]
   * @returns {Promise<Object|null>} El servicio cambiado, o null si no existe.
   */
  async updateServiceById(id, nombre, descripcion, precio, categoria) {
    const { rows } = await pool.query(serviciosQueries.updateServiceById, [nombre, descripcion, precio, categoria, id]);
    return rows[0] || null;
  },

  /**
   * Guarda dónde está la foto de un servicio. El archivo no se guarda en la base.
   * @param {string} id
   * @param {string} fotoUrl - La dirección https que devuelve Cloudinary.
   * @param {string} fotoId - El public_id, necesario para poder borrarla.
   * @returns {Promise<Object|null>} El servicio cambiado, o null si no existe.
   */
  async updateServicePhotoById(id, fotoUrl, fotoId) {
    const { rows } = await pool.query(serviciosQueries.updateServicePhotoById, [fotoUrl, fotoId, id]);
    return rows[0] || null;
  },

  /**
   * Borra un servicio.
   * @param {string} id
   * @returns {Promise<Object|null>} El servicio borrado, o null si no existía.
   */
  async deleteServiceById(id) {
    const { rows } = await pool.query(serviciosQueries.deleteServiceById, [id]);
    return rows[0] || null;
  }
};
