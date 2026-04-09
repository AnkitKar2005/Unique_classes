const express = require('express');
const router = express.Router();
const { createFee, getFeesByUser, updateFee, getAllFees } = require('../controllers/feeController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.get('/', verifyToken, isAdmin, getAllFees);
router.post('/', verifyToken, isAdmin, createFee);
router.get('/:userId', verifyToken, getFeesByUser);
router.put('/:id', verifyToken, isAdmin, updateFee);

module.exports = router;
