const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getComments, createComment } = require('../controllers/commentController');

router.get('/:postId', protect, getComments);
router.post('/', protect, createComment);

module.exports = router;
