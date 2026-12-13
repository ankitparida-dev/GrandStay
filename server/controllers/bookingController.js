const Booking = require('../models/Booking');
const Hotel = require('../models/Hotel');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const ical = require('ical-generator').default; 

// Initialize Razorpay
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// 1. Create a TEMPORARY HOLD (10 Minutes)
exports.holdBooking = async (req, res) => {
    try {
        const { hotelId, checkIn, checkOut } = req.body;
        const userId = req.user.id;

        const hotel = await Hotel.findById(hotelId);
        if (!hotel) return res.status(404).json({ message: "Hotel not found" });

        const overlappingBooking = await Booking.findOne({
            hotelId,
            status: { $in: ['confirmed', 'held'] },
            $or: [{ checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn } }]
        });

        if (overlappingBooking) {
            return res.status(400).json({ message: "Dates unavailable. Someone else is booking or it's already booked." });
        }

        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        let totalPrice = nights * Number(hotel.price);

        // Weekend surcharge
        const checkInDay = start.getDay();
        if (checkInDay === 5 || checkInDay === 6) totalPrice = totalPrice * 1.20;
        totalPrice = Math.abs(totalPrice);

        const newHold = await Booking.create({
            userId, hotelId, checkIn, checkOut, totalPrice,
            status: 'held',
            holdExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
        });

        res.status(201).json({ message: "Room held for 10 minutes.", booking: newHold });
    } catch (error) {
        res.status(500).json({ message: "Error creating hold", error: error.message });
    }
};

// 2. Get My Bookings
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

// 3. Create Razorpay Order (With USD to INR Conversion)
exports.createRazorpayOrder = async (req, res) => {
    try {
        const { bookingId } = req.body;
        const booking = await Booking.findById(bookingId);

        if (!booking) return res.status(404).json({ message: "Booking not found" });

        // CURRENCY CONVERSION: 1 USD ≈ 83 INR
        const exchangeRate = 83; 
        const amountInINR = Math.round(booking.totalPrice * exchangeRate * 100); // Convert to paise

        const options = {
            amount: amountInINR, 
            currency: "INR",
            receipt: `receipt_${booking._id}`,
        };

        const order = await razorpay.orders.create(options);
        
        res.status(200).json({
            order_id: order.id,
            amount: order.amount,
            currency: order.currency,
            key_id: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        res.status(500).json({ message: "Error creating Razorpay order", error: error.message });
    }
};

// 4. Verify Razorpay Payment
exports.verifyRazorpayPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;

        const sign = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSign = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(sign.toString())
            .digest("hex");

        if (razorpay_signature === expectedSign) {
            const booking = await Booking.findByIdAndUpdate(bookingId, { status: 'confirmed' }, { new: true });
            
            // Socket.IO Notification
            try {
                const populatedBooking = await Booking.findById(bookingId)
                    .populate('hotelId', 'name')
                    .populate('userId', 'name');
                const io = req.app.get('socketio'); 
                if (io && populatedBooking) {
                    io.emit('newBooking', {
                        message: "New Booking Confirmed (Paid)!",
                        hotel: populatedBooking.hotelId?.name || "Unknown",
                        user: populatedBooking.userId?.name || "Guest",
                        date: new Date().toLocaleTimeString()
                    });
                }
            } catch (err) {}

            res.status(200).json({ message: "Payment verified successfully!", success: true, booking });
        } else {
            res.status(400).json({ message: "Invalid payment signature", success: false });
        }
    } catch (error) {
        res.status(500).json({ message: "Error verifying payment", error: error.message });
    }
};

// 5. iCal Calendar Download
exports.downloadCalendar = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id).populate('hotelId');
        if (!booking) return res.status(404).json({ message: "Booking not found" });

        const calendar = ical({ name: 'GrandStay Booking' });
        
        calendar.createEvent({
            start: booking.checkIn,
            end: booking.checkOut,
            summary: `Stay at ${booking.hotelId.name}`,
            description: `Your booking at ${booking.hotelId.name}. Booking ID: ${booking._id}`,
            location: booking.hotelId.location,
        });

        res.writeHead(200, {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Content-Disposition': `attachment; filename="grandstay-booking-${booking._id}.ics"`
        });
        res.end(calendar.toString());

    } catch (error) {
        res.status(500).json({ message: "Error generating calendar", error: error.message });
    }
};