const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const { ACTIVITIES } = require('../lib/activities');
const { canViewClass, isStaffOfClass } = require('../lib/access');
const { isDay, assignmentSummary } = require('../lib/progress');

router.use(auth);

// GET /api/assignments?classId= — anyone who can view the class
router.get('/', async (req, res) => {
  try {
    const { classId } = req.query;
    if (!classId) return res.status(400).json({ message: 'classId is required' });
    if (!(await canViewClass(req.user, classId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const items = await Assignment.find({ classId })
      .sort({ startDate: -1, createdAt: -1 })
      .populate('assignedBy', 'name role');
    res.json(items.map(assignmentSummary));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/assignments — teacher/therapist of the class
// { classId, activity, level?, title?, instructions?, targetCount?,
//   repeat: 'once'|'daily', startDate: 'YYYY-MM-DD', endDate?: 'YYYY-MM-DD' (daily only) }
router.post('/', requireRole(...User.STAFF_ROLES), async (req, res) => {
  try {
    const { classId, activity, level, title, instructions, targetCount, startDate } = req.body;
    const repeat = req.body.repeat === 'daily' ? 'daily' : 'once';
    const endDate = repeat === 'daily' && req.body.endDate ? req.body.endDate : null;
    if (!classId || !activity) return res.status(400).json({ message: 'classId and activity are required' });
    if (!(await isStaffOfClass(req.user, classId))) {
      return res.status(403).json({ message: 'You are not assigned to this class' });
    }
    const def = ACTIVITIES.find((a) => a.key === activity);
    if (!def) return res.status(400).json({ message: 'Unknown activity' });
    if (!isDay(startDate)) return res.status(400).json({ message: 'Pick the day the task starts (YYYY-MM-DD)' });
    if (endDate && (!isDay(endDate) || endDate < startDate)) {
      return res.status(400).json({ message: 'The end date must be on or after the start date' });
    }

    const assignment = await Assignment.create({
      classId,
      activity,
      level: def.kind === 'game' ? level || 'easy' : 'easy',
      title: (title && String(title).trim()) || def.title,
      instructions: instructions || '',
      targetCount: def.kind === 'speech' ? Number(targetCount) || 5 : 1,
      repeat,
      startDate,
      endDate,
      assignedBy: req.user.id,
    });
    await assignment.populate('assignedBy', 'name role');
    res.status(201).json(assignmentSummary(assignment));
  } catch (err) {
    if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
    console.error('Create assignment error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/assignments/:id — any teacher/therapist of that class
router.delete('/:id', requireRole(...User.STAFF_ROLES), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ message: 'Not found' });
    if (!(await isStaffOfClass(req.user, assignment.classId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await assignment.deleteOne();
    res.json({ message: 'Assignment removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
