const express = require('express');
const router  = express.Router();
const { addRecording, getRecordings, getRecordingByClass, deleteRecording } = require('../controllers/recordingController');
const { verifyToken, isAdmin } = require('../middlewares/auth');

router.use(verifyToken);

router.get('/',              getRecordings);
router.get('/:classId',      getRecordingByClass);
router.post('/',             isAdmin, addRecording);
router.delete('/:id',        isAdmin, deleteRecording);

module.exports = router;
