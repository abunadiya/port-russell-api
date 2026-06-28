const Catway = require('../models/Catway');
const { createHttpError } = require('../middleware/errorHandler');

/**
 * Parse et valide un numéro de catway depuis un paramètre de route.
 * @param {string} id - Identifiant de route
 * @returns {number} Numéro de catway validé
 */
function parseCatwayNumber(id) {
  const catwayNumber = Number(id);

  if (!Number.isInteger(catwayNumber) || catwayNumber < 1) {
    throw createHttpError(400, 'Le numéro de catway est invalide.');
  }

  return catwayNumber;
}

/**
 * Récupère la liste de tous les catways.
 * @param {import('express').Request} _req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getAllCatways(_req, res, next) {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    return res.status(200).json(catways);
  } catch (error) {
    return next(error);
  }
}

/**
 * Crée un nouveau catway.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function createCatway(req, res, next) {
  try {
    const { catwayNumber, catwayType, catwayState } = req.body;

    const number = Number(catwayNumber);

    if (!Number.isInteger(number) || number < 1) {
      throw createHttpError(400, 'Le numéro de catway est invalide.');
    }

    if (!catwayType || !['long', 'short'].includes(catwayType)) {
      throw createHttpError(400, 'Le type de catway doit être "long" ou "short".');
    }

    if (!catwayState || typeof catwayState !== 'string' || !catwayState.trim()) {
      throw createHttpError(400, 'L\'état du catway est requis.');
    }

    const existing = await Catway.findOne({ catwayNumber: number });

    if (existing) {
      throw createHttpError(409, 'Un catway avec ce numéro existe déjà.');
    }

    const catway = await Catway.create({
      catwayNumber: number,
      catwayType,
      catwayState: catwayState.trim()
    });

    return res.status(201).json(catway);
  } catch (error) {
    if (error.code === 11000) {
      return next(createHttpError(409, 'Un catway avec ce numéro existe déjà.'));
    }

    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Récupère un catway par son numéro.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function getCatwayById(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const catway = await Catway.findOne({ catwayNumber });

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    return res.status(200).json(catway);
  } catch (error) {
    return next(error);
  }
}

/**
 * Met à jour l'état d'un catway (numéro et type non modifiables).
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function updateCatway(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const { catwayNumber: bodyNumber, catwayType, catwayState } = req.body;

    if (bodyNumber !== undefined && Number(bodyNumber) !== catwayNumber) {
      throw createHttpError(400, 'Le numéro de catway ne peut pas être modifié.');
    }

    if (catwayType !== undefined) {
      throw createHttpError(400, 'Le type de catway ne peut pas être modifié.');
    }

    if (!catwayState || typeof catwayState !== 'string' || !catwayState.trim()) {
      throw createHttpError(400, 'L\'état du catway est requis.');
    }

    const catway = await Catway.findOneAndUpdate(
      { catwayNumber },
      { catwayState: catwayState.trim() },
      { new: true, runValidators: true }
    );

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    return res.status(200).json(catway);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return next(createHttpError(400, Object.values(error.errors).map((e) => e.message).join(' ')));
    }

    return next(error);
  }
}

/**
 * Supprime un catway par son numéro.
 * @param {import('express').Request} req - Requête Express
 * @param {import('express').Response} res - Réponse Express
 * @param {import('express').NextFunction} next - Fonction suivante
 */
async function deleteCatway(req, res, next) {
  try {
    const catwayNumber = parseCatwayNumber(req.params.id);
    const catway = await Catway.findOneAndDelete({ catwayNumber });

    if (!catway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    return res.status(200).json({ message: 'Catway supprimé avec succès.' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  parseCatwayNumber,
  getAllCatways,
  createCatway,
  getCatwayById,
  updateCatway,
  deleteCatway
};
