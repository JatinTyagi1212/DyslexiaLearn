import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const usersFile = path.join(__dirname, '..', 'data', 'users.json');

const router = Router();

function readUsers() {
  const raw = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(raw);
}

// GET /api/leaderboard — Build leaderboard from users, filtered by geographic level
// Query params: level ('village'|'district'|'state'), value (name), class (optional number)
router.get('/', (req, res) => {
  try {
    const { level, value, class: classFilter } = req.query;

    const users = readUsers();

    // Only include students in the leaderboard
    let students = users.filter((u) => u.role === 'student');

    // Filter by geographic level if provided
    if (level && value) {
      switch (level.toLowerCase()) {
        case 'village':
          students = students.filter(
            (s) => s.village.toLowerCase() === value.toLowerCase()
          );
          break;
        case 'district':
          students = students.filter(
            (s) => s.district.toLowerCase() === value.toLowerCase()
          );
          break;
        case 'state':
          students = students.filter(
            (s) => s.state.toLowerCase() === value.toLowerCase()
          );
          break;
        default:
          break;
      }
    }

    // Filter by class if provided
    if (classFilter) {
      const classNum = parseInt(classFilter, 10);
      if (!isNaN(classNum)) {
        students = students.filter((s) => s.class === classNum);
      }
    }

    // Sort by totalPoints descending
    students.sort((a, b) => b.totalPoints - a.totalPoints);

    // Build leaderboard entries with rank
    const leaderboard = students.map((s, index) => ({
      rank: index + 1,
      userId: s.id,
      name: s.name,
      avatarId: s.avatarId,
      class: s.class,
      totalPoints: s.totalPoints,
      badges: s.badges,
      village: s.village,
      district: s.district,
      state: s.state
    }));

    res.json(leaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Internal server error while fetching leaderboard.' });
  }
});

export default router;
