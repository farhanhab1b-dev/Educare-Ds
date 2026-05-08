const mongoose = require('mongoose');

const speechAttemptSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    childId: { type: String, required: true },
    word: { type: String, required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SpeechAttempt', speechAttemptSchema);
