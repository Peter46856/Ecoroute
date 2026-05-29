const supabase = require("../config/supabase.js");
const cloudinary = require("../lib/cloudinary.js");
const { getReceiverSocketId, io } = require("../lib/socket.js");

// 1. Get all users for the sidebar (excluding the logged-in user)
const getUsersForSidebar = async (req, res) => {
  try {
    const loggedInUserId = req.user.id; // Supabase uses .id instead of ._id

    // Query your public profiles/users table
    const { data: filteredUsers, error } = await supabase
      .from("profiles") // Change to 'users' if your public user profile table is named that
      .select("id, full_name, avatar_url, updated_at") // Select fields you need, avoiding sensitive data
      .neq("id", loggedInUserId);

    if (error) throw error;

    res.status(200).json(filteredUsers);
  } catch (error) {
    console.error("Error in getUsersForSidebar: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 2. Fetch conversation history between two users
const getMessages = async (req, res) => {
  try {
    const { id: userToChatId } = req.params;
    const myId = req.user.id;

    // Fetch messages where (sender = me AND receiver = them) OR (sender = them AND receiver = me)
    const { data: messages, error } = await supabase
      .from("messages")
      .select("*")
      .or(`and(sender_id.eq.${myId},receiver_id.eq.${userToChatId}),and(sender_id.eq.${userToChatId},receiver_id.eq.${myId})`)
      .order("created_at", { ascending: true });

    if (error) throw error;

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// 3. Send a new message
const sendMessage = async (req, res) => {
  try {
    const { text, image } = req.body;
    const { id: receiverId } = req.params;
    const senderId = req.user.id;

    let imageUrl = null;
    if (image) {
      // Upload base64 image to cloudinary
      const uploadResponse = await cloudinary.uploader.upload(image);
      imageUrl = uploadResponse.secure_url;
    }

    // Insert message into Supabase
    const { data: newMessage, error } = await supabase
      .from("messages")
      .insert([
        {
          sender_id: senderId,
          receiver_id: receiverId,
          text: text || null,
          image: imageUrl,
        },
      ])
      .select()
      .single(); // Returns the inserted object directly

    if (error) throw error;

    // Real-time update via WebSockets
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.log("Error in sendMessage controller: ", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// CommonJS Exports
module.exports = {
  getUsersForSidebar,
  getMessages,
  sendMessage,
};