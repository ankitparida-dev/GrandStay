// server.js
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']); // Fix for MongoDB connection

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose'); 
const path = require('path'); 
const startCLI = require('./utils/cli');

// ==========================================
// NEW IMPORTS FOR SOCKET.IO
// ==========================================
const http = require('http'); 
const { Server } = require('socket.io'); 

dotenv.config();
const app = express();

// Create HTTP server and attach Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
        origin: "http://localhost:5173", // Your React frontend URL
        methods: ["GET", "POST"]
    }
});

// Make io accessible in your routes/controllers
app.set('socketio', io);

// ==========================================
// 1. DATABASE CONNECTION & ROUTES
// ==========================================
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err.message));

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request Logging
app.use((req, res, next) => {
    try {
        if (req.url.startsWith('/api')) {
            const fs = require('fs');
            const logPath = path.join(__dirname, 'server_log.txt');
            const timestamp = new Date().toISOString();
            fs.appendFileSync(logPath, `[${timestamp}] API Request: ${req.method} ${req.url}\n`);
        }
    } catch (err) {}
    next();
});

// Routes
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const eventRoutes = require('./routes/eventRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const ticketRoutes = require('./routes/ticketroutes'); // <-- NEW IMPORT

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/tickets', ticketRoutes); // <-- NEW ROUTE

// Global Error Handler
app.use((err, req, res, next) => {
    console.error("Global Error:", err.message);
    res.status(500).json({ message: "Something went wrong on the server" });
});

// ==========================================
// 2. START SERVER & CLI
// ==========================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => { 
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    startCLI(); 
});

// Socket Connection Listener
io.on('connection', (socket) => {
    console.log('🔌 New client connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('🔌 Client disconnected:', socket.id);
    });
});