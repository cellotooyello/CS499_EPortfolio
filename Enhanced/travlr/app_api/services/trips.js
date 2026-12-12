const TRIP_FIELDS = [
    'code',
    'name',
    'length',
    'start',
    'resort',
    'perPerson',
    'image',
    'description'
];

class TripInputError extends Error {
    constructor(message) {
        super(message);
        this.name = 'TripInputError';
        this.statusCode = 400;
    }
}

// Validate at the service boundary and copy only fields the trip model accepts.
function validateTripPayload(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
        throw new TripInputError('Trip data must be an object');
    }

    const trip = {};
    for (const field of TRIP_FIELDS) {
        const value = input[field];
        if (field === 'perPerson') {
            if (typeof value !== 'string' && typeof value !== 'number') {
                throw new TripInputError('Price must be a number or currency string');
            }
            const price = String(value).trim();
            const numericPrice = Number(price.replace(/[$,\s]/g, ''));
            if (!price || !Number.isFinite(numericPrice) || numericPrice < 0) {
                throw new TripInputError('Price must be zero or greater');
            }
            trip[field] = price;
            continue;
        }

        if (typeof value !== 'string' || !value.trim()) {
            throw new TripInputError(`${field} is required`);
        }
        const normalized = value.trim();
        if (normalized.length > (field === 'description' ? 2000 : 250)) {
            throw new TripInputError(`${field} is too long`);
        }
        trip[field] = normalized;
    }

    if (!Number.isFinite(Date.parse(trip.start))) {
        throw new TripInputError('Start date is invalid');
    }

    return trip;
}

// Injecting the model keeps persistence separate from HTTP handling and makes
// the workflow testable without connecting to MongoDB.
function createTripService({ TripModel }) {
    if (!TripModel) throw new TypeError('TripModel is required');

    return {
        list() {
            return TripModel.find({}).exec();
        },
        findByCode(code) {
            return TripModel.findOne({ code }).exec();
        },
        create(input) {
            return TripModel.create(validateTripPayload(input));
        },
        update(code, input) {
            return TripModel.findOneAndUpdate(
                { code },
                validateTripPayload(input),
                { new: true, runValidators: true }
            ).exec();
        }
    };
}

module.exports = { createTripService, validateTripPayload, TripInputError };
