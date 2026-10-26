const { readData, writeData } = require('../utils/db');
const { hashPassword, generateToken } = require('../utils/cryptoUtils');
const emitter = require('../utils/eventEmitter');

exports.register = (req, res) => {
    try {
        const { name, email, password } = req.body;
        const data = readData();

        if (data.users.find(u => u.email === email)) {
            return res.status(400).json({ message: "User already exists" });
        }

        const newUser = { id: Date.now().toString(), name, email, password: hashPassword(password), activeToken: null };
        data.users.push(newUser);
        writeData(data);

        emitter.emit('userRegistered', email);
        res.status(201).json({ message: "User registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.login = (req, res) => {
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
};

exports.logout = (req, res) => {
    const { email } = req.body;
    const data = readData();
    const user = data.users.find(u => u.email === email);
    
    if (user) {
        user.activeToken = null;
        writeData(data);
    }
    res.status(200).json({ message: "Logged out successfully" });
};