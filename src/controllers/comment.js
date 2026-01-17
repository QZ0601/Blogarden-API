const Comment = require('../models/comment');

// GET /api/posts/:postId/comments  OR  /api/comments
exports.getAllComments = async (req, res, next) => {
  try {
    const comments = await Comment
      .find({ post: req.params.postId })
      .populate('author','username');
    res.json(comments);
  } catch (err) {
    next(err);
  }
};

// GET /api/comments/:id
exports.getCommentById = async (req, res, next) => {
  try {
    const c = await Comment
    .findById(req.params.id)
    .populate('author','username');
    if (!c) return res.status(404).json({ message: 'Comment not found' });
    res.json(c);
  } catch (err) {
    next(err);
  }
};

// POST /api/posts/:postId/comments  OR  /api/comments
exports.createComment = async (req, res, next) => {
  try {
    const c = new Comment({
      text:   req.body.text,
      post:   req.params.postId,
      author: req.user?.id ?? null,
    });
    const saved = await c.save();
    await saved.populate('author','username');
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};

// PUT /api/comments/:id
exports.updateComment = async (req, res, next) => {
  try {
    console.log('Updating comment:', req.params.id);
    console.log('Request body:', req.body);
    const c = await Comment.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Comment not found' });
    if (!c.author || c.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not comment author' });
    }
    c.text = req.body.text;
    const updated = await c.save();
    await updated.populate('author','username');
    res.json(updated);
  } catch (err) {
    console.error('Error updating comment:', err);
    next(err);
  }
};

// DELETE /api/comments/:id
exports.deleteComment = async (req, res, next) => {
  try {
    const c = await Comment.findById(req.params.id).populate({
      path: 'post',
      select: 'author',
    });
    if (!c) return res.status(404).json({ message: 'Comment not found' });
    
    const isCommentAuthor = c.author && c.author.toString() === req.user.id;
    const isPostAuthor    = c.post   && c.post.author.toString() === req.user.id;

    if (!isCommentAuthor && !isPostAuthor) {
      return res.status(403).json({ message: 'Forbidden: not comment author' });
    }

    await c.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};