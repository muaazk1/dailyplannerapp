/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the logger.js file. It is responsible for logging request information.
*/

/**
 * Logs request information.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {void}
 */
function logger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });

  next();
}

export default logger;
