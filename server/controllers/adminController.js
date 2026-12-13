const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');
const { Parser } = require('json2csv');

// 1. GET ADMIN STATS (Hotels)
exports.getAdminStats = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('hotelId', 'name location')
            .sort({ createdAt: -1 });

        const stats = await Booking.aggregate([
            { $match: { status: 'confirmed' } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: { $toDouble: "$totalPrice" } }, 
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

// 2. GET EVENT STATS (Cards)
exports.getEventStats = async (req, res) => {
    try {
        const tickets = await Ticket.find()
            .populate('userId', 'name email')
            .populate('eventId', 'name location date')
            .sort({ createdAt: -1 });

        const stats = await Ticket.aggregate([
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: { $toDouble: "$totalPrice" } },
                    totalTickets: { $sum: '$quantity' }
                }
            }
        ]);

        res.status(200).json({
            tickets,
            eventStats: stats[0] || { totalRevenue: 0, totalTickets: 0 }
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching event stats", error: error.message });
    }
};

// 3. GET OCCUPANCY REPORT (Hotels - Recharts)
exports.getOccupancyReport = async (req, res) => {
    try {
        const occupancy = await Booking.aggregate([
            { $match: { status: 'confirmed' } },
            { $group: { _id: '$hotelId', totalBookings: { $sum: 1 }, totalRevenue: { $sum: '$totalPrice' } } },
            { $sort: { totalBookings: -1 } },
            { $limit: 5 }
        ]);

        const populatedOccupancy = await Booking.populate(occupancy, {
            path: '_id', select: 'name location', model: 'Hotel'
        });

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

// 4. GET EVENT OCCUPANCY REPORT (Events - Recharts)
exports.getEventOccupancyReport = async (req, res) => {
    try {
        const eventReport = await Ticket.aggregate([
            { 
                $group: { 
                    _id: '$eventId', 
                    totalTickets: { $sum: '$quantity' }, 
                    totalRevenue: { $sum: { $toDouble: "$totalPrice" } } 
                } 
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 5 }
        ]);

        const populatedReport = await Ticket.populate(eventReport, {
            path: '_id',
            select: 'name location',
            model: 'Event'
        });

        const report = populatedReport.map(item => ({
            eventName: item._id?.name || 'Unknown Event',
            location: item._id?.location || 'Unknown',
            totalTickets: item.totalTickets,
            totalRevenue: item.totalRevenue
        }));

        res.status(200).json(report);
    } catch (error) {
        res.status(500).json({ message: "Error generating event report", error: error.message });
    }
};

// 5. EXPORT BOOKINGS TO CSV
exports.exportBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('userId', 'name email')
            .populate('hotelId', 'name location');

        const csvData = bookings.map(b => ({
            BookingID: b._id,
            GuestName: b.userId?.name || 'Unknown',
            GuestEmail: b.userId?.email || 'Unknown',
            Hotel: b.hotelId?.name || 'Unknown',
            Location: b.hotelId?.location || 'Unknown',
            CheckIn: new Date(b.checkIn).toLocaleDateString(),
            CheckOut: new Date(b.checkOut).toLocaleDateString(),
            TotalPrice: b.totalPrice,
            Status: b.status,
            BookedOn: new Date(b.createdAt).toLocaleDateString()
        }));

        const parser = new Parser();
        const csv = parser.parse(csvData);

        res.header('Content-Type', 'text/csv');
        res.attachment('grandstay-bookings.csv');
        res.send(csv);

    } catch (error) {
        res.status(500).json({ message: "Error exporting data", error: error.message });
    }
};