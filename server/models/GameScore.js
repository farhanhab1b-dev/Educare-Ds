const mongoose = require('mongoose');

const gameScoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // who recorded it
    childId: { type: String, required: true, index: true }, // child User _id (string)
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', default: null, index: true },
    gameType: { type: String, required: true },
    score: { type: Number, required: true },
    maxScore: { type: Number, required: true },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('GameScore', gameScoreSchema);
