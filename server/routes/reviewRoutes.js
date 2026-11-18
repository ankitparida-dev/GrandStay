const express = require('express');
const router = express.Router();
const { createReview, getHotelReviews } = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/', authMiddleware, createReview);
router.get('/:hotelId', getHotelReviews);

module.exports = router;