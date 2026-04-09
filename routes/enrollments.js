const express = require('express');
const router = express.Router();
const { enroll, getAllEnrollments, getMyCourses } = require('../controllers/enrollmentController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.post('/enroll', verifyToken, enroll);
router.get('/enrollments', verifyToken, isAdmin, getAllEnrollments);
router.get('/my-courses', verifyToken, getMyCourses);

module.exports = router;
