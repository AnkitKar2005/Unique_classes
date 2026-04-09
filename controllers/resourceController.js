const Resource = require('../models/Resource');
const { cloudinary } = require('../config/cloudinary');

// POST /api/resources  (admin — with file upload)
const uploadResource = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a PDF file.' });

    const { title, class: cls, category } = req.body;
    const resource = await Resource.create({
      title,
      class: cls || 'All',
      category: category || 'Notes',
      fileUrl: req.file.path,        // Cloudinary secure URL
      publicId: req.file.filename,   // Cloudinary public_id
      uploadedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Resource uploaded successfully!', resource });
  } catch (err) { next(err); }
};

// GET /api/resources
const getResources = async (req, res, next) => {
  try {
    const { class: cls, category } = req.query;
    const query = {};
    if (cls) query.$or = [{ class: cls }, { class: 'All' }];
    if (category) query.category = category;

    const resources = await Resource.find(query).sort({ uploadedAt: -1 });
    res.json({ success: true, resources });
  } catch (err) { next(err); }
};

// DELETE /api/resources/:id  (admin)
const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });

    // Delete from Cloudinary
    if (resource.publicId) {
      await cloudinary.uploader.destroy(resource.publicId, { resource_type: 'raw' });
    }

    await resource.deleteOne();
    res.json({ success: true, message: 'Resource deleted.' });
  } catch (err) { next(err); }
};

module.exports = { uploadResource, getResources, deleteResource };
