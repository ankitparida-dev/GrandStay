const fs = require('fs');
const path = require('path');
const logFile = path.join(__dirname, '../server.log');

const logActivity = (message) => {
    const timestamp = new Date().toISOString();
    fs.appendFile(logFile, `[${timestamp}] ${message}\n`, (err) => {
        if (err) console.error("Log error:", err);
    });
};

module.exports = logActivity;