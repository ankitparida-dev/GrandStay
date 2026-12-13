const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

// A list of beautiful hotel images from Unsplash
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

mongoose.connect(process.env.MONGO_URI).then(async () => {
    console.log("Connected to MongoDB...");
    
    const hotels = await Hotel.find({});
    console.log(`Found ${hotels.length} hotels to update.`);

    for (let i = 0; i < hotels.length; i++) {
        const hotel = hotels[i];
        
        // 1. Fix the price (Random realistic price between $80 and $400)
        hotel.price = Math.floor(Math.random() * 320) + 80; 
        
        // 2. Fix the image (Assign a random image from the list)
        hotel.image = hotelImages[Math.floor(Math.random() * hotelImages.length)];

        // 3. Fix the name (Remove underscores if any)
        hotel.name = hotel.name.replace(/_/g, ' ');

        // 4. Fix the amenities (Give them some real ones)
        hotel.amenities = ["WiFi", "Pool", "Spa", "Restaurant"];

        await hotel.save();
    }

    console.log("✅ All hotels updated with real prices and images!");
    process.exit();
}).catch((err) => {
    console.error("❌ Error:", err.message);
    process.exit(1);
});