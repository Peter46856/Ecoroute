import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Leaf, User, Info, Phone, LayoutDashboard, Rss, LogOut, Loader } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore'; 

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  /* 🌟 FIX: Pull isCheckingAuth from your Zustand store along with authUser and logout */
  const { authUser, logout, isCheckingAuth } = useAuthStore(); 

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={18} /> },
    { name: 'Feed', path: '/feed', icon: <Rss size={18} /> },
    { name: 'About', path: '/about', icon: <Info size={18} /> },
    { name: 'Contact', path: '/contact', icon: <Phone size={18} /> },
  ];

  console.log("=== NAVBAR.JSX RENDER ===", { authUser });

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 w-full z-50 shadow-sm flex-shrink-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* HEADER / LOGO */}
          <Link to="/" className="flex items-center gap-3">
            <div className="p-1.5 bg-green-600 rounded-lg shadow-sm">
              <Leaf className="text-white" size={20} />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-black text-slate-800 leading-none">EcoRoute</h1>
              <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">Nairobi Green Transit</p>
            </div>
          </Link>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.path} 
                to={link.path} 
                className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-green-600 transition-colors"
              >
                {link.icon} {link.name}
              </Link>
            ))}

            {/* 🌟 FIX: Guard the Desktop Action button against the initialization lag */}
            {isCheckingAuth ? (
              <div className="px-5 py-2 bg-slate-100 text-slate-400 text-sm font-bold rounded-xl flex items-center gap-2 animate-pulse">
                <Loader size={16} className="animate-spin" /> Syncing...
              </div>
            ) : authUser ? (
              <button 
                onClick={logout}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-black rounded-xl transition-all flex items-center gap-2 shadow-sm shadow-rose-100"
              >
                <LogOut size={16} /> Logout
              </button>
            ) : (
              <Link 
                to="/login" 
                className="px-5 py-2 bg-slate-900 text-white text-sm font-black rounded-xl hover:bg-black transition-all"
              >
                Login
              </Link>
            )}
          </div>

          {/* MOBILE HAMBURGER BUTTON */}
          <div className="md:hidden flex items-center">
            <button 
              onClick={() => setIsOpen(!isOpen)} 
              className="text-slate-600 focus:outline-none p-2"
            >
              {isOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE MENU PANEL */}
      <div className={`md:hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0 overflow-hidden'} bg-white border-t border-slate-100`}>
        <div className="px-4 pt-2 pb-6 space-y-2">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              to={link.path} 
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 p-3 text-slate-600 font-bold hover:bg-green-50 rounded-xl"
            >
              {link.icon} {link.name}
            </Link>
          ))}

          {/* 🌟 FIX: Guard the Mobile Action link layout container */}
          {isCheckingAuth ? (
            <div className="w-full flex items-center gap-3 p-3 bg-slate-100 text-slate-400 font-bold rounded-xl justify-center mt-4 animate-pulse">
              <Loader size={18} className="animate-spin" /> Verifying Session...
            </div>
          ) : authUser ? (
            <button 
              onClick={() => { logout(); setIsOpen(false); }} 
              className="w-full flex items-center gap-3 p-3 bg-rose-600 text-white font-black rounded-xl justify-center mt-4 shadow-md hover:bg-rose-700 transition-colors"
            >
              <LogOut size={18} /> Sign Out
            </button>
          ) : (
            <Link 
              to="/login" 
              onClick={() => setIsOpen(false)} 
              className="flex items-center gap-3 p-3 bg-green-600 text-white font-black rounded-xl justify-center mt-4 shadow-md hover:bg-green-700 transition-colors"
            >
              <User size={18} /> Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;