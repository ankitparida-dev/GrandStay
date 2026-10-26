const { readData } = require('../utils/db');

exports.getAllHotels = (req, res) => {
    const data = readData();
    res.status(200).json(data.hotels);
};

exports.getHotelById = (req, res) => {
    const data = readData();
    const hotel = data.hotels.find(h => h.id === req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.status(200).json(hotel);
};