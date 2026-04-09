// results.js
const express = require('express');
const router = express.Router();
const { getMyResults, getResultsByUser, getResultsByTest } = require('../controllers/resultController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/me', verifyToken, getMyResults);
router.get('/test/:testId', verifyToken, isAdmin, getResultsByTest);
router.get('/:userId', verifyToken, isAdmin, getResultsByUser);

module.exports = router;
