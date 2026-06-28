const mongoose = require('mongoose');
const Catway = require('../models/Catway');
const Reservation = require('../models/Reservation');
const { createHttpError } = require('../middleware/errorHandler');
const { parseCatwayNumber } = require('./catwayController');

/**
 * Parse une date depuis une chaîne ou un objet Date.
 * @param {string|Date} value - Valeur à parser
 * @param {string} fieldName - Nom du champ pour les messages d'erreur
 * @returns {Date} Date validée
 */
function parseDate(value, fieldName) {
  if (!value) {
    throw createHttpError(400, `La date ${fieldName} est requise.`);
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw createHttpError(400, `La date ${fieldName} est invalide.`);
  }

  return date;
}

/**
 * Vérifie qu'un catway existe et est réservable.
 * @param {number} catwayNumber - Numéro du catway
 * @returns {Promise<import('../models/Catway')>} Document catway
 */
async function getReservableCatway(catwayNumber) {
  const catway = await Catway.findOne({ catwayNumber });

  if (!catway) {
    throw createHttpError(404, 'Catway introuvable.');
  }

  if (!catway.isReservable()) {
    throw createHttpError(400, 'Ce catway n\'est pas disponible pour une réservation.');
  }

  return catway;
}

/**
 * Vérifie l'absence de chevauchement de réservations.
 * @param {number} catwayNumber - Numéro du catway
 * @param {Date} startDate - Date de début
 * @param {Date} endDate - Date de fin
 * @param {string} [excludeId] - ID de réservation à exclure (mise à jour)
 */
async function checkOverlap(catwayNumber, startDate, endDate, excludeId = null) {
  const query = {
    catwayNumber,
    startDate: { $lt: endDate },
    endDate: { $gt: startDate }
  };

  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const overlap = await Reservation.findOne(query);

  if (overlap) {
    throw createHttpError(409, 'Une réservation existe déjà sur cette période pour ce catway.');
  }
}

/**
 * Récupère toutes les réservations d'un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getReservationsByCatway(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    const reservations = await Reservation.find({ catwayNumber }).sort({ startDate: 1 });
    return res.status(200).json(reservations);
  } catch (error) {
    return next(error);
  }
}

/**
 * Crée une nouvelle réservation pour un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function createReservation(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const { clientName, boatName, startDate, endDate } = req.body;

    await getReservableCatway(catwayNumber);

    if (!clientName || typeof clientName !== 'string' || !clientName.trim()) {
      throw createHttpError(400, 'Le nom du client est requis.');
    }

    if (!boatName || typeof boatName !== 'string' || !boatName.trim()) {
      throw createHttpError(400, 'Le nom du bateau est requis.');
    }

    const start = parseDate(startDate, 'de début');
    const end = parseDate(endDate, 'de fin');

    if (end <= start) {
      throw createHttpError(400, 'La date de fin doit être postérieure à la date de début.');
    }

    await checkOverlap(catwayNumber, start, end);

    const reservation = await Reservation.create({
      catwayNumber,
      clientName: clientName.trim(),
      boatName: boatName.trim(),
      startDate: start,
      endDate: end
    });

    return res.status(201).json(reservation);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Met à jour une réservation existante d'un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function updateReservation(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const { _id, clientName, boatName, startDate, endDate } = req.body;

    if (!_id || !mongoose.Types.ObjectId.isValid(_id)) {
      throw createHttpError(400, 'L\'identifiant de réservation est invalide.');
    }

    const reservation = await Reservation.findOne({ _id, catwayNumber });

    if (!reservation) {
      throw createHttpError(404, 'Réservation introuvable pour ce catway.');
    }

    await getReservableCatway(catwayNumber);

    if (clientName !== undefined) {
      if (typeof clientName !== 'string' || !clientName.trim()) {
        throw createHttpError(400, 'Le nom du client est invalide.');
      }
      reservation.clientName = clientName.trim();
    }

    if (boatName !== undefined) {
      if (typeof boatName !== 'string' || !boatName.trim()) {
        throw createHttpError(400, 'Le nom du bateau est invalide.');
      }
      reservation.boatName = boatName.trim();
    }

    if (startDate !== undefined) {
      reservation.startDate = parseDate(startDate, 'de début');
    }

    if (endDate !== undefined) {
      reservation.endDate = parseDate(endDate, 'de fin');
    }

    if (reservation.endDate <= reservation.startDate) {
      throw createHttpError(400, 'La date de fin doit être postérieure à la date de début.');
    }

    await checkOverlap(catwayNumber, reservation.startDate, reservation.endDate, reservation._id);
    await reservation.save();

    return res.status(200).json(reservation);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Récupère une réservation spécifique d'un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getReservationById(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const { idReservation } = req.params;

    if (!idReservation || !mongoose.Types.ObjectId.isValid(idReservation)) {
      throw createHttpError(400, 'L\'identifiant de réservation est invalide.');
    }

    const reservation = await Reservation.findOne({ _id: idReservation, catwayNumber });

    if (!reservation) {
      throw createHttpError(404, 'Réservation introuvable.');
    }

    return res.status(200).json(reservation);
  } catch (error) {
    return next(error);
  }
}

/**
 * Supprime une réservation spécifique d'un catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function deleteReservation(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const { idReservation } = req.params;

    if (!idReservation || !mongoose.Types.ObjectId.isValid(idReservation)) {
      throw createHttpError(400, 'L\'identifiant de réservation est invalide.');
    }

    const reservation = await Reservation.findOneAndDelete({ _id: idReservation, catwayNumber });

    if (!reservation) {
      throw createHttpError(404, 'Réservation introuvable.');
    }

    return res.status(200).json({ message: 'Réservation supprimée avec succès.' });
  } catch (error) {
    return next(error);
  }
}

/**
 * Récupère toutes les réservations actives (date de fin >= aujourd'hui).
 * @returns {Promise<Array>} Liste des réservations actives
 */
async function getActiveReservations() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Reservation.find({ endDate: { $gte: today } }).sort({ startDate: 1 });
}

module.exports = {
  getReservationsByCatway,
  createReservation,
  updateReservation,
  getReservationById,
  deleteReservation,
  getActiveReservations
};
