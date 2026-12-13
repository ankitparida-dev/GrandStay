const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); 

const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
const Event = require('../models/Event');
require('dotenv').config();

const cities = [
    "Paris, France", "London, UK", "New York, USA", "Tokyo, Japan", "Dubai, UAE",
    "Sydney, Australia", "Rome, Italy", "Barcelona, Spain", "Singapore", "Bangkok, Thailand",
    "Cape Town, South Africa", "Rio de Janeiro, Brazil", "Istanbul, Turkey", "Mumbai, India", "Toronto, Canada"
];

// Real coordinates for each city
const cityCoordinates = {
    "Paris, France": { lat: 48.8566, lng: 2.3522 },
    "London, UK": { lat: 51.5074, lng: -0.1278 },
    "New York, USA": { lat: 40.7128, lng: -74.0060 },
    "Tokyo, Japan": { lat: 35.6762, lng: 139.6503 },
    "Dubai, UAE": { lat: 25.2048, lng: 55.2708 },
    "Sydney, Australia": { lat: -33.8688, lng: 151.2093 },
    "Rome, Italy": { lat: 41.9028, lng: 12.4964 },
    "Barcelona, Spain": { lat: 41.3874, lng: 2.1686 },
    "Singapore": { lat: 1.3521, lng: 103.8198 },
    "Bangkok, Thailand": { lat: 13.7563, lng: 100.5018 },
    "Cape Town, South Africa": { lat: -33.9249, lng: 18.4241 },
    "Rio de Janeiro, Brazil": { lat: -22.9068, lng: -43.1729 },
    "Istanbul, Turkey": { lat: 41.0082, lng: 28.9784 },
    "Mumbai, India": { lat: 19.0760, lng: 72.8777 },
    "Toronto, Canada": { lat: 43.6510, lng: -79.3470 }
};

const hotelNames = ["Grand Plaza", "Royal Residency", "Luxury Suites", "Ocean View", "Mountain Retreat", "City Central", "The Ritz", "Sunset Resort", "Palm Inn", "Heritage Hotel"];
const eventNames = ["Global Summit", "Music Fest", "Tech Expo", "Food Festival", "Art Gala", "Startup Pitch", "Film Premiere", "Wedding Expo", "Fashion Week", "Cultural Night"];
const eventTypes = ["Conference", "Concert", "Exhibition", "Festival", "Networking", "Wedding", "Social Event"];

const hotelImages = [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542314831-c6a4d1424e81?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1551882547-ff40c0d13c11?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?q=80&w=800&auto=format&fit=crop"
];

const eventImages = [
    "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511578314322-379afb476865?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop"
];

const generateData = () => {
    const hotels = [];
    const events = [];
    
    for (let i = 0; i < 100; i++) {
        const city = cities[Math.floor(Math.random() * cities.length)];
        const name = hotelNames[Math.floor(Math.random() * hotelNames.length)];
        const coords = cityCoordinates[city] || { lat: 0, lng: 0 };

        hotels.push({
            name: `${name} ${city.split(',')[0]}`,
            location: city,
            price: Math.floor(Math.random() * 370) + 80,
            image: hotelImages[i % hotelImages.length],
            amenities: ["WiFi", "Pool", "Spa", "Restaurant", "Gym"].sort(() => 0.5 - Math.random()).slice(0, 3),
            description: `Experience luxury at its finest at the ${name} in ${city}.`,
            // Add small random offset to prevent exact overlaps
            latitude: coords.lat + (Math.random() - 0.5) * 0.1, 
            longitude: coords.lng + (Math.random() - 0.5) * 0.1
        });
    }

    for (let i = 0; i < 100; i++) {
        const city = cities[Math.floor(Math.random() * cities.length)];
        const name = eventNames[Math.floor(Math.random() * eventNames.length)];
        
        events.push({
            name: `${name} ${city.split(',')[0]}`,
            location: city,
            date: new Date(Date.now() + Math.random() * 60 * 24 * 60 * 60 * 1000),
            type: eventTypes[Math.floor(Math.random() * eventTypes.length)],
            price: Math.floor(Math.random() * 200) + 50,
            image: eventImages[i % eventImages.length],
            description: `Join us for the ${name} in ${city}.`
        });
    }

    return { hotels, events };
};

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB...");
    const { hotels, events } = generateData();
    
    await Hotel.deleteMany({});
    await Event.deleteMany({});
    
    await Hotel.insertMany(hotels);
    console.log(`✅ Added ${hotels.length} hotels with real coordinates!`);
    
    await Event.insertMany(events);
    console.log(`✅ Added ${events.length} events!`);
    
    process.exit();
}).catch((err) => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});