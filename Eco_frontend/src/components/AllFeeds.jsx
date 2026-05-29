import React, { useEffect } from 'react';
import { Loader } from 'lucide-react';
import { usePostStore } from '../store/usePostStore';
import PostCard from './PostCard';

const AllFeeds = () => {
  const { socialPosts, loading, fetchPosts } = usePostStore();

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  if (loading && socialPosts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
        <Loader size={28} className="animate-spin text-slate-600" />
        <p className="text-xs font-bold uppercase tracking-widest">Syncing Timeline Track...</p>
      </div>
    );
  }

  if (socialPosts.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-slate-200 rounded-[32px] text-slate-400 font-bold text-xs uppercase tracking-widest">
        No Eco-Updates available right now.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {socialPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};

export default AllFeeds;