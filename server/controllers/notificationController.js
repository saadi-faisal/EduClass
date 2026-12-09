const Notification = require('../models/Notification');
const catchErrors = require('../middleware/catchErrors');

// GET /api/notifications
exports.getNotifications = catchErrors(async (req, res) => {
  const list = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
  res.json(list);
});

// PUT /api/notifications/read
exports.markAllRead = catchErrors(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'Notifications marked as read' });
});
