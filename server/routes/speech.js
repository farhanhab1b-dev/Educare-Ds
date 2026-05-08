const router = require('express').Router();
const auth = require('../middleware/auth');
const SpeechAttempt = require('../models/SpeechAttempt');

// GET /api/speech?childId=
router.get('/', auth, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { userId: req.user.id };
    if (childId) query.childId = childId;
    const attempts = await SpeechAttempt.find(query).sort({ date: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/speech
router.post('/', auth, async (req, res) => {
  try {
    const { childId, word, score, date } = req.body;
    if (!childId || !word || score === undefined) {
      return res.status(400).json({ message: 'childId, word, and score are required' });
    }
    const attempt = await SpeechAttempt.create({
      userId: req.user.id,
      childId,
      word,
      score,
      date: date || new Date(),
    });
    res.status(201).json(attempt);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/speech/child/:childId — admin/therapist access
router.get('/child/:childId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'therapist') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const attempts = await SpeechAttempt.find({ childId: req.params.childId }).sort({ date: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
