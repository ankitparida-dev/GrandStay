const { readData } = require('../utils/db');

module.exports = (req, res, next) => {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) return res.status(401).json({ message: "Access Denied. No token provided." });

    const token = authHeader.split(" ")[1]; 
    const data = readData();
    const user = data.users.find(u => u.activeToken === token);

    if (!user) return res.status(401).json({ message: "Invalid or expired token" });

    req.user = user; 
    next();
};