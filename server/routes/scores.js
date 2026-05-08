const router = require('express').Router();
const auth = require('../middleware/auth');
const GameScore = require('../models/GameScore');

// GET /api/scores?childId=
router.get('/', auth, async (req, res) => {
  try {
    const { childId } = req.query;
    const query = { userId: req.user.id };
    if (childId) query.childId = childId;
    const scores = await GameScore.find(query).sort({ date: -1 });
    res.json(scores);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/scores
router.post('/', auth, async (req, res) => {
  try {
    const { childId, gameType, score, maxScore, date } = req.body;
    if (!childId || !gameType || score === undefined || !maxScore) {
      return res.status(400).json({ message: 'childId, gameType, score, maxScore required' });
    }
    const gameScore = await GameScore.create({
      userId: req.user.id,
      childId,
      gameType,
      score,
      maxScore,
      date: date || new Date(),
    });
    res.status(201).json(gameScore);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/scores/child/:childId — for admin/therapist: any user's child scores
router.get('/child/:childId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'therapist') {
      return res.status(403).json({ message: 'Access denied' });
    }
    const scores = await GameScore.find({ childId: req.params.childId }).sort({ date: -1 });
    res.json(scores);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
