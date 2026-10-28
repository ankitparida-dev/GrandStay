// utils/db.js
const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '../data.json');

// Check if file exists, if not, create it with default structure
if (!fs.existsSync(dataPath)) {
    const defaultData = { users: [], hotels: [], bookings: [] };
    fs.writeFileSync(dataPath, JSON.stringify(defaultData, null, 2));
    console.log("⚠️ data.json was missing. Created a new empty database.");
}

const readData = () => {
    try {
        return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    } catch (error) {
        console.error("❌ Error reading data.json:", error.message);
        return { users: [], hotels: [], bookings: [] }; // Fallback
    }
};

const writeData = (data) => {
    try {
        fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
        console.log("✅ Data successfully saved to data.json");
    } catch (error) {
        // This catches the crash! The server will NOT drop the connection.
        console.error("❌ Failed to write to data.json:", error.message);
        throw new Error("Database write failed"); 
    }
};

module.exports = { readData, writeData };