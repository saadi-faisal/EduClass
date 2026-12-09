const router = require('express').Router();
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');
const { getClasses, createClass, getClass, joinClass } = require('../controllers/classController');

router.get('/', protect, getClasses);
router.post('/', protect, teacherOnly, createClass);
router.post('/join', protect, studentOnly, joinClass); // must come before '/:id'
router.get('/:id', protect, getClass);

module.exports = router;
