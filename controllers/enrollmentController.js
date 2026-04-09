const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// POST /api/enroll  (student)
const enroll = async (req, res, next) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course not found.' });

    const existing = await Enrollment.findOne({ userId: req.user._id, courseId });
    if (existing) return res.status(400).json({ success: false, message: 'Already enrolled in this course.' });

    const enrollment = await Enrollment.create({ userId: req.user._id, courseId });
    res.status(201).json({ success: true, message: 'Enrolled successfully!', enrollment });
  } catch (err) { next(err); }
};

// GET /api/enrollments  (admin — all enrollments)
const getAllEnrollments = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('userId', 'name email class board')
      .populate('courseId', 'title class fee')
      .sort({ joinedAt: -1 });
    res.json({ success: true, total: enrollments.length, enrollments });
  } catch (err) { next(err); }
};

// GET /api/my-courses  (student — their own)
const getMyCourses = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user._id, status: 'active' })
      .populate('courseId', 'title class description fee');
    res.json({ success: true, enrollments });
  } catch (err) { next(err); }
};

module.exports = { enroll, getAllEnrollments, getMyCourses };
