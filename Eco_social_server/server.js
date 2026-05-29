require('dotenv').config();
const { app, server } = require("./src/lib/socket.js");
const { connectDB } = require("./src/config/db.js"); // Import connectDB

const PORT = process.env.PORT || 5000;

// Initialize the database connection check
connectDB();

server.listen(PORT, () => {
  console.log(`🚀 Social Server flying on port ${PORT}`);
});