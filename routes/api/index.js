const express = require('express');
const authRoutes = require('./auth');
const userRoutes = require('./users');
const { catwayReservationRouter } = require('./catways');
const catwayRoutes = require('./catways');

const router = express.Router();

router.use(authRoutes);
router.use('/users', userRoutes);
router.use('/catways', catwayRoutes);
router.use('/catway', catwayReservationRouter);

module.exports = router;
