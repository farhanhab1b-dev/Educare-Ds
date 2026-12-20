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
  dueDate: string | null;
  assignedBy: { _id: string; name: string; role: string } | null;
  createdAt: string;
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

export interface AssignmentWithStatus extends Assignment {
  status: AssignmentStatus;
  result: AssignmentResult | null;
}

// Where a child goes to do an assignment.
export function assignmentLink(a: Pick<Assignment, '_id' | 'activity' | 'level'>): string {
  if (getActivity(a.activity).kind === 'speech') return `/speech?assignment=${a._id}`;
  return `/games?play=${a.activity}&level=${a.level}&assignment=${a._id}`;
}

export function resultLabel(a: { activity: string; result: AssignmentResult | null }): string {
  if (!a.result) return '—';
  if (getActivity(a.activity).kind === 'speech') {
    const avg = a.result.avgScore != null ? ` · avg ${a.result.avgScore}%` : '';
    return `${a.result.attempts}/${a.result.target} words${avg}`;
  }
  return `${a.result.score}/${a.result.maxScore} (${a.result.percent}%)`;
}

export const STATUS_STYLE: Record<AssignmentStatus, { label: string; className: string }> = {
  completed: { label: '✅ Done', className: 'bg-success/15 text-success' },
  'in-progress': { label: '⏳ Started', className: 'bg-game-yellow/20 text-amber-700' },
  'not-started': { label: '⭕ To do', className: 'bg-muted text-muted-foreground' },
};
