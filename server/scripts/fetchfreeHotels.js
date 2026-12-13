const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const axios = require("axios");
const mongoose = require("mongoose");
require("dotenv").config();

const Hotel = require("../models/Hotel");
const { searchOpenStreetMapHotels } = require("../services/openStreetMapHotelService");

const DEFAULT_DESTINATIONS = [
  { name: "New Delhi", basePrice: 8200 },
  { name: "Mumbai", basePrice: 9500 },
  { name: "Bengaluru", basePrice: 7800 },
  { name: "Jaipur", basePrice: 6900 },
  { name: "Goa", basePrice: 8800 },
];

const UNIQUE_FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1561501900-3701fa6a0864?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1596436889106-be35e843f974?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=80",
];

async function getWikipediaHotelImage(hotelName) {
  try {
    const res = await axios.get("https://en.wikipedia.org/w/api.php", {
      params: {
        action: "query",
        format: "json",
        formatversion: 2,
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: 1000,
        titles: hotelName,
      },
      headers: {
        "User-Agent": "GrandStay/1.0",
      },
      timeout: 8000,
    });

    const page = res.data?.query?.pages?.[0];
    return page?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

async function run() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("Missing MONGO_URI in .env");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  const requestedDestinations = process.argv.slice(2).length
    ? process.argv.slice(2)
    : (process.env.HOTEL_DESTINATIONS || "")
        .split(",")
        .map((destination) => destination.trim())
        .filter(Boolean);
  const destinations = requestedDestinations.length
    ? requestedDestinations.map((name) => ({ name, basePrice: 100 }))
    : DEFAULT_DESTINATIONS;

  const allHotels = [];
  for (const destination of destinations) {
    try {
      console.log(`Fetching hotels for ${destination.name} from OpenStreetMap...`);
      const result = await searchOpenStreetMapHotels(destination.name, { limit: 10 });
      console.log(`  Found ${result.hotels.length} hotels in ${result.city}, ${result.country}`);
      allHotels.push(
        ...result.hotels.map((hotel) => {
          const stars = Number.parseInt(hotel.rating, 10);
          const priceMultiplier = Number.isFinite(stars) && stars > 0 ? 0.75 + stars * 0.2 : 1;
          return {
            name: hotel.name,
            location: hotel.location,
            price: Math.round(destination.basePrice * priceMultiplier),
            image: hotel.image,
            amenities: hotel.amenities,
            description: hotel.description,
            latitude: hotel.latitude,
            longitude: hotel.longitude,
          };
        })
      );
    } catch (err) {
      console.warn(`  Skipped ${destination.name}:`, err.message);
    }
  }

  if (allHotels.length === 0) {
    console.log("No hotels returned from Overpass API.");
    await mongoose.disconnect();
    return;
  }

  const uniqueHotels = Array.from(
    new Map(
      allHotels.map((hotel) => [
        `${hotel.name.toLowerCase()}|${hotel.location.toLowerCase()}`,
        hotel,
      ])
    ).values()
  );
  const existingHotels = await Hotel.find({
    $or: uniqueHotels.map(({ name, location }) => ({ name, location })),
  })
    .select("name location")
    .lean();
  const existingKeys = new Set(
    existingHotels.map(
      (hotel) => `${hotel.name.toLowerCase()}|${hotel.location.toLowerCase()}`
    )
  );
  const hotelsToInsert = uniqueHotels.filter(
    (hotel) => !existingKeys.has(`${hotel.name.toLowerCase()}|${hotel.location.toLowerCase()}`)
  );

  if (hotelsToInsert.length === 0) {
    console.log("All discovered hotels are already in MongoDB.");
    await mongoose.disconnect();
    return;
  }

  const usedImages = new Set();
  for (let i = 0; i < hotelsToInsert.length; i++) {
    const hotel = hotelsToInsert[i];
    const wikiImg = await getWikipediaHotelImage(hotel.name);

    if (wikiImg && !usedImages.has(wikiImg)) {
      hotel.image = wikiImg;
      usedImages.add(wikiImg);
    } else {
      // Pick an unused image first, or rotate through the pool
      const unused = UNIQUE_FALLBACK_IMAGES.find((url) => !usedImages.has(url));
      const chosen = unused || UNIQUE_FALLBACK_IMAGES[i % UNIQUE_FALLBACK_IMAGES.length];
      hotel.image = chosen;
      usedImages.add(chosen);
    }
  }

  const inserted = await Hotel.insertMany(hotelsToInsert, { ordered: false });
  console.log(`Inserted ${inserted.length} hotels into MongoDB.`);

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error("Error:", err);
  await mongoose.disconnect();
  process.exit(1);
});