const express = require('express');
const router = express.Router();
const { 
    createBooking, 
    holdBooking, 
    confirmBooking, 
    getMyBookings 
} = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createBooking);
router.post('/hold', authMiddleware, holdBooking);
router.post('/:id/confirm', authMiddleware, confirmBooking);
router.get('/my-bookings', authMiddleware, getMyBookings);

module.exports = router;