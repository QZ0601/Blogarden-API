const asyncHandler = require('express-async-handler');
const bcrypt      = require('bcryptjs');
const jwt         = require('jsonwebtoken');
const User        = require('../models/user');

exports.register = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  // 1) hash the password
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);

  // 2) create & save the user
  const user = new User({ username, email, passwordHash: hash });
  const saved = await user.save();

  // 3) respond with the new user (omit the hash)
  res.status(201).json({
    _id:      saved._id,
    username: saved.username,
    email:    saved.email,
    role:     saved.role
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  // Build an "either-or" query
  const query = [];
  if (username) query.push({ username });
  if (email)    query.push({ email });
  if (!query.length) {
    return res.status(400).json({ message: 'Must provide username or email' });
  }

  try {
    // 1) find user by username OR email
    const user = await User.findOne({ $or: query });
    
    // If no user found, return specific error
    if (!user) {
      console.log('User not found:', { username, email });
      return res.status(401).json({ message: 'User not found' });
    }

    // 2) compare password
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      console.log('Password mismatch for user:', user.username);
      return res.status(401).json({ message: 'Invalid password' });
    }

    // 3) sign JWT and return success
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});
