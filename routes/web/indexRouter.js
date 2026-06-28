const express = require('express');
const indexRoutes = require('./index');
const dashboardRoutes = require('./dashboard');
const userRoutes = require('./users');
const catwayRoutes = require('./catways');
const reservationRoutes = require('./reservations');

const router = express.Router();

router.use(indexRoutes);
router.use(dashboardRoutes);
router.use('/users', userRoutes);
router.use('/catways', catwayRoutes);
router.use('/reservations', reservationRoutes);

module.exports = router;
