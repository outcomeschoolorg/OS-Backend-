export const notFound = (req, res) => {
  res.status(404).json({ message: 'Route not found' });
};

export const errorHandler = (err, req, res, next) => {
  const badInput = ['CastError', 'ValidationError', 'MulterError'].includes(err.name);
  const status = err.status || err.statusCode || (badInput ? 400 : 500);
  if (status >= 500) console.error(err);
  // Internal details stay in the log
  const message = status >= 500 ? 'Server error' : badInput && err.name !== 'MulterError' ? 'Invalid request' : err.message;
  res.status(status).json({ status: false, message });
};
