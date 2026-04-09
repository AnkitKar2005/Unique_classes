const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Resource title is required'],
    trim: true,
  },
  class: {
    type: String,
    enum: ['6', '7', '8', '9', '10', 'All'],
    default: 'All',
  },
  category: {
    type: String,
    enum: ['Notes', 'Practice Paper', 'Grammar Chart', 'Question Bank'],
    default: 'Notes',
  },
  fileUrl: {
    type: String,
    required: true,
  },
  publicId: {
    type: String, // Cloudinary public_id for deletion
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

resourceSchema.index({ class: 1 });
resourceSchema.index({ category: 1 });

module.exports = mongoose.model('Resource', resourceSchema);
