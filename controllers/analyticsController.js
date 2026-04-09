const User       = require('../models/User');
const Enrollment = require('../models/Enrollment');
const Lead       = require('../models/Lead');
const Fee        = require('../models/Fee');
const Test       = require('../models/Test');
const Resource   = require('../models/Resource');
const Blog       = require('../models/Blog');
const LiveClass  = require('../models/LiveClass'); // NEW

// GET /api/analytics/dashboard  (admin)
const getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const [
      totalStudents,
      totalEnrollments,
      newLeadsCount,
      feesThisMonth,
      recentStudents,
      classDistribution,
      boardDistribution,
      leadStatusBreakdown,
      testCount,
      resourceCount,
      blogCount,
      liveClassCount,   // NEW
      liveNow,          // NEW
      upcomingClasses,  // NEW
    ] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      Enrollment.countDocuments({ status: 'active' }),
      Lead.countDocuments({ status: 'new' }),
      Fee.aggregate([
        { $match: { month: thisMonth } },
        { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      User.find({ role: 'student' }).sort({ createdAt: -1 }).limit(5).select('name class board createdAt'),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$class', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$board', count: { $sum: 1 } } },
      ]),
      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Test.countDocuments(),
      Resource.countDocuments(),
      Blog.countDocuments({ isPublished: true }),
      LiveClass.countDocuments(),                                                        // NEW
      LiveClass.findOne({ status: 'live' }).select('_id title meetingLink class'),        // NEW
      LiveClass.find({ status: 'scheduled', startTime: { $gte: now } })                  // NEW
        .sort({ startTime: 1 }).limit(3).select('title class startTime endTime'),
    ]);

    const feeSummary = { collected: 0, pending: 0, collectedCount: 0, pendingCount: 0 };
    feesThisMonth.forEach(f => {
      if (f._id === 'paid')   { feeSummary.collected = f.total; feeSummary.collectedCount = f.count; }
      if (f._id === 'unpaid') { feeSummary.pending   = f.total; feeSummary.pendingCount   = f.count; }
    });

    res.json({
      success: true,
      dashboard: {
        overview: { totalStudents, totalEnrollments, newLeads: newLeadsCount, testCount, resourceCount, blogCount, liveClassCount },
        feesThisMonth: feeSummary,
        classDistribution,
        boardDistribution,
        leadStatusBreakdown,
        recentStudents,
        liveNow,          // null | { _id, title, meetingLink, class }
        upcomingClasses,  // next 3 scheduled
      },
    });
  } catch (err) { next(err); }
};

module.exports = { getDashboard };
