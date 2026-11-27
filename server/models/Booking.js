const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    hotelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    // FORCE IT TO BE A NUMBER AND PREVENT NEGATIVES
    totalPrice: { type: Number, required: true, min: 0 }, 
    status: { type: String, enum: ['held', 'confirmed', 'cancelled'], default: 'held' },
    holdExpiresAt: { type: Date } // For temporary holds
}, { timestamps: true });

// Compound Index for fast overlap queries
bookingSchema.index({ hotelId: 1, checkIn: 1, checkOut: 1 });

// TTL Index: Auto-delete documents when holdExpiresAt time passes
bookingSchema.index({ holdExpiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Booking', bookingSchema);