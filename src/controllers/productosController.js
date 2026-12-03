/**
 * Controlador de productos: misma estructura que el de servicios.
 * Se parecen a propósito: cada recurso se entiende y se cambia por separado.
 * Los datos llegan ya validados desde las rutas (express-validator y validateInputs).
 * Quién puede llamar a cada función se decide también en las rutas (validarJWT y
 * esAdminRole): aquí no se mira el token.
 * Las respuestas de error, que son iguales en los dos, están en utils.
 * @module controllers/productosController
 */
import { productoModel } from "../models/productoModel.js";
import { contestarNoExiste, contestarError } from "../utils/respuestas.js";

const RECURSO = "producto";

/**
 * GET /productos. Una lista vacía también es una respuesta correcta (200).
 * @param {Object} req - Petición de Express.
 * @param {Object} resp - Respuesta de Express.
 * @method getAllProducts
 * @async
 * @memberof module:controllers/productosController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const getAllProducts = async (req, resp) => {
  try {
    const data = await productoModel.getAllProducts();

    return resp.status(200).json({ ok: true, msg: "Recibiendo productos", data });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * GET /productos/:id
 * @param {Object} req - req.params.id es el producto que se busca.
 * @param {Object} resp
 * @method getProductById
 * @async
 * @memberof module:controllers/productosController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const getProductById = async (req, resp) => {
  try {
    const { id } = req.params;

    const producto = await productoModel.getProductById(id);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto encontrado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /productos. Ruta protegida: pide un token válido.
 * @param {Object} req - req.body lleva nombre y descripcion, los dos obligatorios.
 * @param {Object} resp
 * @method createProduct
 * @async
 * @memberof module:controllers/productosController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const createProduct = async (req, resp) => {
  try {
    // nombre ya llega sin espacios en los extremos: trim() de la ruta
    const { nombre, descripcion } = req.body;

    const producto = await productoModel.createProduct(nombre, descripcion);

    // 201: se ha creado un recurso nuevo
    return resp.status(201).json({ ok: true, msg: "Producto creado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * PUT /productos/:id. Solo cambia los campos que se envían. Pide un token válido.
 * @param {Object} req - req.params.id y, en req.body, nombre y/o descripcion.
 * @param {Object} resp
 * @method updateProductById
 * @async
 * @memberof module:controllers/productosController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const updateProductById = async (req, resp) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;

    const producto = await productoModel.updateProductById(id, nombre, descripcion);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto cambiado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * DELETE /productos/:id. Devuelve el producto que se ha borrado. Solo rol admin.
 * @param {Object} req
 * @param {Object} resp
 * @method deleteProductById
 * @async
 * @memberof module:controllers/productosController
 * @returns {Promise<Object>} La respuesta enviada.
 */
export const deleteProductById = async (req, resp) => {
  try {
    const { id } = req.params;

    const producto = await productoModel.deleteProductById(id);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto borrado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};
