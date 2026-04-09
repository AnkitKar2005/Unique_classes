const { validationResult } = require('express-validator');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Fee = require('../models/Fee');

// GET /api/users  (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { role, class: cls, page = 1, limit = 20, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (cls) query.class = cls;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      users,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id  (admin)
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/:id  (admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot delete admin account.' });
    }
    await user.deleteOne();
    res.json({ success: true, message: 'Student deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/:id  (admin — toggle active, update details)
const updateUser = async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'class', 'board', 'isActive'];
    const updates = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) updates[key] = req.body[key]; });

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    res.json({ success: true, message: 'User updated.', user });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/stats  (admin — dashboard numbers)
const getUserStats = async (req, res, next) => {
  try {
    const [totalStudents, classBreakdown, boardBreakdown, recentStudents] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$class', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$board', count: { $sum: 1 } } },
      ]),
      User.find({ role: 'student' }).sort({ createdAt: -1 }).limit(5).select('name class board createdAt'),
    ]);

    res.json({
      success: true,
      stats: { totalStudents, classBreakdown, boardBreakdown, recentStudents },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, deleteUser, updateUser, getUserStats };
