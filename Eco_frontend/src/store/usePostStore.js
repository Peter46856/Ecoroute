import { create } from 'zustand';
import axios from 'axios'; // Still needed for the direct Cloudinary third-party call
import { axiosInstance } from '../lib/axios'; // 🌟 Pre-configured axios instance
import { useAuthStore } from './useAuthStore';

export const usePostStore = create((set, get) => ({
  socialPosts: [],
  loading: false,
  uploading: false,
  error: null,

  // 🌟 1. FETCH ALL POSTS
  // Now matches: http://localhost:5000/api/posts
  fetchPosts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axiosInstance.get('/posts'); // 🛠️ Changed from '/social/posts'
      set({ socialPosts: response.data, loading: false });
    } catch (error) {
      console.error("Error fetching posts:", error);
      set({ error: "Failed to load posts stream.", loading: false });
    }
  },

  // 🌟 2. UPLOAD MAP POST (Requires Coordinates)
  // Now matches: http://localhost:5000/api/posts
  uploadMapPost: async (file, description, location) => {
    set({ uploading: true, error: null });
    const { authUser } = useAuthStore.getState();
    if (!authUser) throw new Error("Unauthorized");
    if (!location?.lat || !location?.lon) throw new Error("Missing coordinates");

    try {
      const mediaUrl = await uploadMediaToCloudinary(file);
      const postPayload = {
        media_url: mediaUrl,
        media_type: file.type.startsWith('video') ? 'video' : 'image',
        description: description || "Live road report update",
        latitude: parseFloat(location.lat),
        longitude: parseFloat(location.lon),
        username: authUser?.name || authUser?.username || authUser?.email?.split('@')[0] || "EcoRoute User",
        user_id: authUser?.id
      };

      const response = await axiosInstance.post('/posts', postPayload); // 🛠️ Changed from '/social/posts'

      set((state) => ({
        socialPosts: [response.data, ...state.socialPosts],
        uploading: false
      }));
      return response.data;
    } catch (error) {
      set({ uploading: false, error: error.message });
      throw error;
    }
  },

  // 🌟 3. UPLOAD GENERAL FEED POST (Hardcodes Null coordinates)
  // Now matches: http://localhost:5000/api/posts
  uploadFeedPost: async (file, description) => {
    set({ uploading: true, error: null });
    const { authUser } = useAuthStore.getState();
    if (!authUser) throw new Error("Unauthorized");

    try {
      const mediaUrl = await uploadMediaToCloudinary(file);
      const postPayload = {
        media_url: mediaUrl,
        media_type: file.type.startsWith('video') ? 'video' : 'image',
        description: description || "General community update",
        latitude: null,
        longitude: null,
        username: authUser?.name || authUser?.username || authUser?.email?.split('@')[0] || "EcoRoute User",
        user_id: authUser?.id
      };

      const response = await axiosInstance.post('/posts', postPayload); // 🛠️ Changed from '/social/posts'

      set((state) => ({
        socialPosts: [response.data, ...state.socialPosts],
        uploading: false
      }));
      return response.data;
    } catch (error) {
      set({ uploading: false, error: error.message });
      throw error;
    }
  },

  // 🌟 4. TOGGLE LIKE / UNLIKE ON A POST
  // Now matches: http://localhost:5000/api/posts/:postId/like
  toggleLikePost: async (postId) => {
    const { authUser } = useAuthStore.getState();
    if (!authUser) return alert("You must be logged in to like posts!");

    try {
      // Optimistic UI Update
      const exactPostsSnapshot = get().socialPosts;
      const updatedPosts = exactPostsSnapshot.map((post) => {
        if (post.id === postId) {
          const likesArray = post.likes || [];
          const hasLiked = likesArray.includes(authUser.id);
          return {
            ...post,
            likes: hasLiked 
              ? likesArray.filter(id => id !== authUser.id)
              : [...likesArray, authUser.id]
          };
        }
        return post;
      });
      set({ socialPosts: updatedPosts });

      await axiosInstance.post(`/posts/${postId}/like`, { user_id: authUser.id }); // 🛠️ Changed from '/social/posts/...'
    } catch (error) {
      console.error("Like toggle synchronization failed:", error);
      get().fetchPosts(); // Fallback on network failure
    }
  },

  // 🌟 5. ADD COMMENT TO A POST
  // Now matches: http://localhost:5000/api/posts/:postId/comments
  addComment: async (postId, commentText) => {
    const { authUser } = useAuthStore.getState();
    if (!authUser) throw new Error("Unauthorized");

    try {
      const commentPayload = {
        text: commentText,
        username: authUser?.name || authUser?.username || authUser?.email?.split('@')[0],
        user_id: authUser?.id
      };

      const response = await axiosInstance.post(`/posts/${postId}/comments`, commentPayload); // 🛠️ Changed from '/social/posts/...'

      set((state) => ({
        socialPosts: state.socialPosts.map((post) => {
          if (post.id === postId) {
            return {
              ...post,
              comments: [...(post.comments || []), response.data]
            };
          }
          return post;
        })
      }));
    } catch (error) {
      console.error("Failed to post comment:", error);
      throw error;
    }
  },

  // 🌟 6. LOG SHARE TRANSACTION
  // Now matches: http://localhost:5000/api/posts/:postId/share
  incrementShareCount: async (postId) => {
    try {
      set((state) => ({
        socialPosts: state.socialPosts.map((post) => 
          post.id === postId ? { ...post, shares_count: (post.shares_count || 0) + 1 } : post
        )
      }));
      await axiosInstance.post(`/posts/${postId}/share`); // 🛠️ Changed from '/social/posts/...'
    } catch (error) {
      console.error("Failed to register share link metric:", error);
    }
  }
}));

// Cloudinary direct third-party call configuration remains completely identical
const uploadMediaToCloudinary = async (file) => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);

  const res = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloudName}/upload`,
    formData
  );
  return res.data.secure_url;
};