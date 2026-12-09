// Run with: npm run seed   (this DELETES old data and adds demo data)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Class = require('./models/Class');
const Post = require('./models/Post');
const Comment = require('./models/Comment');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');
const Notification = require('./models/Notification');

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY);

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Clearing old data...');
  await Promise.all([User, Class, Post, Comment, Assignment, Submission, Notification].map((m) => m.deleteMany({})));

  const password = await bcrypt.hash('123456', 10);
  const teacher = await User.create({ name: 'Prof. Ayesha Malik', email: 'teacher@educlass.com', password, role: 'teacher', profileInfo: 'Computer Science lecturer with 8 years of teaching experience.' });
  const student = await User.create({ name: 'Bilal Ahmed', email: 'student@educlass.com', password, role: 'student', profileInfo: 'BSCS student, 4th semester.' });
  const ali = await User.create({ name: 'Ali Raza', email: 'ali@educlass.com', password, role: 'student' });
  const sara = await User.create({ name: 'Sara Khan', email: 'sara@educlass.com', password, role: 'student' });

  const web = await Class.create({ name: 'Web Development', subject: 'Computer Science', description: 'Learn HTML, CSS, JavaScript and the MERN stack by building real projects.', classCode: 'EDU-8F92', teacher: teacher._id, students: [student._id, ali._id, sara._id] });
  const db = await Class.create({ name: 'Database Systems', subject: 'Information Technology', description: 'ER diagrams, SQL, normalization and an introduction to MongoDB.', classCode: 'EDU-3C71', teacher: teacher._id, students: [student._id, ali._id] });

  const post1 = await Post.create({ title: 'Welcome to Web Development!', description: 'Welcome everyone. Please install Node.js and VS Code before our first lab. Ask questions in the comments any time.', class: web._id, teacher: teacher._id, createdAt: daysFromNow(-6) });
  const post2 = await Post.create({ title: 'Lab 2 slides are ready', description: 'The slides for CSS Flexbox and Grid are uploaded. Please read them before Thursday.', class: web._id, teacher: teacher._id, createdAt: daysFromNow(-2) });
  const post3 = await Post.create({ title: 'ER Diagram quiz on Monday', description: 'We will have a short quiz on ER diagrams next Monday. Revise chapters 2 and 3.', class: db._id, teacher: teacher._id, createdAt: daysFromNow(-1) });

  await Comment.create([
    { post: post1._id, user: student._id, comment: 'Thank you, ma\'am! Node.js is installed.', createdAt: daysFromNow(-5) },
    { post: post1._id, user: teacher._id, comment: 'Great, see you in the lab.', createdAt: daysFromNow(-5) },
    { post: post2._id, user: ali._id, comment: 'Will there be a practice task for Grid?', createdAt: daysFromNow(-1) },
    { post: post3._id, user: student._id, comment: 'Is the quiz open book?', createdAt: new Date() },
  ]);

  const a1 = await Assignment.create({ title: 'Build a Personal Portfolio Page', description: 'Create a responsive portfolio page using HTML and CSS. It must include an About section, a Projects section and a Contact form.', dueDate: daysFromNow(-1), totalMarks: 20, class: web._id, teacher: teacher._id, createdAt: daysFromNow(-5) });
  const a2 = await Assignment.create({ title: 'JavaScript To-Do App', description: 'Build a to-do list that lets users add, complete and delete tasks using plain JavaScript.', dueDate: daysFromNow(5), totalMarks: 25, class: web._id, teacher: teacher._id, createdAt: daysFromNow(-2) });
  const a3 = await Assignment.create({ title: 'Library ER Diagram', description: 'Draw an ER diagram for a library system with books, members and loans. Explain your relationships.', dueDate: daysFromNow(3), totalMarks: 10, class: db._id, teacher: teacher._id, createdAt: daysFromNow(-1) });

  await Submission.create([
    { assignment: a1._id, student: student._id, answer: 'My portfolio is hosted at https://example.com/bilal. It uses Flexbox for layout and has a working contact form.', submittedAt: daysFromNow(-2), marks: 16, feedback: 'Nice layout! Please add alt text to your images next time.', status: 'graded' },
    { assignment: a1._id, student: ali._id, answer: 'Portfolio submitted. I used CSS Grid for the projects section.', submittedAt: daysFromNow(-1) },
    { assignment: a1._id, student: sara._id, answer: 'Here is my portfolio with a dark mode toggle.', submittedAt: daysFromNow(-1) },
    { assignment: a3._id, student: ali._id, answer: 'Entities: Book, Member, Loan. A member can have many loans, and a loan belongs to one book.', submittedAt: new Date() },
  ]);

  await Notification.create([
    { user: student._id, message: 'Your assignment "Build a Personal Portfolio Page" was graded: 16/20', type: 'grade', link: `/assignment/${a1._id}` },
    { user: student._id, message: 'New assignment in Web Development: JavaScript To-Do App', type: 'assignment', link: `/assignment/${a2._id}` },
    { user: student._id, message: 'New announcement in Database Systems: ER Diagram quiz on Monday', type: 'post', link: `/class/${db._id}` },
    { user: teacher._id, message: 'Ali Raza submitted "Library ER Diagram"', type: 'submission', link: `/assignment/${a3._id}` },
    { user: teacher._id, message: 'Sara Khan joined Web Development', type: 'class', link: `/class/${web._id}` },
  ]);

  console.log('Demo data created!');
  console.log('Teacher: teacher@educlass.com / 123456');
  console.log('Student: student@educlass.com / 123456');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.log('Seed failed:', err.message);
  process.exit(1);
});
