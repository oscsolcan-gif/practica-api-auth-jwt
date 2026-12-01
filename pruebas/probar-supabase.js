// Prueba la base de Supabase desde el equipo:  npm run probar:supabase
// Los datos de conexión (sin secretos) están en .env.supabase. La contraseña se
// pide aquí, solo se ven asteriscos y no se guarda en ningún fichero.
import { spawnSync } from "node:child_process";

/**
 * Pregunta un dato secreto: por cada letra escrita o pegada enseña un asterisco.
 * @param {string} pregunta
 * @returns {Promise<string>} Lo escrito, sin espacios al principio ni al final.
 */
const preguntarEnSecreto = (pregunta) =>
  new Promise((resolve) => {
    const entrada = process.stdin;
    let texto = "";
    process.stdout.write(pregunta);
    if (entrada.isTTY) entrada.setRawMode(true); // la terminal deja de repetir lo que llega
    entrada.setEncoding("utf8");

    const terminar = () => {
      entrada.removeListener("data", leer);
      if (entrada.isTTY) entrada.setRawMode(false);
      entrada.destroy(); // sin esto el programa se queda esperando más texto
      process.stdout.write("\n");
      resolve(texto.trim());
    };

    const leer = (trozo) => {
      // Algunas terminales envuelven lo pegado en marcas invisibles: se quitan
      // las marcas (y las flechas) y se conserva el texto
      const limpio = trozo.replace(/\u001b(\[[0-9;?]*[ -/]*[@-~]|O.)?/g, "");
      for (const letra of limpio) {
        if (letra === "\r" || letra === "\n") return terminar();
        if (letra === "\u0003") process.exit(130); // Ctrl+C
        if (letra === "\u0016") {
          // Ctrl+V ha llegado como tecla: la terminal no ha pegado nada
          process.stdout.write("\nPara pegar, haz clic derecho en la terminal.\n" + pregunta + "*".repeat(texto.length));
        } else if (letra === "\u007f" || letra === "\b") {
          if (texto) process.stdout.write("\b \b");
          texto = texto.slice(0, -1);
        } else if (letra >= " ") {
          texto += letra;
          process.stdout.write("*");
        }
      }
    };

    entrada.on("data", leer);
  });

const clave =
  process.env.PGPASSWORD ||
  (await preguntarEnSecreto("Pega la contraseña de la base de Supabase (salen asteriscos) y pulsa Intro: "));

if (!clave) {
  console.error("No se ha escrito ninguna contraseña. No se ha intentado conectar.");
  process.exit(1);
}

// La contraseña viaja solo en la memoria de estos procesos
const env = { ...process.env, PGPASSWORD: clave };

const conexion = spawnSync(process.execPath, ["src/probar.js"], { env, stdio: ["ignore", "inherit", "inherit"] });
if (conexion.status !== 0) process.exit(1);

// Crea una fila en cada tabla, la lee, la cambia y la borra: comprueba tablas y permisos
const tablas = spawnSync(process.execPath, ["src/probar-modelo.js"], { env, stdio: ["ignore", "ignore", "inherit"] });
if (tablas.status !== 0) process.exit(1);
console.log("Tablas correctas: crear, leer, cambiar y borrar en servicios y productos");
