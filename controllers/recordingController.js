const Recording  = require('../models/Recording');
const LiveClass  = require('../models/LiveClass');
const Enrollment = require('../models/Enrollment');

// POST /api/recordings  (admin — add recording URL to a completed class)
const addRecording = async (req, res, next) => {
  try {
    const { classId, videoUrl, title, duration } = req.body;
    if (!classId || !videoUrl) {
      return res.status(400).json({ success: false, message: 'classId and videoUrl are required.' });
    }

    const lc = await LiveClass.findById(classId);
    if (!lc) return res.status(404).json({ success: false, message: 'Live class not found.' });

    // Upsert — admin may update the URL
    const recording = await Recording.findOneAndUpdate(
      { classId },
      { classId, videoUrl, title: title || lc.title, duration: duration || 0, uploadedBy: req.user._id, uploadedAt: new Date() },
      { upsert: true, new: true }
    );

    res.status(201).json({ success: true, message: 'Recording saved.', recording });
  } catch (err) { next(err); }
};

// GET /api/recordings  (token required)
// Admin sees all; students see only recordings for their class
const getRecordings = async (req, res, next) => {
  try {
    let classIds;

    if (req.user.role === 'student') {
      // Get live classes for student's class
      const classes = await LiveClass.find({ class: req.user.class, status: 'completed' }).select('_id');
      classIds = classes.map(c => c._id);
    }

    const query = classIds ? { classId: { $in: classIds } } : {};
    const recordings = await Recording.find(query)
      .populate('classId', 'title class startTime status')
      .sort({ uploadedAt: -1 });

    res.json({ success: true, recordings });
  } catch (err) { next(err); }
};

// GET /api/recordings/:classId  (get recording for a specific class)
const getRecordingByClass = async (req, res, next) => {
  try {
    const recording = await Recording.findOne({ classId: req.params.classId })
      .populate('classId', 'title class startTime');

    if (!recording) return res.status(404).json({ success: false, message: 'No recording found for this class.' });

    // Students must be enrolled
    if (req.user.role === 'student') {
      const lc = await LiveClass.findById(req.params.classId);
      const enrolled = await Enrollment.findOne({ userId: req.user._id, courseId: lc?.courseId, status: 'active' });
      if (!enrolled) return res.status(403).json({ success: false, message: 'Enrollment required to view recording.' });
    }

    res.json({ success: true, recording });
  } catch (err) { next(err); }
};

// DELETE /api/recordings/:id  (admin)
const deleteRecording = async (req, res, next) => {
  try {
    await Recording.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Recording deleted.' });
  } catch (err) { next(err); }
};

module.exports = { addRecording, getRecordings, getRecordingByClass, deleteRecording };
