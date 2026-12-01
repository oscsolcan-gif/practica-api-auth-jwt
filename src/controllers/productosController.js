/**
 * Controlador de productos: misma estructura que el de servicios.
 * Se parecen a propósito: cada recurso se entiende y se cambia por separado.
 * Lo que es igual (validaciones y respuestas de error) está en utils.
 * @module controllers/productosController
 */
import { productoModel } from "../models/productoModel.js";
import { esIdValido, esNombreValido, esDescripcionValida } from "../utils/validaciones.js";
import { contestarIdNoValido, contestarNoExiste, contestarError } from "../utils/respuestas.js";

const RECURSO = "producto";

/**
 * GET /productos. Una lista vacía también es una respuesta correcta (200).
 * @param {Object} req - Petición de Express.
 * @param {Object} resp - Respuesta de Express.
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
 */
export const getProductById = async (req, resp) => {
  try {
    const { id } = req.params;
    if (!esIdValido(id)) return contestarIdNoValido(resp);

    const producto = await productoModel.getProductById(id);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto encontrado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /productos
 * @param {Object} req - req.body lleva nombre (obligatorio) y descripcion (opcional).
 * @param {Object} resp
 */
export const createProduct = async (req, resp) => {
  try {
    // Si la petición llega sin Body, req.body es undefined: se usa un objeto vacío
    const { nombre, descripcion } = req.body ?? {};

    if (!esNombreValido(nombre) || !esDescripcionValida(descripcion)) {
      return resp.status(400).json({
        ok: false,
        msg: "Revisa los datos: nombre (obligatorio, hasta 150 letras) y descripcion (texto)"
      });
    }

    const producto = await productoModel.createProduct(nombre.trim(), descripcion);

    // 201: se ha creado un recurso nuevo
    return resp.status(201).json({ ok: true, msg: "Producto creado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * PUT /productos/:id. Solo cambia los campos que se envían.
 * @param {Object} req - req.params.id y, en req.body, nombre y/o descripcion.
 * @param {Object} resp
 */
export const updateProductById = async (req, resp) => {
  try {
    const { id } = req.params;
    if (!esIdValido(id)) return contestarIdNoValido(resp);

    const { nombre, descripcion } = req.body ?? {};

    if (nombre === undefined && descripcion === undefined) {
      return resp.status(400).json({
        ok: false,
        msg: "No hay nada que cambiar: envía nombre o descripcion"
      });
    }

    // El nombre solo se comprueba si se ha enviado
    if ((nombre !== undefined && !esNombreValido(nombre)) || !esDescripcionValida(descripcion)) {
      return resp.status(400).json({
        ok: false,
        msg: "Revisa los datos: nombre (hasta 150 letras, no vacío) y descripcion (texto)"
      });
    }

    const producto = await productoModel.updateProductById(id, nombre?.trim(), descripcion);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto cambiado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * DELETE /productos/:id. Devuelve el producto que se ha borrado.
 * @param {Object} req
 * @param {Object} resp
 */
export const deleteProductById = async (req, resp) => {
  try {
    const { id } = req.params;
    if (!esIdValido(id)) return contestarIdNoValido(resp);

    const producto = await productoModel.deleteProductById(id);
    if (!producto) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Producto borrado", producto });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};
