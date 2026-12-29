function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, _next) {
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ success: false, message: 'A record with this unique value already exists.' });
  }
  if (err && err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ success: false, message: 'Referenced record does not exist.' });
  }
  if (err && err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  const status = err.statusCode || err.status || 500;
  if (status >= 500) {
    console.error('[RouteVibe API Error]', err.message || err);
  }
  return res.status(status).json({
    success: false,
    message: status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error. Please try again.'
      : err.message || 'An unexpected error occurred.',
  });
}

module.exports = { notFoundHandler, errorHandler };
