const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mongoose = require("mongoose");
require("dotenv").config();

const Hotel = require("../models/Hotel");

const CSV_PATH = path.join(__dirname, "data", "ITC_Hotels.csv");
const MAX_HOTELS = 150;

// Verified Wikimedia Commons filenames
const EXACT_HOTEL_IMAGES = {
  "itc grand chola":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Grand_Chola_Chennai_2012-09-25.jpg",
  "itc windsor":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Windsor_Manor,_Bangalore.jpg",
  "itc mughal":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Mughal_Hotel,_Agra.jpg",
  "itc maurya":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Maurya,_New_Delhi.jpg",
  "itc sonar":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Sonar_Bangla.jpg",
  "itc royal bengal":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Royal_Bengal_and_ITC_Sonar_in_Kolkata.jpg",
  "itc gardenia":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Gardenia_Bengaluru.jpg",
  "itc maratha":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Hotel_Grand_Maratha_Mumbai.jpg",
  "itc kakatiya":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Kakatiya_Hotel,_Hyderabad.jpg",
  "itc rajputana":
    "https://commons.wikimedia.org/wiki/Special:FilePath/ITC_Rajputana_Hotel_Jaipur.jpg",
  "itc grand goa":
    "https://commons.wikimedia.org/wiki/Special:FilePath/Park_Hyatt_Goa_Resort_and_Spa.jpg",
};

// Distinct fallback images for properties without a Wikimedia Commons photo
const OTHER_PROPERTY_IMAGES = [
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=80",
];

const CITY_COORDS = {
  chennai: { latitude: 13.0108, longitude: 80.2206 },
  bengaluru: { latitude: 12.9716, longitude: 77.5946 },
  bangalore: { latitude: 12.9716, longitude: 77.5946 },
  hyderabad: { latitude: 17.4326, longitude: 78.3872 },
  agra: { latitude: 27.1614, longitude: 78.0436 },
  "new delhi": { latitude: 28.5973, longitude: 77.1736 },
  delhi: { latitude: 28.5973, longitude: 77.1736 },
  goa: { latitude: 15.3235, longitude: 73.8962 },
  jaipur: { latitude: 26.9189, longitude: 75.7905 },
  kolkata: { latitude: 22.5448, longitude: 88.3991 },
  mumbai: { latitude: 19.1045, longitude: 72.8707 },
  ahmedabad: { latitude: 23.0338, longitude: 72.5293 },
};

function parseNumber(value, fallback) {
  if (value === undefined || value === null) return fallback;
  const cleaned = String(value).replace(/[^0-9.]/g, "");
  const num = parseFloat(cleaned);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

function cleanText(val, fallback = "") {
  if (val === undefined || val === null) return fallback;
  const str = String(val).trim();
  return str.length > 0 ? str : fallback;
}

function getExactHotelImage(hotelName, index) {
  const key = String(hotelName || "").trim().toLowerCase();
  if (EXACT_HOTEL_IMAGES[key]) return EXACT_HOTEL_IMAGES[key];

  for (const [knownName, url] of Object.entries(EXACT_HOTEL_IMAGES)) {
    if (key.includes(knownName) || knownName.includes(key)) {
      return url;
    }
  }
  return OTHER_PROPERTY_IMAGES[index % OTHER_PROPERTY_IMAGES.length];
}

function getCoordsForCity(city) {
  const key = String(city || "").trim().toLowerCase();
  return CITY_COORDS[key] || { latitude: 28.6139, longitude: 77.209 };
}

function mapRowToHotel(row, index) {
  const hotelName = cleanText(row[1], `ITC Hotel ${index + 1}`);
  const category = cleanText(row[2], "Luxury");
  const city = cleanText(row[3], "Bengaluru");
  const state = cleanText(row[4], "");
  const country = cleanText(row[5], "India");
  const roomType = cleanText(row[11], "Deluxe Room");

  const price = Math.round(parseNumber(row[14], 8500));
  const fullLocation = [city, state, country].filter(Boolean).join(", ");
  const coords = getCoordsForCity(city);

  return {
    name: hotelName,
    location: `${hotelName}, ${fullLocation}`,
    price,
    image: getExactHotelImage(hotelName, index),
    amenities: ["Free Wi-Fi", "Pool", "Restaurant", "Spa", "Banquet Hall"],
    description: `${hotelName} (${category}) in ${fullLocation} — featuring ${roomType} accommodations and full-service hospitality.`,
    latitude: coords.latitude,
    longitude: coords.longitude,
  };
}

function readUniqueHotelsFromCsv(filePath, limit) {
  return new Promise((resolve, reject) => {
    const hotels = [];
    const seenHotels = new Set();
    const stream = fs.createReadStream(filePath).pipe(csv({ headers: false }));

    stream.on("data", (row) => {
      if (hotels.length >= limit) {
        stream.destroy();
        resolve(hotels);
        return;
      }

      const mapped = mapRowToHotel(row, hotels.length);
      const uniqueKey = `${mapped.name.toLowerCase()}::${mapped.location.toLowerCase()}`;

      if (!seenHotels.has(uniqueKey)) {
        seenHotels.add(uniqueKey);
        hotels.push(mapped);
      }
    });

    stream.on("end", () => resolve(hotels));
    stream.on("close", () => resolve(hotels));
    stream.on("error", (err) => reject(err));
  });
}

async function importHotels() {
  if (!fs.existsSync(CSV_PATH)) {
    console.error(`CSV file not found at: ${CSV_PATH}`);
    process.exit(1);
  }

  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("Missing MONGO_URI (or MONGODB_URI) in .env");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  const hotelsToInsert = await readUniqueHotelsFromCsv(CSV_PATH, MAX_HOTELS);
  console.log(`Parsed ${hotelsToInsert.length} unique properties from CSV`);

  // Delete ALL previously imported ITC / Welcomhotel / Fortune records so no old duplicates remain
  const deleted = await Hotel.deleteMany({
    name: /^(ITC|Welcomhotel|Fortune)/i,
  });
  console.log(`Removed ${deleted.deletedCount} old imported hotel records.`);

  const inserted = await Hotel.insertMany(hotelsToInsert, { ordered: false });
  console.log(`Successfully imported ${inserted.length} unique hotels.`);
  console.log(
    "Inserted list:",
    inserted.map((h) => ({ name: h.name, image: h.image }))
  );

  await mongoose.disconnect();
}

importHotels().catch(async (err) => {
  console.error("Error importing hotels:", err);
  await mongoose.disconnect();
  process.exit(1);
});