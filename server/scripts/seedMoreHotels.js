const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); 

const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

const images = [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1551882547-ff40c0d13c11?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=800&auto=format&fit=crop"
];

const cities = [
    "Paris, France", "London, UK", "New York, USA", "Tokyo, Japan", "Dubai, UAE",
    "Sydney, Australia", "Rome, Italy", "Barcelona, Spain", "Singapore", "Bangkok, Thailand",
    "Cape Town, South Africa", "Rio de Janeiro, Brazil", "Istanbul, Turkey", "Mumbai, India", "Toronto, Canada",
    "Berlin, Germany", "Amsterdam, Netherlands", "Seoul, South Korea", "Mexico City, Mexico", "Madrid, Spain"
];

const hotelNames = [
    "Grand Plaza", "Royal Residency", "Luxury Suites", "Ocean View", "Mountain Retreat",
    "City Central", "The Ritz", "Sunset Resort", "Palm Inn", "Heritage Hotel",
    "Golden Sands", "Blue Lagoon", "Urban Oasis", "The Regent", "Bay View"
];

const generateHotels = () => {
    const hotels = [];
    for (let i = 0; i < 60; i++) {
        const city = cities[Math.floor(Math.random() * cities.length)];
        const name = hotelNames[Math.floor(Math.random() * hotelNames.length)];
        
        hotels.push({
            name: `${name} ${city.split(',')[0]}`, // e.g., "Grand Plaza Paris"
            location: city,
            price: Math.floor(Math.random() * 350) + 80, // Random price between $80 and $430
            image: images[Math.floor(Math.random() * images.length)],
            amenities: ["WiFi", "Pool", "Spa", "Restaurant", "Gym"].sort(() => 0.5 - Math.random()).slice(0, 3),
            description: `Experience luxury at its finest at the ${name} in ${city}.`
        });
    }
    return hotels;
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB...");
    
    const newHotels = generateHotels();
    await Hotel.insertMany(newHotels);
    
    console.log(`✅ Successfully added ${newHotels.length} new hotels from around the world!`);
    process.exit();
}).catch((err) => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});