// utils/cli.js
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const startCLI = () => {
    console.log("\n💻 Admin CLI Initialized. Type 'help' for commands.\n");
    
    rl.on('line', async (input) => {
        const command = input.trim().toLowerCase();

        switch (command) {
            case 'help':
                console.log("Commands: \n - status : Check server & database stats\n - clear-logs : Delete server log file\n - exit : Stop server");
                break;
            case 'status':
                try {
                    // FIX: Use Mongoose models instead of data.json
                    const Hotel = require('../models/Hotel');
                    const User = require('../models/User');
                    const Booking = require('../models/Booking');
                    
                    const [hotels, users, bookings] = await Promise.all([
                        Hotel.countDocuments(),
                        User.countDocuments(),
                        Booking.countDocuments()
                    ]);
                    console.log(`📊 STATUS: ${hotels} Hotels | ${users} Users | ${bookings} Bookings`);
                } catch (err) {
                    console.log("❌ Error reading database. Make sure MongoDB is connected.");
                }
                break;
            case 'clear-logs':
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