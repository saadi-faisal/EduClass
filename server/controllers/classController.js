const Class = require('../models/Class');
const catchErrors = require('../middleware/catchErrors');
const { findClassForUser } = require('../utils/access');
const { notify } = require('../utils/notify');

// Make a code like EDU-8F92 and make sure no other class uses it
async function makeClassCode() {
  while (true) {
    const code = 'EDU-' + Math.random().toString(16).slice(2, 6).toUpperCase();
    const exists = await Class.findOne({ classCode: code });
    if (!exists) return code;
  }
}

// GET /api/classes  -> teacher: classes they teach, student: classes they joined
exports.getClasses = catchErrors(async (req, res) => {
  const filter = req.user.role === 'teacher' ? { teacher: req.user._id } : { students: req.user._id };
  const classes = await Class.find(filter).populate('teacher', 'name').sort({ createdAt: -1 });

  const result = classes.map((c) => {
    const obj = c.toObject();
    obj.studentCount = obj.students.length;
    delete obj.students;
    return obj;
  });
  res.json(result);
});

// POST /api/classes (teacher only)
exports.createClass = catchErrors(async (req, res) => {
  const { name, subject, description } = req.body;
  if (!name || !subject) return res.status(400).json({ message: 'Please fill all fields' });

  const cls = await Class.create({
    name,
    subject,
    description,
    classCode: await makeClassCode(),
    teacher: req.user._id,
  });
  res.status(201).json(cls);
});

// GET /api/classes/:id
exports.getClass = catchErrors(async (req, res) => {
  const found = await findClassForUser(req.params.id, req.user);
  if (!found) return res.status(404).json({ message: 'Class not found or you are not a member' });

  const cls = await Class.findById(req.params.id)
    .populate('teacher', 'name email')
    .populate('students', 'name email');
  res.json(cls);
});

// POST /api/classes/join (student only)
exports.joinClass = catchErrors(async (req, res) => {
  const code = (req.body.classCode || '').trim().toUpperCase();
  if (!code) return res.status(400).json({ message: 'Please enter the class code' });

  const cls = await Class.findOne({ classCode: code });
  if (!cls) return res.status(404).json({ message: 'Class not found. Please check the code.' });

  if (cls.students.some((s) => s.equals(req.user._id))) {
    return res.status(400).json({ message: 'You have already joined this class' });
  }

  cls.students.push(req.user._id);
  await cls.save();
  await notify([cls.teacher], `${req.user.name} joined ${cls.name}`, 'class', `/class/${cls._id}`);
  res.json({ message: 'Successfully joined the class!', classId: cls._id });
});
