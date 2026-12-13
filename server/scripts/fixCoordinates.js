const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

// Dictionary of major cities and their GPS coordinates
const cityCoords = {
    "Paris": { lat: 48.8566, lng: 2.3522 },
    "London": { lat: 51.5074, lng: -0.1278 },
    "New York": { lat: 40.7128, lng: -74.0060 },
    "Tokyo": { lat: 35.6762, lng: 139.6503 },
    "Dubai": { lat: 25.2048, lng: 55.2708 },
    "Sydney": { lat: -33.8688, lng: 151.2093 },
    "Rome": { lat: 41.9028, lng: 12.4964 },
    "Barcelona": { lat: 41.3874, lng: 2.1686 },
    "Singapore": { lat: 1.3521, lng: 103.8198 },
    "Bangkok": { lat: 13.7563, lng: 100.5018 },
    "Cape Town": { lat: -33.9249, lng: 18.4241 },
    "Rio de Janeiro": { lat: -22.9068, lng: -43.1729 },
    "Istanbul": { lat: 41.0082, lng: 28.9784 },
    "Mumbai": { lat: 19.0760, lng: 72.8777 },
    "Toronto": { lat: 43.6510, lng: -79.3470 }
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB...");
    
    const hotels = await Hotel.find({});
    console.log(`Found ${hotels.length} hotels to update.`);

    for (let hotel of hotels) {
        // Extract the city name from the location string (e.g., "Paris, France" -> "Paris")
        const cityName = hotel.location.split(',')[0].trim();
        
        if (cityCoords[cityName]) {
            // Add a tiny random offset so pins in the same city don't perfectly overlap
            hotel.latitude = cityCoords[cityName].lat + (Math.random() - 0.5) * 0.1;
            hotel.longitude = cityCoords[cityName].lng + (Math.random() - 0.5) * 0.1;
            await hotel.save();
        }
    }

    console.log("✅ All hotels updated with GPS coordinates!");
    process.exit();
}).catch((err) => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});