const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

/**
 * Schéma Mongoose représentant un utilisateur du port.
 * @typedef {Object} UserDocument
 * @property {string} username - Nom d'utilisateur
 * @property {string} email - Adresse e-mail unique
 * @property {string} password - Mot de passe hashé
 */

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Le nom d\'utilisateur est requis.'],
      trim: true,
      minlength: [2, 'Le nom d\'utilisateur doit contenir au moins 2 caractères.']
    },
    email: {
      type: String,
      required: [true, 'L\'adresse e-mail est requise.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'L\'adresse e-mail n\'est pas valide.'
      ]
    },
    password: {
      type: String,
      required: [true, 'Le mot de passe est requis.'],
      minlength: [6, 'Le mot de passe doit contenir au moins 6 caractères.']
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      }
    }
  }
);

/**
 * Hash le mot de passe avant la sauvegarde si celui-ci a été modifié.
 */
userSchema.pre('save', async function hashPassword(next) {
  try {
    if (!this.isModified('password')) {
      return next();
    }

    this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
    return next();
  } catch (error) {
    return next(error);
  }
});

/**
 * Compare un mot de passe en clair avec le hash stocké.
 * @param {string} candidatePassword - Mot de passe à vérifier
 * @returns {Promise<boolean>} Vrai si le mot de passe correspond
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  if (!candidatePassword || typeof candidatePassword !== 'string') {
    return false;
  }

  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
