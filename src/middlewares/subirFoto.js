/**
 * Subida de archivos con Multer (tema 3.15).
 * memoryStorage: el archivo no se escribe en el disco, queda en req.file.buffer.
 * Como está en memoria, se limita lo que entra: un archivo, hasta 4 MB y ningún campo de texto.
 * Los errores de Multer se recogen aquí, como indica su documentación ("Error handling"),
 * para contestar 413 o 400 en lugar de un 500.
 * @module middlewares/subirFoto
 */
import multer from "multer";

// Lista cerrada en vez de "image/": así no entra, por ejemplo, un SVG, que puede llevar código.
// El tipo lo declara quien envía: el contenido real se comprueba al subir la imagen.
const TIPOS = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fields: 0 },
  // cb(null, false) descarta el archivo sin dar error: req.file queda vacío y se contesta 400
  fileFilter: (req, file, cb) => cb(null, TIPOS.includes(file.mimetype))
});

// Recoge un solo archivo, el que llega en el campo "foto" de un form-data
const recogerFoto = upload.single("foto");

// Qué se contesta cuando Multer no puede aceptar la petición
const contestarFallo = (resp, error) => {
  if (error.code === "LIMIT_FILE_SIZE") {
    return resp.status(413).json({ ok: false, msg: "La foto no puede pesar más de 4 MB" });
  }

  return resp.status(400).json({ ok: false, msg: 'Envía un solo archivo en el campo "foto"' });
};

/**
 * Ejecuta Multer y, si falla, contesta y no pasa al controlador.
 * @param {Object} req
 * @param {Object} resp
 * @param {Function} next
 * @method subirFoto
 * @memberof module:middlewares/subirFoto
 */
export const subirFoto = (req, resp, next) =>
  recogerFoto(req, resp, (error) => (error ? contestarFallo(resp, error) : next()));
