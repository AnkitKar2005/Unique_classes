const express = require('express');
const router = express.Router();
const {
  createTest, getTests, updateTest, deleteTest,
  addQuestion, getQuestions, submitTest,
} = require('../controllers/testController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, getTests);
router.post('/', verifyToken, isAdmin, createTest);
router.put('/:id', verifyToken, isAdmin, updateTest);
router.delete('/:id', verifyToken, isAdmin, deleteTest);

router.get('/:id/questions', verifyToken, getQuestions);
router.post('/:id/submit', verifyToken, submitTest);

router.post('/questions', verifyToken, isAdmin, addQuestion);

module.exports = router;
