const Class = require('../models/Class');

// Returns the class only if the user is its teacher or one of its students
exports.findClassForUser = async (classId, user) => {
  const cls = await Class.findById(classId);
  if (!cls) return null;
  const isTeacher = cls.teacher.equals(user._id);
  const isStudent = cls.students.some((s) => s.equals(user._id));
  return isTeacher || isStudent ? cls : null;
};
