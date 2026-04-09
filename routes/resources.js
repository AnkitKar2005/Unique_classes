const express = require('express');
const router = express.Router();
const { uploadResource, getResources, deleteResource } = require('../controllers/resourceController');
const { verifyToken, isAdmin } = require('../middlewares/auth');
const { uploadPDF } = require('../config/cloudinary');

router.get('/', verifyToken, getResources);
router.post('/', verifyToken, isAdmin, uploadPDF.single('file'), uploadResource);
router.delete('/:id', verifyToken, isAdmin, deleteResource);

module.exports = router;
