const { ACTIVITIES } = require('./activities');

const activityKind = (key) => ACTIVITIES.find((a) => a.key === key)?.kind || 'game';

// Works out each assignment's status for one child from that child's
// game scores and speech attempts (already filtered to the child).
function assignmentStatuses(assignments, scores, speech) {
  return assignments.map((a) => {
    const id = String(a._id);
    const base = typeof a.toObject === 'function' ? a.toObject() : a;

    if (activityKind(a.activity) === 'speech') {
      const attempts = speech.filter((s) => String(s.assignmentId) === id);
      const count = attempts.length;
      const avg = count ? Math.round(attempts.reduce((t, s) => t + s.score, 0) / count) : null;
      return {
        ...base,
        status: count >= a.targetCount ? 'completed' : count > 0 ? 'in-progress' : 'not-started',
        result: count ? { attempts: count, target: a.targetCount, avgScore: avg } : null,
      };
    }

    const plays = scores.filter((s) => String(s.assignmentId) === id);
    if (!plays.length) return { ...base, status: 'not-started', result: null };
    // Best attempt by percentage
    const best = plays.reduce((b, s) => (s.score / s.maxScore > b.score / b.maxScore ? s : b));
    return {
      ...base,
      status: 'completed',
      result: {
        attempts: plays.length,
        score: best.score,
        maxScore: best.maxScore,
        percent: Math.round((best.score / best.maxScore) * 100),
      },
    };
  });
}

module.exports = { assignmentStatuses, activityKind };
