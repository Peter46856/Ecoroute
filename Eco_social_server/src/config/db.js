const { createClient } = require("@supabase/supabase-js");
require("dotenv").config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Error: SUPABASE_URL or SUPABASE_ANON_KEY is missing from your .env file.");
  process.exit(1);
}

// 1. Create the client instance
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false, 
  },
});

// 2. Define the async connection function (MongoDB Style)
const connectDB = async () => {
  try {
    // We run a fast metadata request to verify API keys and network routes are active
    const { error } = await supabase.from("messages").select("id").limit(1);
    
    if (error && error.code !== "PGRST116") { 
      // PGRST116 just means empty table, which is fine. Other codes mean connection issues.
      throw error;
    }
    
    console.log("🚀 Supabase Database connected successfully!");
  } catch (error) {
    console.error("❌ Supabase database connection error:");
    console.error(error.message);
    process.exit(1); // Crash server if DB connection fails, matching strict Mongo behavior
  }
};

// Export both the function to initialize in server.js and the client for your controllers
module.exports = { connectDB, supabase };