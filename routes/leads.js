const express = require('express');
const router = express.Router();
const { createLead, getLeads, updateLead, deleteLead } = require('../controllers/leadController');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const { body } = require('express-validator');

const leadValidation = [
  body('name').trim().notEmpty().withMessage('Parent name is required'),
  body('class').isIn(['6','7','8','9','10']).withMessage('Valid class required'),
  body('phone').matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
];

router.post('/', leadValidation, createLead);                     // public
router.get('/', verifyToken, isAdmin, getLeads);
router.put('/:id', verifyToken, isAdmin, updateLead);
router.delete('/:id', verifyToken, isAdmin, deleteLead);

module.exports = router;
