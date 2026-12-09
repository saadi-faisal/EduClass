const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Class = require('../models/Class');
const catchErrors = require('../middleware/catchErrors');
const { findClassForUser } = require('../utils/access');
const { notify } = require('../utils/notify');

// Adds extra info to each assignment:
//  - student: their own status (pending / submitted / graded) and marks
//  - teacher: how many students submitted and how many are graded
async function addExtraInfo(assignments, user) {
  const ids = assignments.map((a) => a._id);
  const filter = { assignment: { $in: ids } };
  if (user.role === 'student') filter.student = user._id;
  const submissions = await Submission.find(filter);

  return assignments.map((a) => {
    const obj = a.toObject();
    const mine = submissions.filter((s) => s.assignment.equals(a._id));
    if (user.role === 'student') {
      const s = mine[0];
      obj.status = s ? s.status : 'pending';
      obj.marks = s ? s.marks : null;
      obj.feedback = s ? s.feedback : '';
    } else {
      obj.submissionCount = mine.length;
      obj.gradedCount = mine.filter((s) => s.status === 'graded').length;
    }
    return obj;
  });
}

// GET /api/assignments  -> every assignment from all my classes
exports.getMyAssignments = catchErrors(async (req, res) => {
  const filter = req.user.role === 'teacher' ? { teacher: req.user._id } : { students: req.user._id };
  const classes = await Class.find(filter).select('_id');

  const assignments = await Assignment.find({ class: { $in: classes.map((c) => c._id) } })
    .populate('class', 'name subject')
    .populate('teacher', 'name')
    .sort({ dueDate: 1 });
  res.json(await addExtraInfo(assignments, req.user));
});

// GET /api/assignments/:classId
exports.getClassAssignments = catchErrors(async (req, res) => {
  const cls = await findClassForUser(req.params.classId, req.user);
  if (!cls) return res.status(404).json({ message: 'Class not found' });

  const assignments = await Assignment.find({ class: cls._id })
    .populate('class', 'name subject')
    .populate('teacher', 'name')
    .sort({ dueDate: 1 });
  res.json(await addExtraInfo(assignments, req.user));
});

// GET /api/assignments/single/:id
exports.getAssignment = catchErrors(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id)
    .populate('class', 'name subject students')
    .populate('teacher', 'name');
  if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

  if (!(await findClassForUser(assignment.class._id, req.user))) {
    return res.status(403).json({ message: 'You are not a member of this class' });
  }

  const [info] = await addExtraInfo([assignment], req.user);
  info.studentCount = assignment.class.students.length;
  info.class = { _id: assignment.class._id, name: assignment.class.name, subject: assignment.class.subject };

  if (req.user.role === 'student') {
    info.mySubmission = await Submission.findOne({ assignment: assignment._id, student: req.user._id });
  }
  res.json(info);
});

// POST /api/assignments (teacher only)
exports.createAssignment = catchErrors(async (req, res) => {
  const { classId, title, description, dueDate, totalMarks } = req.body;
  if (!classId || !title || !dueDate || !totalMarks) {
    return res.status(400).json({ message: 'Please fill all fields' });
  }
  if (isNaN(new Date(dueDate).getTime())) return res.status(400).json({ message: 'Please enter a valid due date' });
  if (Number(totalMarks) < 1) return res.status(400).json({ message: 'Total marks must be at least 1' });

  const cls = await Class.findOne({ _id: classId, teacher: req.user._id });
  if (!cls) return res.status(403).json({ message: 'You can only add assignments to your own classes' });

  const assignment = await Assignment.create({
    title,
    description,
    dueDate,
    totalMarks: Number(totalMarks),
    class: cls._id,
    teacher: req.user._id,
  });
  await notify(cls.students, `New assignment in ${cls.name}: ${title}`, 'assignment', `/assignment/${assignment._id}`);
  res.status(201).json(assignment);
});
