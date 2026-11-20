const express = require('express');
const router = express.Router();
const { bookTicket, getMyTickets } = require('../controllers/ticketController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, bookTicket);
router.get('/my-tickets', authMiddleware, getMyTickets);

module.exports = router;