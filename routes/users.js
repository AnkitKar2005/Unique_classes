const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, deleteUser, updateUser, getUserStats } = require('../controllers/userController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.use(verifyToken, isAdmin);

router.get('/stats', getUserStats);
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
