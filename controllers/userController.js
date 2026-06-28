const User = require('../models/User');
const { createHttpError } = require('../middleware/errorHandler');

/**
 * Récupère la liste de tous les utilisateurs.
 * @param {import('express').Request} _req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getAllUsers(_req, res, next) {
  try {
    const users = await User.find().select('-password').sort({ username: 1 });
    return res.status(200).json(users);
  } catch (error) {
    return next(error);
  }
}

/**
 * Crée un nouvel utilisateur.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function createUser(req, res, next) {
  try {
    const { username, email, password } = req.body;

    if (!username || typeof username !== 'string' || !username.trim()) {
      throw createHttpError(400, 'Le nom d\'utilisateur est requis.');
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
      throw createHttpError(400, 'L\'adresse e-mail est requise.');
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      throw createHttpError(400, 'Le mot de passe doit contenir au moins 6 caractères.');
    }

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });

    if (existingUser) {
      throw createHttpError(409, 'Un utilisateur avec cet e-mail existe déjà.');
    }

    const user = await User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password
    });

    return res.status(201).json({
      username: user.username,
      email: user.email,
      _id: user._id
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(createHttpError(409, 'Un utilisateur avec cet e-mail existe déjà.'));
    }

    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Récupère un utilisateur par son adresse e-mail.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getUserByEmail(req, res, next) {
  try {
    const email = decodeURIComponent(req.params.email || '').trim().toLowerCase();

    if (!email) {
      throw createHttpError(400, 'L\'adresse e-mail est requise.');
    }

    const user = await User.findOne({ email }).select('-password');

    if (!user) {
      throw createHttpError(404, 'Utilisateur introuvable.');
    }

    return res.status(200).json(user);
  } catch (error) {
    return next(error);
  }
}

/**
 * Met à jour un utilisateur existant.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function updateUser(req, res, next) {
  try {
    const email = decodeURIComponent(req.params.email || '').trim().toLowerCase();
    const { username, password } = req.body;

    if (!email) {
      throw createHttpError(400, 'L\'adresse e-mail est requise.');
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw createHttpError(404, 'Utilisateur introuvable.');
    }

    if (username !== undefined) {
      if (typeof username !== 'string' || !username.trim()) {
        throw createHttpError(400, 'Le nom d\'utilisateur est invalide.');
      }
      user.username = username.trim();
    }

    if (password !== undefined && password !== '') {
      if (typeof password !== 'string' || password.length < 6) {
        throw createHttpError(400, 'Le mot de passe doit contenir au moins 6 caractères.');
      }
      user.password = password;
    }

    await user.save();

    return res.status(200).json({
      username: user.username,
      email: user.email,
      _id: user._id
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Supprime un utilisateur par son adresse e-mail.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function deleteUser(req, res, next) {
  try {
    const email = decodeURIComponent(req.params.email || '').trim().toLowerCase();

    if (!email) {
      throw createHttpError(400, 'L\'adresse e-mail est requise.');
    }

    const user = await User.findOneAndDelete({ email });

    if (!user) {
      throw createHttpError(404, 'Utilisateur introuvable.');
    }

    return res.status(200).json({ message: 'Utilisateur supprimé avec succès.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getAllUsers,
  createUser,
  getUserByEmail,
  updateUser,
  deleteUser
};
