import React, { useState } from 'react';
import { Camera, UploadCloud, X, CheckCircle2, Lock, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore'; 
import { usePostStore } from '../store/usePostStore'; // 🌟 Import your post store

const FeedUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [preview, setPreview] = useState(null);

  const { authUser, isCheckingAuth } = useAuthStore();
  // 🌟 Extract uploadFeedPost and uploading state natively from Zustand
  const { uploadFeedPost, uploading } = usePostStore();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleGeneralPostSubmit = async () => {
    if (!file) return;

    try {
      // 🚀 Offload everything directly to your pre-configured store action
      const newPost = await uploadFeedPost(file, description);
      
      // Notify parent component to update UI state if needed
      if (onUploadSuccess) onUploadSuccess(newPost);
      
      // Reset local component states
      setFile(null);
      setPreview(null);
      setDescription('');
    } catch (error) {
      console.error("Feed upload failed:", error);
      alert("Failed to publish post to the feed.");
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm mb-8">
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
        <UploadCloud size={18} className="text-blue-600" />
        Create an Eco-Post
      </h3>

      <div className="flex flex-col sm:flex-row gap-4">
        {!preview ? (
          <label className="flex flex-col items-center justify-center w-full sm:w-1/3 h-32 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors flex-shrink-0">
            <div className="flex flex-col items-center justify-center text-center p-2">
              <Camera className="text-slate-400 mb-1" size={20} />
              <p className="text-[9px] font-bold text-slate-500 uppercase">Attach Media</p>
            </div>
            <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
          </label>
        ) : (
          <div className="relative rounded-2xl overflow-hidden w-full sm:w-1/3 h-32 flex-shrink-0">
            {file?.type.startsWith('video') ? (
              <video src={preview} className="w-full h-full object-cover" />
            ) : (
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
            )}
            <button 
              type="button" 
              onClick={() => { setFile(null); setPreview(null); }}
              className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-red-500"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <div className="flex-grow flex flex-col justify-between gap-3">
          <textarea
            placeholder="What's happening around Nairobi's transit corridors today?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3 text-sm bg-slate-50 border border-slate-100 rounded-xl resize-none h-20 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />

          {isCheckingAuth ? (
            <div className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs uppercase text-center animate-pulse">
              <Loader size={14} className="animate-spin inline mr-2" /> Syncing...
            </div>
          ) : authUser ? (
            <button
              type="button"
              onClick={handleGeneralPostSubmit}
              disabled={uploading || !file}
              className={`w-full py-2.5 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all ${
                uploading || !file
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-slate-900 text-white hover:bg-black shadow-md'
              }`}
            >
              {uploading ? 'Posting...' : <><CheckCircle2 size={14} /> Post to Feed</>}
            </button>
          ) : (
            <Link to="/login" className="w-full py-2.5 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 bg-slate-800 text-white hover:bg-slate-900 text-center">
              <Lock size={14} /> Sign In to Post
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedUpload;