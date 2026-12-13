// server/fetchTicketmasterEvents.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Keeps MongoDB connection stable

const axios = require('axios');
const mongoose = require('mongoose');
const Event = require('../models/Event');
require('dotenv').config();

// ==========================================
// 🔑 PASTE YOUR TICKETMASTER API KEY HERE
// ==========================================
const TICKETMASTER_API_KEY = 'xcgFmcALk7yoK36SHfztzhAMtaN7evrL';

// Cities to search for events
const CITIES = ['New York', 'London', 'Paris', 'Tokyo'];

async function fetchAndSaveEvents() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected to MongoDB...");

        let totalSaved = 0;

        for (const city of CITIES) {
            console.log(`\n🔍 Searching for events in ${city}...`);
            
            try {
                const response = await axios.get('https://app.ticketmaster.com/discovery/v2/events.json', {
                    params: {
                        apikey: TICKETMASTER_API_KEY,
                        city: city,
                        size: 5, // Get 5 events per city to save quota
                        sort: 'date,asc' // Get upcoming events first [citation:1]
                    }
                });

                // Check if events exist in the response
                const events = response.data._embedded?.events;

                if (!events || events.length === 0) {
                    console.log(`   ⚠️ No events found for ${city}`);
                    continue;
                }

                console.log(`   Found ${events.length} events. Saving...`);

                for (const item of events) {
                    // Check for duplicates
                    const exists = await Event.findOne({ name: item.name });
                    if (!exists) {
                        // Find the best image (16:9 ratio preferred)
                        const image = item.images?.find(img => img.ratio === '16_9' && img.width > 500)?.url 
                                   || item.images?.[0]?.url 
                                   || 'https://images.unsplash.com/photo-1511578314322-379afb476865';

                        // Get price range if available, otherwise mock
                        const price = item.priceRanges?.[0]?.min || (Math.floor(Math.random() * 200) + 50);

                        await Event.create({
                            name: item.name,
                            location: item._embedded?.venues?.[0]?.city?.name || city,
                            date: new Date(item.dates.start.localDate),
                            type: item.classifications?.[0]?.segment?.name || 'Event',
                            price: Math.round(price),
                            image: image,
                            description: item.info || `Join us for ${item.name} in ${city}.`
                        });
                        totalSaved++;
                    }
                }
                console.log(`   ✅ Saved events for ${city}`);

            } catch (cityError) {
                console.log(`   ❌ Error fetching ${city}:`, cityError.response?.data?.fault?.faultstring || cityError.message);
            }
        }

        console.log(`\n🎉 Finished! Total new events saved: ${totalSaved}`);
        process.exit();

    } catch (error) {
        console.error("❌ Database Error:", error.message);
        process.exit(1);
    }
}

fetchAndSaveEvents();