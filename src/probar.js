/**
 * Comprueba que Node llega a la base de datos:  node src/probar.js
 * @module probar
 */
import { pool } from "./config/db.js";

try {
  const resultado = await pool.query("SELECT NOW()");
  console.log("Conectado:", resultado.rows[0].now);
} catch (error) {
  // Una línea con la causa: el objeto entero ocupa la pantalla y la esconde
  console.error("Error al conectar:", error.message || error.code, error.code ? "(código " + error.code + ")" : "");
  if (error.code === "28P01") console.error("La contraseña no es la de esta base.");
  process.exitCode = 1; // el programa termina avisando de que ha fallado
} finally {
  await pool.end(); // en un script se cierra el pool para que el programa pueda terminar
}
