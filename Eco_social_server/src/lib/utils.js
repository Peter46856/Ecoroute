const jwt = require('jsonwebtoken');

const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000, // MS (Fixed typo: added missing zero to make it 1000ms)
    httpOnly: true,
    sameSite: "None",   // REQUIRED for cross-site cookies
    secure: true        // REQUIRED for cross-site cookies on HTTPS
  });

  return token;
};

// Export using CommonJS syntax
module.exports = { generateToken };