const express = require('express');
const authorizeWeb = require('../../middleware/authorizeWeb');
const Catway = require('../../models/Catway');
const Reservation = require('../../models/Reservation');
const {
  createReservation,
  updateReservation,
  deleteReservation
} = require('../../controllers/reservationController');
const { createHttpError } = require('../../middleware/errorHandler');
const { invokeController } = require('../../utils/invokeController');
const { deferToApiUnlessWeb } = require('../../middleware/contentNegotiation');

const router = express.Router();

router.use(deferToApiUnlessWeb);
router.use(authorizeWeb);

/**
 * Affiche la liste de tous les catways pour choisir les réservations.
 */
router.get('/', async (req, res, next) => {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    return res.render('reservations/index', {
      title: 'Réservations',
      user: req.user,
      catways,
      message: req.query.message || null,
      error: req.query.error || null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Affiche les réservations d'un catway.
 */
router.get('/:id', async (req, res, next) => {
  try {
    const catwayNumber = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    const reservations = await Reservation.find({ catwayNumber }).sort({ startDate: 1 });

    return res.render('reservations/list', {
      title: `Réservations - Catway ${catwayNumber}`,
      user: req.user,
      catway,
      reservations,
      message: req.query.message || null,
      error: req.query.error || null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Affiche le formulaire de création de réservation.
 */
router.get('/:id/new', async (req, res, next) => {
  try {
    const catwayNumber = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    return res.render('reservations/form', {
      title: 'Nouvelle réservation',
      user: req.user,
      catway,
      editReservation: null,
      error: null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Traite la création d'une réservation.
 */
router.post('/:id', async (req, res) => {
  try {
    await invokeController(createReservation, req);
    return res.redirect(`/reservations/${req.params.id}?message=Réservation créée.`);
  } catch (error) {
    const catway = await Catway.findOne({ catwayNumber: Number(req.params.id) });

    return res.render('reservations/form', {
      title: 'Nouvelle réservation',
      user: req.user,
      catway,
      editReservation: req.body,
      error: error.message || 'Erreur lors de la création.'
    });
  }
});

/**
 * Affiche le formulaire d'édition d'une réservation.
 */
router.get('/:id/:reservationId/edit', async (req, res, next) => {
  try {
    const catwayNumber = Number(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });
    const editReservation = await Reservation.findOne({
      _id: req.params.reservationId,
      catwayNumber
    });

    if (!catway || !editReservation) {
      throw createHttpError(404, 'Réservation introuvable.');
    }

    return res.render('reservations/form', {
      title: 'Modifier réservation',
      user: req.user,
      catway,
      editReservation,
      error: null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Traite la mise à jour d'une réservation.
 */
router.post('/:id/:reservationId/edit', async (req, res) => {
  try {
    req.body._id = req.params.reservationId;
    await invokeController(updateReservation, req);
    return res.redirect(`/reservations/${req.params.id}?message=Réservation mise à jour.`);
  } catch (error) {
    const catway = await Catway.findOne({ catwayNumber: Number(req.params.id) });

    return res.render('reservations/form', {
      title: 'Modifier réservation',
      user: req.user,
      catway,
      editReservation: { ...req.body, _id: req.params.reservationId },
      error: error.message || 'Erreur lors de la mise à jour.'
    });
  }
});

/**
 * Supprime une réservation.
 */
router.post('/:id/:reservationId/delete', async (req, res) => {
  try {
    req.params.idReservation = req.params.reservationId;
    await invokeController(deleteReservation, req);
    return res.redirect(`/reservations/${req.params.id}?message=Réservation supprimée.`);
  } catch (error) {
    return res.redirect(`/reservations/${req.params.id}?error=${encodeURIComponent(error.message)}`);
  }
});

module.exports = router;
