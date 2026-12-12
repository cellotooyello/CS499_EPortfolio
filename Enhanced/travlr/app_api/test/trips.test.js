const test = require('node:test');
const assert = require('node:assert/strict');
const { createTripService, validateTripPayload, TripInputError } = require('../services/trips');

const validTrip = {
    code: 'TRV-100',
    name: 'Coastal Escape',
    length: '7 nights',
    start: '2026-12-01',
    resort: 'Blue Cove',
    perPerson: '$1,250',
    image: 'reef1.jpg',
    description: 'A week beside the water.'
};

function createModelStub() {
    return {
        calls: [],
        find(query) {
            this.calls.push(['find', query]);
            return { exec: async () => [validTrip] };
        },
        findOne(query) {
            this.calls.push(['findOne', query]);
            return { exec: async () => validTrip };
        },
        create(document) {
            this.calls.push(['create', document]);
            return Promise.resolve(document);
        },
        findOneAndUpdate(query, update, options) {
            this.calls.push(['findOneAndUpdate', query, update, options]);
            return { exec: async () => ({ ...validTrip, ...update }) };
        }
    };
}

test('validates required fields and returns only persisted trip fields', () => {
    const payload = validateTripPayload({ ...validTrip, _id: 'untrusted', role: 'admin' });
    assert.deepEqual(payload, validTrip);
});

test('rejects missing and invalid trip values before persistence', () => {
    assert.throws(() => validateTripPayload({ ...validTrip, name: '  ' }), TripInputError);
    assert.throws(() => validateTripPayload({ ...validTrip, start: 'not-a-date' }), TripInputError);
    assert.throws(() => validateTripPayload({ ...validTrip, perPerson: '-12' }), TripInputError);
    assert.throws(() => validateTripPayload(null), TripInputError);
});

test('creates trips through the injected data model with a validated payload', async () => {
    const model = createModelStub();
    const service = createTripService({ TripModel: model });
    const created = await service.create({ ...validTrip, _id: 'ignored' });
    assert.deepEqual(created, validTrip);
    assert.deepEqual(model.calls[0], ['create', validTrip]);
});

test('updates by route code and enables model validators', async () => {
    const model = createModelStub();
    const service = createTripService({ TripModel: model });
    await service.update('TRV-100', validTrip);
    assert.deepEqual(model.calls[0], [
        'findOneAndUpdate',
        { code: 'TRV-100' },
        validTrip,
        { new: true, runValidators: true }
    ]);
});

test('passes persistence failures to the controller for safe HTTP handling', async () => {
    const model = createModelStub();
    model.create = async () => { throw new Error('database connection secret'); };
    const service = createTripService({ TripModel: model });
    await assert.rejects(service.create(validTrip), /database connection secret/);
});
