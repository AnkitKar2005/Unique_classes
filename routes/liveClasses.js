const express = require('express');
const router  = express.Router();
const {
  createClass, getClasses, getClassById,
  startClass, endClass,
  joinClass, leaveClass,
  updateClass, deleteClass,
  getClassAttendance, getMyClassAttendance,
} = require('../controllers/liveClassController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

// All routes require a valid token
router.use(verifyToken);

router.get('/',                       getClasses);
router.get('/my-attendance',          getMyClassAttendance);
router.get('/:id',                    getClassById);
router.get('/:id/attendance',         isAdmin, getClassAttendance);

router.post('/',                      isAdmin, createClass);
router.post('/:id/start',             isAdmin, startClass);
router.post('/:id/end',               isAdmin, endClass);
router.put('/:id',                    isAdmin, updateClass);
router.delete('/:id',                 isAdmin, deleteClass);

// Student actions
router.post('/:id/join',              joinClass);   // students + admin
router.post('/:id/leave',             leaveClass);  // students + admin

module.exports = router;
