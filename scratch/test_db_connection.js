const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

async function test() {
    console.log("Connecting to:", process.env.DB_HOST);
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT),
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            ssl: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: true
            }
        });
        console.log("✅ Success!");
        await connection.end();
    } catch (err) {
        console.error("❌ Error info:", err);
    }
}
test();
