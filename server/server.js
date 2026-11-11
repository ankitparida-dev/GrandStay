// server.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Fix for MongoDB connection

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose'); 
const path = require('path'); // <-- Added for file paths
const startCLI = require('./utils/cli');
const mongoose = require('mongoose');

dotenv.config();
const app = express();

// ==========================================
// 1. DATABASE CONNECTION
// ==========================================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch((err) => {
        console.error('❌ MongoDB Connection Error:', err.message);
        process.exit(1); 
    });

// ==========================================
// 2. MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json());

// SERVE UPLOADED IMAGES STATICALLY
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // <-- NEW

// Request Logging (Node fs module)
app.use((req, res, next) => {
    try {
        if (req.url.startsWith('/api')) {
            const fs = require('fs');
            const logPath = path.join(__dirname, 'server_log.txt');
            const timestamp = new Date().toISOString();
            fs.appendFileSync(logPath, `[${timestamp}] API Request: ${req.method} ${req.url}\n`);
        }
    } catch (err) {
        console.log("Logging skipped.");
    }
    next();
});

// ==========================================
// 3. ROUTING
// ==========================================
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const eventRoutes = require('./routes/eventRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);

// ==========================================
// 4. GLOBAL ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
    console.error("Global Error:", err.message);
    res.status(500).json({ message: "Something went wrong on the server" });
});

// ==========================================
// 5. START SERVER & CLI
// ==========================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI is not configured.');
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected');

    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        startCLI();
    });
};

startServer().catch(error => {
    console.error('❌ Unable to start server:', error.message);
    process.exitCode = 1;
});