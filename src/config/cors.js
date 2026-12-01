/**
 * Configuración de CORS.
 * El navegador no deja que una web de otro origen (protocolo, dominio y puerto)
 * lea las respuestas de la API si la API no lo autoriza con estas cabeceras.
 * CORS no protege el acceso: Postman o curl pueden llamar igual.
 * @module config/cors
 */
import "dotenv/config";

/**
 * Convierte la variable CORS_ORIGIN en la lista de orígenes permitidos.
 * Admite varios separados por comas y escritos sin barra final.
 * @param {string} [valor] - Contenido de CORS_ORIGIN.
 * @returns {string|string[]} Lista de orígenes, o "*" (todos) si no hay valor.
 */
export const leerOrigenes = (valor) =>
  valor ? valor.split(",").map((origen) => origen.trim()) : "*";

/**
 * Opciones que recibe el middleware cors.
 * @type {{origin: (string|string[])}}
 */
export const opcionesCors = { origin: leerOrigenes(process.env.CORS_ORIGIN) };
