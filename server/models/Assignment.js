const mongoose = require('mongoose');
const { ACTIVITY_KEYS } = require('../lib/activities');

// An exercise a teacher/therapist assigns to a whole class.
// Game assignments are done when the child finishes the game once;
// speech assignments are done after `targetCount` words are practiced.
const assignmentSchema = new mongoose.Schema(
  {
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', required: true },
    activity: { type: String, enum: ACTIVITY_KEYS, required: true },
    level: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
    title: { type: String, required: true, trim: true },
    instructions: { type: String, trim: true, default: '' },
    targetCount: { type: Number, min: 1, max: 50, default: 5 },
    dueDate: { type: Date, default: null },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

assignmentSchema.index({ classId: 1, createdAt: -1 });

module.exports = mongoose.model('Assignment', assignmentSchema);
