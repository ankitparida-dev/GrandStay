const Booking = require('../models/Booking');

// Get all bookings and revenue stats for the dashboard
exports.getAdminStats = async (req, res) => {
    try {
        // 1. Fetch all bookings (populate user name and hotel name)
        const bookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('hotelId', 'name location')
            .sort({ createdAt: -1 }); // Newest first

        // 2. Use MongoDB Aggregation to calculate total revenue and bookings
        const stats = await Booking.aggregate([
            { $match: { status: 'confirmed' } }, // Only count confirmed bookings
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalPrice' },
                    totalBookings: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            bookings,
            stats: stats[0] || { totalRevenue: 0, totalBookings: 0 }
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching admin stats", error: error.message });
    }
};