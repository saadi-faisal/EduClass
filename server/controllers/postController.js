const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Class = require('../models/Class');
const catchErrors = require('../middleware/catchErrors');
const { findClassForUser } = require('../utils/access');
const { notify } = require('../utils/notify');

// GET /api/posts/:classId
exports.getPosts = catchErrors(async (req, res) => {
  const cls = await findClassForUser(req.params.classId, req.user);
  if (!cls) return res.status(404).json({ message: 'Class not found' });

  const posts = await Post.find({ class: cls._id }).populate('teacher', 'name').sort({ createdAt: -1 });
  res.json(posts);
});

// POST /api/posts (teacher only)
exports.createPost = catchErrors(async (req, res) => {
  const { classId, title, description } = req.body;
  if (!classId || !title || !description) return res.status(400).json({ message: 'Please fill all fields' });

  // A teacher can only post in their own class
  const cls = await Class.findOne({ _id: classId, teacher: req.user._id });
  if (!cls) return res.status(403).json({ message: 'You can only post in your own classes' });

  const post = await Post.create({ title, description, class: cls._id, teacher: req.user._id });
  await notify(cls.students, `New announcement in ${cls.name}: ${title}`, 'post', `/class/${cls._id}`);

  const populated = await post.populate('teacher', 'name');
  res.status(201).json(populated);
});

// DELETE /api/posts/:id (teacher who wrote it)
exports.deletePost = catchErrors(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!post.teacher.equals(req.user._id)) {
    return res.status(403).json({ message: 'You can only delete your own posts' });
  }

  await Comment.deleteMany({ post: post._id }); // remove its comments too
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
});
