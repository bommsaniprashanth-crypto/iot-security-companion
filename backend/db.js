const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// In SQLite, we just need a file path. Use a relative path so it stays in the backend folder.
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new Database(dbPath, { verbose: console.log });

console.log(`✅ [DATABASE] Using SQLite at: ${dbPath}`);

/**
 * Compatibility layer to mimic mysql2/promise pool.execute()
 * returns [rows, fields] format
 */
const execute = async (sql, params = []) => {
    try {
        const stmt = db.prepare(sql);
        
        // better-sqlite3 uses named params or positional ?. 
        // Our MySQL queries use ?.
        
        if (sql.trim().toLowerCase().startsWith('select')) {
            const rows = stmt.all(params);
            return [rows, null]; // [data, fields]
        } else {
            const result = stmt.run(params);
            // mysql2 returns a result object for non-selects
            return [{
                insertId: result.lastInsertRowid,
                affectedRows: result.changes
            }, null];
        }
    } catch (err) {
        console.error(`❌ [SQLITE ERROR] ${sql}`, err.message);
        throw err;
    }
};

module.exports = {
    execute,
    query: execute, // Alias for query
    db // Raw access if needed
};
