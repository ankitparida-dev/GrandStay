// server/fetchRapidHotels.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const axios = require('axios');
const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
require('dotenv').config();

const RAPIDAPI_KEY = 'b68fed710cmsh43fe276b024ed24p1ca620jsn819ba508334c'; // <-- PASTE YOUR KEY

// Add major cities from different continents
const CITIES = [
    'Paris', 'London', 'New York', 'Tokyo', 'Dubai', 
    'Sydney', 'Rome', 'Barcelona', 'Singapore', 'Bangkok',
    'Cape Town', 'Rio de Janeiro', 'Istanbul', 'Mumbai', 'Toronto'
];

// Generate future dates (30 days from now) to ensure availability
const getFutureDate = (daysFromNow) => {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD
};

const checkIn = getFutureDate(30);
const checkOut = getFutureDate(35);

async function fetchAndSaveHotels() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB...");
        console.log(`📅 Using dates: ${checkIn} to ${checkOut}`);

        let totalSaved = 0;

        for (const city of CITIES) {
            console.log(`\n🔍 Searching for hotels in ${city}...`);
            
            try {
                // 1. Get Destination ID
                const destResponse = await axios.get('https://booking-com15.p.rapidapi.com/api/v1/hotels/searchDestination', {
                    params: { query: city },
                    headers: {
                        'X-RapidAPI-Key': RAPIDAPI_KEY,
                        'X-RapidAPI-Host': 'booking-com15.p.rapidapi.com'
                    }
                });

                const destinations = destResponse.data.data;
                
                // Debug: Print available destination types
                console.log(`   Found ${destinations.length} destinations. Types:`, destinations.map(d => d.dest_type).join(', '));

                // Find the actual CITY
                const cityDest = destinations.find(d => d.dest_type === 'CITY' || d.dest_type === 'city' || d.search_type === 'city');
                
                if (!cityDest) {
                    console.log(`   ⚠️ No valid CITY found for ${city}. Trying first result...`);
                }

                const destId = cityDest ? cityDest.dest_id : (destinations[0] ? destinations[0].dest_id : null);

                if (!destId) {
                    console.log(`   ❌ Could not find any ID for ${city}`);
                    continue;
                }

                console.log(`   Using Destination ID: ${destId}`);

                // 2. Search Hotels
                const hotelResponse = await axios.get('https://booking-com15.p.rapidapi.com/api/v1/hotels/searchHotels', {
                    params: {
                        dest_id: destId,
                        search_type: 'CITY',
                        arrival_date: checkIn,
                        departure_date: checkOut,
                        adults: '2',
                        room_qty: '1',
                        page_number: '1',
                        currency_code: 'USD'
                    },
                    headers: {
                        'X-RapidAPI-Key': RAPIDAPI_KEY,
                        'X-RapidAPI-Host': 'booking-com15.p.rapidapi.com'
                    }
                });

                // Debug: Check if API returned an error message
                if (hotelResponse.data.status === false) {
                    console.log(`   ❌ API Error: ${hotelResponse.data.message}`);
                    continue;
                }

                const hotels = hotelResponse.data.data?.hotels;

                if (!hotels || hotels.length === 0) {
                    console.log(`   ⚠️ API returned 0 hotels for ${city}.`);
                    continue;
                }

                console.log(`   Found ${hotels.length} hotels. Saving...`);

                // 3. Save to DB
                for (const item of hotels) {
                    const h = item.property;
                    
                    const exists = await Hotel.findOne({ name: h.name });
                    if (!exists) {
                        await Hotel.create({
                            name: h.name,
                            location: city,
                            price: Math.round(h.priceBreakdown?.grossPrice?.value || (Math.random() * 200 + 100)), 
                            image: h.photoUrls?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
                            amenities: ['WiFi', 'Breakfast', 'Pool'],
                            description: `Experience a wonderful stay at ${h.name} in the heart of ${city}.`
                        });
                        totalSaved++;
                    }
                }
                console.log(`   ✅ Saved ${city} hotels.`);

            } catch (cityError) {
                console.log(`   ❌ Error fetching ${city}:`, cityError.response?.data?.message || cityError.message);
            }
        }

        console.log(`\n🎉 Finished! Total new hotels saved: ${totalSaved}`);
        process.exit();

    } catch (error) {
        console.error("❌ Database Error:", error.message);
        process.exit(1);
    }
}

fetchAndSaveHotels();