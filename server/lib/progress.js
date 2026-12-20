const { ACTIVITIES } = require('./activities');

// Report maths. A "day" is a 'YYYY-MM-DD' string in the viewer's local time:
// the client sends its timezone offset (minutes, as Date#getTimezoneOffset gives it)
// and every timestamp is converted with it.

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const PERIODS = ['day', 'week', 'month', 'year'];
// How many rows each stats table shows (newest first).
const PERIOD_ROWS = { day: 14, week: 12, month: 12, year: 5 };

const activityKind = (key) => ACTIVITIES.find((a) => a.key === key)?.kind || 'game';

function parseTz(value) {
  const n = Number(value);
  return Number.isFinite(n) && Math.abs(n) <= 14 * 60 ? n : 0;
}

const dayKey = (date, tz) => new Date(new Date(date).getTime() - tz * 60000).toISOString().slice(0, 10);

function addDays(day, n) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const isDay = (s) => typeof s === 'string' && DAY_RE.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`));

// Monday of the day's week
function weekStart(day) {
  const dow = new Date(`${day}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  return addDays(day, -((dow + 6) % 7));
}

function bucketOf(day, period) {
  if (period === 'week') return weekStart(day);
  if (period === 'month') return day.slice(0, 7);
  if (period === 'year') return day.slice(0, 4);
  return day;
}

// The newest `count` bucket keys ending at today, newest first, and the first day they cover.
function bucketsEndingAt(today, period) {
  const count = PERIOD_ROWS[period];
  const keys = [];
  if (period === 'day') {
    for (let i = 0; i < count; i++) keys.push(addDays(today, -i));
    return { keys, from: keys[keys.length - 1] };
  }
  if (period === 'week') {
    const monday = weekStart(today);
    for (let i = 0; i < count; i++) keys.push(addDays(monday, -7 * i));
    return { keys, from: keys[keys.length - 1] };
  }
  if (period === 'month') {
    let y = Number(today.slice(0, 4));
    let m = Number(today.slice(5, 7));
    for (let i = 0; i < count; i++) {
      keys.push(`${y}-${String(m).padStart(2, '0')}`);
      if (--m === 0) { m = 12; y--; }
    }
    return { keys, from: `${keys[keys.length - 1]}-01` };
  }
  const y = Number(today.slice(0, 4));
  for (let i = 0; i < count; i++) keys.push(String(y - i));
  return { keys, from: `${keys[keys.length - 1]}-01-01` };
}

// The days in [from, to] on which the assignment is due.
function occurrenceDays(a, from, to) {
  if (a.repeat !== 'daily') return a.startDate >= from && a.startDate <= to ? [a.startDate] : [];
  const start = a.startDate > from ? a.startDate : from;
  const end = a.endDate && a.endDate < to ? a.endDate : to;
  const days = [];
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(d);
  return days;
}

// Groups one child's tagged results by assignment id, each with its local day.
function indexResults(scores, speech, tz) {
  const byAssignment = new Map();
  const add = (item, kind) => {
    if (!item.assignmentId) return;
    const id = String(item.assignmentId);
    if (!byAssignment.has(id)) byAssignment.set(id, []);
    byAssignment.get(id).push({ kind, item, day: dayKey(item.date, tz) });
  };
  scores.forEach((s) => add(s, 'game'));
  speech.forEach((s) => add(s, 'speech'));
  return byAssignment;
}

// Status of one assignment for one day.
// A daily task only counts results from that day; a one-day task counts results from
// any day, so finishing it late still marks it done.
function occurrenceStatus(a, day, index) {
  const all = index.get(String(a._id)) || [];
  const entries = a.repeat === 'daily' ? all.filter((e) => e.day === day) : all;

  if (activityKind(a.activity) === 'speech') {
    const attempts = entries.filter((e) => e.kind === 'speech').map((e) => e.item);
    const count = attempts.length;
    if (!count) return { status: 'not-started', result: null };
    const avgScore = Math.round(attempts.reduce((t, s) => t + s.score, 0) / count);
    return {
      status: count >= a.targetCount ? 'completed' : 'in-progress',
      result: { attempts: count, target: a.targetCount, avgScore },
    };
  }

  const plays = entries.filter((e) => e.kind === 'game').map((e) => e.item);
  if (!plays.length) return { status: 'not-started', result: null };
  const best = plays.reduce((b, s) => (s.score / s.maxScore > b.score / b.maxScore ? s : b));
  return {
    status: 'completed',
    result: {
      attempts: plays.length,
      score: best.score,
      maxScore: best.maxScore,
      percent: Math.round((best.score / best.maxScore) * 100),
    },
  };
}

const avg = (nums) => (nums.length ? Math.round(nums.reduce((t, n) => t + n, 0) / nums.length) : null);
const gamePercent = (s) => (s.score / s.maxScore) * 100;

