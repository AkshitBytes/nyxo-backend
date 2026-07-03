function errorHandler(err, req, res, next) {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    error: err.name || 'server_error',
    message: err.message || 'Something went wrong'
  });
}

export default errorHandler;