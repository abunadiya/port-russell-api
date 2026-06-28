const express = require('express');
const {
  getAllCatways,
  createCatway,
  getCatwayById,
  updateCatway,
  deleteCatway
} = require('../../controllers/catwayController');
const {
  getReservationsByCatway,
  createReservation,
  updateReservation,
  getReservationById,
  deleteReservation
} = require('../../controllers/reservationController');
const authenticate = require('../../middleware/authenticate');

const router = express.Router();

router.use(authenticate);

/**
 * @swagger
 * /catways:
 *   get:
 *     summary: Liste tous les catways
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des catways
 */
router.get('/', getAllCatways);

/**
 * @swagger
 * /catways:
 *   post:
 *     summary: Crée un nouveau catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CatwayInput'
 *     responses:
 *       201:
 *         description: Catway créé
 */
router.post('/', createCatway);

/**
 * @swagger
 * /catways/{id}:
 *   get:
 *     summary: Récupère un catway par numéro
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Numéro du catway
 *     responses:
 *       200:
 *         description: Catway trouvé
 */
router.get('/:id', getCatwayById);

/**
 * @swagger
 * /catways/{id}:
 *   put:
 *     summary: Met à jour l'état d'un catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               catwayState:
 *                 type: string
 *     responses:
 *       200:
 *         description: Catway mis à jour
 */
router.put('/:id', updateCatway);

/**
 * @swagger
 * /catways/{id}:
 *   delete:
 *     summary: Supprime un catway
 *     tags: [Catways]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Catway supprimé
 */
router.delete('/:id', deleteCatway);

/**
 * @swagger
 * /catways/{id}/reservations:
 *   get:
 *     summary: Liste les réservations d'un catway
 *     tags: [Réservations]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Liste des réservations
 */
router.get('/:id/reservations', getReservationsByCatway);

/**
 * @swagger
 * /catways/{id}/reservations:
 *   post:
 *     summary: Crée une réservation pour un catway
 *     tags: [Réservations]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReservationInput'
 *     responses:
 *       201:
 *         description: Réservation créée
 */
router.post('/:id/reservations', createReservation);

/**
 * @swagger
 * /catways/{id}/reservations:
 *   put:
 *     summary: Met à jour une réservation d'un catway
 *     tags: [Réservations]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ReservationUpdate'
 *     responses:
 *       200:
 *         description: Réservation mise à jour
 */
router.put('/:id/reservations', updateReservation);

module.exports = router;

/**
 * Routeur séparé pour la route /catway/:id/reservations/:idReservation (selon le brief).
 */
const catwayReservationRouter = express.Router();

catwayReservationRouter.use(authenticate);

/**
 * @swagger
 * /catway/{id}/reservations/{idReservation}:
 *   get:
 *     summary: Récupère une réservation spécifique
 *     tags: [Réservations]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: idReservation
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Réservation trouvée
 */
catwayReservationRouter.get('/:id/reservations/:idReservation', getReservationById);

/**
 * @swagger
 * /catway/{id}/reservations/{idReservation}:
 *   delete:
 *     summary: Supprime une réservation spécifique
 *     tags: [Réservations]
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *       - in: path
 *         name: idReservation
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Réservation supprimée
 */
catwayReservationRouter.delete('/:id/reservations/:idReservation', deleteReservation);

module.exports.catwayReservationRouter = catwayReservationRouter;
