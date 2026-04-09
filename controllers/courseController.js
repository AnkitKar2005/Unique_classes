const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// GET /api/courses
const getCourses = async (req, res, next) => {
  try {
    const { class: cls } = req.query;
    const query = { isActive: true };
    if (cls) query.class = cls;
    const courses = await Course.find(query).sort({ class: 1 });
    res.json({ success: true, courses });
  } catch (err) { next(err); }
};

// POST /api/courses  (admin)
const createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, message: 'Course created.', course });
  } catch (err) { next(err); }
};

// PUT /api/courses/:id  (admin)
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    res.json({ success: true, message: 'Course updated.', course });
  } catch (err) { next(err); }
};

// DELETE /api/courses/:id  (admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });
    res.json({ success: true, message: 'Course deleted.' });
  } catch (err) { next(err); }
};

module.exports = { getCourses, createCourse, updateCourse, deleteCourse };
