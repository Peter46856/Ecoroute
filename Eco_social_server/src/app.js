const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const postRoutes = require('./routes/postRoutes.js');
const authRoutes = require('./routes/authRoute.js');
const messageRoutes = require('./routes/messageRoute.js');

const app = express(); // Kept here as the single source of truth

app.use(cors({
  origin: 'http://localhost:5173', 
  credentials: true,               
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(cookieParser());
app.use(express.json());

// Routes
app.use('/api/posts', postRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

module.exports = app;