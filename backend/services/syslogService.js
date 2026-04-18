const dgram = require('dgram');
const path = require('path');
const db = require(path.join(__dirname, '..', 'db.js'));
const aiAnalyzer = require(path.join(__dirname, 'aiAnalyzer.js')); // 🧠 [AI BRAINS]
const autoResponse = require(path.join(__dirname, 'autoResponse.js')); // 🛡️ [SOAR GUARD]

/**
 * Cisco Syslog Service
 * Listens on UDP Port 514 and parses incoming network events.
 */
function startSyslogService(io) {
    const server = dgram.createSocket('udp4');

    server.on('error', (err) => {
        console.error(`❌ [SYSLOG] UDP Server Error: ${err.stack}`);
        server.close();
    });

    server.on('message', async (msg, rinfo) => {
        const rawMessage = msg.toString();
        const clientIp = rinfo.address;
        
        console.log(`📡 [SYSLOG] Packet received from ${clientIp}: ${rawMessage}`);

        try {
            // 🔍 Advanced Cisco Regex Parser
            // Matches: %FACILITY-SEVERITY-MNEMONIC: message
            const ciscoMatch = rawMessage.match(/%([A-Z0-9_]+)-([0-7])-([A-Z0-9_]+): (.*)/);
            
            let status = 'safe';
            let message = rawMessage;
            let category = 'network';

            if (ciscoMatch) {
                const [_, facility, severity, mnemonic, content] = ciscoMatch;
                
                // 🧠 [AI ANALYSIS ENGINE]
                const intelligence = aiAnalyzer.analyze(facility, severity, mnemonic, content);
                status = intelligence.severity;
                message = intelligence.explanation;
                category = intelligence.attackType;
                
                // 🛡️ [SOAR AUTOMATION]
                // Record threat and trigger auto-block if required
                await autoResponse.recordThreat(clientIp, status, io);
            }

            if (autoResponse.isBlocked(clientIp)) {
                 console.warn(`🛡️ [SOC] Blocking event from blacklisted entity: ${clientIp}`);
                 return; // Silently drop packets from blocked IPs
            }

            // 1. Persist to MySQL 'logs' table
            const query = 'INSERT INTO logs (ip, status, message) VALUES (?, ?, ?)';
            await db.execute(query, [clientIp, status.toUpperCase(), message]);

            // 2. Emit to Socket.io for Real-Time UI update
            io.emit('cisco_log', {
                ip: clientIp,
                status: status.toUpperCase(),
                message,
                category, // 🏺 Passing the specific security category
                timestamp: new Date().toISOString()
            });

            // 3. Trigger Global Security Alert if Critical
            if (status === 'critical') {
                io.emit('alert', {
                    ip: clientIp,
                    message: `🚨 SECURITY EVENT: ${message}`,
                    timestamp: new Date().toISOString()
                });
            }

        } catch (err) {
            console.error('❌ [SYSLOG] Failed to process log:', err.message);
        }
    });

    server.on('listening', () => {
        const address = server.address();
        console.log(`🕵️‍♂️ [SYSLOG] Cisco Listener active on ${address.address}:${address.port}`);
    });

    // 🛡️ Note: Port 514 may require admin privileges on some systems
    try {
        server.bind(514);
    } catch (e) {
        console.warn('⚠️ [SYSLOG] Port 514 failed. Retrying on 1514 (Non-root fallback).');
        server.bind(1514);
    }
}

module.exports = { startSyslogService };
