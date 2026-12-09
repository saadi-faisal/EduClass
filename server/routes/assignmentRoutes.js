const router = require('express').Router();
const { protect, teacherOnly } = require('../middleware/auth');
const { getMyAssignments, getClassAssignments, getAssignment, createAssignment } = require('../controllers/assignmentController');

router.get('/', protect, getMyAssignments);
router.get('/single/:id', protect, getAssignment); // must come before '/:classId'
router.get('/:classId', protect, getClassAssignments);
router.post('/', protect, teacherOnly, createAssignment);

module.exports = router;
