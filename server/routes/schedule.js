const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const ScheduleItem = require('../models/ScheduleItem');
const { getAccessibleChild, canRecordFor } = require('../lib/access');

router.use(auth);

// A child's schedule is shared by the child and their parent.

// GET /api/schedule?childId=
router.get('/', async (req, res) => {
  try {
    const { childId } = req.query;
    if (!childId) return res.status(400).json({ message: 'childId is required' });
    if (!(await getAccessibleChild(req.user, childId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const items = await ScheduleItem.find({ childId }).sort({ order: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/schedule — replace entire schedule for a child (child or parent)
router.post('/', async (req, res) => {
  try {
    const { childId, items } = req.body;
    if (!childId || !Array.isArray(items)) {
      return res.status(400).json({ message: 'childId and items array required' });
    }
    if (!canRecordFor(req.user) || !(await getAccessibleChild(req.user, childId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    await ScheduleItem.deleteMany({ childId });
    const toInsert = items.map((item, idx) => ({
      userId: req.user.id,
      childId,
      title: item.title,
      icon: item.icon || '📌',
      time: item.time || 'Any time',
      completed: item.completed || false,
      order: idx,
    }));
    const saved = await ScheduleItem.insertMany(toInsert);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/schedule/:id/toggle — toggle completed (child or parent)
router.patch('/:id/toggle', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Item not found' });
    const item = await ScheduleItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    if (!canRecordFor(req.user) || !(await getAccessibleChild(req.user, item.childId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    item.completed = !item.completed;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
