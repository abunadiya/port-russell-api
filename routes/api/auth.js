const express = require('express');
const { login, logout } = require('../../controllers/authController');
const authenticate = require('../../middleware/authenticate');

const router = express.Router();

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Authentifie un utilisateur
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Connexion réussie
 *       401:
 *         description: Identifiants invalides
 */
router.post('/login', login);

/**
 * @swagger
 * /logout:
 *   get:
 *     summary: Déconnecte l'utilisateur courant
 *     tags: [Authentification]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 */
router.get('/logout', authenticate, logout);

module.exports = router;
