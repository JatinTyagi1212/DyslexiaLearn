import { Router } from 'express';
import { verifyToken } from '../middleware/auth.js';
import Telemetry from '../models/Telemetry.js';

const router = Router();

// POST /api/telemetry — log a game session
router.post('/', verifyToken, async (req, res) => {
  try {
    const { gameModule, errorPattern, timeToCompletion, score, accuracy, aiInterventionRequired, interventionNote, classLevel } = req.body;
    const entry = await Telemetry.create({
      studentId: req.user.id,
      studentName: req.user.name,
      gameModule, errorPattern, timeToCompletion,
      score, accuracy, aiInterventionRequired, interventionNote, classLevel,
      sessionDate: new Date(),
    });
    res.status(201).json(entry);
  } catch (err) {
    console.error('Telemetry log error:', err);
    res.status(500).json({ error: 'Failed to log telemetry.' });
  }
});

// GET /api/telemetry — teacher gets all telemetry for their students
router.get('/', verifyToken, async (req, res) => {
  try {
    const { studentId, gameModule, limit = 100 } = req.query;
    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (gameModule) filter.gameModule = gameModule;
    const data = await Telemetry.find(filter).sort({ sessionDate: -1 }).limit(Number(limit));
    res.json(data);
  } catch (err) {
    console.error('Get telemetry error:', err);
    res.status(500).json({ error: 'Failed to fetch telemetry.' });
  }
});

// GET /api/telemetry/alerts — students with aiInterventionRequired: true
router.get('/alerts', verifyToken, async (req, res) => {
  try {
    const alerts = await Telemetry.find({ aiInterventionRequired: true })
      .sort({ sessionDate: -1 })
      .limit(50);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch alerts.' });
  }
});

export default router;
