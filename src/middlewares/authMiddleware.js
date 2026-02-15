const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

const JWT_SECRET = process.env.JWT_SECRET || 'patient_lamisse_secure_key_2024';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return error(res, "Access denied. No token provided.", 401);
    }

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) {
            return error(res, "Invalid token.", 403);
        }
        req.user = user;
        next();
    });
};

module.exports = authenticateToken;
