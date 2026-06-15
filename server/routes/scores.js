import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const scoresFile = path.join(__dirname, '..', 'data', 'scores.json');
const usersFile = path.join(__dirname, '..', 'data', 'users.json');

const router = Router();

function readScores() {
  const raw = fs.readFileSync(scoresFile, 'utf-8');
  return JSON.parse(raw);
}

function writeScores(scores) {
  fs.writeFileSync(scoresFile, JSON.stringify(scores, null, 2), 'utf-8');
}

function readUsers() {
  const raw = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(raw);
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf-8');
}

// POST /api/scores — Create new score entry and update user's totalPoints
router.post('/', verifyToken, (req, res) => {
  try {
    const { gameId, gameTitle, points, accuracy } = req.body;

    if (!gameId || !gameTitle || points === undefined || accuracy === undefined) {
      return res.status(400).json({ error: 'gameId, gameTitle, points, and accuracy are required.' });
    }

    const newScore = {
      id: uuidv4(),
      userId: req.user.id,
      gameId,
      gameTitle,
      points: Number(points),
      accuracy: Number(accuracy),
      completedAt: new Date().toISOString()
    };

    const scores = readScores();
    scores.push(newScore);
    writeScores(scores);

    // Update user's totalPoints
    const users = readUsers();
    const userIndex = users.findIndex((u) => u.id === req.user.id);
    if (userIndex !== -1) {
      users[userIndex].totalPoints = (users[userIndex].totalPoints || 0) + Number(points);
      writeUsers(users);
    }

    res.status(201).json(newScore);
  } catch (error) {
    console.error('Create score error:', error);
    res.status(500).json({ error: 'Internal server error while creating score.' });
  }
});

// GET /api/scores/user/:userId — Get all scores for a user, sorted by date desc
router.get('/user/:userId', verifyToken, (req, res) => {
  try {
    const scores = readScores();
    const userScores = scores
      .filter((s) => s.userId === req.params.userId)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    res.json(userScores);
  } catch (error) {
    console.error('Get user scores error:', error);
    res.status(500).json({ error: 'Internal server error while fetching scores.' });
  }
});

// GET /api/scores/stats/:userId — Aggregated stats for a user
router.get('/stats/:userId', verifyToken, (req, res) => {
  try {
    const scores = readScores();
    const userScores = scores
      .filter((s) => s.userId === req.params.userId)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    const totalGamesPlayed = userScores.length;
    const totalPoints = userScores.reduce((sum, s) => sum + s.points, 0);
    const avgAccuracy =
      totalGamesPlayed > 0
        ? Math.round(
            userScores.reduce((sum, s) => sum + s.accuracy, 0) / totalGamesPlayed
          )
        : 0;
    const recentScores = userScores.slice(0, 5);

    res.json({
      totalGamesPlayed,
      totalPoints,
      avgAccuracy,
      recentScores
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Internal server error while fetching stats.' });
  }
});

export default router;
