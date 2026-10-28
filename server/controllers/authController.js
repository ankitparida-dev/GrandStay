const { readData, writeData } = require('../utils/db');
const { hashPassword, generateToken } = require('../utils/cryptoUtils');
const fs = require('fs');
const path = require('path');

exports.register = (req, res) => {
    try {
        const { name, email, password } = req.body;
        const data = readData();

        if (data.users.find(u => u.email === email)) {
            return res.status(400).json({ message: "User already exists" });
        }

        const newUser = { 
            id: Date.now().toString(), 
            name, 
            email, 
            password: hashPassword(password), 
            activeToken: null 
        };
        
        data.users.push(newUser);
        writeData(data);

        // Safe logging (Wrapped in try/catch so it NEVER crashes)
        try {
            const logPath = path.join(__dirname, '../server_log.txt');
            fs.appendFileSync(logPath, `[${new Date().toISOString()}] User registered: ${email}\n`);
        } catch (logErr) {
            console.log("Logging failed, but registration succeeded.");
        }

        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        console.error("Registration Error:", error);
        res.status(500).json({ message: "Server Error during registration" });
    }
};

exports.login = (req, res) => {
    try {
        const { email, password } = req.body;
        const data = readData();

        const user = data.users.find(u => u.email === email);
        if (!user) return res.status(401).json({ message: "Invalid credentials" });

        if (hashPassword(password) !== user.password) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = generateToken();
        user.activeToken = token;
        writeData(data);

        res.status(200).json({ token, user: { name: user.name, email: user.email } });
    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ message: "Server Error during login" });
    }
};

exports.logout = (req, res) => {
    try {
        const { email } = req.body;
        const data = readData();
        const user = data.users.find(u => u.email === email);
        
        if (user) {
            user.activeToken = null;
            writeData(data);
        }
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout Error:", error);
        res.status(500).json({ message: "Server Error during logout" });
    }
};