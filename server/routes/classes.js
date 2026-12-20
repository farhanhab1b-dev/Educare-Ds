const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Class = require('../models/Class');
const { isStaff, publicUser, canViewClass, isStaffOfClass } = require('../lib/access');

router.use(auth);

const staffSummary = (u) => ({ _id: String(u._id), name: u.name, role: u.role });

// GET /api/classes/mine
//   teacher/therapist -> classes they run
//   child             -> their own class
//   parent            -> their children's classes
router.get('/mine', async (req, res) => {
  try {
    let filter;
    if (isStaff(req.user.role)) {
      filter = { staffIds: req.user.id };
    } else if (req.user.role === 'child') {
      const me = await User.findById(req.user.id).select('classId');
      filter = { _id: me?.classId || null };
    } else if (req.user.role === 'parent') {
      const kids = await User.find({ role: 'child', parentId: req.user.id }).select('classId');
      filter = { _id: { $in: kids.map((k) => k.classId).filter(Boolean) } };
    } else {
      return res.json([]);
    }

    const classes = await Class.find(filter).sort({ name: 1 }).populate('staffIds', 'name role');
    const counts = await User.aggregate([
      { $match: { role: 'child', classId: { $in: classes.map((c) => c._id) } } },
      { $group: { _id: '$classId', n: { $sum: 1 } } },
    ]);
    const countBy = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));

    res.json(
      classes.map((c) => ({
        _id: String(c._id),
        name: c.name,
        description: c.description,
        staff: c.staffIds.map(staffSummary),
        childCount: countBy[String(c._id)] || 0,
      }))
    );
  } catch (err) {
    console.error('My classes error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/classes/:id — class info, staff, and (for staff) the children in it
router.get('/:id', async (req, res) => {
  try {
    if (!(await canViewClass(req.user, req.params.id))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const cls = await Class.findById(req.params.id).populate('staffIds', 'name role');
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    const payload = {
      _id: String(cls._id),
      name: cls.name,
      description: cls.description,
      staff: cls.staffIds.map(staffSummary),
    };
    // Only the class's staff get the full roster
    if (await isStaffOfClass(req.user, cls._id)) {
      const children = await User.find({ role: 'child', classId: cls._id }).sort({ name: 1 });
      payload.children = children.map(publicUser);
    }
    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
