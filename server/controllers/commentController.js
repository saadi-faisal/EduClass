const Comment = require('../models/Comment');
const Post = require('../models/Post');
const catchErrors = require('../middleware/catchErrors');
const { findClassForUser } = require('../utils/access');

// GET /api/comments/:postId
exports.getComments = catchErrors(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!(await findClassForUser(post.class, req.user))) {
    return res.status(403).json({ message: 'You are not a member of this class' });
  }

  const comments = await Comment.find({ post: post._id }).populate('user', 'name role').sort({ createdAt: 1 });
  res.json(comments);
});

// POST /api/comments
exports.createComment = catchErrors(async (req, res) => {
  const { postId, comment } = req.body;
  if (!postId || !comment || !comment.trim()) return res.status(400).json({ message: 'Please write a comment' });

  const post = await Post.findById(postId);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (!(await findClassForUser(post.class, req.user))) {
    return res.status(403).json({ message: 'You are not a member of this class' });
  }

  const newComment = await Comment.create({ post: post._id, user: req.user._id, comment });
  const populated = await newComment.populate('user', 'name role');
  res.status(201).json(populated);
});
