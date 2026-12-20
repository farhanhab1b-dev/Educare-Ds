const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const GameScore = require('../models/GameScore');
const SpeechAttempt = require('../models/SpeechAttempt');
const ScheduleItem = require('../models/ScheduleItem');
const { publicUser, getAccessibleChild, isStaffOfClass } = require('../lib/access');
const { assignmentStatuses } = require('../lib/progress');

router.use(auth);

// GET /api/progress/child/:childId
// A full report for one child: profile, class, assignments with status/results,
// all game scores, speech attempts and schedule.
// Visible to the child, their parent, and the staff of their class.
router.get('/child/:childId', async (req, res) => {
  try {
    const child = await getAccessibleChild(req.user, req.params.childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });
    const childId = String(child._id);

    const [cls, assignments, scores, speech, schedule] = await Promise.all([
      child.classId ? Class.findById(child.classId).populate('staffIds', 'name role') : null,
      child.classId
        ? Assignment.find({ classId: child.classId }).sort({ createdAt: -1 }).populate('assignedBy', 'name role')
        : [],
      GameScore.find({ childId }).sort({ date: -1 }),
      SpeechAttempt.find({ childId }).sort({ date: -1 }),
      ScheduleItem.find({ childId }).sort({ order: 1 }),
    ]);

    res.json({
      child: publicUser(child),
      class: cls
        ? {
            _id: String(cls._id),
            name: cls.name,
            description: cls.description,
            staff: cls.staffIds.map((s) => ({ _id: String(s._id), name: s.name, role: s.role })),
          }
        : null,
      assignments: assignmentStatuses(assignments, scores, speech),
      scores,
      speech,
      schedule,
    });
  } catch (err) {
    console.error('Child progress error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/progress/class/:classId — staff only
// Every child's status on every assignment in the class.
router.get('/class/:classId', async (req, res) => {
  try {
    if (!(await isStaffOfClass(req.user, req.params.classId))) {
      return res.status(403).json({ message: 'Access denied' });
    }
    const classId = req.params.classId;
    const [children, assignments] = await Promise.all([
      User.find({ role: 'child', classId }).sort({ name: 1 }),
      Assignment.find({ classId }).sort({ createdAt: -1 }).populate('assignedBy', 'name role'),
    ]);
    const childIds = children.map((c) => String(c._id));
    const [scores, speech] = await Promise.all([
      GameScore.find({ childId: { $in: childIds } }),
      SpeechAttempt.find({ childId: { $in: childIds } }),
    ]);

    const rows = children.map((c) => {
      const id = String(c._id);
      const myScores = scores.filter((s) => s.childId === id);
      const mySpeech = speech.filter((s) => s.childId === id);
      const statuses = assignmentStatuses(assignments, myScores, mySpeech);
      const avgGame = myScores.length
        ? Math.round((myScores.reduce((t, s) => t + s.score / s.maxScore, 0) / myScores.length) * 100)
        : null;
      const avgSpeech = mySpeech.length
        ? Math.round(mySpeech.reduce((t, s) => t + s.score, 0) / mySpeech.length)
        : null;
      return {
        child: publicUser(c),
        completed: statuses.filter((s) => s.status === 'completed').length,
        gamesPlayed: myScores.length,
        avgGamePercent: avgGame,
        avgSpeechScore: avgSpeech,
        assignments: Object.fromEntries(
          statuses.map((s) => [String(s._id), { status: s.status, result: s.result }])
        ),
      };
    });

    res.json({ assignments, rows });
  } catch (err) {
    console.error('Class progress error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
