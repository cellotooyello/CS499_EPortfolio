const mongoose = require('mongoose');
require('../models/travlr'); // Register the Trip model

const Model = mongoose.model('trips');

// GET: /trips - lists all trips
const tripsList = async (req, res) => {
    try {
        const q = await Model.find({}).exec();
        return res
            .status(200)
            .json(q);
    } catch (err) {
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// GET: /trips/:tripCode - returns the trip matching the code
const tripsFindByCode = async (req, res) => {
    try {
        const q = await Model
            .find({ 'code': req.params.tripCode }) // Filter by the endpoint parameter
            .exec();

        // Uncomment to display query results in the console
        // console.log(q);

        if (!q || q.length === 0) {
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        return res
            .status(200)
            .json(q);
    } catch (err) {
        return res
            .status(500)
            .json({ message: err.message });
    }
};

// POST: /trips - create a trip from the submitted form fields
const tripsAddTrip = async (req, res) => {
    try {
        const trip = await Model.create({
            code: req.body.code,
            name: req.body.name,
            length: req.body.length,
            start: req.body.start,
            resort: req.body.resort,
            perPerson: req.body.perPerson,
            image: req.body.image,
            description: req.body.description
        });
        return res.status(201).json(trip);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

// PUT: /trips/:tripCode - update the matching trip
const tripsUpdateTrip = async (req, res) => {
    try {
        const trip = await Model.findOneAndUpdate(
            { code: req.params.tripCode },
            {
                code: req.body.code,
                name: req.body.name,
                length: req.body.length,
                start: req.body.start,
                resort: req.body.resort,
                perPerson: req.body.perPerson,
                image: req.body.image,
                description: req.body.description
            },
            { new: true, runValidators: true }
        ).exec();
        if (!trip) return res.status(404).json({ message: 'Trip not found' });
        return res.status(201).json(trip);
    } catch (err) {
        return res.status(400).json({ message: err.message });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip
};
