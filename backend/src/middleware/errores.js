// Middleware de manejo centralizado de errores.
// Cualquier error lanzado en una ruta (throw o next(err)) termina aquí,
// de modo que la API siempre responde JSON con un código HTTP coherente.

// Errores de negocio controlados: se crean con new ApiError(404, 'mensaje')
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Ruta no encontrada (404)
export function notFound(req, res, next) {
  next(new ApiError(404, `Recurso no encontrado: ${req.method} ${req.originalUrl}`));
}

// Manejador global de errores (500 si no se especifica otro estado)
export function errorHandler(err, req, res, next) {
  // Errores conocidos de MySQL se traducen a respuestas comprensibles
  if (err.code === 'ER_DUP_ENTRY') {
    err = new ApiError(409, 'Ya existe un registro con esos datos (duplicado).');
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    err = new ApiError(400, 'Uno de los datos relacionados no existe (llave foránea).');
  }
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_ACCESS_DENIED_ERROR') {
    err = new ApiError(503, 'No hay conexión con la base de datos. Verifica el servicio MySQL y el archivo .env');
  }
  const status = err.status || 500;
  if (status === 500) console.error('Error interno:', err);
  res.status(status).json({
    error: true,
    mensaje: err.message || 'Error interno del servidor',
  });
}
