const router = require('express').Router();
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { submitAssignment, getMySubmissions, getAssignmentSubmissions, getSubmissionFile, gradeSubmission } = require('../controllers/submissionController');

router.get('/', protect, getMySubmissions);
router.post('/', protect, studentOnly, upload.single('file'), submitAssignment);
router.get('/:id/file', protect, getSubmissionFile);
router.put('/:id/grade', protect, teacherOnly, gradeSubmission);
router.get('/:assignmentId', protect, teacherOnly, getAssignmentSubmissions);

module.exports = router;
