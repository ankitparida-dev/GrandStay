const express = require('express');
const router = express.Router();
const { getAdminStats } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');
const Hotel = require('../models/Hotel'); // Import Hotel model

// Existing route
router.get('/stats', authMiddleware, adminMiddleware, getAdminStats);

// NEW: Upload Image & Create Hotel
router.post('/add-hotel', authMiddleware, adminMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { name, location, price, description } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ message: "Please upload an image" });
        }

        // The image URL will be the path to the uploaded file
        const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;

        const newHotel = await Hotel.create({
            name,
            location,
            price: Number(price),
            description,
            image: imageUrl,
            amenities: ["WiFi", "Pool"] // You can add a field for this later
        });

        res.status(201).json({ message: "Hotel added successfully", hotel: newHotel });
    } catch (error) {
        res.status(500).json({ message: "Error adding hotel", error: error.message });
    }
});

module.exports = router;