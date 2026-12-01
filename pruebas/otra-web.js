// "Otra web" para ver CORS en el navegador:  npm run otra-web  y abrir http://localhost:5500
// Sale de un origen distinto al de la API (otro puerto), así que el navegador solo
// le deja leer la respuesta si la API lo autoriza con sus cabeceras CORS.
import { createServer } from "node:http";

const pagina = `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<title>Otra web</title>
<h1>Otra web (otro origen)</h1>
<p><label>Ruta de la API <input id="ruta" size="70" value="http://localhost:3000/api/v1/servicios"></label></p>
<button id="pedir">Pedir los datos</button>
<pre id="resultado" aria-live="polite"></pre>
<script>
  const resultado = document.getElementById("resultado");
  document.getElementById("pedir").addEventListener("click", async () => {
    resultado.textContent = "Pidiendo...";
    try {
      const respuesta = await fetch(document.getElementById("ruta").value);
      resultado.textContent = "Permitido (" + respuesta.status + "): " + await respuesta.text();
    } catch (error) {
      resultado.textContent = "El navegador no deja leer la respuesta (CORS) o la API no contesta: " + error.message;
    }
  });
</script>`;

createServer((req, resp) => {
  resp.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  resp.end(pagina);
}).listen(5500, "127.0.0.1", () => console.log("Otra web en http://localhost:5500"));
