const User = require('../models/user');
const asyncHandler = require('express-async-handler');

// GET /api/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash');
    res.json(users);
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};

// POST /api/users
exports.createUser = async (req, res, next) => {
  try {
    const newUser = new User(req.body);
    const saved = await newUser.save();
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};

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
      return res.status(401).json({ message: 'User not found' });
    }

    // 2) compare password - this is the critical part
    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      // This must be a DIFFERENT message than "User not found"
      return res.status(401).json({ message: 'Invalid password' });
    }

    // 3) sign JWT
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/users/:id
exports.updateUser = async (req, res, next) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-passwordHash');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};
