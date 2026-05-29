import React from 'react';
import { MessageCircle } from 'lucide-react';

const CommentButton = ({ onOpen }) => {
  return (
    <button onClick={onOpen}>
      <MessageCircle size={26} className="text-slate-800 hover:scale-110 transition-transform" />
    </button>
  );
};

export default CommentButton;