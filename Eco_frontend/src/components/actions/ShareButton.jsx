import React from 'react';
import { Share2 } from 'lucide-react';
import { usePostStore } from '../../store/usePostStore';

const ShareButton = ({ postId }) => {
  const incrementShareCount = usePostStore((state) => state.incrementShareCount);

  return (
    <button className="ml-auto" onClick={() => incrementShareCount(postId)}>
      <Share2 size={26} className="text-slate-800 hover:scale-110 transition-transform" />
    </button>
  );
};

export default ShareButton;