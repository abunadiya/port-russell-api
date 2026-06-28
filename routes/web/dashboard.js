const express = require('express');
const authorizeWeb = require('../../middleware/authorizeWeb');
const { getActiveReservations } = require('../../controllers/reservationController');
const { logout } = require('../../controllers/authController');
const { deferToApiUnlessWeb } = require('../../middleware/contentNegotiation');

const router = express.Router();

/**
 * Affiche le tableau de bord protégé.
 */
router.get('/dashboard', authorizeWeb, async (req, res, next) => {
  try {
    const activeReservations = await getActiveReservations();
    const today = new Date().toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    return res.render('dashboard', {
      title: 'Tableau de bord',
      user: req.user,
      today,
      activeReservations
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/logout', deferToApiUnlessWeb, logout);

module.exports = router;
