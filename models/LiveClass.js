const mongoose = require('mongoose');
const { v4: uuidv4 } = require('crypto').randomUUID ? require('crypto') : { randomUUID: () => Math.random().toString(36).slice(2) };

const liveClassSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Class title is required'],
    trim: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Course is required'],
  },
  class: {
    type: String,
    enum: ['6', '7', '8', '9', '10'],
    required: true,
  },
  description: {
    type: String,
    trim: true,
  },
  startTime: {
    type: Date,
    required: [true, 'Start time is required'],
  },
  endTime: {
    type: Date,
    required: [true, 'End time is required'],
  },
  // Auto-generated Jitsi room ID — unique per class
  meetingRoomId: {
    type: String,
    unique: true,
    default: () => `usc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  },
  // Derived from meetingRoomId — stored for convenience
  meetingLink: {
    type: String,
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'completed'],
    default: 'scheduled',
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  // Set when admin clicks "End Class"
  actualEndTime: {
    type: Date,
  },
}, { timestamps: true });

// Auto-set meetingLink before saving
liveClassSchema.pre('save', function (next) {
  if (!this.meetingLink) {
    this.meetingLink = `https://meet.jit.si/${this.meetingRoomId}`;
  }
  next();
});

liveClassSchema.index({ status: 1 });
liveClassSchema.index({ startTime: 1 });
liveClassSchema.index({ courseId: 1 });
liveClassSchema.index({ class: 1 });

module.exports = mongoose.model('LiveClass', liveClassSchema);
