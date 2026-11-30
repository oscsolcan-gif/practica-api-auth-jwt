// Modelo de productos: igual que el de servicios, sobre la tabla productos.
// Va en su propio fichero para cambiar productos sin tocar servicios.
import { pool } from "../config/db.js";
import { productosQueries } from "../bbdd/consultas.js";

export const productoModel = {
  /**
   * Trae todos los productos.
   * @returns {Promise<object[]>} Lista de productos (vacía si no hay ninguno).
   */
  async getAllProducts() {
    const { rows } = await pool.query(productosQueries.getAllProducts);
    return rows;
  },

  /**
   * Busca productos por su nombre exacto.
   * @param {string} nombre
   * @returns {Promise<object[]>} Los que se llamen así (lista vacía si ninguno).
   */
  async getProductsByName(nombre) {
    const { rows } = await pool.query(productosQueries.getProductsByName, [nombre]);
    return rows;
  },

  /**
   * Busca un producto por su id.
   * @param {string} id
   * @returns {Promise<object|null>} El producto, o null si no existe.
   */
  async getProductById(id) {
    const { rows } = await pool.query(productosQueries.getProductById, [id]);
    return rows[0] || null;
  },

  /**
   * Crea un producto.
   * @param {string} nombre
   * @param {string} [descripcion]
   * @returns {Promise<object>} El producto creado, ya con su id.
   */
  async createProduct(nombre, descripcion) {
    const { rows } = await pool.query(productosQueries.createProduct, [nombre, descripcion]);
    return rows[0];
  },

  /**
   * Cambia un producto. Lo que no se envía se queda como estaba.
   * @param {string} id
   * @param {string} [nombre]
   * @param {string} [descripcion]
   * @returns {Promise<object|null>} El producto cambiado, o null si no existe.
   */
  async updateProductById(id, nombre, descripcion) {
    const { rows } = await pool.query(productosQueries.updateProductById, [nombre, descripcion, id]);
    return rows[0] || null;
  },

  /**
   * Borra un producto.
   * @param {string} id
   * @returns {Promise<object|null>} El producto borrado, o null si no existía.
   */
  async deleteProductById(id) {
    const { rows } = await pool.query(productosQueries.deleteProductById, [id]);
    return rows[0] || null;
  }
};
