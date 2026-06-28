/**
 * Détermine si la requête provient de l'interface web (navigateur / formulaires EJS).
 * @param {import('express').Request} req - Requête Express
 * @returns {boolean} Vrai si la réponse attendue est une page HTML
 */
function isWebRequest(req) {
  const accept = req.get('Accept') || '';

  if (req.is('application/json')) {
    return false;
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return accept.includes('text/html');
  }

  if (req.is('application/x-www-form-urlencoded') || req.is('multipart/form-data')) {
    return true;
  }

  return accept.includes('text/html');
}

/**
 * Middleware : laisse passer vers le routeur API si la requête n'est pas une navigation web.
 * Utilise next('router') pour sortir du routeur web courant.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
function deferToApiUnlessWeb(req, res, next) {
  if (!isWebRequest(req)) {
    return next('router');
  }

  return next();
}

module.exports = { isWebRequest, deferToApiUnlessWeb };
