const mongoose = require('mongoose');
const Trip = require('../models/travlr');
const { createTripService, TripInputError } = require('../services/trips');

const tripService = createTripService({ TripModel: Trip });

function sendTripError(res, error) {
    if (error instanceof TripInputError || error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ message: error.message || 'Trip data is invalid' });
    }
    if (error.code === 11000) {
        return res.status(409).json({ message: 'A trip with that code already exists' });
    }
    return res.status(500).json({ message: 'Unable to complete the trip request' });
}

const tripsList = async (req, res) => {
    try {
        return res.status(200).json(await tripService.list());
    } catch (error) {
        return sendTripError(res, error);
    }
};

const tripsFindByCode = async (req, res) => {
    try {
        const trip = await tripService.findByCode(req.params.tripCode);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });
        // Keep the array response expected by the existing Angular client.
        return res.status(200).json([trip]);
    } catch (error) {
        return sendTripError(res, error);
    }
};

const tripsAddTrip = async (req, res) => {
    try {
        const trip = await tripService.create(req.body);
        return res.status(201).json(trip);
    } catch (error) {
        return sendTripError(res, error);
    }
};

const tripsUpdateTrip = async (req, res) => {
    try {
        const trip = await tripService.update(req.params.tripCode, req.body);
        if (!trip) return res.status(404).json({ message: 'Trip not found' });
        return res.status(200).json(trip);
    } catch (error) {
        return sendTripError(res, error);
    }
};

module.exports = { tripsList, tripsFindByCode, tripsAddTrip, tripsUpdateTrip };
