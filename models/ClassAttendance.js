/**
 * ClassAttendance — tracks live class join/leave events.
 * Kept separate from the general Attendance model to avoid
 * breaking existing manual attendance logic.
 */
const mongoose = require('mongoose');

const classAttendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LiveClass',
    required: true,
  },
  joinedAt: {
    type: Date,
    default: Date.now,
  },
  leftAt: {
    type: Date,
  },
  // Duration in seconds — computed on leave
  duration: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['joined', 'left'],
    default: 'joined',
  },
}, { timestamps: true });

// One record per user per class (upserted on join)
classAttendanceSchema.index({ userId: 1, classId: 1 }, { unique: true });
classAttendanceSchema.index({ classId: 1 });

module.exports = mongoose.model('ClassAttendance', classAttendanceSchema);
