const mysql = require('mysql2/promise');
require('dotenv').config();

const commonPasswords = ['', 'root', 'password', 'admin', '123456', '1234'];

async function test() {
    console.log("🔍 Testing common MySQL passwords for user 'root'...");
    
    for (const pwd of commonPasswords) {
        try {
            const connection = await mysql.createConnection({
                host: process.env.DB_HOST || 'localhost',
                user: 'root',
                password: pwd
            });
            console.log(`\n✅ SUCCESS! Connection established with password: "${pwd}"`);
            console.log(`\n👉 Please update your .env file to: DB_PASSWORD=${pwd}`);
            await connection.end();
            return;
        } catch (err) {
            if (err.errno === 1045) {
                console.log(`❌ Failed with password: "${pwd}"`);
            } else if (err.errno === 1049) {
                console.log(`\n✅ Password "${pwd}" is correct, but database "${process.env.DB_NAME}" does not exist yet.`);
                console.log(`👉 Update your .env to DB_PASSWORD=${pwd} and I will help you create the database next!`);
                return;
            } else {
                console.log(`⚠️ Unexpected error with "${pwd}":`, err.message);
            }
        }
    }
    
    console.log("\n❌ None of the common passwords worked.");
    console.log("Please check your MySQL installation settings for the root password.");
}

test();
