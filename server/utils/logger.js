// utils/logger.js
const fs = require('fs');
const path = require('path');
// CHANGED: server.log -> server_log.txt
const logFile = path.join(__dirname, '../server_log.txt'); 

const logActivity = (message) => {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}\n`;

    if (fs.existsSync(logFile)) {
        const stats = fs.statSync(logFile);
        if (stats.size > 1024 * 1024) { 
            fs.writeFileSync(logFile, `[${timestamp}] LOG ROTATED: File size exceeded 1MB\n`);
        }
    }

    fs.appendFile(logFile, logMessage, (err) => {
        if (err) console.error("Log error:", err);
    });
};

module.exports = logActivity;