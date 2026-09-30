import express from 'express';
import Telemetry from '../models/Telemetry.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { studentId, gameModule, errorPattern = [], timeToCompletion } = req.body;

    // Basic AI Trigger: Intervention required if more than 3 errors
    const aiInterventionRequired = errorPattern.length > 3;

    const newTelemetry = new Telemetry({
      studentId,
      gameModule,
      errorPattern,
      timeToCompletion,
      aiInterventionRequired
    });

    await newTelemetry.save();

    return res.status(201).json(newTelemetry);
  } catch (error) {
    console.error('Error saving telemetry:', error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

export default router;
