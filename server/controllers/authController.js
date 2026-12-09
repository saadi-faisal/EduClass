const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const catchErrors = require('../middleware/catchErrors');

const createToken = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Only send safe user data to the frontend (never the password)
const userData = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, profileInfo: u.profileInfo });

// POST /api/auth/register
exports.register = catchErrors(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Please fill all fields' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  if (!['teacher', 'student'].includes(role)) {
    return res.status(400).json({ message: 'Role must be teacher or student' });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(400).json({ message: 'This email is already registered' });

  // Hash the password before saving it
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, role });

  res.status(201).json({ message: 'Account created successfully! Please login.', user: userData(user) });
});

// POST /api/auth/login
exports.login = catchErrors(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Please fill all fields' });

  const user = await User.findOne({ email: email.toLowerCase() });
  const passwordOk = user && (await bcrypt.compare(password, user.password));
  if (!passwordOk) return res.status(401).json({ message: 'Invalid email or password' });

  res.json({ token: createToken(user), user: userData(user) });
});

exports.userData = userData;
