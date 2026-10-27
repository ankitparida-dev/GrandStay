// server.js
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const logActivity = require('./utils/logger');
const startCLI = require('./utils/cli'); // Import CLI
const EventEmitter = require('events');

dotenv.config();
const app = express();
const emitter = new EventEmitter();

// ==========================================
// 1. MIDDLEWARE
// ==========================================
app.use(cors()); // Allows Live Server (port 5500) to talk to Backend (port 5000)
app.use(express.json());

// EventEmitter logging every incoming request
app.use((req, res, next) => {
    emitter.emit('requestReceived', req.method, req.url);
    next();
});

// REMOVED: app.use(express.static(...)) 
// Because we are using VS Code Live Server for the frontend!

emitter.on('requestReceived', (method, url) => {
    // Only log API calls, not static files
    if (url.startsWith('/api')) {
        logActivity(`API Request: ${method} ${url}`);
    }
});

// ==========================================
// 2. ROUTING (Express Routers)
// ==========================================
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);

// ==========================================
// 3. GLOBAL ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
    console.error(err.stack);
    logActivity(`SERVER ERROR: ${err.message}`);
    res.status(500).json({ message: "Something went wrong on the server" });
});

// ==========================================
// 4. START SERVER & CLI
// ==========================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    logActivity(`Server started on port ${PORT}`);
    
    // Start the readline CLI
    startCLI(); 
});