function assignmentSummary(a) {
  const o = typeof a.toObject === 'function' ? a.toObject() : a;
  return {
    _id: String(o._id),
    classId: String(o.classId),
    activity: o.activity,
    level: o.level,
    title: o.title,
    instructions: o.instructions,
    targetCount: o.targetCount,
    repeat: o.repeat,
    startDate: o.startDate,
    endDate: o.endDate,
    assignedBy: o.assignedBy && o.assignedBy.name
      ? { _id: String(o.assignedBy._id), name: o.assignedBy.name, role: o.assignedBy.role }
      : null,
  };
}

// One child's report for one day: the tasks due that day with their status,
// and what the child played that day.
// On today's report, one-day tasks from earlier days that are still not done are
// listed too, marked late.
// `since` (a day, optional): tasks due before the child joined the class don't count.
function dayReport({ assignments, scores, speech, day, today, tz, since = null }) {
  const index = indexResults(scores, speech, tz);
  const tasks = [];
  for (const a of assignments) {
    if (since && day < since) break;
    if (occurrenceDays(a, day, day).length) {
      tasks.push({ assignment: assignmentSummary(a), day, late: false, ...occurrenceStatus(a, day, index) });
    } else if (day === today && a.repeat !== 'daily' && a.startDate < today && !(since && a.startDate < since)) {
      const st = occurrenceStatus(a, a.startDate, index);
      if (st.status !== 'completed') tasks.push({ assignment: assignmentSummary(a), day: a.startDate, late: true, ...st });
    }
  }
  // Not finished first, then by title
  tasks.sort((x, y) =>
    (x.status === 'completed') - (y.status === 'completed') || x.assignment.title.localeCompare(y.assignment.title)
  );

  const daysScores = scores.filter((s) => dayKey(s.date, tz) === day);
  const daysSpeech = speech.filter((s) => dayKey(s.date, tz) === day);
  const done = tasks.filter((t) => t.status === 'completed').length;
  return {
    date: day,
    tasks,
    total: tasks.length,
    done,
    pending: tasks.length - done,
    gamesPlayed: daysScores.length,
    avgGamePercent: avg(daysScores.map(gamePercent)),
    speechAttempts: daysSpeech.length,
    avgSpeechScore: avg(daysSpeech.map((s) => s.score)),
  };
}

// Stats table rows for one or more children of the same class, newest first.
// `kids` is [{ scores, speech, since? }]. Counts add up over the kids; averages are over every result.
// Each kid's tasks count from their `since` day (when they joined the class).
function statsRows({ assignments, kids, period, today, tz }) {
  const { keys, from } = bucketsEndingAt(today, period);
  const acc = Object.fromEntries(
    keys.map((k) => [k, { assigned: 0, done: 0, games: [], speech: [] }])
  );

  for (const { scores, speech, since } of kids) {
    const index = indexResults(scores, speech, tz);
    const start = since && since > from ? since : from;
    for (const a of assignments) {
      for (const day of occurrenceDays(a, start, today)) {
        const row = acc[bucketOf(day, period)];
        if (!row) continue;
        row.assigned++;
        if (occurrenceStatus(a, day, index).status === 'completed') row.done++;
      }
    }
    for (const s of scores) {
      const day = dayKey(s.date, tz);
      if (day >= from && day <= today) acc[bucketOf(day, period)]?.games.push(gamePercent(s));
    }
    for (const s of speech) {
      const day = dayKey(s.date, tz);
      if (day >= from && day <= today) acc[bucketOf(day, period)]?.speech.push(s.score);
    }
  }

  const rows = keys.map((key) => {
    const r = acc[key];
    return {
      key,
      assigned: r.assigned,
      done: r.done,
      pending: r.assigned - r.done,
      completion: r.assigned ? Math.round((r.done / r.assigned) * 100) : null,
      gamesPlayed: r.games.length,
      avgGamePercent: avg(r.games),
      speechAttempts: r.speech.length,
      avgSpeechScore: avg(r.speech),
    };
  });

  // Drop the oldest rows that have nothing in them, keeping at least one.
  const empty = (r) => !r.assigned && !r.gamesPlayed && !r.speechAttempts;
  while (rows.length > 1 && empty(rows[rows.length - 1])) rows.pop();
  return rows;
}

// The day a child joined their class, on the viewer's calendar (null = no limit).
const sinceOf = (child, tz) => (child && child.enrolledAt ? dayKey(child.enrolledAt, tz) : null);

module.exports = {
  sinceOf,
  activityKind,
  parseTz,
  dayKey,
  addDays,
  isDay,
  bucketOf,
  bucketsEndingAt,
  PERIODS,
  occurrenceDays,
  indexResults,
  occurrenceStatus,
  assignmentSummary,
  dayReport,
  statsRows,
};
