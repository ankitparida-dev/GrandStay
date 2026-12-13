const axios = require("axios");

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const CACHE_DURATION_MS = 15 * 60 * 1000;
const MAX_RESULTS = 20;
const SEARCH_RADIUS_METERS = 5000;

const searchCache = new Map();
const pendingSearches = new Map();
const nominatimQueue = { pending: Promise.resolve(), lastRequestAt: 0 };
const overpassQueue = { pending: Promise.resolve(), lastRequestAt: 0 };

function createServiceError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function getExternalServiceError(error, serviceName) {
  if (error.response?.status === 429) {
    return createServiceError(`${serviceName} is busy. Wait a moment and try again.`, 503);
  }
  return createServiceError(`${serviceName} is temporarily unavailable. Please try again later.`, 503);
}

function getCachedSearch(key) {
  const cached = searchCache.get(key);
  if (!cached) return null;
  if (cached.expiresAt <= Date.now()) {
    searchCache.delete(key);
    return null;
  }
  return cached.value;
}

function storeSearch(key, value) {
  if (searchCache.size >= 500) {
    const oldestKey = searchCache.keys().next().value;
    if (oldestKey) searchCache.delete(oldestKey);
  }
  searchCache.set(key, { value, expiresAt: Date.now() + CACHE_DURATION_MS });
}

function schedulePublicRequest(queue, makeRequest) {
  const request = queue.pending.then(async () => {
    const wait = Math.max(0, 1100 - (Date.now() - queue.lastRequestAt));
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    queue.lastRequestAt = Date.now();
    return makeRequest();
  });
  queue.pending = request.then(() => undefined, () => undefined);
  return request;
}

function requestGeocode(destination) {
  return schedulePublicRequest(nominatimQueue, () =>
    axios.get(NOMINATIM_URL, {
      params: {
        q: destination,
        format: "jsonv2",
        addressdetails: 1,
        limit: 1,
      },
      headers: { "User-Agent": "GrandStay/1.0" },
      timeout: 10000,
    })
  );
}

async function geocodeCity(destination) {
  let response;
  try {
    response = await requestGeocode(destination);
  } catch (error) {
    throw getExternalServiceError(error, "OpenStreetMap geocoding");
  }

  const result = response.data?.[0];
  const address = result?.address;
  const city =
    address?.city ||
    address?.town ||
    address?.village ||
    address?.municipality;
  const countryCode = address?.country_code;
  const latitude = Number(result?.lat);
  const longitude = Number(result?.lon);

  if (!result || !city || !address?.country) {
    throw createServiceError(
      `Could not find "${destination}" as a city or town. Try including its country.`,
      404
    );
  }
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw createServiceError(`OpenStreetMap returned invalid coordinates for "${destination}".`, 502);
  }

  return {
    name: city,
    country: address.country,
    countryCode,
    latitude,
    longitude,
  };
}

function getSafeImageUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function getAmenities(tags) {
  const amenities = [];
  if (["wlan", "yes"].includes(tags.internet_access)) amenities.push("Wi-Fi");
  if (tags.air_conditioning === "yes") amenities.push("Air conditioning");
  if (tags.swimming_pool === "yes") amenities.push("Swimming pool");
  if (tags.wheelchair === "yes") amenities.push("Wheelchair accessible");
  return amenities;
}

function mapHotel(element, city) {
  const tags = element.tags || {};
  const name = (tags["name:en"] || tags.name || "").trim();
  const latitude = Number(element.lat ?? element.center?.lat);
  const longitude = Number(element.lon ?? element.center?.lon);
  if (
    !name ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  const neighbourhood =
    tags["addr:suburb"] ||
    tags["addr:neighbourhood"] ||
    tags["addr:street"];
  const location = [neighbourhood, tags["addr:city"] || city.name, city.country]
    .filter(Boolean)
    .join(", ");
  const rating = Number.parseInt(tags.stars, 10);

  return {
    id: `osm-${element.type}-${element.id}`,
    provider: "openstreetmap",
    name,
    location,
    price: null,
    image: getSafeImageUrl(tags.image),
    amenities: getAmenities(tags),
    description:
      tags.description ||
      `OpenStreetMap hotel directory listing in ${city.name}, ${city.country}. Rates and availability are not provided.`,
    rating: Number.isInteger(rating) && rating > 0 ? rating : null,
    latitude,
    longitude,
  };
}

function getDistanceMeters(latitude1, longitude1, latitude2, longitude2) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(latitude2 - latitude1);
  const longitudeDelta = radians(longitude2 - longitude1);
  const rawHaversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitude1)) *
      Math.cos(radians(latitude2)) *
      Math.sin(longitudeDelta / 2) ** 2;
  const haversine = Math.min(1, Math.max(0, rawHaversine));
  return 6371000 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function mapNominatimHotel(place, city) {
  if (
    place?.category !== "tourism" ||
    place?.type !== "hotel" ||
    !place.osm_type ||
    !place.osm_id
  ) {
    return null;
  }

  const latitude = Number(place.lat);
  const longitude = Number(place.lon);
  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180 ||
    getDistanceMeters(city.latitude, city.longitude, latitude, longitude) >
      SEARCH_RADIUS_METERS
  ) {
    return null;
  }

  const address = place.address || {};
  const name = (place.name || address.tourism || "").trim();
  if (!name) return null;

  return {
    id: `osm-${place.osm_type}-${place.osm_id}`,
    provider: "openstreetmap",
    name,
    location: [
      address.neighbourhood || address.suburb || address.road,
      address.city || address.town || city.name,
      address.country || city.country,
    ]
      .filter(Boolean)
      .join(", "),
    price: null,
    image: "",
    amenities: [],
    description: `OpenStreetMap hotel directory listing in ${city.name}, ${city.country}. Rates and availability are not provided.`,
    rating: null,
    latitude,
    longitude,
  };
}

