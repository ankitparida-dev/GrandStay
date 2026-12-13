const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);
const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

const coordinates = [
    { name: "The Azure Grand Hotel", lat: -8.4095, lng: 115.1889 }, // Bali
    { name: "Skyline Residency", lat: 40.7128, lng: -74.0060 },     // New York
    { name: "Coral Bay Resort", lat: 3.2028, lng: 73.2207 },        // Maldives
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to DB...");
    
    // 1. Update the specific hotels with exact coordinates
    for (let coord of coordinates) {
        await Hotel.updateOne(
            { name: coord.name }, 
            { $set: { latitude: coord.lat, longitude: coord.lng } }
        );
        console.log(`Updated ${coord.name}`);
    }

    // 2. For any hotel without coords (like the ones from RapidAPI), give them random coordinates
    const hotelsWithoutCoords = await Hotel.find({ latitude: { $exists: false } });
    
    for (let hotel of hotelsWithoutCoords) {
        // Generates a random lat/lng roughly in Europe/Asia
        hotel.latitude = 30 + Math.random() * 30;
        hotel.longitude = -10 + Math.random() * 50;
        await hotel.save();
    }
    
    console.log(`✅ Added random coordinates to ${hotelsWithoutCoords.length} other hotels!`);
    console.log("🎉 All done!");
    process.exit();
}).catch(err => {
    console.error("Error:", err);
    process.exit(1);
});