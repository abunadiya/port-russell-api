const mongoose = require('mongoose');

/**
 * Schéma Mongoose représentant un catway (poste d'amarrage).
 * @typedef {Object} CatwayDocument
 * @property {number} catwayNumber - Numéro unique du catway
 * @property {string} catwayType - Type de catway (long ou short)
 * @property {string} catwayState - État du catway
 */

const catwaySchema = new mongoose.Schema(
  {
    catwayNumber: {
      type: Number,
      required: [true, 'Le numéro de catway est requis.'],
      unique: true,
      min: [1, 'Le numéro de catway doit être supérieur à 0.']
    },
    catwayType: {
      type: String,
      required: [true, 'Le type de catway est requis.'],
      enum: {
        values: ['long', 'short'],
        message: 'Le type de catway doit être "long" ou "short".'
      }
    },
    catwayState: {
      type: String,
      required: [true, 'L\'état du catway est requis.'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

/**
 * Indique si le catway est disponible pour une réservation.
 * @returns {boolean} Vrai si le catway peut être réservé
 */
catwaySchema.methods.isReservable = function isReservable() {
  const state = (this.catwayState || '').toLowerCase();
  return !state.includes('ne peut être réservée');
};

const Catway = mongoose.model('Catway', catwaySchema);

module.exports = Catway;
