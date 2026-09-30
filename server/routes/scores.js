import { Router }      from 'express';
import { verifyToken } from '../middleware/auth.js';
import Score            from '../models/Score.js';
import User             from '../models/User.js';

const router = Router();

// POST /api/scores — save a game result + increment user totalPoints
router.post('/', verifyToken, async (req, res) => {
  try {
    const { gameId, gameTitle, points, accuracy } = req.body;
    if (!gameId || !gameTitle || points === undefined || accuracy === undefined)
      return res.status(400).json({ error: 'gameId, gameTitle, points and accuracy are required.' });

    const newScore = await Score.create({
      userId:    req.user.id,    // uid from JWT
      gameId,
      gameTitle,
      points:    Number(points),
      accuracy:  Number(accuracy),
      completedAt: new Date(),
    });

    // Increment totalPoints on the user document
    await User.findOneAndUpdate(
      { uid: req.user.id },
      { $inc: { totalPoints: Number(points) } }
    );

    res.status(201).json(newScore);
  } catch (err) {
    console.error('Create score error:', err);
    res.status(500).json({ error: 'Internal server error while creating score.' });
  }
});

// GET /api/scores/user/:userId — all scores for a student, newest first
router.get('/user/:userId', verifyToken, async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.params.userId }).sort({ completedAt: -1 });
    res.json(scores);
  } catch (err) {
    console.error('Get user scores error:', err);
    res.status(500).json({ error: 'Internal server error while fetching scores.' });
  }
});

// GET /api/scores/stats/:userId — aggregated stats
router.get('/stats/:userId', verifyToken, async (req, res) => {
  try {
    const scores = await Score.find({ userId: req.params.userId }).sort({ completedAt: -1 });

    const totalGamesPlayed = scores.length;
    const totalPoints = scores.reduce((sum, s) => sum + s.points, 0);
    const avgAccuracy = totalGamesPlayed > 0
      ? Math.round(scores.reduce((sum, s) => sum + s.accuracy, 0) / totalGamesPlayed)
      : 0;
    const recentScores = scores.slice(0, 5);

    res.json({ totalGamesPlayed, totalPoints, avgAccuracy, recentScores });
  } catch (err) {
    console.error('Get stats error:', err);
    res.status(500).json({ error: 'Internal server error while fetching stats.' });
  }
});

export default router;
