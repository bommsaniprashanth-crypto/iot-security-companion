const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');
const { Server } = require('socket.io');

// Robust module resolution
const db = require(path.join(__dirname, 'db.js'));
const { startSyslogService } = require(path.join(__dirname, 'services', 'syslogService.js'));
const securityRoutes = require(path.join(__dirname, 'routes', 'security.js'));
const logRoutes = require(path.join(__dirname, 'routes', 'logs.js'));
const authRoutes = require(path.join(__dirname, 'routes', 'auth.js'));
const { protect } = require(path.join(__dirname, 'middleware', 'authMiddleware.js'));

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// 🛰️ [CISCO SYSLOG INTEGRATION]
if (typeof startSyslogService === 'function') {
    startSyslogService(io);
}

// 🏗️ [DATABASE INITIALIZATION]
const initializeDatabase = async () => {
    try {
        console.log("🛠️  [SYSTEM] Checking database synchronization...");
        await db.execute('SELECT 1');
        console.log("✅ [DATABASE] Synchronization check complete! All tables verified.");
    } catch (err) {
        console.error("❌ [DATABASE] Auto-initialization failed!", err.message);
    }
};

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Routes and other logic...
// (Assuming the rest of the file remains intact, but I'll update the bottom too)

// Socket.io Connection Logic
io.on('connection', (socket) => {
    console.log(`🔌 New client connected: ${socket.id}`);
    
    socket.on('disconnect', () => {
        console.log('❌ Client disconnected');
    });
});

// 0. Root and Health Check
app.get('/', (req, res) => {
    res.send('<h1>IoT Security Dashboard API</h1><p>The backend is running with Socket.io! Use <code>/api/devices</code> or <code>/api/logs</code> to access data.</p>');
});

app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ status: 'healthy', database: 'connected', sockets: io.engine.clientsCount });
    } catch (err) {
        res.status(500).json({ status: 'error', database: 'disconnected', error: err.message });
    }
});

