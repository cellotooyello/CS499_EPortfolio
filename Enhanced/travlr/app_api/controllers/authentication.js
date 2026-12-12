const User = require('../models/user');
const passport = require('passport');

// POST: /register - create a user and return a signed JWT
const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (
        typeof name !== 'string' || !name.trim() ||
        typeof email !== 'string' || !email.trim() ||
        typeof password !== 'string' || !password
    ) {
        return res.status(400).json({ message: 'All fields required' });
    }

    try {
        const user = new User({
            name: name.trim(),
            email: email.trim(),
        });
        user.setPassword(password);
        await user.save();

        return res.status(200).json({ token: user.generateJWT() });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: 'A user with that email already exists' });
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }

        return res.status(500).json({ message: 'Unable to register user' });
    }
};

// POST: /login - authenticate a user and return a fresh JWT
const login = (req, res) => {
    if (
        typeof req.body.email !== 'string' || !req.body.email.trim() ||
        typeof req.body.password !== 'string' || !req.body.password
    ) {
        return res.status(400).json({ message: 'All fields required' });
    }

    return passport.authenticate('local', (error, user, info) => {
        if (error) {
            return res.status(500).json({ message: 'Unable to log in' });
        }

        if (!user) {
            return res.status(401).json(info || { message: 'Invalid email or password' });
        }

        return res.status(200).json({ token: user.generateJWT() });
    })(req, res);
};

module.exports = { register, login };
