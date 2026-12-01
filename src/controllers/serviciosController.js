/**
 * Controlador de servicios: lee la petición, comprueba los datos,
 * llama al modelo y contesta. Aquí no hay SQL.
 * En cada función se descartan primero los casos de error y al final va el caso correcto.
 * @module controllers/serviciosController
 */
import { servicioModel } from "../models/servicioModel.js";
import { esIdValido, esNombreValido, esDescripcionValida } from "../utils/validaciones.js";
import { contestarIdNoValido, contestarNoExiste, contestarError } from "../utils/respuestas.js";

// Se usa en los mensajes de error que comparten los dos controladores
const RECURSO = "servicio";

/**
 * GET /servicios. Una lista vacía también es una respuesta correcta (200).
 * @param {Object} req - Petición de Express.
 * @param {Object} resp - Respuesta de Express.
 */
export const getAllServices = async (req, resp) => {
  try {
    const data = await servicioModel.getAllServices();

    return resp.status(200).json({ ok: true, msg: "Recibiendo servicios", data });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * GET /servicios/:id
 * @param {Object} req - req.params.id es el servicio que se busca.
 * @param {Object} resp
 */
export const getServiceById = async (req, resp) => {
  try {
    const { id } = req.params;
    if (!esIdValido(id)) return contestarIdNoValido(resp);

    const servicio = await servicioModel.getServiceById(id);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Servicio encontrado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /servicios
 * @param {Object} req - req.body lleva nombre (obligatorio) y descripcion (opcional).
 * @param {Object} resp
 */
export const createService = async (req, resp) => {
  try {
    // Si la petición llega sin Body, req.body es undefined: se usa un objeto vacío
    const { nombre, descripcion } = req.body ?? {};

    if (!esNombreValido(nombre) || !esDescripcionValida(descripcion)) {
      return resp.status(400).json({
        ok: false,
        msg: "Revisa los datos: nombre (obligatorio, hasta 150 letras) y descripcion (texto)"
      });
    }

    const servicio = await servicioModel.createService(nombre.trim(), descripcion);

    // 201: se ha creado un recurso nuevo
    return resp.status(201).json({ ok: true, msg: "Servicio creado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * PUT /servicios/:id. Solo cambia los campos que se envían.
 * @param {Object} req - req.params.id y, en req.body, nombre y/o descripcion.
 * @param {Object} resp
 */
export const updateServiceById = async (req, resp) => {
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

    const servicio = await servicioModel.updateServiceById(id, nombre?.trim(), descripcion);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Servicio cambiado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * DELETE /servicios/:id. Devuelve el servicio que se ha borrado.
 * @param {Object} req
 * @param {Object} resp
 */
export const deleteServiceById = async (req, resp) => {
  try {
    const { id } = req.params;
    if (!esIdValido(id)) return contestarIdNoValido(resp);

    const servicio = await servicioModel.deleteServiceById(id);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Servicio borrado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};
