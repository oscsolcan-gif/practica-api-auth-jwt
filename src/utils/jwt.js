/**
 * Todo lo del token (tema 3.10): crearlo, comprobarlo y guardarlo en una cookie.
 * La clave de firma sale de process.env.JWT_SECRET_KEY y no se escribe en el código.
 * @module utils/jwt
 */
import jwt from "jsonwebtoken";

// El token y la cookie duran lo mismo
const DOS_HORAS = 2 * 60 * 60; // en segundos

/**
 * Firma un token con los datos del usuario. El contenido se puede leer sin la
 * clave (solo está codificado), así que aquí nunca va la contraseña.
 * @param {Object} datos
 * @param {number} datos.uid - El id del usuario.
 * @param {string} datos.name
 * @param {string} datos.role
 * @returns {string} El token: cabecera.contenido.firma
 * @method generateJWT
 * @memberof module:utils/jwt
 * @throws Si falta JWT_SECRET_KEY.
 */
export const generateJWT = ({ uid, name, role }) =>
  jwt.sign({ uid, name, role }, process.env.JWT_SECRET_KEY, { expiresIn: DOS_HORAS });

/**
 * Comprueba la firma y la caducidad.
 * @param {string} token
 * @returns {Object} El contenido del token (uid, name, role, iat, exp).
 * @throws Si el token no es válido o ha caducado.
 * @method verifyJWT
 * @memberof module:utils/jwt
 */
// algorithms: solo se admite el algoritmo con el que se firma (HS256, el de jwt.sign por defecto)
export const verifyJWT = (token) =>
  jwt.verify(token, process.env.JWT_SECRET_KEY, { algorithms: ["HS256"] });

/**
 * Envía el token en una cookie llamada "token".
 * @param {Object} resp - Respuesta de Express.
 * @param {string} token
 * @method setTokenCookie
 * @memberof module:utils/jwt
 */
export const setTokenCookie = (resp, token) => {
  resp.cookie("token", token, {
    httpOnly: true, // el JavaScript de la página no puede leerla
    secure: process.env.NODE_ENV === "production", // publicado, solo viaja por HTTPS
    sameSite: "strict", // no se envía en peticiones que vienen de otros sitios
    maxAge: DOS_HORAS * 1000 // en milisegundos
  });
};
