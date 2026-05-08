const router = require('express').Router();
const auth = require('../middleware/auth');
const ScheduleItem = require('../models/ScheduleItem');

// GET /api/schedule?childId=
router.get('/', auth, async (req, res) => {
  try {
    const { childId } = req.query;
    if (!childId) return res.status(400).json({ message: 'childId is required' });
    const items = await ScheduleItem.find({ userId: req.user.id, childId }).sort({ order: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/schedule — replace entire schedule for a child
router.post('/', auth, async (req, res) => {
  try {
    const { childId, items } = req.body;
    if (!childId || !Array.isArray(items)) {
      return res.status(400).json({ message: 'childId and items array required' });
    }
    // Delete existing, re-insert all (simple replace strategy)
    await ScheduleItem.deleteMany({ userId: req.user.id, childId });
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

// PATCH /api/schedule/:id/toggle — toggle completed
router.patch('/:id/toggle', auth, async (req, res) => {
  try {
    const item = await ScheduleItem.findOne({ _id: req.params.id, userId: req.user.id });
    if (!item) return res.status(404).json({ message: 'Item not found' });
    item.completed = !item.completed;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
