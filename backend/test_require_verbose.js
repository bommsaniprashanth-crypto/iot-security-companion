try {
    const dbPath = require.resolve('./db');
    console.log('Resolved db.js to:', dbPath);
    const db = require('./db');
    console.log('Successfully required db.js');
} catch (err) {
    console.error('Failed to resolve or require db.js:', err.message);
    console.error('Current __dirname:', __dirname);
    console.error('Contents of current directory:', require('fs').readdirSync(__dirname));
}
process.exit(0);
