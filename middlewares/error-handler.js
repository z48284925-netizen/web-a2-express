export function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  if (status >= 500) {
    console.error(err.stack);
  }

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(status).json({
      error: status === 404 ? 'NotFound' : status === 400 ? 'BadRequest' : status === 409 ? 'Conflict' : 'InternalServerError',
      message: status >= 500 ? 'Internal server error' : err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if ((status === 400 || status === 409) && err.details && req.method === 'POST') {
    const isEdit = /^\/items\/[^/]+$/.test(req.path);
    return res.status(status).render('items/form', {
      title: isEdit ? 'Edit Item' : 'Create Item',
      action: isEdit ? `/items/${req.params.id}` : '/items',
      item: req.body,
      errors: err.details,
      errorMessage: err.message,
      isEdit,
    });
  }

  res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    message: status >= 500 ? 'Something went wrong on the server.' : err.message,
    details: err.details || null,
  });
}