const path = require('path');
const express = require('express');
const router = express.Router();
const db = require(path.join(__dirname, '..', 'db.js'));

/**
 * @route   POST /api/logs
 * @desc    Insert a new network log
 */
router.post('/', async (req, res) => {
    const { ip, status, message } = req.body;

    // 🛡️ [STEP 1] Validation Guard: Ensure all required fields are present
    const missingFields = [];
    if (!ip) missingFields.push("ip");
    if (!status) missingFields.push("status");
    if (!message) missingFields.push("message");

    if (missingFields.length > 0) {
        console.warn(`⚠️  Rejected log attempt: Missing fields [${missingFields.join(', ')}]`);
        return res.status(400).json({ 
            success: false, 
            error: "Bad Request",
            message: `The following required fields are missing: ${missingFields.join(', ')}`
        });
    }

    try {
        console.log(`📝 Attempting to log activity for IP: ${ip}`);

        // 2. Insert into MySQL (Async/Await)
        const query = 'INSERT INTO logs (ip, status, message) VALUES (?, ?, ?)';
        const [result] = await db.execute(query, [ip, status.toUpperCase(), message || '']);

        // 3. Return Success Response
        res.status(201).json({
            success: true,
            message: "Log entry created successfully",
            id: result.insertId
        });

    } catch (err) {
        console.error("❌ Database Error (POST /api/logs):", err.message);
        res.status(500).json({ 
            success: false, 
            error: "Internal server error while saving the log." 
        });
    }
});

/**
 * @route   GET /api/logs
 * @desc    Fetch all logs sorted by latest
 */
router.get('/', async (req, res) => {
    try {
        const query = 'SELECT * FROM logs ORDER BY timestamp DESC';
        const [rows] = await db.execute(query);

        res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });

    } catch (err) {
        console.error("❌ Database Error (GET /api/logs):", err.message);
        res.status(500).json({ 
            success: false, 
            error: "Internal server error while fetching logs." 
        });
    }
});

module.exports = router;
