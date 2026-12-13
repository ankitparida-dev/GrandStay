const Review = require('../models/Review');
const Booking = require('../models/Booking');

// 1. Create a Review
exports.createReview = async (req, res) => {
    try {
        const { hotelId, rating, comment } = req.body;
        const userId = req.user.id; // From authMiddleware

        // CHECK: Has the user actually stayed at this hotel?
        const hasStayed = await Booking.findOne({
            userId,
            hotelId,
            status: 'confirmed',
            checkOut: { $lt: new Date() } // Check-out date must be in the past
        });

        if (!hasStayed) {
            return res.status(403).json({ 
                message: "You can only review hotels you have actually stayed at." 
            });
        }

        // Check if they already left a review
        const existingReview = await Review.findOne({ userId, hotelId });
        if (existingReview) {
            return res.status(400).json({ message: "You have already reviewed this hotel." });
        }

        const newReview = await Review.create({ userId, hotelId, rating, comment });
        
        // IMPORTANT: Populate the user name BEFORE sending the response back
        const populatedReview = await Review.findById(newReview._id).populate('userId', 'name');
        
        res.status(201).json({ message: "Review added successfully", review: populatedReview });

    } catch (error) {
        res.status(500).json({ message: "Error creating review", error: error.message });
    }
};

// 2. Get All Reviews for a Hotel
exports.getHotelReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ hotelId: req.params.hotelId })
            .populate('userId', 'name') // <-- THIS IS CRUCIAL FOR THE NAME
            .sort({ createdAt: -1 });

        res.status(200).json(reviews);
    } catch (error) {
        res.status(500).json({ message: "Error fetching reviews", error: error.message });
    }
};