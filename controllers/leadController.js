const Lead = require('../models/Lead');
const { sendDemoRegistrationEmail } = require('../utils/mailer');

// POST /api/leads  (public — demo registration form on frontend)
const createLead = async (req, res, next) => {
  try {
    const { name, studentName, class: cls, board, phone, mode, message } = req.body;

    const lead = await Lead.create({ name, studentName, class: cls, board, phone, mode, message });

    // Send email notification to admin (non-blocking)
    sendDemoRegistrationEmail({ name, studentName, cls, board, phone, mode }).catch((err) =>
      console.error('Email notification failed:', err.message)
    );

    res.status(201).json({
      success: true,
      message: '🎉 Demo registered! We will WhatsApp you shortly.',
      lead: { _id: lead._id, name: lead.name, phone: lead.phone },
    });
  } catch (err) { next(err); }
};

// GET /api/leads  (admin)
const getLeads = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = {};
    if (status) query.status = status;
    const skip = (Number(page) - 1) * Number(limit);

    const [leads, total] = await Promise.all([
      Lead.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      Lead.countDocuments(query),
    ]);

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / limit), leads });
  } catch (err) { next(err); }
};

// PUT /api/leads/:id  (admin — update status / notes)
const updateLead = async (req, res, next) => {
  try {
    const allowed = ['status', 'notes'];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const lead = await Lead.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!lead) return res.status(404).json({ success: false, message: 'Lead not found.' });
    res.json({ success: true, message: 'Lead updated.', lead });
  } catch (err) { next(err); }
};

// DELETE /api/leads/:id  (admin)
const deleteLead = async (req, res, next) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Lead deleted.' });
  } catch (err) { next(err); }
};

module.exports = { createLead, getLeads, updateLead, deleteLead };
