const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose'); 
const path = require('path'); 
const startCLI = require('./utils/cli');
const http = require('http'); 
const { Server } = require('socket.io'); 
const morgan = require('morgan'); 
const logger = require('./utils/logger'); 

dotenv.config();
const app = express();

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
        origin: "*", // Allow all origins for deployment (you can restrict to your Vercel URL later)
        methods: ["GET", "POST"]
    }
});

app.set('socketio', io);

// ==========================================
// 1. DATABASE CONNECTION
// ==========================================
mongoose.connect(process.env.MONGO_URI)
    .then(() => logger.info('✅ MongoDB Connected Successfully'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err.message));

// ==========================================
// 2. MIDDLEWARE
// ==========================================
app.use(cors());
app.use(express.json());

// WINSTON & MORGAN LOGGING
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } })); 

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Request Logging to file (Kept for syllabus requirement)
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

// ==========================================
// 3. ROOT & HEALTH CHECK ENDPOINTS
// ==========================================
// Root Route (Prevents "Cannot GET /")
app.get('/', (req, res) => {
    res.json({ 
        message: "Welcome to the GrandStay API", 
        status: "Live",
        version: "1.0.0",
        endpoints: ["/api/health", "/api/hotels", "/api/events", "/api/auth", "/api/bookings"]
    });
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// ==========================================
// 4. ROUTING
// ==========================================
const authRoutes = require('./routes/authRoutes');
const hotelRoutes = require('./routes/hotelRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const eventRoutes = require('./routes/eventRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const ticketRoutes = require('./routes/ticketroutes');

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/tickets', ticketRoutes);

// ==========================================
// 5. GLOBAL ERROR HANDLER
// ==========================================
app.use((err, req, res, next) => {
    logger.error(`Global Error: ${err.message}`);
    res.status(500).json({ message: "Something went wrong on the server" });
});

// ==========================================
// 6. START SERVER & CLI
// ==========================================
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => { 
    logger.info(`🚀 Server running on http://localhost:${PORT}`);
    startCLI(); 
});

// Socket Connection Listener
io.on('connection', (socket) => {
    logger.info(`🔌 New client connected: ${socket.id}`);
    socket.on('disconnect', () => {
        logger.info(`🔌 Client disconnected: ${socket.id}`);
    });
});