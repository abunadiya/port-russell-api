const mongoose = require('mongoose');

/**
 * Schéma Mongoose représentant une réservation de catway.
 * @typedef {Object} ReservationDocument
 * @property {number} catwayNumber - Numéro du catway réservé
 * @property {string} clientName - Nom du client
 * @property {string} boatName - Nom du bateau
 * @property {Date} startDate - Date de début de réservation
 * @property {Date} endDate - Date de fin de réservation
 */

const reservationSchema = new mongoose.Schema(
  {
    catwayNumber: {
      type: Number,
      required: [true, 'Le numéro de catway est requis.'],
      min: [1, 'Le numéro de catway doit être supérieur à 0.']
    },
    clientName: {
      type: String,
      required: [true, 'Le nom du client est requis.'],
      trim: true
    },
    boatName: {
      type: String,
      required: [true, 'Le nom du bateau est requis.'],
      trim: true
    },
    startDate: {
      type: Date,
      required: [true, 'La date de début est requise.']
    },
    endDate: {
      type: Date,
      required: [true, 'La date de fin est requise.']
    }
  },
  {
    timestamps: true
  }
);

/**
 * Valide que la date de fin est postérieure à la date de début.
 */
reservationSchema.pre('validate', function validateDates(next) {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate('endDate', 'La date de fin doit être postérieure à la date de début.');
  }

  return next();
});

reservationSchema.index({ catwayNumber: 1, startDate: 1, endDate: 1 });

const Reservation = mongoose.model('Reservation', reservationSchema);

module.exports = Reservation;
