export function notFound(_req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

export function errorHandler(error, _req, res, _next) {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' });
  }

  const status = error.status ?? 500;
  if (status >= 500) console.error(error);

  // Los mensajes de errores internos pueden revelar detalles de la base de datos.
  res.status(status).json({ error: status >= 500 ? 'Error interno del servidor' : error.message });
}
