const assert = require("node:assert/strict");
const { test } = require("node:test");
const axios = require("axios");
const { searchOpenStreetMapHotels } = require("./openStreetMapHotelService");

const originalGet = axios.get;
const originalPost = axios.post;

test("validates destination input before contacting OpenStreetMap", async () => {
  await assert.rejects(searchOpenStreetMapHotels(" "), { statusCode: 400 });
});

test("returns free OSM directory listings and reuses cached results", async (t) => {
  const calls = [];
  axios.get = async (url, config) => {
    calls.push({ method: "GET", url, config });
    if (config.params.q.toLowerCase().includes("unknown")) return { data: [] };
    return {
      data: [
        {
          lat: "48.8566",
          lon: "2.3522",
          address: { city: "Paris", country: "France" },
        },
      ],
    };
  };
  axios.post = async (url, body, config) => {
    calls.push({ method: "POST", url, body, config });
    return {
      data: {
        elements: [
          {
            type: "node",
            id: 101,
            lat: 48.857,
            lon: 2.353,
            tags: {
              tourism: "hotel",
              name: "Example Paris Hotel",
              stars: "4",
              image: "https://example.com/hotel.jpg",
              internet_access: "wlan",
            },
          },
          {
            type: "way",
            id: 202,
            center: { lat: 48.858, lon: 2.354 },
            tags: { tourism: "hotel", name: "Another Paris Hotel" },
          },
          {
            type: "node",
            id: 303,
            lat: 91,
            lon: 2,
            tags: { tourism: "hotel", name: "Invalid Coordinates Hotel" },
          },
        ],
      },
    };
  };
  t.after(() => {
    axios.get = originalGet;
    axios.post = originalPost;
  });

  const result = await searchOpenStreetMapHotels("Paris, France");
  assert.equal(result.city, "Paris");
  assert.equal(result.country, "France");
  assert.equal(result.hotels.length, 2);
  assert.equal(result.isPartial, false);
  assert.equal(result.hotels[0].provider, "openstreetmap");
  assert.equal(result.hotels[0].name, "Example Paris Hotel");
  assert.equal(result.hotels[0].price, null);
  assert.deepEqual(result.hotels[0].amenities, ["Wi-Fi"]);
  assert.equal(result.hotels[1].id, "osm-way-202");

  const overpassQuery = new URLSearchParams(calls.find((call) => call.method === "POST").body).get("data");
  assert.match(overpassQuery, /around:5000,48\.8566,2\.3522/);

  const cachedResult = await searchOpenStreetMapHotels(" paris, france ");
  assert.deepEqual(cachedResult, result);
  assert.equal(calls.length, 2);

  await assert.rejects(searchOpenStreetMapHotels("Unknownville"), { statusCode: 404 });
});

test("uses a bounded Nominatim fallback when Overpass is unavailable", async (t) => {
  const calls = [];
  axios.get = async (url, config) => {
    calls.push({ method: "GET", url, config });
    if (config.params.q === "hotel") {
      return {
        data: [
          {
            osm_type: "way",
            osm_id: 404,
            lat: "48.857",
            lon: "2.353",
            category: "tourism",
            type: "hotel",
            name: "Fallback Paris Hotel",
            address: { city: "Paris", country: "France" },
          },
          {
            osm_type: "node",
            osm_id: 405,
            lat: "48.95",
            lon: "2.35",
            category: "tourism",
            type: "hotel",
            name: "Hotel outside search radius",
          },
          {
            osm_type: "node",
            osm_id: 406,
            lat: "48.858",
            lon: "2.354",
            category: "amenity",
            type: "restaurant",
            name: "Not a hotel",
          },
        ],
      };
    }
    return {
      data: [
        {
          lat: "48.8566",
          lon: "2.3522",
          address: { city: "Paris", country: "France", country_code: "fr" },
        },
      ],
    };
  };
  axios.post = async (url, body, config) => {
    calls.push({ method: "POST", url, body, config });
    throw new Error("Overpass timed out");
  };
  t.after(() => {
    axios.get = originalGet;
    axios.post = originalPost;
  });

  const result = await searchOpenStreetMapHotels("Paris fallback, France");

  assert.equal(result.isPartial, true);
  assert.deepEqual(result.hotels.map((hotel) => hotel.name), ["Fallback Paris Hotel"]);
  assert.equal(result.hotels[0].id, "osm-way-404");
  assert.equal(result.hotels[0].price, null);
  const fallbackRequest = calls.find(
    (call) => call.method === "GET" && call.config.params.q === "hotel"
  );
  assert.equal(fallbackRequest.config.params.countrycodes, "fr");
  assert.equal(fallbackRequest.config.params.bounded, 1);
});
