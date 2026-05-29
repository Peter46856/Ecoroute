const express = require('express');
const router = express.Router();

// Import controllers using require
const { login, logout, signup, updateProfile, checkAuth } = require('../controllers/authController.js');
// Import middleware using require
const { protectRoute } = require('../middleware/authMiddleware.js');

// Routes
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.put("/update-profile", protectRoute, updateProfile);
router.get("/check", protectRoute, checkAuth);

// Export using CommonJS syntax so app.js can consume it cleanly
module.exports = router;