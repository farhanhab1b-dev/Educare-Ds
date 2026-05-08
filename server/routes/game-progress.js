const express = require('express');
const router = express.Router();
const GameProgress = require('../models/GameProgress');
const authMiddleware = require('../middleware/auth');

/**
 * POST /api/game-progress/batch
 * Save multiple game progress records
 */
router.post('/batch', authMiddleware, async (req, res) => {
  try {
    const { records } = req.body;

    if (!Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        message: 'Records must be an array',
      });
    }

    const savedRecords = await GameProgress.insertMany(
      records.map((r) => ({
        ...r,
        percentage: ((r.score / (r.maxScore || 100)) * 100).toFixed(2),
        createdAt: new Date(),
      }))
    );

    res.json({
      success: true,
      message: `${savedRecords.length} records saved`,
      data: savedRecords,
    });
  } catch (error) {
    console.error('Error saving batch progress:', error);
    res.status(500).json({ success: false, message: 'Failed to save batch progress' });
  }
});

/**
 * POST /api/game-progress
 * Save game progress for a child
 */
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { childId, gameType, score, maxScore, timeSpent, difficulty } = req.body;

    if (!childId || !gameType || score === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: childId, gameType, score',
      });
    }

    const gameProgress = new GameProgress({
      childId,
      gameType,
      score,
      maxScore: maxScore || 100,
      percentage: ((score / (maxScore || 100)) * 100).toFixed(2),
      timeSpent: timeSpent || 0,
      difficulty: difficulty || 'medium',
      createdAt: new Date(),
    });

    await gameProgress.save();

    res.json({
      success: true,
      message: 'Game progress saved',
      data: gameProgress,
    });
  } catch (error) {
    console.error('Error saving game progress:', error);
    res.status(500).json({ success: false, message: 'Failed to save progress' });
  }
});

/**
 * GET /api/game-progress/:childId/stats
 * Get aggregated statistics for a child
 */
router.get('/:childId/stats', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.params;
    const { gameType, period = 'all' } = req.query;

    let query = { childId };
    
    // Filter by game type if provided
    if (gameType) {
      query.gameType = gameType;
    }

    // Filter by period if provided
    if (period !== 'all') {
      const daysAgo = period === 'week' ? 7 : period === 'month' ? 30 : 1;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);
      query.createdAt = { $gte: startDate };
    }

    const progress = await GameProgress.find(query);

    // Calculate statistics
    const stats = {
      totalGamesPlayed: progress.length,
      averageScore: progress.length ? (progress.reduce((sum, p) => sum + p.score, 0) / progress.length) : 0,
      highestScore: progress.length ? Math.max(...progress.map(p => p.score)) : 0,
      gamesByType: {},
      progressByDate: {},
    };

    // Group by game type
    progress.forEach((p) => {
      if (!stats.gamesByType[p.gameType]) {
        stats.gamesByType[p.gameType] = { count: 0, totalScore: 0, avgScore: 0 };
      }
      stats.gamesByType[p.gameType].count += 1;
      stats.gamesByType[p.gameType].totalScore += p.score;
    });

    // Calculate average per game type
    Object.keys(stats.gamesByType).forEach((gameType) => {
      stats.gamesByType[gameType].avgScore = Math.round(
        (stats.gamesByType[gameType].totalScore / stats.gamesByType[gameType].count) * 100
      ) / 100;
    });

    // Group by date
    progress.forEach((p) => {
      const date = new Date(p.createdAt).toISOString().split('T')[0];
      if (!stats.progressByDate[date]) {
        stats.progressByDate[date] = { totalScore: 0, count: 0, avgScore: 0 };
      }
      stats.progressByDate[date].totalScore += p.score;
      stats.progressByDate[date].count += 1;
    });

    // Calculate daily averages
    Object.keys(stats.progressByDate).forEach((date) => {
      stats.progressByDate[date].avgScore = Math.round(
        (stats.progressByDate[date].totalScore / stats.progressByDate[date].count) * 100
      ) / 100;
    });

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Error calculating stats:', error);
    res.status(500).json({ success: false, message: 'Failed to calculate stats' });
  }
});

/**
 * GET /api/game-progress/:childId/badges
 * Get earned badges for a child
 */
router.get('/:childId/badges', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.params;
    const progress = await GameProgress.find({ childId });

    const badges = [];

    // Badge: First Game
    if (progress.length >= 1) {
      badges.push({ id: 'first_game', name: 'First Steps', emoji: '🌱', unlocked: true });
    }

    // Badge: 10 Games
    if (progress.length >= 10) {
      badges.push({ id: 'ten_games', name: 'Learning Enthusiast', emoji: '🎓', unlocked: true });
    }

    // Badge: Perfect Score
    if (progress.some((p) => p.percentage === '100')) {
      badges.push({ id: 'perfect_score', name: 'Perfect Match', emoji: '💯', unlocked: true });
    }

    // Badge: High Accuracy (>80% average)
    const avgScore = progress.reduce((sum, p) => sum + parseFloat(p.percentage), 0) / progress.length;
    if (avgScore >= 80) {
      badges.push({ id: 'high_accuracy', name: 'Accuracy Master', emoji: '🎯', unlocked: true });
    }

    // Badge: Consistency (played 7+ days)
    const uniqueDays = new Set(progress.map((p) => new Date(p.createdAt).toISOString().split('T')[0])).size;
    if (uniqueDays >= 7) {
      badges.push({ id: 'consistency', name: 'Consistent Learner', emoji: '📅', unlocked: true });
    }

    res.json({
      success: true,
      data: badges,
    });
  } catch (error) {
    console.error('Error fetching badges:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch badges' });
  }
});

/**
 * GET /api/game-progress/:childId
 * Fetch all game progress for a child
 */
router.get('/:childId', authMiddleware, async (req, res) => {
  try {
    const { childId } = req.params;
    const progress = await GameProgress.find({ childId }).sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error('Error fetching game progress:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch progress' });
  }
});

module.exports = router;
