const fs = require('fs');
const path = require('path');
const { readData, writeData } = require('../utils/db');

exports.getMyBookings = (req, res) => {
    try {
        const data = readData();
        const bookings = data.bookings
            .filter(booking => booking.userId === req.user.id)
            .map(booking => ({
                ...booking,
                hotel: data.hotels.find(hotel => hotel.id === booking.hotelId) || null,
            }));

        return res.status(200).json({ bookings });
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return res.status(500).json({ message: 'Unable to load bookings.' });
    }
};

exports.createBooking = (req, res) => {
    try {
        const { hotelId, checkIn, checkOut } = req.body;
        const data = readData();

        const newCheckIn = new Date(checkIn).getTime();
        const newCheckOut = new Date(checkOut).getTime();

        // Check for overlaps
        const isOverlapping = data.bookings.some(booking => {
            if (booking.hotelId !== hotelId) return false; 
            const existingCheckIn = new Date(booking.checkIn).getTime();
            const existingCheckOut = new Date(booking.checkOut).getTime();
            return (newCheckIn < existingCheckOut) && (newCheckOut > existingCheckIn);
        });

        if (isOverlapping) {
            return res.status(400).json({ message: "Dates unavailable. Already booked." });
        }

        const newBooking = { 
            id: Date.now().toString(), 
            userId: req.user.id, 
            hotelId, 
            checkIn, 
            checkOut 
        };
        
        data.bookings.push(newBooking);
        
        // 1. Try to save data
        try {
            writeData(data);
        } catch (dbErr) {
            console.error("DB Error:", dbErr);
        }

        // 2. Try to log safely
        try {
            const logPath = path.join(__dirname, '../server_log.txt');
            fs.appendFileSync(logPath, `[${new Date().toISOString()}] Booking: ${newBooking.id}\n`);
        } catch (logErr) {
            // Do absolutely nothing if logging fails. Do not crash.
        }

        // 3. Send response
        return res.status(201).json({ message: "Booking confirmed!", booking: newBooking });
        
    } catch (error) {
        console.error("🔥 CRITICAL BOOKING ERROR:", error);
        return res.status(500).json({ message: "Server error." });
    }
};