const mongoose = require('mongoose');
const { ACTIVITY_KEYS } = require('../lib/activities');

const DAY = /^\d{4}-\d{2}-\d{2}$/;

// A task a teacher/therapist assigns to a whole class; every child in the class gets it.
// Days are calendar dates ('YYYY-MM-DD') in the school's local time.
//   repeat 'once'  -> the task is for startDate only
//   repeat 'daily' -> the task comes back every day from startDate to endDate
//                     (endDate null = until the task is removed)
// A game task is done for a day when the child finishes the game that day;
// a speech task when the child practices `targetCount` words.
const assignmentSchema = new mongoose.Schema(
  {
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    activity: { type: String, enum: ACTIVITY_KEYS, required: true },
    level: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true, default: '' },
    targetCount: { type: Number, min: 1, max: 50, default: 5 },
    repeat: { type: String, enum: ['once', 'daily'], default: 'once' },
    startDate: { type: String, required: true, match: DAY },
    endDate: { type: String, default: null, match: DAY },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

assignmentSchema.index({ classId: 1, startDate: -1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
