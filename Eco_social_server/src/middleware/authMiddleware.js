const supabase = require("../config/supabase.js");

const protectRoute = async (req, res, next) => {
  try {
    // 1. Grab the token using the exact Supabase cookie key name
    let token = req.cookies["sb-access-token"]; 

    // Fallback: Check the Authorization Bearer header if cookies aren't used
    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Unauthorized - No Token Provided" });
    }

    // 2. Ask Supabase to validate the token against its active sessions
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({ message: "Unauthorized - Invalid Token" });
    }

    // 3. Attach the validated user details to the request object for controllers to use
    req.user = user;

    // Move to the next controller function
    next();
  } catch (error) {
    console.log("Error in protectRoute middleware: ", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Export using CommonJS mapping
module.exports = { protectRoute };