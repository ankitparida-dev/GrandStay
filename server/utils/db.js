const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '../data.json');

const readData = () => JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const writeData = (data) => fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));

module.exports = { readData, writeData };