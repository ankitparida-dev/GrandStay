module.exports = (req, res, next) => {
    // req.user is set by the authMiddleware
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: "Access Denied. Admin privileges required." });
    }
};