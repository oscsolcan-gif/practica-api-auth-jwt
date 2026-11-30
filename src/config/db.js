// Conexión local con PostgreSQL usando pg (tema 3.7.b, opción A)
import "dotenv/config"; // lee el fichero .env antes de usar process.env
import { Pool } from "pg";

// Solo la contraseña va en .env: el resto son datos locales que no son secretos
//
// Usamos Pool y no Client porque una API recibe varias peticiones a la vez
// y el Pool reutiliza las conexiones en lugar de abrir una nueva cada vez
export const pool = new Pool({
  user: "postgres",
  password: process.env.PGPASSWORD, // va en .env para que no se suba a GitHub
  host: "127.0.0.1",                // en vez de "localhost", que a veces falla por IPv6
  port: 5432,
  database: "api_node_pg"
});

// Si falla una conexión que está en reposo, se avisa en la terminal y el servidor no se cae
pool.on("error", (error) => {
  console.error("Error en el pool:", error);
});
