const LiveClass      = require('../models/LiveClass');
const Recording      = require('../models/Recording');
const ClassAttendance = require('../models/ClassAttendance');
const Enrollment     = require('../models/Enrollment');

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Allow join if class is live OR within a 10-min early/late window
const isJoinable = (lc) => {
  if (lc.status === 'completed') return false;
  const now      = Date.now();
  const window   = 10 * 60 * 1000; // 10 minutes
  const earliest = new Date(lc.startTime).getTime() - window;
  const latest   = new Date(lc.endTime).getTime()   + window;
  return now >= earliest && now <= latest;
};

// ─── Admin: Create live class ─────────────────────────────────────────────────
// POST /api/live-classes
const createClass = async (req, res, next) => {
  try {
    const { title, courseId, class: cls, description, startTime, endTime } = req.body;

    if (!title || !courseId || !cls || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'title, courseId, class, startTime and endTime are required.' });
    }
    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ success: false, message: 'endTime must be after startTime.' });
    }

    const lc = await LiveClass.create({
      title, courseId, class: cls, description,
      startTime: new Date(startTime),
      endTime:   new Date(endTime),
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Live class scheduled.', liveClass: lc });
  } catch (err) { next(err); }
};

// ─── Get classes (admin sees all, student sees their class) ───────────────────
// GET /api/live-classes
const getClasses = async (req, res, next) => {
  try {
    const { status, class: cls } = req.query;
    const query = {};

    if (req.user.role === 'student') {
      query.class = req.user.class; // only their class
    } else if (cls) {
      query.class = cls;
    }
    if (status) query.status = status;

    const classes = await LiveClass.find(query)
      .populate('courseId', 'title fee')
      .populate('createdBy', 'name')
      .sort({ startTime: 1 });

    // Attach recording availability flag
    const classIds = classes.map(c => c._id);
    const recordings = await Recording.find({ classId: { $in: classIds } }).select('classId');
    const recSet = new Set(recordings.map(r => r.classId.toString()));

    const enriched = classes.map(c => ({
      ...c.toObject(),
      hasRecording: recSet.has(c._id.toString()),
    }));

    res.json({ success: true, classes: enriched });
  } catch (err) { next(err); }
};

// ─── Get single class ─────────────────────────────────────────────────────────
// GET /api/live-classes/:id
const getClassById = async (req, res, next) => {
  try {
    const lc = await LiveClass.findById(req.params.id)
      .populate('courseId', 'title')
      .populate('createdBy', 'name');
    if (!lc) return res.status(404).json({ success: false, message: 'Class not found.' });

    const recording = await Recording.findOne({ classId: lc._id });
    res.json({ success: true, liveClass: { ...lc.toObject(), recording: recording || null } });
  } catch (err) { next(err); }
};

// ─── Admin: Start class ───────────────────────────────────────────────────────
// POST /api/live-classes/:id/start
const startClass = async (req, res, next) => {
  try {
    const lc = await LiveClass.findById(req.params.id);
    if (!lc) return res.status(404).json({ success: false, message: 'Class not found.' });
    if (lc.status === 'completed') return res.status(400).json({ success: false, message: 'Class already completed.' });

    lc.status = 'live';
    await lc.save();

    res.json({ success: true, message: 'Class is now LIVE! 🔴', liveClass: lc });
  } catch (err) { next(err); }
};

// ─── Admin: End class ─────────────────────────────────────────────────────────
// POST /api/live-classes/:id/end
const endClass = async (req, res, next) => {
  try {
    const lc = await LiveClass.findById(req.params.id);
    if (!lc) return res.status(404).json({ success: false, message: 'Class not found.' });

    lc.status      = 'completed';
    lc.actualEndTime = new Date();
    await lc.save();

    // Auto-close any open attendance records
    await ClassAttendance.updateMany(
      { classId: lc._id, status: 'joined' },
      {
        $set: {
          status: 'left',
          leftAt: new Date(),
        },
      }
    );

    // Compute duration for those records
    const openRecords = await ClassAttendance.find({ classId: lc._id, status: 'left', duration: 0 });
    for (const rec of openRecords) {
      rec.duration = Math.round((rec.leftAt - rec.joinedAt) / 1000);
      await rec.save();
    }

    res.json({ success: true, message: 'Class ended.', liveClass: lc });
  } catch (err) { next(err); }
};

