const router = require('express').Router();
const auth = require('../middleware/auth');
const SpeechAttempt = require('../models/SpeechAttempt');
const { getAccessibleChild, canRecordFor } = require('../lib/access');
const { validAssignmentFor } = require('./scores');

router.use(auth);

// GET /api/speech?childId= — anyone allowed to see the child
router.get('/', async (req, res) => {
  try {
    const { childId } = req.query;
    if (!childId) return res.status(400).json({ message: 'childId is required' });
    if (!(await getAccessibleChild(req.user, childId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const attempts = await SpeechAttempt.find({ childId }).sort({ date: -1 });
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/speech — the child (or their parent) records a practiced word
router.post('/', async (req, res) => {
  try {
    const { childId, word, score, date, assignmentId } = req.body;
    if (!childId || !word || score === undefined) {
      return res.status(400).json({ message: 'childId, word, and score are required' });
    }
    if (!canRecordFor(req.user)) return res.status(403).json({ message: 'Access denied' });
    const child = await getAccessibleChild(req.user, childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });

    const attempt = await SpeechAttempt.create({
      userId: req.user.id,
      childId: String(child._id),
      word,
      score,
      assignmentId: await validAssignmentFor(child, assignmentId),
      date: date || new Date(),
    });
    res.status(201).json(attempt);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
