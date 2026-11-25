const Booking = require('../models/Booking');
const Ticket = require('../models/ticket');

// ==========================================
// 1. GET ADMIN STATS (Revenue & Bookings)
// ==========================================
exports.getAdminStats = async (req, res) => {
    try {
        // Fetch all bookings (populate user name and hotel name)
        const bookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('hotelId', 'name location')
            .sort({ createdAt: -1 });

        // Use MongoDB Aggregation to calculate total revenue and bookings
        const stats = await Booking.aggregate([
            { $match: { status: 'confirmed' } },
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

// ==========================================
// 2. GET OCCUPANCY REPORT (Top Performing Hotels)
// ==========================================
exports.getOccupancyReport = async (req, res) => {
    try {
        const occupancy = await Booking.aggregate([
            // 1. Only look at confirmed bookings
            { $match: { status: 'confirmed' } },
            // 2. Group by hotelId and count the bookings & revenue
            { 
                $group: { 
                    _id: '$hotelId', 
                    totalBookings: { $sum: 1 },
                    totalRevenue: { $sum: '$totalPrice' }
                } 
            },
            // 3. Sort by most booked
            { $sort: { totalBookings: -1 } },
            // 4. Limit to top 5 hotels
            { $limit: 5 }
        ]);

        // 5. Populate the hotel names using the Booking model
        const populatedOccupancy = await Booking.populate(occupancy, {
            path: '_id',
            select: 'name location',
            model: 'Hotel'
        });

        // Format the response
        const report = populatedOccupancy.map(item => ({
            hotelName: item._id?.name || 'Unknown Hotel',
            location: item._id?.location || 'Unknown',
            totalBookings: item.totalBookings,
            totalRevenue: item.totalRevenue
        }));

        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: "Error generating occupancy report", error: error.message });
    }
};

exports.getEventTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find()
            .populate('userId', 'name email')
            .populate('eventId', 'name location date')
            .sort({ createdAt: -1 });

        res.status(200).json(tickets);
    } catch (error) {
        res.status(500).json({ message: "Error fetching event tickets", error: error.message });
    }
};