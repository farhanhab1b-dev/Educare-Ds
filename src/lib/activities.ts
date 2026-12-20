// Activities a teacher/therapist can assign. Keep in sync with server/lib/activities.js.
// Only activities that record a result are listed (the 8 component games in
// src/components/games don't save scores yet, so they can't be assigned).

export type ActivityKind = 'game' | 'speech';
export type Level = 'easy' | 'medium' | 'hard';

export interface Activity {
  key: string;
  title: string;
  emoji: string;
  kind: ActivityKind;
}

export const ACTIVITIES: Activity[] = [
  { key: 'colors', title: 'Color Match', emoji: '🎨', kind: 'game' },
  { key: 'memory', title: 'Memory Match', emoji: '🧠', kind: 'game' },
  { key: 'shapes', title: 'Shape Sorting', emoji: '🔷', kind: 'game' },
  { key: 'numbers', title: 'Count & Pick', emoji: '🔢', kind: 'game' },
  { key: 'point-object', title: 'Point to It!', emoji: '👆', kind: 'game' },
  { key: 'action-pictures', title: 'What Are They Doing?', emoji: '🎬', kind: 'game' },
  { key: 'find-hidden', title: 'Find It!', emoji: '🔍', kind: 'game' },
  { key: 'match-colors', title: 'Match the Color', emoji: '🎨', kind: 'game' },
  { key: 'match-shapes', title: 'Match the Shape', emoji: '🔷', kind: 'game' },
  { key: 'match-objects', title: 'Match the Object', emoji: '🔍', kind: 'game' },
  { key: 'match-numbers', title: 'Match the Number', emoji: '🔢', kind: 'game' },
  { key: 'match-alphabets', title: 'Match the Letter', emoji: '🔤', kind: 'game' },
  { key: 'sort-shapes', title: 'Sort by Shape', emoji: '🗂️', kind: 'game' },
  { key: 'sort-objects', title: 'Sort the Objects', emoji: '📦', kind: 'game' },
  { key: 'sort-colors', title: 'Sort by Color', emoji: '🌈', kind: 'game' },
  { key: 'sort-numbers', title: 'Sort the Numbers', emoji: '🔢', kind: 'game' },
  { key: 'sort-alphabets', title: 'Sort the Letters', emoji: '🔤', kind: 'game' },
  { key: 'speech', title: 'Speech Practice', emoji: '🎤', kind: 'speech' },
];

export const getActivity = (key: string): Activity =>
  ACTIVITIES.find((a) => a.key === key) ?? { key, title: key, emoji: '🎯', kind: 'game' };

export const LEVEL_LABEL: Record<Level, string> = {
  easy: '🌱 Easy',
  medium: '🌿 Medium',
  hard: '🌳 Hard',
};

export interface Assignment {
  _id: string;
  classId: string;
  activity: string;
  level: Level;
  title: string;
  instructions: string;
  targetCount: number;
  /** 'once' = for startDate only; 'daily' = every day from startDate to endDate (null = no end) */
  repeat: 'once' | 'daily';
  startDate: string; // YYYY-MM-DD
  endDate: string | null;
  assignedBy: { _id: string; name: string; role: string } | null;
}

export type AssignmentStatus = 'not-started' | 'in-progress' | 'completed';

export interface AssignmentResult {
  attempts: number;
  // games
  score?: number;
  maxScore?: number;
  percent?: number;
  // speech
  target?: number;
  avgScore?: number | null;
}

/** One task on one day for one child. `late` = a one-day task from an earlier day, still not done. */
export interface DayTask {
  assignment: Assignment;
  day: string;
  late: boolean;
  status: AssignmentStatus;
  result: AssignmentResult | null;
}

// ─── Days ─────────────────────────────────────────────────────────────────────
// Days are 'YYYY-MM-DD' on the viewer's calendar; the server is told our timezone.

export const TZ = new Date().getTimezoneOffset();

export function toDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const todayKey = () => toDayKey(new Date());

export function shiftDay(day: string, n: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return toDayKey(new Date(y, m - 1, d + n));
}

/** "Sat, 20 Dec" (adds the year when it isn't this year) */
export function formatDay(day: string, opts: { weekday?: boolean } = { weekday: true }): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: opts.weekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: y === new Date().getFullYear() ? undefined : 'numeric',
  });
}

export function relativeDay(day: string): string {
  const today = todayKey();
  if (day === today) return 'Today';
  if (day === shiftDay(today, -1)) return 'Yesterday';
  return formatDay(day);
}

/** "Every day from 3 Dec" / "Every day, 3 Dec – 10 Jan" / "Sat, 20 Dec" */
export function scheduleLabel(a: Pick<Assignment, 'repeat' | 'startDate' | 'endDate'>): string {
  if (a.repeat !== 'daily') return relativeDay(a.startDate);
  const from = formatDay(a.startDate, { weekday: false });
  return a.endDate ? `Every day, ${from} – ${formatDay(a.endDate, { weekday: false })}` : `Every day from ${from}`;
}

// Where a child goes to do an assignment.
export function assignmentLink(a: Pick<Assignment, '_id' | 'activity' | 'level'>): string {
  if (getActivity(a.activity).kind === 'speech') return `/speech?assignment=${a._id}`;
  return `/games?play=${a.activity}&level=${a.level}&assignment=${a._id}`;
}

export function resultLabel(activity: string, result: AssignmentResult | null): string {
  if (!result) return '—';
  if (getActivity(activity).kind === 'speech') {
    const avg = result.avgScore != null ? ` · avg ${result.avgScore}%` : '';
    return `${result.attempts}/${result.target} words${avg}`;
  }
  return `${result.score}/${result.maxScore} (${result.percent}%)`;
}

export const STATUS_STYLE: Record<AssignmentStatus, { label: string; className: string }> = {
  completed: { label: '✅ Done', className: 'bg-success/15 text-success' },
  'in-progress': { label: '⏳ Started', className: 'bg-game-yellow/20 text-amber-700' },
  'not-started': { label: '⭕ To do', className: 'bg-muted text-muted-foreground' },
};
