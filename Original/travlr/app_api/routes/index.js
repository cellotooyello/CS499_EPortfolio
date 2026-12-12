const express = require("express");
const router = express.Router();

//this is where we import the controllers we will route
const tripsController = require("../controllers/trips");
const authenticationController = require('../controllers/authentication');
const jwt = require('jsonwebtoken');

// Require a valid bearer token before allowing trip changes.
function authenticateJWT(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ message: 'Authorization header required' });
    }

    const [scheme, token, ...extra] = authHeader.trim().split(/\s+/);
    if (scheme !== 'Bearer' || !token || extra.length > 0) {
        return res.status(401).json({ message: 'Authorization must use a Bearer token' });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: 'JWT secret is not configured' });
    }

    try {
        req.auth = jwt.verify(token, process.env.JWT_SECRET);
        return next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

// Register a user and return their authentication token.
router
    .route('/register')
    .post(authenticationController.register);

// Log in and return a fresh authentication token.
router
    .route('/login')
    .post(authenticationController.login);

// define route for our trips endpoint
router
    .route("/trips")
    .get(tripsController.tripsList)
    .post(authenticateJWT, tripsController.tripsAddTrip);

//GET method routes tripFindByCode - requires parameter
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(authenticateJWT, tripsController.tripsUpdateTrip);

module.exports = router;
