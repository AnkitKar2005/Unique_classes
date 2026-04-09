const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true,
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
  },
  options: {
    type: [String],
    validate: {
      validator: (arr) => arr.length === 4,
      message: 'Exactly 4 options are required',
    },
  },
  correctAnswer: {
    type: Number, // index 0–3 of options array
    required: true,
    min: 0,
    max: 3,
  },
  marks: {
    type: Number,
    default: 1,
  },
}, { timestamps: true });

questionSchema.index({ testId: 1 });

module.exports = mongoose.model('Question', questionSchema);
