const router = require('express').Router();
const { protect, teacherOnly } = require('../middleware/auth');
const { getPosts, createPost, deletePost } = require('../controllers/postController');

router.get('/:classId', protect, getPosts);
router.post('/', protect, teacherOnly, createPost);
router.delete('/:id', protect, teacherOnly, deletePost);

module.exports = router;
