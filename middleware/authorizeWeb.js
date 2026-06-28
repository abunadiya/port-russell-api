const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Middleware d'autorisation pour les vues web.
 * Redirige vers la page d'accueil si l'utilisateur n'est pas authentifié.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function authorizeWeb(req, res, next) {
  try {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      return res.status(500).render('error', {
        title: 'Erreur',
        message: 'Configuration JWT manquante.',
        statusCode: 500
      });
    }

    const token = req.cookies?.token;

    if (!token) {
      return res.redirect('/');
    }

    const decoded = jwt.verify(token, secret);

    if (!decoded || !decoded.email) {
      res.clearCookie('token');
      return res.redirect('/');
    }

    const user = await User.findOne({ email: decoded.email }).select('-password');

    if (!user) {
      res.clearCookie('token');
      return res.redirect('/');
    }

    req.user = user;
    return next();
  } catch (error) {
    res.clearCookie('token');
    return res.redirect('/');
  }
}

module.exports = authorizeWeb;
