const Hotel = require('../models/Hotel');
const { searchOpenStreetMapHotels } = require('../services/openStreetMapHotelService');

exports.searchLiveHotels = async (req, res) => {
    try {
        const result = await searchOpenStreetMapHotels(req.query.destination);
        res.status(200).json({
            hotels: result.hotels,
            city: result.city,
            country: result.country,
            totalPages: 1,
            currentPage: 1,
            totalHotels: result.hotels.length,
            isPartial: result.isPartial
        });
    } catch (error) {
        res.status(error.statusCode || 502).json({
            message: error.message || "Unable to search OpenStreetMap hotel listings"
        });
    }
};

exports.getAllHotels = async (req, res) => {
    try {
        // 1. Get query parameters from the URL
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 6;
        const search = req.query.search || '';

        // 2. Build the search query (Case-insensitive regex)
        let query = {};
        if (search) {
            query = {
                $or: [
                    { name: { $regex: search, $options: 'i' } },
                    { location: { $regex: search, $options: 'i' } }
                ]
            };
        }

        // 3. Calculate how many documents to skip
        const skip = (page - 1) * limit;

        // 4. Fetch hotels and total count in parallel
        const [hotels, total] = await Promise.all([
            Hotel.find(query).skip(skip).limit(limit),
            Hotel.countDocuments(query)
        ]);

        // 5. Send the paginated response
        res.status(200).json({
            hotels,
            totalPages: Math.ceil(total / limit) || 1,
            currentPage: page,
            totalHotels: total
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching hotels", error: error.message });
    }
};

exports.getHotelById = async (req, res) => {
    try {
        const hotel = await Hotel.findById(req.params.id);
        if (!hotel) return res.status(404).json({ message: "Hotel not found" });
        res.status(200).json(hotel);
    } catch (error) {
        res.status(500).json({ message: "Error fetching hotel", error: error.message });
    }
};