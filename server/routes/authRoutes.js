const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    logout, 
    googleLogin 
} = require('../controllers/authController');

// Standard Email/Password Routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Google OAuth Route
router.post('/google', googleLogin);

module.exports = router;