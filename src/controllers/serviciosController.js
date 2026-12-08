/**
 * Controlador de servicios: lee la petición, llama al modelo y contesta. Aquí no hay SQL.
 * Los datos llegan ya validados: las reglas están en las rutas (express-validator)
 * y, si alguno está mal, validateInputs contesta 400 y aquí no se entra.
 * En cada función se descartan primero los casos de error y al final va el caso correcto.
 * @module controllers/serviciosController
 */
import { servicioModel } from "../models/servicioModel.js";
import { contestarNoExiste, contestarError } from "../utils/respuestas.js";
import { subirImagen, borrarImagen } from "../utils/imagenes.js";

// Se usa en los mensajes de error que comparten los dos controladores
const RECURSO = "servicio";

// Cloudinary contesta 400 cuando el contenido no es una imagen admitida. Cualquier otro
// fallo (sin conexión, credenciales) es un 502: ha fallado el servicio externo.
const contestarFalloSubida = (resp, error) => {
  console.error("Cloudinary:", error.message); // el detalle, solo en la terminal

  if (error.http_code === 400) {
    return resp.status(400).json({ ok: false, msg: "El archivo no es una imagen JPG, PNG o WEBP" });
  }

  return resp.status(502).json({ ok: false, msg: "No se ha podido subir la foto, inténtalo más tarde" });
};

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

    const servicio = await servicioModel.getServiceById(id);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Servicio encontrado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /servicios
 * @param {Object} req - req.body lleva nombre y descripcion (obligatorios) y,
 * opcionales, precio y categoria.
 * @param {Object} resp
 */
export const createService = async (req, resp) => {
  try {
    // nombre, descripcion y categoria ya llegan sin espacios en los extremos: trim() de la ruta
    const { nombre, descripcion, precio, categoria } = req.body;

    const servicio = await servicioModel.createService(nombre, descripcion, precio, categoria);

    // 201: se ha creado un recurso nuevo
    return resp.status(201).json({ ok: true, msg: "Servicio creado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * PUT /servicios/:id. Solo cambia los campos que se envían.
 * @param {Object} req - req.params.id y, en req.body, uno o varios de nombre,
 * descripcion, precio y categoria.
 * @param {Object} resp
 */
export const updateServiceById = async (req, resp) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, categoria } = req.body;

    const servicio = await servicioModel.updateServiceById(id, nombre, descripcion, precio, categoria);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    return resp.status(200).json({ ok: true, msg: "Servicio cambiado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};

/**
 * POST /servicios/:id/foto. Sube la foto a Cloudinary y guarda en la base su dirección.
 * El orden importa: primero se comprueba todo y solo al final se sube. Si falla el
 * guardado, la imagen recién subida se borra para que no quede suelta.
 * @param {Object} req - req.params.id es el servicio y req.file, la foto que deja Multer.
 * @param {Object} resp
 */
export const updateServicePhotoById = async (req, resp) => {
  // Sin req.file: no se ha enviado, o subirFoto lo ha descartado por su tipo
  if (!req.file) return resp.status(400).json({ ok: false, msg: "Falta la foto: un JPG, PNG o WEBP" });

  let imagen;
  try {
    const { id } = req.params;

    const anterior = await servicioModel.getServiceById(id);
    if (!anterior) return contestarNoExiste(resp, RECURSO);

    try {
      imagen = await subirImagen(req.file.buffer);
    } catch (error) {
      return contestarFalloSubida(resp, error);
    }

    const servicio = await servicioModel.updateServicePhotoById(id, imagen.secure_url, imagen.public_id);
    // Se ha podido borrar el servicio mientras se subía la foto
    if (!servicio) {
      await borrarImagen(imagen.public_id);
      return contestarNoExiste(resp, RECURSO);
    }

    await borrarImagen(anterior.foto_id); // la foto que se ha sustituido, si la había

    return resp.status(201).json({ ok: true, msg: "Foto subida", servicio });
  } catch (error) {
    await borrarImagen(imagen?.public_id);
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

    const servicio = await servicioModel.deleteServiceById(id);
    if (!servicio) return contestarNoExiste(resp, RECURSO);

    await borrarImagen(servicio.foto_id); // su foto en Cloudinary, si tenía

    return resp.status(200).json({ ok: true, msg: "Servicio borrado", servicio });
  } catch (error) {
    return contestarError(resp, error, RECURSO);
  }
};
