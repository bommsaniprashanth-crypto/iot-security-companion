const path = require('path');
const db = require(path.join(__dirname, '..', 'db.js'));

/**
 * SOAR Auto-Response Service
 * Monitors threat thresholds and automatically blacklists malicious IPs.
 */
class AutoResponse {
    constructor() {
        this.STRIKE_THRESHOLD = 5; // 🚦 5 Critical events = Automatic Block
        this.WINDOW_MS = 60000;    // ⏱️ 1-minute detection window
        this.activeStrikes = new Map(); // ip -> { count, lastSeen }
        this.blockedIPs = new Set();    // In-memory cache for fast lookups
    }

    /**
     * Records a threat and checks if auto-response is required.
     */
    async recordThreat(ip, severity, io) {
        if (severity !== 'CRITICAL') return; // Only trigger for high-impact events

        const now = Date.now();
        const state = this.activeStrikes.get(ip) || { count: 0, lastSeen: now };

        // Reset strike count if outside the window
        if (now - state.lastSeen > this.WINDOW_MS) {
            state.count = 1;
        } else {
            state.count += 1;
        }
        
        state.lastSeen = now;
        this.activeStrikes.set(ip, state);

        console.log(`🛡️ [SOAR] IP ${ip} Strike: ${state.count}/${this.STRIKE_THRESHOLD}`);

        // 🚦 [AUTO-RESPONSE TRIGGER]
        if (state.count >= this.STRIKE_THRESHOLD && !this.blockedIPs.has(ip)) {
            await this.blacklistIP(ip, io);
        }
    }

    async blacklistIP(ip, io) {
        this.blockedIPs.add(ip);
        console.warn(`🚨 [SOAR] AUTOMATIC BLOCK: IP ${ip} blacklisted due to repeated violations.`);

        try {
            // 1. Persist to DB (using the logs table for persistence or specific table)
            const query = 'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)';
            await db.execute(query, [
                ip, 
                'SOAR BLOCK', 
                `Automated response: IP ${ip} blacklisted after exceeding threat threshold.`, 
                'threat'
            ]);

            // 2. Emit Real-time Sync Event to Frontend
            io.emit('threat_blocked', {
                ip,
                reason: 'Repeated Critical Violations',
                timestamp: new Date().toISOString()
            });

            // 3. Emit Alert (The pulsing red UI effect)
            io.emit('alert', {
                ip,
                message: `🛡️ SOAR: IP ${ip} has been automatically blocked from the network.`,
                timestamp: new Date().toISOString()
            });

        } catch (err) {
            console.error("❌ [SOAR] DB Logging failed:", err.message);
        }
    }

    isBlocked(ip) {
        return this.blockedIPs.has(ip);
    }
}

module.exports = new AutoResponse();
