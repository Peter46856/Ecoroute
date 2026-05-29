const supabase = require("../config/supabase.js");
const cloudinary = require("../lib/cloudinary.js");

// --- SIGN UP ---
const signup = async (req, res) => {
  const { fullName, email, password } = req.body;

  try {
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Supabase handles checking for existing emails automatically.
    // We pass fullName inside 'options.data' to store it in the user's metadata profile.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          profile_pic: "", // Initialize empty profile pic string
        },
      },
    });

    if (error) return res.status(400).json({ message: error.message });

    // Set secure HTTP-Only cookies if a session exists immediately upon signup
    if (data.session) {
      res.cookie("sb-access-token", data.session.access_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: data.session.expires_in * 1000,
      });

      res.cookie("sb-refresh-token", data.session.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
      });
    }

    res.status(201).json({
      _id: data.user.id,
      fullName: data.user.user_metadata.full_name,
      email: data.user.email,
      profilePic: data.user.user_metadata.profile_pic,
    });
  } catch (error) {
    console.log("Error in signup controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// --- LOG IN ---
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Set the Access Token as an HTTP-Only cookie
    res.cookie("sb-access-token", data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: data.session.expires_in * 1000,
    });

    // Set the Refresh Token as a separate long-lived HTTP-Only cookie
    res.cookie("sb-refresh-token", data.session.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({
      _id: data.user.id,
      fullName: data.user.user_metadata.full_name,
      email: data.user.email,
      profilePic: data.user.user_metadata.profile_pic || "",
    });
  } catch (error) {
    console.log("Error in login controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// --- LOG OUT ---
const logout = async (req, res) => {
  try {
    // Tell Supabase to invalidate the current user's session globally
    const { error } = await supabase.auth.signOut();
    if (error) throw error;

    // Clear out cookie tokens by expiring them instantly
    res.cookie("sb-access-token", "", { maxAge: 0 });
    res.cookie("sb-refresh-token", "", { maxAge: 0 });
    res.cookie("jwt", "", { maxAge: 0 }); 

    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.log("Error in logout controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// --- UPDATE PROFILE ---
const updateProfile = async (req, res) => {
  try {
    const { profilePic } = req.body;

    // Assumes your auth middleware extracts the user from the Bearer Token
    // and places their Supabase properties on req.user
    const userId = req.user.id;

    if (!profilePic) {
      return res.status(400).json({ message: "Profile pic is required" });
    }

    // 1. Upload base64 asset to Cloudinary
    const uploadResponse = await cloudinary.uploader.upload(profilePic);

    // 2. Update user metadata parameters directly using user's current session instance
    const { data, error } = await supabase.auth.updateUser({
      data: {
        profile_pic: uploadResponse.secure_url
      }
    });

    if (error) return res.status(400).json({ message: error.message });

    res.status(200).json({
      _id: data.user.id,
      fullName: data.user.user_metadata.full_name,
      email: data.user.email,
      profilePic: data.user.user_metadata.profile_pic,
    });
  } catch (error) {
    console.log("Error in update profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// --- CHECK AUTH ---
const checkAuth = (req, res) => {
  try {
    // Simply hand back the request context populated by your authentication middleware layer
    res.status(200).json(req.user);
  } catch (error) {
    console.log("Error in checkAuth controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// Export using CommonJS mapping format
module.exports = {
  signup,
  login,
  logout,
  updateProfile,
  checkAuth
};