const mongoose = require('mongoose');

const recordingSchema = new mongoose.Schema({
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LiveClass',
    required: true,
    unique: true, // one recording per class
  },
  videoUrl: {
    type: String,
    required: [true, 'Video URL is required'],
    trim: true,
  },
  title: {
    type: String,
    trim: true,
  },
  duration: {
    type: Number, // seconds
    default: 0,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

recordingSchema.index({ classId: 1 });

module.exports = mongoose.model('Recording', recordingSchema);
