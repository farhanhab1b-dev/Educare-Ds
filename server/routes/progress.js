const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const GameScore = require('../models/GameScore');
const SpeechAttempt = require('../models/SpeechAttempt');
const ScheduleItem = require('../models/ScheduleItem');
const { publicUser, getAccessibleChild, isStaffOfClass } = require('../lib/access');
const {
  parseTz, dayKey, isDay, PERIODS, bucketsEndingAt, bucketOf, dayReport, statsRows, sinceOf,
} = require('../lib/progress');

router.use(auth);

// Every endpoint takes ?tz=<minutes> (the browser's Date#getTimezoneOffset) so days
// match the viewer's calendar. Day reports take ?date=YYYY-MM-DD (default today);
// stats take ?period=day|week|month|year.

const classAssignments = (classId) =>
  classId
    ? Assignment.find({ classId }).sort({ startDate: -1, createdAt: -1 }).populate('assignedBy', 'name role')
    : Promise.resolve([]);

function readDay(req, today) {
  const date = req.query.date || today;
  if (!isDay(date)) return { error: 'date must be YYYY-MM-DD' };
  if (date > today) return { error: 'That day has not happened yet' };
  return { date };
}

function readPeriod(req) {
  const period = req.query.period || 'week';
  return PERIODS.includes(period) ? { period } : { error: 'period must be day, week, month or year' };
}

async function childResults(childIds) {
  const [scores, speech] = await Promise.all([
    GameScore.find({ childId: { $in: childIds } }).sort({ date: -1 }),
    SpeechAttempt.find({ childId: { $in: childIds } }).sort({ date: -1 }),
  ]);
  return { scores, speech };
}

// ─── One child (the child, their parent, or the staff of their class) ──────────

// GET /api/progress/child/:childId — profile, class, today's tasks, all results, schedule
router.get('/child/:childId', async (req, res) => {
  try {
    const child = await getAccessibleChild(req.user, req.params.childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });
    const childId = String(child._id);
    const tz = parseTz(req.query.tz);
    const today = dayKey(new Date(), tz);

    const [cls, assignments, { scores, speech }, schedule] = await Promise.all([
      child.classId ? Class.findById(child.classId).populate('staffIds', 'name role') : null,
      classAssignments(child.classId),
      childResults([childId]),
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
      today: dayReport({ assignments, scores, speech, day: today, today, tz, since: sinceOf(child, tz) }),
      scores,
      speech,
      schedule,
    });
  } catch (err) {
    console.error('Child progress error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/progress/child/:childId/day?date= — the child's report for one day
router.get('/child/:childId/day', async (req, res) => {
  try {
    const child = await getAccessibleChild(req.user, req.params.childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });
    const tz = parseTz(req.query.tz);
    const today = dayKey(new Date(), tz);
    const { date, error } = readDay(req, today);
    if (error) return res.status(400).json({ message: error });

    const [assignments, { scores, speech }] = await Promise.all([
      classAssignments(child.classId),
      childResults([String(child._id)]),
    ]);
    res.json(dayReport({ assignments, scores, speech, day: date, today, tz, since: sinceOf(child, tz) }));
  } catch (err) {
    console.error('Child day error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/progress/child/:childId/stats?period= — the child's stats table
router.get('/child/:childId/stats', async (req, res) => {
  try {
    const child = await getAccessibleChild(req.user, req.params.childId);
    if (!child) return res.status(403).json({ message: 'Access denied' });
    const { period, error } = readPeriod(req);
    if (error) return res.status(400).json({ message: error });
    const tz = parseTz(req.query.tz);
    const today = dayKey(new Date(), tz);

    const [assignments, results] = await Promise.all([
      classAssignments(child.classId),
      childResults([String(child._id)]),
    ]);
    const kid = { ...results, since: sinceOf(child, tz) };
    res.json({ period, rows: statsRows({ assignments, kids: [kid], period, today, tz }) });
  } catch (err) {
    console.error('Child stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── A whole class (its teachers/therapists only) ──────────────────────────────

async function loadClass(req, res, tz) {
  if (!(await isStaffOfClass(req.user, req.params.classId))) {
    res.status(403).json({ message: 'Access denied' });
    return null;
  }
  const classId = req.params.classId;
  const [children, assignments] = await Promise.all([
    User.find({ role: 'child', status: 'active', classId }).sort({ name: 1 }),
    classAssignments(classId),
  ]);
  const { scores, speech } = await childResults(children.map((c) => String(c._id)));
  const kids = children.map((c) => {
    const id = String(c._id);
    return {
      child: c,
      scores: scores.filter((s) => s.childId === id),
      speech: speech.filter((s) => s.childId === id),
      since: sinceOf(c, tz),
    };
  });
  return { assignments, kids };
}

// GET /api/progress/class/:classId?date= — every child's status on the tasks due that day
router.get('/class/:classId', async (req, res) => {
  try {
    const tz = parseTz(req.query.tz);
    const data = await loadClass(req, res, tz);
    if (!data) return;
    const today = dayKey(new Date(), tz);
    const { date, error } = readDay(req, today);
    if (error) return res.status(400).json({ message: error });

    // The class view shows only tasks due on that day (no carried-over late ones).
    const reportFor = (k) =>
      dayReport({ assignments: data.assignments, scores: k.scores, speech: k.speech, day: date, today: null, tz, since: k.since });
    const tasks = reportFor({ scores: [], speech: [] }).tasks.map((t) => t.assignment);

    const rows = data.kids.map((k) => {
      const r = reportFor(k);
      return {
        child: publicUser(k.child),
        done: r.done,
        total: r.total,
        gamesPlayed: r.gamesPlayed,
        avgGamePercent: r.avgGamePercent,
        speechAttempts: r.speechAttempts,
        avgSpeechScore: r.avgSpeechScore,
        tasks: Object.fromEntries(r.tasks.map((t) => [t.assignment._id, { status: t.status, result: t.result }])),
      };
    });

    res.json({ date, tasks, rows });
  } catch (err) {
    console.error('Class progress error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/progress/class/:classId/stats?period=&key=
// rows: the class's totals per period, newest first.
// students: each child's totals for one period (`key`, default the current one).
router.get('/class/:classId/stats', async (req, res) => {
  try {
    const tz = parseTz(req.query.tz);
    const data = await loadClass(req, res, tz);
    if (!data) return;
    const { period, error } = readPeriod(req);
    if (error) return res.status(400).json({ message: error });
    const today = dayKey(new Date(), tz);

    const { keys } = bucketsEndingAt(today, period);
    const key = keys.includes(req.query.key) ? req.query.key : bucketOf(today, period);
    const { assignments, kids } = data;

    const students = kids.map((k) => {
      const row = statsRows({ assignments, kids: [k], period, today, tz }).find((r) => r.key === key);
      return {
        child: publicUser(k.child),
        ...(row || {
          key, assigned: 0, done: 0, pending: 0, completion: null,
          gamesPlayed: 0, avgGamePercent: null, speechAttempts: 0, avgSpeechScore: null,
        }),
      };
    });

    res.json({
      period,
      key,
      rows: statsRows({ assignments, kids, period, today, tz }),
      students,
    });
  } catch (err) {
    console.error('Class stats error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
