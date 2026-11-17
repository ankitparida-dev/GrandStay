const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    amenities: [{ type: String }],
    description: { type: String },
    // NEW FIELDS FOR MAP
    latitude: { type: Number },
    longitude: { type: Number }
}, { timestamps: true });

module.exports = mongoose.model('Hotel', hotelSchema);