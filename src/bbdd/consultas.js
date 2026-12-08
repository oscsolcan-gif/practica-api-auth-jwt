/**
 * Consultas SQL de la API.
 * Los valores nunca se pegan dentro del texto: se escriben $1, $2... y se pasan
 * aparte en un array. Así se evita la inyección SQL (tema 3.7.b, apartado 1.5).
 * Van juntas en este fichero para leerlas y cambiarlas en un solo sitio.
 * ORDER BY id: la lista sale siempre en el mismo orden.
 * @module bbdd/consultas
 */

/**
 * Consultas de la tabla servicios.
 * @type {Object<string, string>}
 */
export const serviciosQueries = {
  getAllServices: `SELECT *
                   FROM servicios
                   ORDER BY id`,
  getServicesByName: `SELECT *
                      FROM servicios
                      WHERE nombre = $1`,
  getServiceById: `SELECT *
                   FROM servicios
                   WHERE id = $1`,
  // RETURNING * devuelve la fila afectada sin tener que hacer otra consulta
  // ::numeric: sin él, PostgreSQL toma $3 como entero (por el 0) y 12.5 da error
  createService: `INSERT INTO servicios (nombre, descripcion, precio, categoria)
                  VALUES ($1, COALESCE($2, 'Sin descripción'),
                          COALESCE($3::numeric, 0), COALESCE($4, 'Sin categoría'))
                  RETURNING *`,
  // COALESCE: el dato que no se envía llega como NULL y se conserva el que había.
  // Un precio 0 no es NULL, así que se guarda
  updateServiceById: `UPDATE servicios
                      SET nombre = COALESCE($1, nombre),
                          descripcion = COALESCE($2, descripcion),
                          precio = COALESCE($3::numeric, precio),
                          categoria = COALESCE($4, categoria)
                      WHERE id = $5
                      RETURNING *`,
  updateServicePhotoById: `UPDATE servicios
                           SET foto_url = $1,
                               foto_id = $2
                           WHERE id = $3
                           RETURNING *`,
  deleteServiceById: `DELETE FROM servicios
                      WHERE id = $1
                      RETURNING *`
};

/**
 * Consultas de la tabla users.
 * Solo findUserByEmail trae la contraseña (el hash): la necesita el login.
 * @type {Object<string, string>}
 */
export const usersQueries = {
  findUserByEmail: `SELECT *
                    FROM users
                    WHERE email = $1`,
  findUserById: `SELECT id, name, email, role
                 FROM users
                 WHERE id = $1`,
  createNewUser: `INSERT INTO users (name, email, password, role)
                  VALUES ($1, $2, $3, $4)
                  RETURNING id, name, email, role`
};

/**
 * Consultas de la tabla productos.
 * @type {Object<string, string>}
 */
export const productosQueries = {
  getAllProducts: `SELECT *
                   FROM productos
                   ORDER BY id`,
  getProductsByName: `SELECT *
                      FROM productos
                      WHERE nombre = $1`,
  getProductById: `SELECT *
                   FROM productos
                   WHERE id = $1`,
  createProduct: `INSERT INTO productos (nombre, descripcion)
                  VALUES ($1, COALESCE($2, 'Sin descripción'))
                  RETURNING *`,
  updateProductById: `UPDATE productos
                      SET nombre = COALESCE($1, nombre),
                          descripcion = COALESCE($2, descripcion)
                      WHERE id = $3
                      RETURNING *`,
  deleteProductById: `DELETE FROM productos
                      WHERE id = $1
                      RETURNING *`
};
