const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

async function checkSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('--- Devices Table Schema ---');
        const [rows] = await connection.query('DESCRIBE devices');
        console.table(rows);

        await connection.end();
    } catch (err) {
        console.error('Error checking schema:', err.message);
    }
}

checkSchema();
