const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

async function init() {
    console.log("🚀 Initializing IoT Security Database (SQLite)...");
    
    // 1. Path to SQLite file
    const dbPath = path.join(__dirname, 'database.sqlite');
    
    // Delete existing file if it exists for a fresh start
    if (fs.existsSync(dbPath)) {
        console.log("🗑️ Removing old database file...");
        fs.unlinkSync(dbPath);
    }

    const db = new Database(dbPath, { verbose: console.log });

    try {
        // 2. Enable Foreign Keys
        db.pragma('foreign_keys = ON');

        // 3. Create Tables
        const tables = [
            // USERS
            `CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIMEDEFAULT NULL
            )`,
            // DEVICES
            `CREATE TABLE IF NOT EXISTS devices (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                ip_address TEXT NOT NULL,
                manufacturer TEXT,
                firmware_version TEXT,
                type TEXT DEFAULT 'smart-home',
                status TEXT DEFAULT 'safe',
                security_score INTEGER DEFAULT 100,
                last_scan DATETIME DEFAULT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT NULL,
                user_id TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )`,
            // ACTIVITY LOGS
            `CREATE TABLE IF NOT EXISTS activity_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT,
                action TEXT NOT NULL,
                details TEXT,
                category TEXT DEFAULT 'system',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                user_id TEXT,
                FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
            )`,
            // VULNERABILITIES
            `CREATE TABLE IF NOT EXISTS vulnerabilities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                device_id TEXT,
                name TEXT NOT NULL,
                description TEXT,
                severity TEXT NOT NULL,
                category TEXT,
                recommendation TEXT,
                standard TEXT,
                detected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                user_id TEXT,
                FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
            )`,
            // SYSTEM LOGS
            `CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ip TEXT,
                status TEXT,
                message TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )`
        ];

        for (const sql of tables) {
            db.prepare(sql).run();
        }
        
        console.log("✅ All tables created successfully in SQLite.");
        db.close();
        console.log("\n✨ Database setup complete! Run 'node seed.js' next.");

    } catch (err) {
        console.error("❌ Initialization failed:", err.message);
    }
}

init();
