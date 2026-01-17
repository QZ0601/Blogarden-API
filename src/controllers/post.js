const Post = require('../models/post');

exports.getAllPosts = async (req, res, next) => {
  try {
    let page  = parseInt(req.query.page)  || 1;
    let limit = parseInt(req.query.limit) || 10;
    if (page  < 1) page  = 1;
    if (limit < 1) limit = 10;

    //build a filter for "search"
    const filter = {};
    if (req.query.search) {
      const q = req.query.search;
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { body:  { $regex: q, $options: 'i' } }
      ];
    }

    // fetch page of posts + total count in parallel
    const [posts, count] = await Promise.all([
      Post.find(filter)
          .skip((page - 1) * limit)
          .limit(limit)
          .populate('author','username'),
      Post.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(count / limit);
           

    
    // return the page
    res.json({
      data: posts,
      totalPages
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/:id
exports.getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author','username');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    next(err);
  }
};

// POST /api/posts
exports.createPost = async (req, res, next) => {
  try {
    // 1) take author from JWT (set by authenticate middleware)
    const authorId = (req.user && req.user.id) || req.body.author;
    
    // 2) build and save the post
    const newPost = new Post({
      title:  req.body.title,
      body:   req.body.body,
      author: authorId,
      tags:   req.body.tags || []
    });
    const saved = await newPost.save();

    // 3) return it
    return res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
};

// PUT /api/posts/:id
exports.updatePost = async (req, res, next) => {
  try {
    // 1) find the post
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // 2) verify ownership
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not post author' });
    }

    // 3) apply updates
    post.title = req.body.title  ?? post.title;
    post.body  = req.body.body   ?? post.body;
    post.tags  = req.body.tags   ?? post.tags;

    const updated = await post.save();
    return res.json(updated);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/posts/:id
exports.deletePost = async (req, res, next) => {
  try {
    // 1) find the post
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });

    // 2) verify ownership
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not post author' });
    }

    // 3) delete
    await post.deleteOne();
    return res.json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};