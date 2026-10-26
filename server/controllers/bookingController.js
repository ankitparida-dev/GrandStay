const { readData, writeData } = require('../utils/db');
const emitter = require('../utils/eventEmitter');

exports.createBooking = (req, res) => {
    const { hotelId, checkIn, checkOut } = req.body;
    const data = readData();

    const newCheckIn = new Date(checkIn).getTime();
    const newCheckOut = new Date(checkOut).getTime();

    const isOverlapping = data.bookings.some(booking => {
        if (booking.hotelId !== hotelId) return false; 
        
        const existingCheckIn = new Date(booking.checkIn).getTime();
        const existingCheckOut = new Date(booking.checkOut).getTime();

        return (newCheckIn < existingCheckOut) && (newCheckOut > existingCheckIn);
    });

    if (isOverlapping) {
        return res.status(400).json({ message: "Dates unavailable. Already booked." });
    }

    const newBooking = { id: Date.now().toString(), userId: req.user.id, hotelId, checkIn, checkOut };
    data.bookings.push(newBooking);
    writeData(data);

    emitter.emit('bookingCreated', newBooking.id);
    res.status(201).json({ message: "Booking confirmed!", booking: newBooking });
};