const express = require('express');
const router = express.Router();

const tripsController = require('../controllers/trips');
const authenticationController = require('../controllers/authentication');
const authenticateJWT = require('../middleware/authenticate-jwt');

router.route('/register').post(authenticationController.register);
router.route('/login').post(authenticationController.login);

router.route('/trips')
    .get(tripsController.tripsList)
    .post(authenticateJWT, tripsController.tripsAddTrip);

router.route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip);

module.exports = router;
