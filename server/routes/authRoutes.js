const express = require('express');
const router = express.Router();
const { 
    register, 
    login, 
    logout, 
    googleLogin, 
    checkEmail,          // <-- IMPORT
    resetPasswordDirect  // <-- IMPORT
} = require('../controllers/authController');

// Standard Auth Routes
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);

// Google OAuth
router.post('/google', googleLogin);

// Forgot Password Routes
router.post('/check-email', checkEmail);
router.post('/reset-password-direct', resetPasswordDirect);

module.exports = router;