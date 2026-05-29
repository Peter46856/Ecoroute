import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Globe, Eye, EyeOff } from 'lucide-react'; 
import { useNavigate, Link } from 'react-router-dom';
// 🌟 1. Import your central Zustand authentication store hook instead of raw Axios
import { useAuthStore } from '../store/useAuthStore.js'; 

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  
  const navigate = useNavigate();
  
  // 🌟 2. Extract the login action and loading states directly from your Zustand store
  const { login, isLoggingIn } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 🌟 3. Execute the login store action. It handles your clean base URLs, 
    // withCredentials config, and session state tracking out of the box!
    await login(formData);
    
    // Check if the login successfully updated the Zustand auth store state before redirecting
    if (useAuthStore.getState().authUser) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[32px] shadow-xl shadow-slate-200/60 overflow-hidden">
        <div className="p-8 sm:p-12">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic">Login to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 ml-1 uppercase">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 text-slate-400" size={18} />
                <input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 ml-1 uppercase">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 text-slate-400" size={18} />
                <input 
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-12 text-sm focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* 🌟 4. Update the submission button components to listen to the store loading states */}
            <button 
              type="submit"
              disabled={isLoggingIn}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-black py-4 rounded-2xl shadow-lg shadow-green-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-6"
            >
              {isLoggingIn ? 'Connecting...' : 'Sign In'}
              {!isLoggingIn && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="relative my-8 text-center">
            <hr className="border-slate-100" />
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-4 text-[10px] font-black text-slate-300 uppercase">Or</span>
          </div>

          <button className="w-full bg-white border-2 border-slate-100 text-slate-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-50 transition-colors mb-8">
            <Globe size={20} className="text-blue-500" />
            Continue with Social
          </button>

          <p className="text-center text-sm font-bold text-slate-500">
            Don't have an account? 
            <Link to="/signup" className="ml-2 text-green-600 hover:underline">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;