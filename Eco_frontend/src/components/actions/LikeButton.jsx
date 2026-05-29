import React from 'react';
import { Heart } from 'lucide-react';
import { usePostStore } from '../../store/usePostStore';

const LikeButton = ({ post }) => {
  const toggleLikePost = usePostStore((state) => state.toggleLikePost);

  return (
    <button onClick={() => toggleLikePost(post.id)}>
      <Heart 
        size={26} 
        className={post.likes?.length > 0 ? "fill-red-500 text-red-500 scale-105" : "text-slate-800 hover:scale-110 transition-transform"} 
      />
    </button>
  );
};

export default LikeButton;