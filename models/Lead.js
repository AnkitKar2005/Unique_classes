const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Parent name is required'],
    trim: true,
  },
  studentName: {
    type: String,
    trim: true,
  },
  class: {
    type: String,
    required: true,
    enum: ['6', '7', '8', '9', '10'],
  },
  board: {
    type: String,
    enum: ['CBSE', 'ICSE', 'State'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'],
  },
  mode: {
    type: String,
    enum: ['Online', 'Offline', 'Hybrid'],
    default: 'Offline',
  },
  message: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'converted', 'not_interested'],
    default: 'new',
  },
  notes: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

leadSchema.index({ status: 1 });
leadSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);
