// Comprueba que Node llega a la base de datos:  node src/probar.js
import { pool } from "./config/db.js";

try {
  const resultado = await pool.query("SELECT NOW()");
  console.log("Conectado:", resultado.rows[0].now);
} catch (error) {
  console.error("Error al conectar:", error);
  process.exitCode = 1; // el programa termina avisando de que ha fallado
} finally {
  await pool.end(); // en un script se cierra el pool para que el programa pueda terminar
}
