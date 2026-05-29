const supabase = require("../config/supabase.js");

// Fetch all posts ordered by latest
const getAllPosts = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return res.status(200).json(data || []);
  } catch (error) {
    console.error("Error in getAllPosts:", error.message);
    return res.status(500).json({ detail: "Internal server error fetching posts." });
  }
};

// Create a new post row (accepts feed or map coordinate variations)
const createPost = async (req, res) => {
  const { media_url, media_type, description, latitude, longitude, username, user_id } = req.body;

  if (!media_url || !media_type || !user_id) {
    return res.status(400).json({ detail: "Missing required media configuration schemas." });
  }

  try {
    const { data, error } = await supabase
      .from('posts')
      .insert([
        {
          media_url,  
          description,
          location_lat: latitude !== undefined ? latitude : null,
          location_lng: longitude !== undefined ? longitude : null,
          username,
          user_id,
          
        }
      ])
      .select()
      .single();

    if (error) throw error;
    return res.status(201).json(data);
  } catch (error) {
    console.error("Error in createPost:", error.message);
    return res.status(500).json({ detail: "Failed to create post record." });
  }
};

// Toggle likes inside the array field
const toggleLikePost = async (req, res) => {
  const { postId } = req.params;
  const { user_id } = req.body;

  if (!user_id) return res.status(400).json({ detail: "User identification required." });

  try {
    const { data: post, error: fetchError } = await supabase
      .from('posts')
      .select('likes')
      .eq('id', postId)
      .single();

    if (fetchError || !post) return res.status(404).json({ detail: "Post item not found." });

    let currentLikes = post.likes || [];
    
    if (currentLikes.includes(user_id)) {
      currentLikes = currentLikes.filter(id => id !== user_id);
    } else {
      currentLikes.push(user_id);
    }

    const { data: updatedPost, error: updateError } = await supabase
      .from('posts')
      .update({ likes: currentLikes })
      .eq('id', postId)
      .select()
      .single();

    if (updateError) throw updateError;
    return res.status(200).json(updatedPost);
  } catch (error) {
    console.error("Error in toggleLikePost:", error.message);
    return res.status(500).json({ detail: "Like state synchronization failed." });
  }
};

// Append comments objects arrays down timeline target
const addCommentToPost = async (req, res) => {
  const { postId } = req.params;
  const { text, username, user_id } = req.body;

  if (!text || !user_id) return res.status(400).json({ detail: "Incomplete comment schemas." });

  try {
    const { data: post, error: fetchError } = await supabase
      .from('posts')
      .select('comments')
      .eq('id', postId)
      .single();

    if (fetchError || !post) return res.status(404).json({ detail: "Post item missing." });

    const currentComments = post.comments || [];
    
    const newCommentObject = {
      id: Math.random().toString(36).substring(2, 9),
      text,
      username,
      user_id,
      created_at: new Date().toISOString()
    };

    currentComments.push(newCommentObject);

    const { error: updateError } = await supabase
      .from('posts')
      .update({ comments: currentComments })
      .eq('id', postId);

    if (updateError) throw updateError;
    return res.status(200).json(newCommentObject);
  } catch (error) {
    console.error("Error in addCommentToPost:", error.message);
    return res.status(500).json({ detail: "Failed to post comment." });
  }
};

// Logging metric counter transaction sequences
const incrementShareMetric = async (req, res) => {
  const { postId } = req.params;
  try {
    const { data: post } = await supabase.from('posts').select('shares_count').eq('id', postId).single();
    const currentShares = post?.shares_count || 0;
    
    await supabase
      .from('posts')
      .update({ shares_count: currentShares + 1 })
      .eq('id', postId);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Error in incrementShareMetric:", error.message);
    return res.status(500).json({ detail: "Metrics register dropped." });
  }
};

module.exports = {
  getAllPosts,
  createPost,
  toggleLikePost,
  addCommentToPost,
  incrementShareMetric
};