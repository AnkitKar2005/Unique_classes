const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
  },
  class: {
    type: String,
    required: [true, 'Class is required'],
    enum: ['6', '7', '8', '9', '10'],
  },
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State', 'All'],
    default: 'All',
  },
  description: {
    type: String,
    trim: true,
  },
  fee: {
    type: Number,
    required: [true, 'Fee is required'],
    min: 0,
  },
  duration: {
    type: String,
    default: '1 Month',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

courseSchema.index({ class: 1 });

module.exports = mongoose.model('Course', courseSchema);
