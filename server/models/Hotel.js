const mongoose = require('mongoose');

const hotelSchema = new mongoose.Schema({
    name: { type: String, required: true, index: true },
    location: { type: String, required: true, index: true },
    price: { type: Number, default: null },
    image: { type: String, default: '' },
    amenities: { type: [String], default: [] },
    description: { type: String, default: '' },
    rating: { type: Number, default: null },
}, {
    timestamps: true,
    collection: 'hotels',
});

module.exports = mongoose.models.Hotel || mongoose.model('Hotel', hotelSchema);
