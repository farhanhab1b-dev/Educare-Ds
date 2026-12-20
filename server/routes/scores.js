const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const GameScore = require('../models/GameScore');
const Assignment = require('../models/Assignment');
const { getAccessibleChild, canRecordFor } = require('../lib/access');

router.use(auth);

// Returns the assignment id if it belongs to the child's class, otherwise null.
async function validAssignmentFor(child, assignmentId) {
  if (!assignmentId || !child.classId || !mongoose.isValidObjectId(assignmentId)) return null;
  const ok = await Assignment.exists({ _id: assignmentId, classId: child.classId });
  return ok ? assignmentId : null;
}

// GET /api/scores?childId= — anyone allowed to see the child
router.get('/', async (req, res) => {
  try {
    const { childId } = req.query;
    if (!childId) return res.status(400).json({ message: 'childId is required' });
    if (!(await getAccessibleChild(req.user, childId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const scores = await GameScore.find({ childId }).sort({ date: -1 });
    res.json(scores);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/scores — the child (or their parent) records a finished game
router.post('/', async (req, res) => {
  try {
    const { childId, gameType, score, maxScore, date, assignmentId } = req.body;
    if (!childId || !gameType || score === undefined || !maxScore) {
      return res.status(400).json({ message: 'childId, gameType, score, maxScore required' });
    }
    if (!canRecordFor(req.user)) return res.status(403).json({ message: 'Access denied' });
    const child = await getAccessibleChild(req.user, childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });

    const gameScore = await GameScore.create({
      userId: req.user.id,
      childId: String(child._id),
      gameType,
      score,
      maxScore,
      assignmentId: await validAssignmentFor(child, assignmentId),
      date: date || new Date(),
    });
    res.status(201).json(gameScore);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
module.exports.validAssignmentFor = validAssignmentFor;
