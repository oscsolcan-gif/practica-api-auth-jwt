/**
 * Las dos operaciones con Cloudinary: subir una imagen y borrarla.
 * Los controladores no conocen el SDK: si cambia el servicio, solo cambia este fichero.
 * @module utils/imagenes
 */
import cloudinary from "../config/cloudinary.js";

const OPCIONES = {
  folder: "servicios",
  resource_type: "image",
  // Cloudinary mira el contenido del archivo: no se fía del tipo que declara quien lo envía
  allowed_formats: ["jpg", "png", "webp"],
  // Se guarda ya reducida: como mucho 1200 px de lado y con calidad automática
  transformation: [{ width: 1200, height: 1200, crop: "limit", quality: "auto" }]
};

/**
 * Sube una imagen que está en memoria, sin escribirla en el disco.
 * upload_stream funciona con una función de aviso; la promesa permite usar await.
 * @param {Buffer} buffer - El contenido del archivo (req.file.buffer).
 * @returns {Promise<Object>} Datos de la imagen; interesan secure_url y public_id.
 */
export const subirImagen = (buffer) =>
  new Promise((resolve, reject) => {
    const envio = cloudinary.uploader.upload_stream(OPCIONES, (error, resultado) =>
      error ? reject(error) : resolve(resultado)
    );
    envio.end(buffer);
  });

/**
 * Borra una imagen que ya no se usa. Si falla, se avisa en la terminal y no se
 * interrumpe la petición: lo que pidió el cliente ya está hecho.
 * @param {string} [publicId] - El public_id; sin él no hace nada.
 * @returns {Promise<void>}
 */
export const borrarImagen = async (publicId) => {
  if (!publicId) return;

  try {
    // invalidate: además de borrarla, se quita de las copias en caché (CDN)
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (error) {
    console.error("No se ha podido borrar la imagen", publicId, error.message);
  }
};
