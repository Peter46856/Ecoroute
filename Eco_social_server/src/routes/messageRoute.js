const express = require('express');
const router = express.Router();

// Import middleware using require
const { protectRoute } = require('../middleware/authMiddleware.js'); 
// Note: Adjusted path slightly from auth.middleware.js to match your authRoute file naming structure

// Import controllers using require
const { getUsersForSidebar, getMessages, sendMessage } = require('../controllers/messageController.js');

// Routes
router.get("/users", protectRoute, getUsersForSidebar);
router.get("/:id", protectRoute, getMessages);
router.post("/send/:id", protectRoute, sendMessage);

// Export using CommonJS syntax
module.exports = router;