import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import FeedUpload from '../components/FeedUpload'; 
import AllFeeds from '../components/AllFeeds'; 

const Posts = () => {
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-12">
      <div className="max-w-xl mx-auto px-4">
        
        {/* Modular Page Header */}
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Eco-Feed</h2>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nairobi Road Intelligence</p>
          </div>
          
          <button
            onClick={() => setIsUploadOpen(!isUploadOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-black uppercase tracking-wider transition-all duration-300 ${
              isUploadOpen 
                ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' 
                : 'bg-slate-900 text-white hover:bg-black shadow-md'
            }`}
          >
            {isUploadOpen ? <><X size={14} /> Close</> : <><PlusCircle size={14} /> Share Update</>}
          </button>
        </header>

        {/* Conditional Upload Drawer */}
        {isUploadOpen && (
          <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-200">
            <FeedUpload onUploadSuccess={() => setIsUploadOpen(false)} />
          </div>
        )}

        {/* 🌟 Streams the independent feeds list */}
        <AllFeeds />
      </div>
    </div>
  );
};

export default Posts;