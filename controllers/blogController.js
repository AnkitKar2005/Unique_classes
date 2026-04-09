const Blog = require('../models/Blog');

// POST /api/blogs  (admin)
const createBlog = async (req, res, next) => {
  try {
    const { title, content, tags } = req.body;
    const excerpt = content.replace(/<[^>]+>/g, '').slice(0, 280);
    const blog = await Blog.create({ title, content, excerpt, tags, author: req.user._id });
    res.status(201).json({ success: true, message: 'Blog published!', blog });
  } catch (err) { next(err); }
};

// GET /api/blogs
const getBlogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [blogs, total] = await Promise.all([
      Blog.find({ isPublished: true })
        .select('title excerpt tags createdAt author')
        .populate('author', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Blog.countDocuments({ isPublished: true }),
    ]);
    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), blogs });
  } catch (err) { next(err); }
};

// GET /api/blogs/:id
const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name');
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });
    res.json({ success: true, blog });
  } catch (err) { next(err); }
};

// PUT /api/blogs/:id  (admin)
const updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });
    res.json({ success: true, blog });
  } catch (err) { next(err); }
};

// DELETE /api/blogs/:id  (admin)
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found.' });
    res.json({ success: true, message: 'Blog deleted.' });
  } catch (err) { next(err); }
};

module.exports = { createBlog, getBlogs, getBlogById, updateBlog, deleteBlog };
