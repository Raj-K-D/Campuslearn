// src/routes/auth.js - Complete rewrite
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController.js');
const { validateRegistration, validateLogin } = require('../middleware/validation');

// Register route - FIXED
router.post('/register', validateRegistration, authController.register);

// Login route - FIXED
router.post('/login', validateLogin, authController.login);

// Profile routes - FIXED
router.get('/profile', require('../middleware/auth').authenticateToken, authController.getProfile);
router.put('/profile', require('../middleware/auth').authenticateToken, authController.updateProfile);

// Add health check for auth
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Auth service is running'
  });
});

module.exports = router;