// utils/cli.js
const readline = require('readline');
const fs = require('fs');
const path = require('path');
const { readData } = require('./db');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const startCLI = () => {
    console.log("\n💻 Admin CLI Initialized. Type 'help' for commands.\n");
    
    rl.on('line', (input) => {
        const command = input.trim().toLowerCase();

        switch (command) {
            case 'help':
                console.log("Commands: \n - status : Check server & database stats\n - clear-logs : Delete server log file\n - exit : Stop server");
                break;
            case 'status':
                try {
                    const data = readData();
                    console.log(`📊 STATUS: ${data.hotels.length} Hotels | ${data.users.length} Users | ${data.bookings.length} Bookings`);
                } catch (err) {
                    console.log("❌ Error reading database.");
                }
                break;
            case 'clear-logs':
                // CHANGED: server.log -> server_log.txt
                const logPath = path.join(__dirname, '../server_log.txt'); 
                if (fs.existsSync(logPath)) {
                    fs.writeFileSync(logPath, ''); 
                    console.log("🧹 Logs cleared.");
                } else {
                    console.log("No logs found.");
                }
                break;
            case 'exit':
                console.log("Shutting down server...");
                process.exit(0);
                break;
            default:
                if (command !== '') console.log(`Unknown command: ${command}`);
        }
    });
};

module.exports = startCLI;