const express = require('express');
const authorizeWeb = require('../../middleware/authorizeWeb');
const Catway = require('../../models/Catway');
const {
  createCatway,
  updateCatway,
  deleteCatway
} = require('../../controllers/catwayController');
const { createHttpError } = require('../../middleware/errorHandler');
const { invokeController } = require('../../utils/invokeController');
const { deferToApiUnlessWeb } = require('../../middleware/contentNegotiation');

const router = express.Router();

router.use(deferToApiUnlessWeb);
router.use(authorizeWeb);

/**
 * Affiche la liste des catways.
 */
router.get('/', async (req, res, next) => {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    return res.render('catways/list', {
      title: 'Catways',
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
 * Affiche le formulaire de création de catway.
 */
router.get('/new', (req, res) => {
  return res.render('catways/form', {
    title: 'Nouveau catway',
    user: req.user,
    editCatway: null,
    error: null
  });
});

/**
 * Traite la création d'un catway.
 */
router.post('/', async (req, res) => {
  try {
    await invokeController(createCatway, req);
    return res.redirect('/catways?message=Catway créé avec succès.');
  } catch (error) {
    return res.render('catways/form', {
      title: 'Nouveau catway',
      user: req.user,
      editCatway: req.body,
      error: error.message || 'Erreur lors de la création.'
    });
  }
});

/**
 * Affiche le formulaire d'édition d'un catway.
 */
router.get('/:id/edit', async (req, res, next) => {
  try {
    const catwayNumber = Number(req.params.id);
    const editCatway = await Catway.findOne({ catwayNumber });

    if (!editCatway) {
      throw createHttpError(404, 'Catway introuvable.');
    }

    return res.render('catways/form', {
      title: 'Modifier catway',
      user: req.user,
      editCatway,
      error: null
    });
  } catch (error) {
    return next(error);
  }
});

/**
 * Traite la mise à jour d'un catway.
 */
router.post('/:id/edit', async (req, res) => {
  try {
    await invokeController(updateCatway, req);
    return res.redirect('/catways?message=Catway mis à jour.');
  } catch (error) {
    const existing = await Catway.findOne({ catwayNumber: Number(req.params.id) });
    const editCatway = existing || {
      catwayNumber: Number(req.params.id),
      catwayType: req.body.catwayType,
      catwayState: req.body.catwayState
    };

    if (existing) {
      editCatway.catwayState = req.body.catwayState || existing.catwayState;
    }

    return res.render('catways/form', {
      title: 'Modifier catway',
      user: req.user,
      editCatway,
      error: error.message || 'Erreur lors de la mise à jour.'
    });
  }
});

/**
 * Supprime un catway.
 */
router.post('/:id/delete', async (req, res) => {
  try {
    await invokeController(deleteCatway, req);
    return res.redirect('/catways?message=Catway supprimé.');
  } catch (error) {
    return res.redirect(`/catways?error=${encodeURIComponent(error.message)}`);
  }
});

module.exports = router;
