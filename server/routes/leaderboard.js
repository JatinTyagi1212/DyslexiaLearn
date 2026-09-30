import { Router } from 'express';
import User        from '../models/User.js';

const router = Router();

// GET /api/leaderboard?level=village&value=Rampur&class=3
router.get('/', async (req, res) => {
  try {
    const { level, value, class: classFilter } = req.query;

    const filter = { role: 'student' };

    if (level && value) {
      const field = ['village', 'district', 'state'].includes(level.toLowerCase()) ? level.toLowerCase() : null;
      if (field) filter[field] = { $regex: new RegExp(`^${value}$`, 'i') };
    }

    if (classFilter) {
      const classNum = parseInt(classFilter, 10);
      if (!isNaN(classNum)) filter.class = classNum;
    }

    const students = await User.find(filter).sort({ totalPoints: -1 });

    const leaderboard = students.map((s, index) => ({
      rank:        index + 1,
      userId:      s.uid,
      name:        s.name,
      avatarId:    s.avatarId,
      class:       s.class,
      totalPoints: s.totalPoints,
      badges:      s.badges,
      village:     s.village,
      district:    s.district,
      state:       s.state,
    }));

    res.json(leaderboard);
  } catch (err) {
    console.error('Get leaderboard error:', err);
    res.status(500).json({ error: 'Internal server error while fetching leaderboard.' });
  }
});

export default router;
