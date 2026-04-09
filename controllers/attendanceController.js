const Attendance = require('../models/Attendance');
const User = require('../models/User');

// POST /api/attendance  (admin — mark attendance for one or many students)
const markAttendance = async (req, res, next) => {
  try {
    // Body: { date: "2024-03-18", records: [{ userId, status }] }
    const { date, records } = req.body;
    if (!date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'date and records[] are required.' });
    }

    const ops = records.map(({ userId, status }) => ({
      updateOne: {
        filter: { userId, date },
        update: { $set: { userId, date, status, markedBy: req.user._id } },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.json({ success: true, message: `Attendance marked for ${records.length} student(s) on ${date}.` });
  } catch (err) { next(err); }
};

// GET /api/attendance/:userId  (admin or own student)
const getAttendanceByUser = async (req, res, next) => {
  try {
    if (req.user.role === 'student' && req.user._id.toString() !== req.params.userId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const { month } = req.query; // e.g. "2024-03"
    const query = { userId: req.params.userId };
    if (month) query.date = { $regex: `^${month}` };

    const records = await Attendance.find(query).sort({ date: -1 });
    const present = records.filter(r => r.status === 'present').length;
    const absent  = records.filter(r => r.status === 'absent').length;
    const percentage = records.length ? ((present / records.length) * 100).toFixed(1) : 0;

    res.json({ success: true, records, summary: { total: records.length, present, absent, percentage } });
  } catch (err) { next(err); }
};

// GET /api/attendance/date/:date  (admin — all students on a date)
const getAttendanceByDate = async (req, res, next) => {
  try {
    const records = await Attendance.find({ date: req.params.date })
      .populate('userId', 'name class board');
    res.json({ success: true, date: req.params.date, records });
  } catch (err) { next(err); }
};

module.exports = { markAttendance, getAttendanceByUser, getAttendanceByDate };
