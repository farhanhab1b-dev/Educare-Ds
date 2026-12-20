const mongoose = require('mongoose');

const speechAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who recorded it
    childId: { type: String, required: true, index: true }, // child User _id (string)
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', default: null, index: true },
    word: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SpeechAttempt', speechAttemptSchema);
