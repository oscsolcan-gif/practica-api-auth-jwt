/**
 * Configuración de Cloudinary, el servicio donde se guardan las fotos (tema 3.15).
 * Las credenciales salen de la variable CLOUDINARY_URL: están en .env, nunca en el código.
 * @module config/cloudinary
 */
import "dotenv/config"; // lee el fichero .env antes de usar process.env
import { v2 as cloudinary } from "cloudinary";

// El SDK lee CLOUDINARY_URL por su cuenta. secure: las direcciones salen con https.
cloudinary.config({ secure: true });

export default cloudinary;
