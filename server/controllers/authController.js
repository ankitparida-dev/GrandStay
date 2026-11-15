const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// ==========================================
// 1. STANDARD REGISTRATION
// ==========================================
exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.create({ name, email, password: hashedPassword });
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// ==========================================
// 2. STANDARD LOGIN
// ==========================================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        
        res.status(200).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: "Server Error", error: error.message });
    }
};

// ==========================================
// 3. LOGOUT
// ==========================================
exports.logout = (req, res) => {
    // JWT is stateless, so logout is handled on the frontend by deleting the token
    res.status(200).json({ message: "Logged out successfully" });
};

// ==========================================
// 4. GOOGLE OAUTH LOGIN
// ==========================================
exports.googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;

        // 1. Verify the Google Token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        
        const payload = ticket.getPayload();
        const { email, name, picture } = payload;

        // 2. Find or Create User
        let user = await User.findOne({ email });
        
        if (!user) {
            // Create a dummy password since they authenticate via Google
            const salt = await bcrypt.genSalt(10);
            const dummyPassword = await bcrypt.hash("google-oauth-" + Date.now(), salt);
            
            user = await User.create({
                name: name,
                email: email,
                password: dummyPassword,
                role: 'user',
                // profilePicture: picture // Uncomment if your User schema has this field
            });
        }

        // 3. Generate your own JWT for session management
        const token = jwt.sign(
            { id: user._id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' }
        );

        res.status(200).json({ 
            token, 
            user: { id: user._id, name: user.name, email: user.email, role: user.role } 
        });

    } catch (error) {
        console.error("Google Auth Error:", error);
        res.status(500).json({ message: "Google authentication failed" });
    }
};