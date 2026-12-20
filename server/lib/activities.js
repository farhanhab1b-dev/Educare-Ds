// Activities a teacher/therapist can assign. Keep in sync with src/lib/activities.ts.
// Only activities that record a result are listed here.
const ACTIVITIES = [
  { key: 'colors', title: 'Color Match', kind: 'game' },
  { key: 'memory', title: 'Memory Match', kind: 'game' },
  { key: 'shapes', title: 'Shape Sorting', kind: 'game' },
  { key: 'numbers', title: 'Count & Pick', kind: 'game' },
  { key: 'point-object', title: 'Point to It!', kind: 'game' },
  { key: 'action-pictures', title: 'What Are They Doing?', kind: 'game' },
  { key: 'find-hidden', title: 'Find It!', kind: 'game' },
  { key: 'match-colors', title: 'Match the Color', kind: 'game' },
  { key: 'match-shapes', title: 'Match the Shape', kind: 'game' },
  { key: 'match-objects', title: 'Match the Object', kind: 'game' },
  { key: 'match-numbers', title: 'Match the Number', kind: 'game' },
  { key: 'match-alphabets', title: 'Match the Letter', kind: 'game' },
  { key: 'sort-shapes', title: 'Sort by Shape', kind: 'game' },
  { key: 'sort-objects', title: 'Sort the Objects', kind: 'game' },
  { key: 'sort-colors', title: 'Sort by Color', kind: 'game' },
  { key: 'sort-numbers', title: 'Sort the Numbers', kind: 'game' },
  { key: 'sort-alphabets', title: 'Sort the Letters', kind: 'game' },
  { key: 'speech', title: 'Speech Practice', kind: 'speech' },
];

const ACTIVITY_KEYS = ACTIVITIES.map((a) => a.key);

module.exports = { ACTIVITIES, ACTIVITY_KEYS };
