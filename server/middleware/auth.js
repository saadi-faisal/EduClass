const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Checks the JWT token sent by the frontend and finds the logged-in user
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Please login first' });
    }
    const token = header.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return res.status(401).json({ message: 'Please login again' });
    req.user = user; // available in every controller after this
    next();
  } catch (error) {
    res.status(401).json({ message: 'Session expired. Please login again.' });
  }
};

// Role checks
const teacherOnly = (req, res, next) => {
  if (req.user.role === 'teacher') return next();
  res.status(403).json({ message: 'Only teachers can do this' });
};

const studentOnly = (req, res, next) => {
  if (req.user.role === 'student') return next();
  res.status(403).json({ message: 'Only students can do this' });
};

module.exports = { protect, teacherOnly, studentOnly };
