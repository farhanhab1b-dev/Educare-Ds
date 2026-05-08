const mongoose = require('mongoose');

const gameProgressSchema = new mongoose.Schema(
  {
    childId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    gameType: {
      type: String,
      required: true,
      enum: [
        'alphabet',
        'numbers',
        'colors',
        'shapes',
        'objects',
        'family',
        'boy-girl',
        'clothes',
        'transport',
        'memory',
        'speech',
      ],
    },
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    maxScore: {
      type: Number,
      default: 100,
      min: 1,
    },
    percentage: {
      type: String, // Stored as string "85.50"
      required: true,
    },
    timeSpent: {
      type: Number, // In seconds
      default: 0,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    sessionId: {
      type: String, // To group multiple games in one session
      optional: true,
    },
    deviceInfo: {
      userAgent: String,
      platform: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Indexing for performance
gameProgressSchema.index({ childId: 1, createdAt: -1 });
gameProgressSchema.index({ gameType: 1, createdAt: -1 });
gameProgressSchema.index({ childId: 1, gameType: 1 });

module.exports = mongoose.model('GameProgress', gameProgressSchema);