// ─── Student: Join class ──────────────────────────────────────────────────────
// POST /api/live-classes/:id/join
const joinClass = async (req, res, next) => {
  try {
    const lc = await LiveClass.findById(req.params.id);
    if (!lc) return res.status(404).json({ success: false, message: 'Class not found.' });

    // Check joinable window
    if (!isJoinable(lc)) {
      return res.status(400).json({
        success: false,
        message: lc.status === 'completed'
          ? 'This class has ended.'
          : 'Class is not live yet. You can join up to 10 minutes before start time.',
      });
    }

    // Verify enrollment (admin can always join)
    if (req.user.role === 'student') {
      const enrolled = await Enrollment.findOne({ userId: req.user._id, courseId: lc.courseId, status: 'active' });
      if (!enrolled) {
        return res.status(403).json({ success: false, message: 'You are not enrolled in this course.' });
      }
    }

    // Upsert attendance record
    await ClassAttendance.findOneAndUpdate(
      { userId: req.user._id, classId: lc._id },
      { $setOnInsert: { userId: req.user._id, classId: lc._id, joinedAt: new Date(), status: 'joined' } },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      meetingLink: lc.meetingLink,
      meetingRoomId: lc.meetingRoomId,
      liveClass: { _id: lc._id, title: lc.title, status: lc.status },
    });
  } catch (err) { next(err); }
};

// ─── Student: Leave class (track exit time) ───────────────────────────────────
// POST /api/live-classes/:id/leave
const leaveClass = async (req, res, next) => {
  try {
    const now = new Date();
    const rec = await ClassAttendance.findOne({ userId: req.user._id, classId: req.params.id });

    if (rec && rec.status === 'joined') {
      rec.status   = 'left';
      rec.leftAt   = now;
      rec.duration = Math.round((now - rec.joinedAt) / 1000);
      await rec.save();
    }

    res.json({ success: true, message: 'Left class. Duration tracked.' });
  } catch (err) { next(err); }
};

// ─── Admin: Update class details ──────────────────────────────────────────────
// PUT /api/live-classes/:id
const updateClass = async (req, res, next) => {
  try {
    const allowed = ['title', 'description', 'startTime', 'endTime', 'status'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const lc = await LiveClass.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!lc) return res.status(404).json({ success: false, message: 'Class not found.' });

    res.json({ success: true, liveClass: lc });
  } catch (err) { next(err); }
};

// ─── Admin: Delete class ──────────────────────────────────────────────────────
// DELETE /api/live-classes/:id
const deleteClass = async (req, res, next) => {
  try {
    await LiveClass.findByIdAndDelete(req.params.id);
    await ClassAttendance.deleteMany({ classId: req.params.id });
    await Recording.deleteOne({ classId: req.params.id });
    res.json({ success: true, message: 'Class and its records deleted.' });
  } catch (err) { next(err); }
};

// ─── Get attendance for a class (admin) ───────────────────────────────────────
// GET /api/live-classes/:id/attendance
const getClassAttendance = async (req, res, next) => {
  try {
    const records = await ClassAttendance.find({ classId: req.params.id })
      .populate('userId', 'name class board phone');
    res.json({ success: true, total: records.length, records });
  } catch (err) { next(err); }
};

// ─── Get student's own class attendance ───────────────────────────────────────
// GET /api/live-classes/my-attendance
const getMyClassAttendance = async (req, res, next) => {
  try {
    const records = await ClassAttendance.find({ userId: req.user._id })
      .populate('classId', 'title startTime class status')
      .sort({ joinedAt: -1 });

    const totalDuration = records.reduce((sum, r) => sum + (r.duration || 0), 0);
    res.json({ success: true, records, totalDuration });
  } catch (err) { next(err); }
};

module.exports = {
  createClass, getClasses, getClassById,
  startClass, endClass,
  joinClass, leaveClass,
  updateClass, deleteClass,
  getClassAttendance, getMyClassAttendance,
};
