/**
 * Middleware global de gestion des erreurs.
 * @param {Error} err - Erreur capturée
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} _next - Fonction suivante
 */
function errorHandler(err, req, res, _next) {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Une erreur interne est survenue.';

  if (req.accepts('html') && !req.path.startsWith('/api')) {
    return res.status(statusCode).render('error', {
      title: 'Erreur',
      message,
      statusCode
    });
  }

  const payload = { message };

  if (err.errors) {
    payload.errors = err.errors;
  }

  return res.status(statusCode).json(payload);
}

/**
 * Crée une erreur HTTP avec un code de statut.
 * @param {number} statusCode - Code HTTP
 * @param {string} message - Message d'erreur
 * @returns {Error} Erreur enrichie
 */
function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

module.exports = { errorHandler, createHttpError };
