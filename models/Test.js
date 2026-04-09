const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Test title is required'],
    trim: true,
  },
  class: {
    type: String,
    required: true,
    enum: ['6', '7', '8', '9', '10'],
  },
  description: {
    type: String,
    trim: true,
  },
  duration: {
    type: Number, // in minutes
    default: 30,
  },
  totalMarks: {
    type: Number,
    default: 0,
  },
  isPublished: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

testSchema.index({ class: 1 });
testSchema.index({ isPublished: 1 });

module.exports = mongoose.model('Test', testSchema);