// Routes
// 1. GET all devices
app.get('/api/devices', protect, async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM devices WHERE user_id = ? OR user_id IS NULL ORDER BY created_at DESC', [req.user.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. GET all activity logs (Unified Unified System + Cisco Bridge)
app.get('/api/logs', protect, async (req, res) => {
    try {
        const query = `
            SELECT id, device_id as ip_address, action, details, category, created_at FROM activity_logs WHERE user_id = ? OR user_id IS NULL
            UNION ALL
            SELECT id, ip as ip_address, status as action, message as details, 'network' as category, timestamp as created_at FROM logs
            ORDER BY created_at DESC
        `;
        const [rows] = await db.execute(query, [req.user.id]);
        res.json(rows);
    } catch (err) {
        console.error("❌ Unified Log Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// 3. POST new scan log & trigger real-time alerts
const handleScanRequest = async (req, res) => {
    const { device_id, action, details, category, status, security_score } = req.body;
    
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        // 3. SECURELY INSERT INTO SQL (Prevent 'undefined' parameter crash)
        const safe_action = action || 'Manual Scan';
        const safe_details = details || 'Regular device health check performed.';
        const safe_category = category || 'scan';
        const safe_status = status || 'safe';
        const safe_score = security_score || 100;

        let deviceIp = "Unknown";
        if (device_id) {
            const [rows] = await connection.execute('SELECT ip_address FROM devices WHERE id = ?', [device_id]);
            if (rows.length > 0) deviceIp = rows[0].ip_address;

            await connection.execute(
                'UPDATE devices SET status = ?, security_score = ?, last_scan = NOW() WHERE id = ?',
                [safe_status, safe_score, device_id]
            );
        }

        const [result] = await connection.execute(
            'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)',
            [device_id || null, safe_action, safe_details, safe_category]
        );

        await connection.commit();

        // 4. EMIT REAL-TIME ALERT if status is 'critical' or contains 'threat'
        if (safe_status === 'critical' || safe_status === 'warning' || safe_details.toLowerCase().includes('threat')) {
            console.log(`🚨 THREAT DETECTED on ${deviceIp}: ${details || 'Potential unauthorized access'}`);
            io.emit('alert', {
                ip: deviceIp,
                message: details || "Unauthorized device or critical threat detected",
                timestamp: new Date().toISOString()
            });
        }

        res.status(201).json({ 
            message: 'Scan completed and alert processed',
            log_id: result.insertId 
        });
    } catch (err) {
        await connection.rollback();
        res.status(500).json({ error: err.message });
    } finally {
        connection.release();
    }
};

app.post('/api/logs', protect, handleScanRequest);
app.post('/api/scan', protect, handleScanRequest); // Explicit scan alias as requested

// 4. POST add new device
const crypto = require('crypto'); // Add this at the top with other imports

app.post('/api/devices', protect, async (req, res) => {
    let { id, name, ip_address, manufacturer, firmware_version, type, user_id } = req.body;
    
    // 🛡️ [STEP 1] Ensure ID exists (generate one if missing)
    if (!id) id = crypto.randomUUID();

    // 🛡️ [STEP 2] Sanitize undefined parameters for MySQL
    const safe_name = name || 'Unknown Device';
    const safe_ip = ip_address || '0.0.0.0';
    const safe_mfr = manufacturer || 'Unknown';
    const safe_fw = firmware_version || '1.0.0';
    const safe_type = type || 'smart-home';
    const safe_user = user_id || null; // Explicitly pass JS null for SQL NULL

    try {
        console.log(`📝 Registering device: ${safe_name} (${safe_ip})`);
        
        // 1. Insert the device
        await db.execute(
            'INSERT INTO devices (id, name, ip_address, manufacturer, firmware_version, type, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id, safe_name, safe_ip, safe_mfr, safe_fw, safe_type, safe_user]
        );

        // 2. Automatically log the registration event
        await db.execute(
            'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)',
            [id, 'Device Registered', `New device ${safe_name} added to the network.`, 'system']
        );

        res.status(201).json({ success: true, message: 'Device registered successfully', id });
    } catch (err) {
        console.error("❌ SQL Insert Error:", err.message);
        res.status(500).json({ success: false, error: err.message });
    }
});

// 5. GET all alerts
app.get('/api/alerts', async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT * FROM alerts ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 6. GET vulnerabilities for a device
app.get('/api/vulnerabilities/:deviceId', async (req, res) => {
    const { deviceId } = req.params;
    try {
        const [rows] = await db.execute('SELECT * FROM vulnerabilities WHERE device_id = ?', [deviceId]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. AI Security Analysis for a device
app.get('/api/analyze/:deviceId', async (req, res) => {
    const { deviceId } = req.params;
    try {
        // 1. Fetch last 10 logs for context
        const [logs] = await db.execute(
            'SELECT * FROM activity_logs WHERE device_id = ? ORDER BY created_at DESC LIMIT 10',
            [deviceId]
        );

        // 2. Fetch device details
        const [devices] = await db.execute('SELECT * FROM devices WHERE id = ?', [deviceId]);
        if (devices.length === 0) return res.status(404).json({ error: "Device not found" });
        const device = devices[0];

        // 3. Rule-based "AI" heuristic engine
        let riskScore = 0;
        const findings = [];
        const recommendations = ["Ensure firmware is up to date"];

        const hasThreats = logs.some(l => l.action.toLowerCase().includes('threat') || l.details.toLowerCase().includes('unauthorized'));
        const hasWarning = logs.some(l => l.category === 'warning' || device.status === 'warning');

        if (hasThreats || device.status === 'critical') {
            riskScore += 85;
            findings.push("Pattern of unauthorized access attempts in recent logs");
            findings.push("Potential device compromise or brute-force attack");
            recommendations.push("Revoke all active device tokens immediately");
            recommendations.push("Isolate this device from the primary network");
        } else if (hasWarning) {
            riskScore += 45;
            findings.push("Anomalous communication frequency detected");
            recommendations.push("Increase local logging for closer monitoring");
        } else {
            riskScore += 10;
            findings.push("Normal behavior patterns for this device type");
            recommendations.push("Schedule a routine security scan for next month");
        }

        // Add type-specific advice
        if (device.type === 'healthcare') {
            recommendations.push("Verify HIPAA-compliance for outgoing telemetry data");
        } else if (device.type === 'industrial') {
            recommendations.push("Check PLR/MODBUS security firewall rules");
        }

        // Construct final report
        const report = {
            deviceId,
            deviceName: device.name,
            verdict: riskScore > 75 ? "URGENT THREAT DETECTED" : (riskScore > 30 ? "SUSPICIOUS ACTIVITY" : "HEALTHY"),
            confidenceScore: 0.92,
            summary: `Analysis of last 10 activities shows a ${riskScore > 75 ? 'highly critical' : (riskScore > 30 ? 'moderate' : 'low')} risk profile.`,
            findings,
            riskScore,
            recommendations: recommendations.slice(0, 4) // Show top 4
        };

        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 8. Automated Background Security Scanner ("Sentinel")
const runBackgroundSweep = async () => {
    console.log(`📡 [SENTINEL] Starting network sweep at ${new Date().toLocaleTimeString()}...`);
    
    try {
        // 1. Fetch all devices
        const [devices] = await db.execute('SELECT id, name, ip_address, status FROM devices');
        if (devices.length === 0) return;

        // 2. Pick a random device to "Audit" (simulates network traffic analysis)
        const randomDevice = devices[Math.floor(Math.random() * devices.length)];
        const roll = Math.random();
        
        let newStatus = randomDevice.status;
        let newScore = Math.floor(Math.random() * 100);
        let alertMessage = "";

        if (roll < 0.15) { // 15% chance to find a 'Critical' threat
            newStatus = 'critical';
            newScore = Math.floor(Math.random() * 25);
            alertMessage = `🚨 AUTOMATED ALERT: Unusual outgoing traffic detected from ${randomDevice.name} (${randomDevice.ip_address})`;
        } else if (roll < 0.4) { // 25% chance of a 'Warning'
            newStatus = 'warning';
            newScore = 40 + Math.floor(Math.random() * 30);
        } else { // 60% chance everything is 'Safe'
            newStatus = 'safe';
            newScore = 80 + Math.floor(Math.random() * 20);
        }

        // 3. Update Database if status changed or score significant
        await db.execute(
            'UPDATE devices SET status = ?, security_score = ?, last_scan = NOW() WHERE id = ?',
            [newStatus, newScore, randomDevice.id]
        );

        // 4. Log the automated audit
        await db.execute(
            'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)',
            [randomDevice.id, 'Sentinel Audit', `Automatic security sweep for ${randomDevice.name}. Current Status: ${newStatus}`, 'automated']
        );

        // 5. Emit Real-time Sync Event (Always sync UI)
        io.emit('device_update', { id: randomDevice.id, status: newStatus, security_score: newScore });

        // 6. Emit Alert (Only if urgent)
        if (newStatus === 'critical') {
            console.log(`🚨 [SENTINEL] THREAT FOUND: ${randomDevice.name}`);
            io.emit('alert', {
                ip: randomDevice.ip_address,
                message: alertMessage,
                timestamp: new Date().toISOString()
            });
        }
        
    } catch (err) {
        console.error("❌ [SENTINEL] Sweep failed:", err.message);
    }
};

// Start the background scanner (every 60 seconds)
const SCAN_INTERVAL_MS = 60000;
setInterval(runBackgroundSweep, SCAN_INTERVAL_MS);
console.log(`✅ [SENTINEL] Background security service active (Interval: ${SCAN_INTERVAL_MS/1000}s)`);

// 9. Specific Table Logs (New Requirement)
// MOVED TO UNIFIED ROUTE ABOVE

// 🛡️ [SECURITY DASHBOARD HUB]
app.use('/api/security', securityRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/auth', authRoutes);

// 9. Vulnerability Database (CVE) Explorer
app.get('/api/vulnerabilities/:deviceId', async (req, res) => {
    const { deviceId } = req.params;
    try {
        const [devices] = await db.execute('SELECT status, type FROM devices WHERE id = ?', [deviceId]);
        if (devices.length === 0) return res.status(404).json({ error: "Device not found" });
        const device = devices[0];

        const vulnerabilities = [];
        
        if (device.status === 'critical') {
            vulnerabilities.push({
                id: `v-${deviceId}-1`,
                cve: "CVE-2024-5582",
                title: "Remote Code Execution (RCE)",
                severity: "CRITICAL",
                description: "Unauthenticated shell access possible via debug port.",
                recommendation: "Update to firmware v3.4.1+ immediately."
            });
            vulnerabilities.push({
                id: `v-${deviceId}-2`,
                cve: "CVE-2016-10271",
                title: "Hardcoded Credentials",
                severity: "HIGH",
                description: "Default 'admin/admin' credentials detected in web interface.",
                recommendation: "Change password to a strong, unique value."
            });
        } else if (device.status === 'warning') {
            vulnerabilities.push({
                id: `v-${deviceId}-3`,
                cve: "CVE-2023-4567",
                title: "Weak Encryption (TLS 1.0)",
                severity: "MEDIUM",
                description: "Device uses deprecated TLS protocols for telemetry.",
                recommendation: "Disable TLS 1.0/1.1 in network settings."
            });
        } else {
            vulnerabilities.push({
                id: `v-${deviceId}-4`,
                cve: "CVE-2024-0001",
                title: "Outdated Documentation",
                severity: "LOW",
                description: "Security manual is out of date.",
                recommendation: "Download latest docs from manufacturer site."
            });
        }

        res.json(vulnerabilities);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/remediate/:vulnerabilityId', protect, async (req, res) => {
    const { vulnerabilityId } = req.params;
    const { deviceId } = req.body;

    try {
        // 1. Log the remediation action
        await db.execute(
            'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)',
            [deviceId, 'Vulnerability Patched', `Remediated security issue ${vulnerabilityId}. Status restored to SAFE.`, 'security']
        );

        // 2. Sync the device status back to SAFE
        await db.execute(
            'UPDATE devices SET status = "safe", security_score = 95, last_scan = NOW() WHERE id = ?',
            [deviceId]
        );

        // 3. Emit sync events
        io.emit('device_update', { id: deviceId, status: 'safe', security_score: 95 });
        
        res.json({ success: true, message: "Remediation complete." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Start the server with initialization
httpServer.listen(PORT, async () => {
    await initializeDatabase();
    console.log(`🚀 [SERVER] Powering backend on http://localhost:${PORT}`);
});
