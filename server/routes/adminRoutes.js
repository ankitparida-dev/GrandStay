const express = require('express');
const router = express.Router();
const { getAdminStats, getOccupancyReport, getEventTickets } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');
const Hotel = require('../models/Hotel');

// 1. Stats Route
router.get('/stats', authMiddleware, adminMiddleware, getAdminStats);

// 2. Occupancy Report Route
router.get('/occupancy', authMiddleware, adminMiddleware, getOccupancyReport);
router.get('/tickets', authMiddleware, adminMiddleware, getEventTickets);

// 3. Add Hotel Route (With Multer)
router.post('/add-hotel', authMiddleware, adminMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { name, location, price, description } = req.body;
        
        if (!req.file) {
            return res.status(400).json({ message: "Please upload an image" });
        }

        const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;

        const newHotel = await Hotel.create({
            name,
            location,
            price: Number(price),
            description,
            image: imageUrl,
            amenities: ["WiFi", "Pool"] 
        });

        try {
            const io = req.app.get('socketio');
            if (io) {
                io.emit('newHotel', {
                    hotel: newHotel.name,
                    message: `New hotel added: ${newHotel.name}`
                });
            }
        } catch (socketError) {
            console.error("Hotel Notification Error:", socketError.message);
        }

        res.status(201).json({ message: "Hotel added successfully", hotel: newHotel });
    } catch (error) {
        res.status(500).json({ message: "Error adding hotel", error: error.message });
    }
});

module.exports = router;