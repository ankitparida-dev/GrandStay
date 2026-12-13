// seed.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']); // <-- FIX FOR DNS ERROR

const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

const hotels = [
    {
        name: "The Azure Grand Hotel",
        location: "Bali, Indonesia",
        price: 189,
        image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=800&auto=format&fit=crop",
        amenities: ["Pool", "Spa", "WiFi"],
        description: "Experience luxury at its finest with breathtaking ocean views."
    },
    {
        name: "Skyline Residency",
        location: "New York, USA",
        price: 142,
        image: "https://images.unsplash.com/photo-1551882547-ff40c0d13c11?q=80&w=800&auto=format&fit=crop",
        amenities: ["Gym", "Restaurant", "WiFi"],
        description: "Modern comfort in the heart of Manhattan."
    },
    {
        name: "Coral Bay Resort",
        location: "Maldives",
        price: 275,
        image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=800&auto=format&fit=crop",
        amenities: ["Pool", "Spa", "Beach Access"],
        description: "Escape to paradise with private beach access."
    }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB...");
    await Hotel.deleteMany();
    await Hotel.insertMany(hotels);
    console.log("✅ Hotels seeded into MongoDB!");
    process.exit();
}).catch((err) => {
    console.error("❌ Seeding Error:", err.message);
    process.exit(1);
});