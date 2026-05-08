const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// GET /api/children — get current user's children
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('children');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user.children);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/children — add a child profile
router.post('/', auth, async (req, res) => {
  try {
    const { name, age, learningLevel, speechDifficulty, preferredStyle, avatar } = req.body;
    if (!name || !age) {
      return res.status(400).json({ message: 'Name and age are required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.children.push({ name, age, learningLevel, speechDifficulty, preferredStyle, avatar });
    await user.save();

    const newChild = user.children[user.children.length - 1];
    res.status(201).json(newChild);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/children/:childId — remove a child profile
router.delete('/:childId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.children = user.children.filter(
      (c) => c._id.toString() !== req.params.childId
    );
    await user.save();
    res.json({ message: 'Child removed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/children/all — admin: all users with their children
router.get('/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'therapist') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const users = await User.find({ role: 'parent' }).select('name email children createdAt');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
