const path = require('path');
const fs = require('fs');

async function debugBackend() {
    console.log('--- Backend Requirement Debugger ---');
    console.log('Current __dirname:', __dirname);
    console.log('CWD:', process.cwd());

    const modules = [
        'dotenv',
        'express',
        'cors',
        'body-parser',
        'http',
        'socket.io',
        'mysql2/promise',
        './db.js',
        './services/aiAnalyzer.js',
        './services/autoResponse.js',
        './services/syslogService.js',
        './routes/security.js',
        './routes/logs.js'
    ];

    for (const mod of modules) {
        try {
            console.log(`Testing require('${mod}')...`);
            if (mod.startsWith('.')) {
                require(path.join(__dirname, mod));
            } else {
                require(mod);
            }
            console.log(`✅ Success: ${mod}`);
        } catch (err) {
            console.error(`❌ FAILED: ${mod}`);
            console.error(`Error Type: ${err.name}`);
            console.error(`Error Message: ${err.message}`);
            if (err.code === 'MODULE_NOT_FOUND') {
                console.error(`Module not found detail: ${err.stack.split('\n')[0]}`);
            } else {
                console.error(err.stack);
            }
            console.log('---------------------------');
        }
    }
}

debugBackend();
