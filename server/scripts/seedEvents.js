// server/seedEvents.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Keeps MongoDB connection stable

const mongoose = require('mongoose');
const Event = require('../models/Event');
require('dotenv').config();

const events = [
    {
        name: "Dream Wedding Expo",
        location: "Bali, Indonesia",
        date: new Date("2025-04-26"),
        type: "Wedding",
        price: 2500,
        image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop",
        description: "Discover the latest trends in wedding planning and connect with top vendors from around the world."
    },
    {
        name: "Global Business Summit",
        location: "New York, USA",
        date: new Date("2025-05-10"),
        type: "Conference",
        price: 1200,
        image: "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop",
        description: "Network with industry leaders, attend keynote speeches, and explore the future of business."
    },
    {
        name: "Luxury Gala Night",
        location: "Dubai, UAE",
        date: new Date("2025-06-15"),
        type: "Social Event",
        price: 850,
        image: "https://images.unsplash.com/photo-1519225421980-715cb0215aed?q=80&w=800&auto=format&fit=crop",
        description: "An evening of elegance, fine dining, and world-class entertainment at the heart of Dubai."
    }
];

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("✅ Connected to MongoDB...");
    await Event.deleteMany(); // Clear existing events to avoid duplicates
    await Event.insertMany(events);
    console.log("🎉 3 Events successfully seeded into MongoDB!");
    process.exit();
}).catch((err) => {
    console.error("❌ Seeding Error:", err.message);
    process.exit(1);
});