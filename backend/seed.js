const db = require('./db');
const { v4: uuidv4 } = require('uuid'); // We might need to install uuid or just use crypto

async function seed() {
    try {
        console.log("Seeding sample data...");

        // Sample Devices
        const devices = [
            {
                id: 'device-1',
                name: 'Smart Camera',
                ip_address: '192.168.1.10',
                manufacturer: 'Arlo',
                firmware_version: '1.2.3',
                type: 'smart-home',
                status: 'safe',
                security_score: 95
            },
            {
                id: 'device-2',
                name: 'Industrial Gateway',
                ip_address: '10.0.0.50',
                manufacturer: 'Siemens',
                firmware_version: '4.5.1',
                type: 'industrial',
                status: 'warning',
                security_score: 65
            },
            {
                id: 'device-3',
                name: 'Heart Monitor',
                ip_address: '172.16.1.100',
                manufacturer: 'Medtronic',
                firmware_version: '2.0.0',
                type: 'healthcare',
                status: 'critical',
                security_score: 25
            }
        ];

        for (const device of devices) {
            await db.execute(
                'INSERT OR IGNORE INTO devices (id, name, ip_address, manufacturer, firmware_version, type, status, security_score) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [device.id, device.name, device.ip_address, device.manufacturer, device.firmware_version, device.type, device.status, device.security_score]
            );
            console.log(`Added device: ${device.name}`);
        }

        // Sample activity logs
        const logs = [
            { device_id: 'device-1', action: 'Device joined network', details: 'Smart Camera connected via WiFi', category: 'system' },
            { device_id: 'device-2', action: 'Scan performed', details: 'Warning: Outdated firmware detected (CVE-2023-XXXX)', category: 'scan' },
            { device_id: 'device-3', action: 'Security Alert', details: 'Critical: Unencrypted data transmission detected', category: 'alert' }
        ];

        for (const log of logs) {
            await db.execute(
                'INSERT INTO activity_logs (device_id, action, details, category) VALUES (?, ?, ?, ?)',
                [log.device_id, log.action, log.details, log.category]
            );
            console.log(`Added log for: ${log.device_id}`);
        }

        console.log("Seeding complete!");
        process.exit(0);
    } catch (err) {
        console.error("Error seeding data:", err);
        process.exit(1);
    }
}

seed();
