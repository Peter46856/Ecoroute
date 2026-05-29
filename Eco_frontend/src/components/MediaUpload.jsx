import React, { useState } from 'react';
import { Camera, UploadCloud, X, CheckCircle2, AlertCircle, Lock, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore'; 
// 🌟 Fixed: Connect directly to your unified post store
import { usePostStore } from '../store/usePostStore'; 

const MapUpload = ({ selectedLocation, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const [preview, setPreview] = useState(null);

  // 🌟 Pull reactive credentials and status values from stores
  const { authUser, isCheckingAuth } = useAuthStore();
  const { uploadMapPost, uploading } = usePostStore();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleMapPostSubmit = async () => {
    if (!file || !selectedLocation?.lat) return;

    try {
      // 🌟 Fixed: Delegate the whole Cloudinary workflow and payload construction directly to Zustand
      const newPost = await uploadMapPost(file, description, {
        lat: selectedLocation.lat,
        lon: selectedLocation.lon
      });
      
      // Notify parent component layout wrapper if tracking callbacks are operational
      if (onUploadSuccess) {
        onUploadSuccess(newPost);
      }
      
      // Clean form parameters reactively
      setFile(null);
      setPreview(null);
      setDescription('');
    } catch (error) {
      console.error("Zustand centralized sync execution faulted:", error);
      alert(`Upload failed: ${error.message || "Server verification mismatch."}`);
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-md border border-slate-200 rounded-3xl p-5 shadow-xl">
      <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-2">
        <UploadCloud size={18} className="text-green-600" />
        Live Road Report (Map Pin)
      </h3>

      {!preview ? (
        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors">
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <Camera className="text-slate-400 mb-2" size={24} />
            <p className="text-[10px] font-bold text-slate-500 uppercase">Add Road Photo/Video</p>
          </div>
          <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
        </label>
      ) : (
        <div className="relative rounded-2xl overflow-hidden">
          {file?.type.startsWith('video') ? (
            <video src={preview} className="w-full h-40 object-cover" />
          ) : (
            <img src={preview} alt="Preview" className="w-full h-40 object-cover" />
          )}
          <button 
            type="button" 
            onClick={() => { setFile(null); setPreview(null); }}
            className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-red-500"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="mt-4 space-y-3">
        <textarea
          placeholder="Describe traffic, flood, or accident at this location..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full p-3 text-sm bg-slate-50 border border-slate-100 rounded-xl resize-none h-20 focus:ring-2 focus:ring-green-500 focus:outline-none"
        />

        {isCheckingAuth ? (
          <div className="w-full py-3 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs uppercase text-center animate-pulse">
            <Loader size={16} className="animate-spin inline mr-2" /> Syncing Store...
          </div>
        ) : authUser ? (
          <button
            type="button"
            onClick={handleMapPostSubmit}
            disabled={uploading || !file || !selectedLocation?.lat}
            className={`w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 transition-all ${
              uploading || !file || !selectedLocation?.lat
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 shadow-lg'
            }`}
          >
            {uploading ? 'Uploading Asset...' : <><CheckCircle2 size={16} /> Share on Map</>}
          </button>
        ) : (
          <Link to="/login" className="w-full py-3 rounded-xl font-black uppercase text-xs tracking-widest flex items-center justify-center gap-2 bg-slate-800 text-white hover:bg-slate-900 text-center">
            <Lock size={16} /> Sign In to Share
          </Link>
        )}
        
        {!selectedLocation?.lat && authUser && !isCheckingAuth && (
          <p className="text-[9px] text-red-500 font-bold uppercase text-center flex items-center justify-center gap-1">
            <AlertCircle size={10} /> Pick a point on the map first
          </p>
        )}
      </div>
    </div>
  );
};

export default MapUpload;