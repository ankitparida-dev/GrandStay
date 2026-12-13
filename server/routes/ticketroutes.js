const express = require('express');
const router = express.Router();
const { bookTicket, getMyTickets, createEventOrder, verifyEventPayment } = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, bookTicket);
router.get('/my-tickets', authMiddleware, getMyTickets);

// NEW RAZORPAY ROUTES FOR EVENTS
router.post('/razorpay/order', authMiddleware, createEventOrder);
router.post('/razorpay/verify', authMiddleware, verifyEventPayment);

module.exports = router;