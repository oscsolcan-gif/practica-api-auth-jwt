/**
 * Prueba los dos modelos sin Express:  node src/probar-modelo.js
 * Crea una fila en cada tabla y la borra al final, así las tablas quedan como estaban.
 * @module probar-modelo
 */
import { pool } from "./config/db.js";
import { servicioModel } from "./models/servicioModel.js";
import { productoModel } from "./models/productoModel.js";

// Cambia en cada ejecución porque el nombre no se puede repetir (UNIQUE)
const nombre = "Prueba " + Date.now();

const probarServicios = async () => {
  // Servicios lleva además precio y categoría
  const creado = await servicioModel.createService(nombre, undefined, 12.5, "Web");
  console.log("createService:", creado);

  // finally: la fila de prueba se borra aunque falle alguna consulta
  try {
    console.log("getAllServices:", await servicioModel.getAllServices());
    console.log("getServicesByName:", await servicioModel.getServicesByName(nombre));
    console.log("getServiceById:", await servicioModel.getServiceById(creado.id));
    // Cambia la descripción y pone el precio a 0; nombre y categoría se conservan
    console.log("updateServiceById:", await servicioModel.updateServiceById(creado.id, undefined, "Cambiada", 0));
  } finally {
    console.log("deleteServiceById:", await servicioModel.deleteServiceById(creado.id));
  }
};

const probarProductos = async () => {
  const creado = await productoModel.createProduct(nombre);
  console.log("createProduct:", creado);

  try {
    console.log("getAllProducts:", await productoModel.getAllProducts());
    console.log("getProductsByName:", await productoModel.getProductsByName(nombre));
    console.log("getProductById:", await productoModel.getProductById(creado.id));
    console.log("updateProductById:", await productoModel.updateProductById(creado.id, undefined, "Cambiada"));
  } finally {
    console.log("deleteProductById:", await productoModel.deleteProductById(creado.id));
  }
};

try {
  await probarServicios();
  await probarProductos();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
