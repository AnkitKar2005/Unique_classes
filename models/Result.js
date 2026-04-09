const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  testId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
    required: true,
  },
  score: {
    type: Number,
    required: true,
    min: 0,
  },
  total: {
    type: Number,
    required: true,
  },
  answers: [
    {
      questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
      selectedOption: Number,
      isCorrect: Boolean,
    },
  ],
  attemptedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

// One attempt per test per user
resultSchema.index({ userId: 1, testId: 1 }, { unique: true });

module.exports = mongoose.model('Result', resultSchema);
