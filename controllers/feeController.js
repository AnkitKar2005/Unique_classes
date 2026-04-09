const Fee = require('../models/Fee');
const User = require('../models/User');

// POST /api/fees  (admin — create fee record for a student)
const createFee = async (req, res, next) => {
  try {
    const { userId, month, amount } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'Student not found.' });

    const fee = await Fee.create({ userId, month, amount, status: 'unpaid' });
    res.status(201).json({ success: true, message: 'Fee record created.', fee });
  } catch (err) { next(err); }
};

// GET /api/fees/:userId  (admin or own student)
const getFeesByUser = async (req, res, next) => {
  try {
    // Students can only view their own fees
    if (req.user.role === 'student' && req.user._id.toString() !== req.params.userId) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }
    const fees = await Fee.find({ userId: req.params.userId }).sort({ month: -1 });
    res.json({ success: true, fees });
  } catch (err) { next(err); }
};

// PUT /api/fees/:id  (admin — mark paid/unpaid)
const updateFee = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.status !== undefined) {
      updates.status = req.body.status;
      if (req.body.status === 'paid') updates.paidOn = new Date();
    }
    if (req.body.amount !== undefined) updates.amount = req.body.amount;
    if (req.body.note !== undefined) updates.note = req.body.note;

    const fee = await Fee.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found.' });
    res.json({ success: true, message: 'Fee updated.', fee });
  } catch (err) { next(err); }
};

// GET /api/fees  (admin — all fees summary)
const getAllFees = async (req, res, next) => {
  try {
    const { month, status } = req.query;
    const query = {};
    if (month) query.month = month;
    if (status) query.status = status;

    const fees = await Fee.find(query)
      .populate('userId', 'name class board phone')
      .sort({ month: -1 });

    const totalCollected = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.amount, 0);
    const totalPending  = fees.filter(f => f.status === 'unpaid').reduce((sum, f) => sum + f.amount, 0);

    res.json({ success: true, fees, summary: { totalCollected, totalPending } });
  } catch (err) { next(err); }
};

module.exports = { createFee, getFeesByUser, updateFee, getAllFees };
