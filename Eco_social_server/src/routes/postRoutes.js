const express = require('express');
const router = express.Router();
const { 
  getAllPosts, 
  createPost, 
  toggleLikePost, 
  addCommentToPost, 
  incrementShareMetric 
} = require('../controllers/postController');

const { protectRoute } = require('../middleware/authMiddleware.js');

// 🔍 Aligned Debug Logs (Using the exact imported function names)
console.log("--- Comprehensive Debug ---");
console.log("getAllPosts:", typeof getAllPosts);
console.log("createPost:", typeof createPost); 
console.log("protectRoute:", typeof protectRoute);
console.log("toggleLikePost:", typeof toggleLikePost); 
console.log("addCommentToPost:", typeof addCommentToPost); 
console.log("incrementShareMetric:", typeof incrementShareMetric);
console.log("---------------------------");

// 🌟 FIX: Paths simplified because the file is pre-mounted to '/api/posts' in app.js
router.get('/', protectRoute, getAllPosts);                            // -> GET /api/posts
router.post('/', protectRoute, createPost);                          // -> POST /api/posts
router.post('/:postId/like', protectRoute, toggleLikePost);          // -> POST /api/posts/:postId/like
router.post('/:postId/comments', protectRoute, addCommentToPost);    // -> POST /api/posts/:postId/comments
router.post('/:postId/share', protectRoute, incrementShareMetric);   // -> POST /api/posts/:postId/share

module.exports = router;