const express = require('express');
const router = express.Router();
const { getCourses, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/', getCourses);                                // public
router.post('/', verifyToken, isAdmin, createCourse);
router.put('/:id', verifyToken, isAdmin, updateCourse);
router.delete('/:id', verifyToken, isAdmin, deleteCourse);

module.exports = router;
