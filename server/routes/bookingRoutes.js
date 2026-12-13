const express = require('express');
const router = express.Router();
const { 
    holdBooking, 
    getMyBookings,
    createRazorpayOrder,
    verifyRazorpayPayment,
    downloadCalendar
} = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

// Standard Booking Routes
router.post('/hold', authMiddleware, holdBooking);
router.get('/my-bookings', authMiddleware, getMyBookings);

// Razorpay Routes
router.post('/razorpay/order', authMiddleware, createRazorpayOrder);
router.post('/razorpay/verify', authMiddleware, verifyRazorpayPayment);

// iCal Calendar Route
router.get('/:id/calendar', downloadCalendar);

module.exports = router;