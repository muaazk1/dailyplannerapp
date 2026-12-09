
/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the requireAuth.js file. It is responsible for requiring authentication for certain routes.
*/

/**
 * Requires authentication for the request.
 * @param {Object} req - The request object.
 * @param {Object} res - The response object.
 * @param {Function} next - The next middleware function.
 * @returns {void}
 */
function requireAuth(req, res, next) {
  if (!req.session.user) {
    res.status(401).json({ error: 'You must be logged in to perform this action' });
    return;
  }
  next();
}

export default requireAuth;
