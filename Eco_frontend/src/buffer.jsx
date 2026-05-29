import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
// 1. REMOVE the raw axios import: import axios from 'axios';
// 2. IMPORT your configured axios instance instead (adjust the path to match your project structure)
import { axiosInstance } from './lib/axios'; 
import { Loader } from 'lucide-react'; 
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Posts from './pages/Posts'; 
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import About from './pages/About';
import Contact from './pages/Contact';
import { useAuthStore } from './store/useAuthStore'; 

function App() {
  const [socialPosts, setSocialPosts] = useState([]);
  const [ecoStats, setEcoStats] = useState(null);
  const { authUser, checkAuth, isCheckingAuth } = useAuthStore();

  const DASHBOARD_API = import.meta.env.VITE_API_URL;

  // 1. Handle Authentication Check
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 2. Fetch Data using the configured instance
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Since axiosInstance already points to 'http://localhost:5000/api', 
        // you only need to hit the relative endpoint path segment
        const res = await axiosInstance.get("/posts");
        setSocialPosts(res.data);

        if (DASHBOARD_API) {
          // Keep raw axios here ONLY if DASHBOARD_API points to an entirely different server
          // otherwise use your instance if it's on the same backend.
          const res = await axiosInstance.get("/stats"); 
          setEcoStats(res.data);
        }
      } catch (err) {
        console.error("Data Fetch Error:", err);
      }
    };

    fetchData();
  }, [DASHBOARD_API]);

  // 3. Loading State
  if (isCheckingAuth && !authUser) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader className="size-10 animate-spin text-green-600" />
      </div>
    );
  }

  // 4. Update your interactions to use the custom instance
  const handleLike = async (postId) => {
    try {
      await axiosInstance.post(`/posts/${postId}/like`);
      const res = await axiosInstance.get("/posts");
      setSocialPosts(res.data);
    } catch (err) {
      console.error("Like failed:", err);
    }
  };

  const handleNewPost = (newPost) => {
    setSocialPosts((prev) => [newPost, ...prev]);
  };

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex-grow pt-16"> 
          <Routes>
            <Route 
              path="/" 
              element={
                <Dashboard 
                  ecoData={ecoStats} 
                  socialPosts={socialPosts} 
                  onUploadSuccess={handleNewPost} 
                />
              } 
            />
            <Route 
              path="/feed" 
              element={authUser ? <Posts socialPosts={socialPosts} onLike={handleLike} /> : <Navigate to="/login" />} 
            />
            <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
            <Route path="/signup" element={!authUser ? <SignupPage /> : <Navigate to="/" />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;