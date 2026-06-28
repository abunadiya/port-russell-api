const express = require('express');
const { login } = require('../../controllers/authController');
const { deferToApiUnlessWeb } = require('../../middleware/contentNegotiation');

const router = express.Router();

/**
 * Affiche la page d'accueil avec le formulaire de connexion.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 */
router.get('/', (req, res) => {
  if (req.cookies?.token) {
    return res.redirect('/dashboard');
  }

  return res.render('index', {
    title: 'Port de Plaisance Russell',
    error: null
  });
});

/**
 * Traite la soumission du formulaire de connexion.
 */
router.post('/login', deferToApiUnlessWeb, (req, res, next) => {
  login(req, res, (err) => {
    if (err) {
      return res.render('index', {
        title: 'Port de Plaisance Russell',
        error: err.message || 'Identifiants invalides.'
      });
    }

    if (!res.headersSent) {
      return next();
    }

    return undefined;
  });
});

module.exports = router;
