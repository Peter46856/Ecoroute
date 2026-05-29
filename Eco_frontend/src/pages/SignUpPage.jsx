import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, User } from 'lucide-react'; 
import { useNavigate, Link } from 'react-router-dom';
// 🌟 1. Import your unified global auth store state engine
import { useAuthStore } from '../store/useAuthStore.js'; 

const SignupPage = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  
  // 🌟 2. Snag the signup mechanism and tracking flags from your Zustand store
  const { signup, isSigningUp } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 🌟 3. Trigger the unified store action. It automatically uses your 
    // configured axiosInstance with proper base URLs and credentials management.
    await signup(formData);
    
    // If your backend strategy automatically logs them in or flags verification,
    // redirect them to the appropriate route layout:
    if (useAuthStore.getState().authUser) {
      navigate('/');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[32px] shadow-xl shadow-slate-200/60 overflow-hidden">
        <div className="p-8 sm:p-12">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-slate-900 mb-2">Join EcoRoute</h2>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest italic">Start sharing road reports</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Input Field */}
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 ml-1 uppercase">Full Name</label>
              <div className="relative flex items-center">
                <User className="absolute left-4 text-slate-400" size={18} />
                <input 
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>

            {/* Email Input Field */}
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 ml-1 uppercase">Email Address</label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 text-slate-400" size={18} />
                <input 
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            {/* Password Input Field */}
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-700 ml-1 uppercase">Password</label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 text-slate-400" size={18} />
                <input 
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-sm focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {/* 🌟 4. Tie the button execution states to your store loading indicators */}
            <button 
              type="submit"
              disabled={isSigningUp}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white font-black py-4 rounded-2xl shadow-lg shadow-green-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-6"
            >
              {isSigningUp ? 'Creating Account...' : 'Create Account'}
              {!isSigningUp && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="text-center text-sm font-bold text-slate-500 mt-8">
            Already have an account? 
            <Link to="/login" className="ml-2 text-green-600 hover:underline">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;