const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');

// 1. Create a TEMPORARY HOLD (10 Minutes)
exports.holdBooking = async (req, res) => {
    try {
        const { hotelId, checkIn, checkOut } = req.body;
        const userId = req.user.id;

        const hotel = await Hotel.findById(hotelId);
        if (!hotel) return res.status(404).json({ message: "Hotel not found" });

        // Check if someone else has a confirmed booking OR an active hold
        const overlappingBooking = await Booking.findOne({
            hotelId,
            status: { $in: ['confirmed', 'held'] },
            $or: [
                { checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }
            ]
        });

        if (overlappingBooking) {
            return res.status(400).json({ message: "Dates unavailable. Someone else is booking or it's already booked." });
        }

        // Calculate Price (FIXED)
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        
        // FORCE the price to be a number
        const pricePerNight = Number(hotel.price);
        let totalPrice = nights * pricePerNight;

        // Dynamic Pricing: 20% weekend surcharge
        const checkInDay = start.getDay();
        if (checkInDay === 5 || checkInDay === 6) {
            totalPrice = totalPrice * 1.20;
        }

        // Ensure it's ALWAYS positive
        totalPrice = Math.abs(totalPrice);

        // Create the Hold
        const newHold = await Booking.create({
            userId,
            hotelId,
            checkIn,
            checkOut,
            totalPrice,
            status: 'held',
            holdExpiresAt: new Date(Date.now() + 10 * 60 * 1000) // Expires in 10 minutes
        });

        res.status(201).json({ 
            message: "Room held for 10 minutes. Please confirm payment.", 
            booking: newHold 
        });
    } catch (error) {
        res.status(500).json({ message: "Error creating hold", error: error.message });
    }
};

// 2. Confirm the Hold
exports.confirmBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) return res.status(404).json({ message: "Booking hold expired or not found." });
        if (booking.status === 'confirmed') return res.status(400).json({ message: "Already confirmed." });

        booking.status = 'confirmed';
        booking.holdExpiresAt = undefined; 
        await booking.save();

        // SOCKET.IO REAL-TIME NOTIFICATION
        try {
            const populatedBooking = await Booking.findById(booking._id)
                .populate('hotelId', 'name')
                .populate('userId', 'name');

            const io = req.app.get('socketio'); 

            if (io && populatedBooking) {
                io.emit('newBooking', {
                    message: "New Booking Confirmed!",
                    hotel: populatedBooking.hotelId?.name || "Unknown Hotel",
                    user: populatedBooking.userId?.name || "A guest",
                    date: new Date().toLocaleTimeString()
                });
                console.log("🔔 Real-time notification sent to Admin!");
            }
        } catch (socketError) {
            console.error("Socket Notification Error:", socketError.message);
        }

        res.status(200).json({ message: "Booking confirmed successfully!", booking });
    } catch (error) {
        res.status(500).json({ message: "Error confirming booking", error: error.message });
    }
};

// 3. Standard Booking (Keep for fallback/testing)
exports.createBooking = async (req, res) => {
    try {
        const { hotelId, checkIn, checkOut } = req.body;
        const userId = req.user.id;
        
        const hotel = await Hotel.findById(hotelId);
        if (!hotel) return res.status(404).json({ message: "Hotel not found" });

        const overlappingBooking = await Booking.findOne({
            hotelId, status: 'confirmed',
            $or: [{ checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }]
        });
        
        if (overlappingBooking) return res.status(400).json({ message: "Dates unavailable. Already booked." });

        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        
        // FORCE the price to be a number
        const pricePerNight = Number(hotel.price);
        let totalPrice = nights * pricePerNight;
        
        const checkInDay = start.getDay();
        if (checkInDay === 5 || checkInDay === 6) {
            totalPrice = totalPrice * 1.20;
        }

        // Ensure it's ALWAYS positive
        totalPrice = Math.abs(totalPrice);

        const newBooking = await Booking.create({ 
            userId, 
            hotelId, 
            checkIn, 
            checkOut, 
            totalPrice, 
            status: 'confirmed' 
        });
        
        res.status(201).json({ message: "Booking confirmed!", booking: newBooking });
    } catch (error) {
        res.status(500).json({ message: "Error creating booking", error: error.message });
    }
};

// 4. Get My Bookings
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.user.id })
            .populate('hotelId', 'name image location price')
            .sort({ createdAt: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ message: "Error fetching bookings", error: error.message });
    }
};