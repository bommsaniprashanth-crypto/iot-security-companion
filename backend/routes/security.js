const path = require('path');
const express = require('express');
const router = express.Router();
// Use absolute paths relative to current file (__dirname is routes/)
const db = require(path.join(__dirname, '..', 'db.js'));
const autoResponse = require(path.join(__dirname, '..', 'services', 'autoResponse.js'));

/**
 * @route   GET /api/security/stats
 * @desc    Fetch aggregated security analytics for Recharts dashboard
 */
router.get('/stats', async (req, res) => {
    try {
        // 1. Fetch Severity counts (Unified logs)
        const severityQuery = `
            SELECT status as name, COUNT(*) as value 
            FROM logs 
            GROUP BY status
        `;
        const [severityRows] = await db.execute(severityQuery);

        // 2. Fetch Recent Attack Trend (Last 24 hours bucketed by hour)
        const trendQuery = `
            SELECT DATE_FORMAT(timestamp, '%H:00') as time, COUNT(*) as count 
            FROM logs 
            WHERE timestamp >= NOW() - INTERVAL 24 HOUR
            GROUP BY time
            ORDER BY time ASC
        `;
        const [trendRows] = await db.execute(trendQuery);

        // 3. Fetch Top Attacking IPs
        const topIPsQuery = `
            SELECT ip as ip_address, COUNT(*) as count 
            FROM logs 
            GROUP BY ip 
            ORDER BY count DESC 
            LIMIT 5
        `;
        const [ipRows] = await db.execute(topIPsQuery);

        res.json({
            severityData: severityRows,
            trendData: trendRows,
            topIPs: ipRows,
            totalBlocked: autoResponse.blockedIPs.size
        });

    } catch (err) {
        console.error("❌ [SECURITY API] Stats failed:", err.message);
        res.status(500).json({ error: err.message });
    }
});

/**
 * @route   POST /api/security/simulate
 * @desc    Trigger mock threat patterns for SOAR testing
 */
router.post('/simulate', async (req, res) => {
    const { type, ip } = req.body;
    const io = req.app.get('socketio');
    const syslogService = require('../services/syslogService');

    let logPattern = '';
    const targetIp = ip || "10.0.0.99";

    // 🎭 [SIMULATION DECK]
    switch (type) {
        case 'BRUTE_FORCE':
            logPattern = `%SEC-3-IPACCESSLOGP: list 101 denied tcp ${targetIp}(1234) -> 172.16.1.1(80), 1 packet`;
            break;
        case 'PORT_VIOLATION':
            logPattern = `%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation from MAC 00:AA:BB:CC on port Fa0/1. Incoming IP: ${targetIp}`;
            break;
        case 'DDoS':
            logPattern = `%SYS-2-MEM_LOW: Memory running low due to excessive connections from ${targetIp}`;
            break;
        default:
            return res.status(400).json({ error: "Invalid simulation type" });
    }

    // 🛰️ EXECUTE SYSTEM IMPACT
    console.log(`📡 [SIM] Executing ${type} Attack from ${targetIp}`);
    
    // Pass to the live processor (as if it came from UDP)
    // We mock the dgram callback
    await syslogService.handleMessage(Buffer.from(logPattern), { address: targetIp }, io);

    res.json({ success: true, message: `Attack ${type} triggered from ${targetIp}` });
});

module.exports = router;
