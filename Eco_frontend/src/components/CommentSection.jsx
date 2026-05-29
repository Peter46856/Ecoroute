import React from 'react';
import { X, Send } from 'lucide-react';

const CommentSection = ({ post, onClose }) => {
  return (
    <div className="fixed inset-0 z-[3000] flex items-end lg:items-center lg:justify-center">
      {/* Backdrop - dims the background */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      ></div>

      {/* Content Card */}
      <div className={`
        relative bg-white w-full transition-all duration-300 transform
        /* Mobile: Slides up, occupies 80% height */
        h-[85vh] rounded-t-[40px] p-6 shadow-2xl
        /* Desktop: Centered, landscape, 70% height */
        lg:h-[75vh] lg:max-w-5xl lg:rounded-[32px] lg:flex lg:p-0 lg:overflow-hidden
      `}>
        
        {/* DESKTOP MEDIA VIEW (Left Side) */}
        <div className="hidden lg:block lg:w-3/5 bg-slate-950 flex items-center justify-center">
          {post.media_type === 'video' ? (
            <video src={post.media_url} className="max-h-full" controls autoPlay muted />
          ) : (
            <img src={post.media_url} className="w-full h-full object-contain" alt="Post content" />
          )}
        </div>

        {/* COMMENTS COLUMN (Right Side on Desktop) */}
        <div className="flex flex-col h-full lg:w-2/5 border-l border-slate-100 bg-white">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-50 p-4 lg:p-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center font-bold text-green-700 text-xs">
                {post.username[0]}
              </div>
              <span className="font-black text-slate-800 text-sm">{post.username}</span>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X size={20} className="text-slate-500" />
            </button>
          </div>

          {/* Scrolling Comments Area */}
          <div className="flex-grow overflow-y-auto p-4 lg:p-5 space-y-5 bg-slate-50/30">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0"></div>
              <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100">
                <p className="text-xs font-bold text-slate-800 mb-1">{post.username}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{post.description}</p>
              </div>
            </div>
            {/* Placeholder for future comments */}
            <p className="text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-10">
              End of road report comments
            </p>
          </div>

          {/* Comment Input Area */}
          <div className="p-4 lg:p-5 border-t border-slate-100 bg-white">
            <div className="flex items-center gap-2 bg-slate-100 rounded-2xl px-4 py-2 focus-within:ring-2 focus-within:ring-green-500/20 transition-all">
              <input 
                type="text"
                placeholder="Add a comment..." 
                className="flex-grow bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400 py-2"
              />
              <button className="text-green-600 hover:text-green-700 p-1">
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentSection;