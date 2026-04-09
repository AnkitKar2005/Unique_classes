const Test = require('../models/Test');
const Question = require('../models/Question');
const Result = require('../models/Result');

// POST /api/tests  (admin)
const createTest = async (req, res, next) => {
  try {
    const test = await Test.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Test created.', test });
  } catch (err) { next(err); }
};

// GET /api/tests  (all — filters by class for students)
const getTests = async (req, res, next) => {
  try {
    const { class: cls } = req.query;
    const query = {};
    // Students only see published tests for their class
    if (req.user.role === 'student') {
      query.isPublished = true;
      query.class = req.user.class;
    } else if (cls) {
      query.class = cls;
    }
    const tests = await Test.find(query).sort({ createdAt: -1 });
    res.json({ success: true, tests });
  } catch (err) { next(err); }
};

// PUT /api/tests/:id  (admin)
const updateTest = async (req, res, next) => {
  try {
    const test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!test) return res.status(404).json({ success: false, message: 'Test not found.' });
    res.json({ success: true, test });
  } catch (err) { next(err); }
};

// DELETE /api/tests/:id  (admin)
const deleteTest = async (req, res, next) => {
  try {
    await Test.findByIdAndDelete(req.params.id);
    await Question.deleteMany({ testId: req.params.id });
    res.json({ success: true, message: 'Test and questions deleted.' });
  } catch (err) { next(err); }
};

// POST /api/questions  (admin)
const addQuestion = async (req, res, next) => {
  try {
    const question = await Question.create(req.body);
    // Update totalMarks on test
    await Test.findByIdAndUpdate(req.body.testId, { $inc: { totalMarks: req.body.marks || 1 } });
    res.status(201).json({ success: true, question });
  } catch (err) { next(err); }
};

// GET /api/tests/:id/questions
const getQuestions = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ success: false, message: 'Test not found.' });

    const questions = await Question.find({ testId: req.params.id });

    // Hide correct answers from students
    const sanitized = req.user.role === 'student'
      ? questions.map(({ _id, questionText, options, marks }) => ({ _id, questionText, options, marks }))
      : questions;

    res.json({ success: true, test, questions: sanitized });
  } catch (err) { next(err); }
};

// POST /api/tests/:id/submit  (student)
const submitTest = async (req, res, next) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) return res.status(404).json({ success: false, message: 'Test not found.' });

    const already = await Result.findOne({ userId: req.user._id, testId: req.params.id });
    if (already) return res.status(400).json({ success: false, message: 'You have already attempted this test.' });

    const questions = await Question.find({ testId: req.params.id });
    const { answers } = req.body; // [{ questionId, selectedOption }]

    let score = 0;
    const evaluated = questions.map((q) => {
      const ans = answers.find((a) => a.questionId === q._id.toString());
      const isCorrect = ans && ans.selectedOption === q.correctAnswer;
      if (isCorrect) score += q.marks;
      return { questionId: q._id, selectedOption: ans?.selectedOption ?? null, isCorrect: !!isCorrect };
    });

    const result = await Result.create({
      userId: req.user._id,
      testId: req.params.id,
      score,
      total: test.totalMarks,
      answers: evaluated,
    });

    res.status(201).json({
      success: true,
      message: 'Test submitted!',
      result: { score, total: test.totalMarks, percentage: ((score / test.totalMarks) * 100).toFixed(1) },
    });
  } catch (err) { next(err); }
};

module.exports = { createTest, getTests, updateTest, deleteTest, addQuestion, getQuestions, submitTest };
