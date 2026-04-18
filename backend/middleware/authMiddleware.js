const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'iot_dashboard_secure_secret_123';

const protect = (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ error: 'Not authorized, no token' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = { id: decoded.id };
        next();
    } catch (err) {
        console.error("❌ [AUTH] Token verification failed:", err.message);
        res.status(401).json({ error: 'Not authorized, token failed' });
    }
};

module.exports = { protect };
