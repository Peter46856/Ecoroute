import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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

  // 1. Handle Authentication Check on Initial App Mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 2. Fetch Data safely based on explicit authentication state changes
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axiosInstance.get("/posts");
        setSocialPosts(res.data);

        if (DASHBOARD_API) {
          const statsRes = await axiosInstance.get("/stats"); 
          setEcoStats(statsRes.data);
        }
      } catch (err) {
        console.error("Data Fetch Error:", err);
      }
    };

    if (authUser) {
      fetchData();
    } else {
      // Clear data states completely when unauthenticated to prevent data caching leaks
      setSocialPosts([]);
      setEcoStats(null);
    }
  }, [DASHBOARD_API, authUser]); 

  // 3. Render a Global Screen Spinner while checking session tokens on start
  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center h-screen w-screen bg-slate-50">
        <Loader className="size-10 animate-spin text-green-600" />
      </div>
    );
  }

  // 4. Force data synchronization following a new submission
  const handleNewPost = async (newPost) => {
    try {
      const res = await axiosInstance.get("/posts");
      setSocialPosts(res.data);
    } catch (err) {
      console.error("Failed to sync new upload data array, applying fallback push:", err);
      setSocialPosts((prev) => [newPost, ...prev]);
    }
  };

  // 5. Global handler for processing post actions reactively
  const handleLike = async (postId) => {
    try {
      await axiosInstance.post(`/posts/${postId}/like`);
      const res = await axiosInstance.get("/posts");
      setSocialPosts(res.data);
    } catch (err) {
      console.error("Like reaction update failed:", err);
    }
  };
  console.log("=== APP.JSX RENDER ===", { authUser });

  return (
    <Router>
      <div className="flex flex-col h-screen w-screen bg-slate-50 overflow-hidden">
        {/* Unified Application Header Context */}
        <Navbar />
        
        {/* Primary Content Container Box updated to allow dynamic scrolling for routes like /feed */}
        <main className="flex-grow overflow-y-auto relative"> 
          <Routes>
            {/* Main Application Dashboard Workspace */}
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
            
            {/* Authenticated Community Feed Interface */}
            <Route 
              path="/feed" 
              element={
                authUser ? (
                  <Posts socialPosts={socialPosts} onLike={handleLike} />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            {/* Public Access/Authentication Redirection Route Guards */}
            <Route 
              path="/login" 
              element={!authUser ? <LoginPage /> : <Navigate to="/" replace />} 
            />
            <Route 
              path="/signup" 
              element={!authUser ? <SignupPage /> : <Navigate to="/" replace />} 
            />
            
            {/* Static Information Views */}
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            
            {/* Catch-all Wildcard Route to automatically recover navigation breaks */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;