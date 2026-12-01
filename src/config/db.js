/**
 * Conexión con PostgreSQL usando pg (tema 3.7.b).
 * Los datos salen del entorno, así el mismo código sirve en local y publicado
 * con la base en Supabase. Sin variables, se usan los datos locales.
 * @module config/db
 */
import "dotenv/config"; // lee el fichero .env antes de usar process.env
import { readFileSync } from "node:fs";
import { Pool } from "pg";

const host = process.env.PGHOST || "127.0.0.1"; // en vez de "localhost", que a veces falla por IPv6
const esLocal = ["127.0.0.1", "localhost", "::1"].includes(host);

// Fuera del equipo la conexión va cifrada y comprobando el certificado del servidor.
// Si falta el certificado, la API no arranca: es mejor que conectar sin protección.
if (!esLocal && !process.env.PGSSL_CA) {
  throw new Error("Falta PGSSL_CA: una base fuera del equipo necesita el certificado raíz");
}

const ssl = esLocal ? false : { ca: readFileSync(process.env.PGSSL_CA, "utf8") };

/**
 * Pool de conexiones. Pool y no Client porque una API recibe varias peticiones
 * a la vez y el Pool reutiliza las conexiones en lugar de abrir una cada vez.
 * @type {Object}
 */
export const pool = new Pool({
  host,
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD, // solo en .env o en el alojamiento, nunca en Git
  database: process.env.PGDATABASE || "api_node_pg",
  ssl
});

// Si falla una conexión que está en reposo, se avisa en la terminal y el servidor no se cae
pool.on("error", (error) => {
  // Solo el mensaje: el error completo arrastra los datos internos de la conexión
  console.error("Error en el pool:", error.message);
});
