import React, { useState } from 'react';
import { MapPin, MoreHorizontal } from 'lucide-react';
import CommentSection from './CommentSection';
import LikeButton from './actions/LikeButton';
import CommentButton from './actions/CommentButton';
import ShareButton from './actions/ShareButton';

const PostCard = ({ post }) => {
  const [showComments, setShowComments] = useState(false);

  return (
    <article className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md">
      
      {/* Post Head */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-500">
            {post.username ? post.username[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800">{post.username}</h4>
            {post.latitude && post.longitude && (
              <span className="text-[10px] font-bold text-green-600 uppercase flex items-center gap-1">
                <MapPin size={10} /> Live Location
              </span>
            )}
          </div>
        </div>
        <button className="text-slate-300 hover:text-slate-600 transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Media Section */}
      <div className="aspect-square bg-slate-100 relative">
        {post.media_type === 'video' ? (
          <video src={post.media_url} className="w-full h-full object-cover" loop muted autoPlay playsInline />
        ) : (
          <img src={post.media_url} className="w-full h-full object-cover" alt="Transit layout" />
        )}
      </div>

      {/* Footer Interface Container */}
      <div className="p-5">
        <div className="flex items-center gap-5 mb-4">
          {/* 🌟 Modular Actions components injected directly */}
          <LikeButton post={post} />
          <CommentButton onOpen={() => setShowComments(true)} />
          <ShareButton postId={post.id} />
        </div>

        <div className="space-y-1">
          <p className="text-sm font-black text-slate-900">{post.likes?.length || 0} Likes</p>
          <p className="text-sm text-slate-600 leading-relaxed">
            <span className="font-black text-slate-900 mr-2">{post.username}</span>
            {post.description}
          </p>
        </div>
      </div>

      {/* Active Modal Drawer Trigger */}
      {showComments && (
        <CommentSection post={post} onClose={() => setShowComments(false)} />
      )}
    </article>
  );
};

export default PostCard;