async function fetchOverpassHotels(city, limit) {
  const query = `
    [out:json][timeout:10];
    nwr["tourism"="hotel"]["name"](around:${SEARCH_RADIUS_METERS},${city.latitude},${city.longitude});
    out center ${limit};
  `;

  const response = await schedulePublicRequest(overpassQueue, () =>
    axios.post(OVERPASS_URL, `data=${encodeURIComponent(query)}`, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "GrandStay/1.0",
      },
      timeout: 12000,
    })
  );

  if (!Array.isArray(response.data?.elements)) {
    throw createServiceError("OpenStreetMap returned an invalid hotel search response.", 502);
  }

  const hotels = response.data.elements
    .map((element) => mapHotel(element, city))
    .filter(Boolean);
  const uniqueHotels = new Map(hotels.map((hotel) => [hotel.id, hotel]));
  return Array.from(uniqueHotels.values()).slice(0, limit);
}

async function fetchNominatimHotels(city, limit) {
  const latitudeDelta = SEARCH_RADIUS_METERS / 111320;
  const longitudeDelta =
    SEARCH_RADIUS_METERS / (111320 * Math.max(Math.cos((city.latitude * Math.PI) / 180), 0.01));

  const response = await schedulePublicRequest(nominatimQueue, () =>
    axios.get(NOMINATIM_URL, {
      params: {
        q: "hotel",
        countrycodes: city.countryCode,
        viewbox: [
          city.longitude - longitudeDelta,
          city.latitude + latitudeDelta,
          city.longitude + longitudeDelta,
          city.latitude - latitudeDelta,
        ].join(","),
        bounded: 1,
        format: "jsonv2",
        addressdetails: 1,
        limit: 40,
      },
      headers: { "User-Agent": "GrandStay/1.0" },
      timeout: 10000,
    })
  );

  if (!Array.isArray(response.data)) {
    throw createServiceError("OpenStreetMap returned an invalid fallback search response.", 502);
  }

  const hotels = response.data
    .map((place) => mapNominatimHotel(place, city))
    .filter(Boolean)
    .sort(
      (hotelA, hotelB) =>
        getDistanceMeters(
          city.latitude,
          city.longitude,
          hotelA.latitude,
          hotelA.longitude
        ) -
        getDistanceMeters(
          city.latitude,
          city.longitude,
          hotelB.latitude,
          hotelB.longitude
        )
    );
  const uniqueHotels = new Map(hotels.map((hotel) => [hotel.id, hotel]));
  return Array.from(uniqueHotels.values()).slice(0, limit);
}

async function fetchHotels(city, limit) {
  try {
    return {
      hotels: await fetchOverpassHotels(city, limit),
      isPartial: false,
    };
  } catch {
    try {
      return {
        hotels: await fetchNominatimHotels(city, limit),
        isPartial: true,
      };
    } catch {
      throw createServiceError(
        "Free OpenStreetMap hotel search is temporarily unavailable. Please try again later.",
        503
      );
    }
  }
}

async function searchOpenStreetMapHotels(destination, { limit = MAX_RESULTS } = {}) {
  if (typeof destination !== "string" || destination.trim().length < 2 || destination.length > 100) {
    throw createServiceError("Enter a city name between 2 and 100 characters.", 400);
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_RESULTS) {
    throw createServiceError(`Result limit must be between 1 and ${MAX_RESULTS}.`, 400);
  }

  const normalizedDestination = destination.trim().toLocaleLowerCase();
  const cacheKey = `${normalizedDestination}|${limit}`;
  const cached = getCachedSearch(cacheKey);
  if (cached) return cached;

  const pending = pendingSearches.get(cacheKey);
  if (pending) return pending;

  const search = (async () => {
    const city = await geocodeCity(destination.trim());
    const { hotels, isPartial } = await fetchHotels(city, limit);
    const result = { city: city.name, country: city.country, hotels, isPartial };
    storeSearch(cacheKey, result);
    return result;
  })();

  pendingSearches.set(cacheKey, search);
  try {
    return await search;
  } finally {
    pendingSearches.delete(cacheKey);
  }
}

module.exports = { searchOpenStreetMapHotels };
