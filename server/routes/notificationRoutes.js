const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getNotifications, markAllRead } = require('../controllers/notificationController');

router.get('/', protect, getNotifications);
router.put('/read', protect, markAllRead);

module.exports = router;
