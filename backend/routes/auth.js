const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const db = require(path.join(__dirname, '..', 'db.js'));

const JWT_SECRET = process.env.JWT_SECRET || 'iot_dashboard_secure_secret_123';

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 */
router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;

    try {
        // 1. Check if user already exists
        const [existingUsers] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ error: 'User already exists with this email.' });
        }

        // 2. Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 3. Create user
        const userId = crypto.randomUUID();
        await db.execute(
            'INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)',
            [userId, name, email, hashedPassword]
        );

        // 4. Generate JWT
        const token = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({
            token,
            user: { id: userId, name, email }
        });

    } catch (err) {
        console.error("❌ [AUTH] Registration failed:", err.message);
        res.status(500).json({ error: 'Server error during registration.' });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user & get token
 */
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Find user
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials.' });
        }

        const user = users[0];

        // 2. Compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials.' });
        }

        // 3. Generate JWT
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email }
        });

    } catch (err) {
        console.error("❌ [AUTH] Login failed:", err.message);
        res.status(500).json({ error: 'Server error during login.' });
    }
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user data
 */
const { protect } = require('../middleware/authMiddleware');
router.get('/me', protect, async (req, res) => {
    try {
        // middleware adds user id to req.user
        const [users] = await db.execute('SELECT id, name, email FROM users WHERE id = ?', [req.user.id]);
        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }
        res.json(users[0]);
    } catch (err) {
        res.status(500).json({ error: 'Server error fetching user.' });
    }
});

module.exports = router;
