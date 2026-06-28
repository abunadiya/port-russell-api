const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createHttpError } = require('../middleware/errorHandler');

/**
 * Génère un token JWT pour un utilisateur.
 * @param {import('../models/User')} user - Utilisateur authentifié
 * @returns {string} Token JWT signé
 */
function generateToken(user) {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

  if (!secret) {
    throw createHttpError(500, 'Configuration JWT manquante.');
  }

  return jwt.sign(
    { email: user.email, username: user.username },
    secret,
    { expiresIn }
  );
}

/**
 * Authentifie un utilisateur et enregistre le JWT dans un cookie.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || typeof email !== 'string' || !email.trim()) {
      throw createHttpError(400, 'L\'adresse e-mail est requise.');
    }

    if (!password || typeof password !== 'string') {
      throw createHttpError(400, 'Le mot de passe est requis.');
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      throw createHttpError(401, 'Identifiants invalides.');
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      throw createHttpError(401, 'Identifiants invalides.');
    }

    const token = generateToken(user);

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000
    });

    if (req.accepts('html')) {
      return res.redirect('/dashboard');
    }

    return res.status(200).json({
      message: 'Connexion réussie.',
      user: {
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * Déconnecte l'utilisateur en supprimant le cookie JWT.
 * @param {import('express').Request} _req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
function logout(_req, res) {
  res.clearCookie('token');

  if (res.req.accepts('html')) {
    return res.redirect('/');
  }

  return res.status(200).json({ message: 'Déconnexion réussie.' });
}

module.exports = { login, logout, generateToken };
