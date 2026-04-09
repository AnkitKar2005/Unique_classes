const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    match: [/^\d{4}-(0[1-9]|1[0-2])$/, 'Month format must be YYYY-MM'],
  },
  amount: {
    type: Number,
    required: true,
    min: 0,
  },
  status: {
    type: String,
    enum: ['paid', 'unpaid'],
    default: 'unpaid',
  },
  paidOn: {
    type: Date,
  },
  note: {
    type: String,
    trim: true,
  },
}, { timestamps: true });

feeSchema.index({ userId: 1, month: 1 }, { unique: true });
feeSchema.index({ status: 1 });

module.exports = mongoose.model('Fee', feeSchema);
