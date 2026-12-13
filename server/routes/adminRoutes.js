const express = require('express');
const router = express.Router();
const { 
    getAdminStats, 
    getOccupancyReport, 
    exportBookings, 
    getEventStats,
    getEventOccupancyReport 
} = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');
const Hotel = require('../models/Hotel');

// 1. Hotel Stats Route
router.get('/stats', authMiddleware, adminMiddleware, getAdminStats);

// 2. Event Stats Route
router.get('/event-stats', authMiddleware, adminMiddleware, getEventStats);

// 3. Occupancy Report Routes
router.get('/occupancy', authMiddleware, adminMiddleware, getOccupancyReport);
router.get('/event-occupancy', authMiddleware, adminMiddleware, getEventOccupancyReport);

// 4. Export Bookings to CSV
router.get('/export-bookings', authMiddleware, adminMiddleware, exportBookings);

// 5. Add Hotel Route (With Multer)
router.post('/add-hotel', authMiddleware, adminMiddleware, upload.single('image'), async (req, res) => {
    try {
        const { name, location, price, description } = req.body;
        if (!req.file) return res.status(400).json({ message: "Please upload an image" });

        const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
        const newHotel = await Hotel.create({
            name, location, price: Number(price), description, image: imageUrl,
            amenities: ["WiFi", "Pool"] 
        });

        res.status(201).json({ message: "Hotel added successfully", hotel: newHotel });
    } catch (error) {
        res.status(500).json({ message: "Error adding hotel", error: error.message });
    }
});

module.exports = router;