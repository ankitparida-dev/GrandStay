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

const readData = () => JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

module.exports = { readData, writeData };