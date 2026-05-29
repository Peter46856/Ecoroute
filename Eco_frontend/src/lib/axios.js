import axios from "axios";

console.log("🧪 Auth/Social API Base URL:", import.meta.env.VITE_SOCIAL_API);
console.log("🧪 Geo/Routing API Base URL:", import.meta.env.VITE_API_URL);

// 🌟 Instance A: For Node.js / Express (Port 5000)
// Handles Login, Signup, Auth Checks, Global State, and Feed Discussions
export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_SOCIAL_API || "http://localhost:5000/api",
  withCredentials: true, 
});

// 🌟 Instance B: For Python / FastAPI (Port 8000)
// Handles Map Markers, Geospatial Topography, and Live Road Statistics
export const geoInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000",
  withCredentials: true, // 👈 Crucial: Forces the browser to attach session context to your map calls too!
});