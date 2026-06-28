const express = require('express');
const authorizeWeb = require('../../middleware/authorizeWeb');
const User = require('../../models/User');
const {
  createUser,
  updateUser,
  deleteUser
} = require('../../controllers/userController');
const { createHttpError } = require('../../middleware/errorHandler');
const { invokeController } = require('../../utils/invokeController');
const { deferToApiUnlessWeb } = require('../../middleware/contentNegotiation');

const router = express.Router();

router.use(deferToApiUnlessWeb);
router.use(authorizeWeb);

/**
 * Affiche la liste des utilisateurs.
 */
router.get('/', async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ username: 1 });
    return res.render('users/list', {
      title: 'Utilisateurs',
      user: req.user,
      users,
      message: req.query.message || null,
      error: req.query.error || null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Affiche le formulaire de création d'utilisateur.
 */
router.get('/new', (req, res) => {
  return res.render('users/form', {
    title: 'Nouvel utilisateur',
    user: req.user,
    editUser: null,
    error: null
  });
});

/**
 * Traite la création d'un utilisateur.
 */
router.post('/', async (req, res) => {
  try {
    await invokeController(createUser, req);
    return res.redirect('/users?message=Utilisateur créé avec succès.');
  } catch (error) {
    return res.render('users/form', {
      title: 'Nouvel utilisateur',
      user: req.user,
      editUser: req.body,
      error: error.message || 'Erreur lors de la création.'
    });
  }
});

/**
 * Affiche le formulaire d'édition d'un utilisateur.
 */
router.get('/:email/edit', async (req, res, next) => {
  try {
    const email = decodeURIComponent(req.params.email).toLowerCase();
    const editUser = await User.findOne({ email }).select('-password');

    if (!editUser) {
      throw createHttpError(404, 'Utilisateur introuvable.');
    }

    return res.render('users/form', {
      title: 'Modifier utilisateur',
      user: req.user,
      editUser,
      error: null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Traite la mise à jour d'un utilisateur.
 */
router.post('/:email/edit', async (req, res) => {
  try {
    await invokeController(updateUser, req);
    return res.redirect('/users?message=Utilisateur mis à jour.');
  } catch (error) {
    return res.render('users/form', {
      title: 'Modifier utilisateur',
      user: req.user,
      editUser: { ...req.body, email: decodeURIComponent(req.params.email) },
      error: error.message || 'Erreur lors de la mise à jour.'
    });
  }
});

/**
 * Supprime un utilisateur.
 */
router.post('/:email/delete', async (req, res) => {
  try {
    await invokeController(deleteUser, req);
    return res.redirect('/users?message=Utilisateur supprimé.');
  } catch (error) {
    return res.redirect(`/users?error=${encodeURIComponent(error.message)}`);
  }
});

module.exports = router;
