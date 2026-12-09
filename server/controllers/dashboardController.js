const Class = require('../models/Class');
const Post = require('../models/Post');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const catchErrors = require('../middleware/catchErrors');

// GET /api/dashboard  -> numbers and recent items for the logged-in user
exports.getDashboard = catchErrors(async (req, res) => {
  if (req.user.role === 'teacher') return res.json(await teacherData(req.user));
  res.json(await studentData(req.user));
});

async function teacherData(user) {
  const classes = await Class.find({ teacher: user._id });
  const classIds = classes.map((c) => c._id);

  // Count unique students across all classes
  const students = new Set();
  classes.forEach((c) => c.students.forEach((s) => students.add(String(s))));

  const totalPosts = await Post.countDocuments({ class: { $in: classIds } });
  const assignmentIds = (await Assignment.find({ class: { $in: classIds } }).select('_id')).map((a) => a._id);

  const posts = await Post.find({ class: { $in: classIds } }).sort({ createdAt: -1 }).limit(5).populate('class', 'name');
  const assignments = await Assignment.find({ class: { $in: classIds } }).sort({ createdAt: -1 }).limit(5).populate('class', 'name');
  const submissions = await Submission.find({ assignment: { $in: assignmentIds } })
    .sort({ submittedAt: -1 }).limit(5)
    .populate('student', 'name').populate('assignment', 'title');

  // Mix them into one "recent activity" list
  const activities = [
    ...posts.map((p) => ({ type: 'post', text: `Posted "${p.title}" in ${p.class.name}`, date: p.createdAt, link: `/class/${p.class._id}` })),
    ...assignments.map((a) => ({ type: 'assignment', text: `Created assignment "${a.title}" in ${a.class.name}`, date: a.createdAt, link: `/assignment/${a._id}` })),
    ...submissions.map((s) => ({ type: 'submission', text: `${s.student.name} submitted "${s.assignment.title}"`, date: s.submittedAt, link: `/assignment/${s.assignment._id}` })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  return {
    stats: { totalClasses: classes.length, totalStudents: students.size, totalPosts, totalAssignments: assignmentIds.length },
    activities,
  };
}

async function studentData(user) {
  const classes = await Class.find({ students: user._id }).select('_id');
  const classIds = classes.map((c) => c._id);

  const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newPosts = await Post.countDocuments({ class: { $in: classIds }, createdAt: { $gte: lastWeek } });
  const recentPosts = await Post.find({ class: { $in: classIds } })
    .sort({ createdAt: -1 }).limit(5)
    .populate('class', 'name').populate('teacher', 'name');

  const assignments = await Assignment.find({ class: { $in: classIds } }).populate('class', 'name').sort({ dueDate: 1 });
  const submissions = await Submission.find({ student: user._id, assignment: { $in: assignments.map((a) => a._id) } });
  const done = new Set(submissions.map((s) => String(s.assignment)));

  const pending = assignments.filter((a) => !done.has(String(a._id)));
  const upcoming = pending.slice(0, 5).map((a) => ({ ...a.toObject(), status: 'pending' }));

  return {
    stats: { myClasses: classes.length, newPosts, pending: pending.length, completed: assignments.length - pending.length },
    recentPosts,
    upcoming,
  };
}
