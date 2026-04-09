const Result = require('../models/Result');

// GET /api/results/me  (student — own results)
const getMyResults = async (req, res, next) => {
  try {
    const results = await Result.find({ userId: req.user._id })
      .populate('testId', 'title class')
      .sort({ attemptedAt: -1 });
    res.json({ success: true, results });
  } catch (err) { next(err); }
};

// GET /api/results/:userId  (admin — any student's results)
const getResultsByUser = async (req, res, next) => {
  try {
    const results = await Result.find({ userId: req.params.userId })
      .populate('testId', 'title class totalMarks')
      .sort({ attemptedAt: -1 });
    res.json({ success: true, results });
  } catch (err) { next(err); }
};

// GET /api/results/test/:testId  (admin — all results for a test)
const getResultsByTest = async (req, res, next) => {
  try {
    const results = await Result.find({ testId: req.params.testId })
      .populate('userId', 'name class board')
      .sort({ score: -1 });
    res.json({ success: true, results });
  } catch (err) { next(err); }
};

module.exports = { getMyResults, getResultsByUser, getResultsByTest };
