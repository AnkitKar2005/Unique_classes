const express = require('express');
const router = express.Router();
const { markAttendance, getAttendanceByUser, getAttendanceByDate } = require('../controllers/attendanceController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.post('/', verifyToken, isAdmin, markAttendance);
router.get('/date/:date', verifyToken, isAdmin, getAttendanceByDate);
router.get('/:userId', verifyToken, getAttendanceByUser);

module.exports = router;
