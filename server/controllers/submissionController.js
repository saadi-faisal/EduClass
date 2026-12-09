const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const catchErrors = require('../middleware/catchErrors');
const { findClassForUser } = require('../utils/access');
const { notify } = require('../utils/notify');

// Used to also send the assignment + class name with each submission
const assignmentPopulate = {
  path: 'assignment',
  select: 'title totalMarks dueDate class',
  populate: { path: 'class', select: 'name' },
};

// POST /api/submissions (student only, can include a file)
exports.submitAssignment = catchErrors(async (req, res) => {
  const { assignmentId, answer } = req.body;
  if (!assignmentId) return res.status(400).json({ message: 'Assignment is missing' });
  if ((!answer || !answer.trim()) && !req.file) {
    return res.status(400).json({ message: 'Please write an answer or attach a file' });
  }

  const assignment = await Assignment.findById(assignmentId);
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  if (!(await findClassForUser(assignment.class, req.user))) {
    return res.status(403).json({ message: 'You are not a member of this class' });
  }

  const already = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
  if (already) return res.status(400).json({ message: 'You have already submitted this assignment' });

  const submission = await Submission.create({
    assignment: assignment._id,
    student: req.user._id,
    answer: answer || '',
    fileUrl: req.file ? '/uploads/' + req.file.filename : '',
  });

  await notify([assignment.teacher], `${req.user.name} submitted "${assignment.title}"`, 'submission', `/assignment/${assignment._id}`);
  res.status(201).json(submission);
});

// GET /api/submissions
//  student -> my own submissions, teacher -> all submissions for my assignments
exports.getMySubmissions = catchErrors(async (req, res) => {
  let submissions;
  if (req.user.role === 'student') {
    submissions = await Submission.find({ student: req.user._id })
      .populate(assignmentPopulate)
      .sort({ submittedAt: -1 });
  } else {
    const assignments = await Assignment.find({ teacher: req.user._id }).select('_id');
    submissions = await Submission.find({ assignment: { $in: assignments.map((a) => a._id) } })
      .populate('student', 'name email')
      .populate(assignmentPopulate)
      .sort({ submittedAt: -1 });
  }
  res.json(submissions);
});

// GET /api/submissions/:assignmentId (teacher only)
exports.getAssignmentSubmissions = catchErrors(async (req, res) => {
  const assignment = await Assignment.findById(req.params.assignmentId);
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });
  if (!assignment.teacher.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only see submissions for your own assignments' });
  }

  const submissions = await Submission.find({ assignment: assignment._id })
    .populate('student', 'name email')
    .populate(assignmentPopulate)
    .sort({ submittedAt: -1 });
  res.json(submissions);
});

// PUT /api/submissions/:id/grade (teacher only)
exports.gradeSubmission = catchErrors(async (req, res) => {
  const submission = await Submission.findById(req.params.id).populate('assignment');
  if (!submission) return res.status(404).json({ message: 'Submission not found' });

  const assignment = submission.assignment;
  if (!assignment.teacher.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only grade your own assignments' });
  }

  const marks = Number(req.body.marks);
  if (req.body.marks === '' || req.body.marks === undefined || isNaN(marks) || marks < 0 || marks > assignment.totalMarks) {
    return res.status(400).json({ message: `Marks must be between 0 and ${assignment.totalMarks}` });
  }

  submission.marks = marks;
  submission.feedback = req.body.feedback || '';
  submission.status = 'graded';
  await submission.save();

  await notify([submission.student], `Your assignment "${assignment.title}" was graded: ${marks}/${assignment.totalMarks}`, 'grade', `/assignment/${assignment._id}`);

  const result = await Submission.findById(submission._id).populate('student', 'name email').populate(assignmentPopulate);
  res.json(result);
});
