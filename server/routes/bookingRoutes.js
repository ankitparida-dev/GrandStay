const express = require('express');
const router = express.Router();
const { 
    createBooking, 
    holdBooking, 
    confirmBooking, 
    getMyBookings 
} = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

// 1. Standard Booking (Instant)
router.post('/', authMiddleware, createBooking);

// 2. Hold & Confirm (Project 12 Feature)
router.post('/hold', authMiddleware, holdBooking);
router.post('/:id/confirm', authMiddleware, confirmBooking);

// 3. User Bookings
router.get('/my-bookings', authMiddleware, getMyBookings);

module.exports = router;