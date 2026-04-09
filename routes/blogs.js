const express = require('express');
const router = express.Router();
const { createBlog, getBlogs, getBlogById, updateBlog, deleteBlog } = require('../controllers/blogController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/', getBlogs);                          // public
router.get('/:id', getBlogById);                    // public
router.post('/', verifyToken, isAdmin, createBlog);
router.put('/:id', verifyToken, isAdmin, updateBlog);
router.delete('/:id', verifyToken, isAdmin, deleteBlog);

module.exports = router;
