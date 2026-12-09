const User = require('../models/User');
const catchErrors = require('../middleware/catchErrors');
const { userData } = require('./authController');

// GET /api/users/profile
exports.getProfile = catchErrors(async (req, res) => {
  res.json(userData(req.user));
});

// PUT /api/users/profile
exports.updateProfile = catchErrors(async (req, res) => {
  const { name, profileInfo } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ message: 'Name cannot be empty' });

  const user = await User.findById(req.user._id);
  user.name = name.trim();
  user.profileInfo = profileInfo || '';
  await user.save();
  res.json(userData(user));
});
