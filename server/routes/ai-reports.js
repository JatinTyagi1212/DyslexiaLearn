import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyToken } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const usersFile = path.join(__dirname, '..', 'data', 'users.json');
const scoresFile = path.join(__dirname, '..', 'data', 'scores.json');

const router = Router();

function readUsers() {
  return JSON.parse(fs.readFileSync(usersFile, 'utf-8'));
}

function readScores() {
  return JSON.parse(fs.readFileSync(scoresFile, 'utf-8'));
}

// GET /api/ai-reports/:studentId
router.get('/:studentId', verifyToken, (req, res) => {
  try {
    const { studentId } = req.params;
    const users = readUsers();
    const student = users.find(u => u.id === studentId);
    
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    // Authorization: only parent of this student or teacher can view
    if (req.user.role === 'parent') {
      const parent = users.find(u => u.id === req.user.id);
      if (!parent || !parent.childIds || !parent.childIds.includes(studentId)) {
        return res.status(403).json({ error: 'You can only view reports for your own children.' });
      }
    } else if (req.user.role === 'teacher') {
      if (student.teacherId !== req.user.id) {
        return res.status(403).json({ error: 'You can only view reports for your assigned students.' });
      }
    } else if (req.user.role !== 'student' || req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const scores = readScores();
    const studentScores = scores
      .filter(s => s.userId === studentId)
      .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));

    // Baseline: first 3 scores
    const baseline = studentScores.slice(0, 3);
    // Current: last 30 days
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const current = studentScores.filter(s => new Date(s.completedAt) >= thirtyDaysAgo);

    const baselineAvgAccuracy = baseline.length > 0
      ? Math.round(baseline.reduce((sum, s) => sum + s.accuracy, 0) / baseline.length)
      : 0;
    const currentAvgAccuracy = current.length > 0
      ? Math.round(current.reduce((sum, s) => sum + s.accuracy, 0) / current.length)
      : 0;
    const baselineAvgPoints = baseline.length > 0
      ? Math.round(baseline.reduce((sum, s) => sum + s.points, 0) / baseline.length)
      : 0;
    const currentAvgPoints = current.length > 0
      ? Math.round(current.reduce((sum, s) => sum + s.points, 0) / current.length)
      : 0;

    const accuracyChange = currentAvgAccuracy - baselineAvgAccuracy;
    const pointsChange = currentAvgPoints - baselineAvgPoints;

    // Find weak areas by game type
    const gameStats = {};
    studentScores.forEach(s => {
      if (!gameStats[s.gameTitle]) {
        gameStats[s.gameTitle] = { total: 0, totalAccuracy: 0 };
      }
      gameStats[s.gameTitle].total++;
      gameStats[s.gameTitle].totalAccuracy += s.accuracy;
    });

    const weakAreas = Object.entries(gameStats)
      .map(([game, stats]) => ({ game, avgAccuracy: Math.round(stats.totalAccuracy / stats.total) }))
      .filter(g => g.avgAccuracy < 70)
      .sort((a, b) => a.avgAccuracy - b.avgAccuracy);

    // Generate mock report (replace with LLM call later)
    const growthDirection = accuracyChange >= 0 ? 'improvement' : 'decline';
    const growthEmoji = accuracyChange >= 0 ? '📈' : '📉';

    const paragraph1 = `${growthEmoji} Overall Growth: ${student.name} has shown ${accuracyChange >= 5 ? 'excellent' : accuracyChange >= 0 ? 'steady' : 'some'} ${growthDirection} over the past month. Their average accuracy has moved from ${baselineAvgAccuracy}% (baseline) to ${currentAvgAccuracy}% (current), a change of ${accuracyChange >= 0 ? '+' : ''}${accuracyChange} percentage points. They have completed ${current.length} learning activities in the last 30 days and earned a total of ${student.totalPoints} points overall. ${accuracyChange >= 5 ? 'This is wonderful progress — keep it up!' : accuracyChange >= 0 ? 'Consistent effort is building a strong foundation.' : 'With a little more practice, they will get back on track.'}`;

    const weakAreasList = weakAreas.length > 0
      ? weakAreas.map(w => `${w.game} (${w.avgAccuracy}% avg accuracy)`).join(', ')
      : 'no specific weak areas identified';
    const paragraph2 = `🎯 Areas to Focus: Based on gameplay data, ${student.name}'s areas that could use extra attention are: ${weakAreasList}. ${weakAreas.length > 0 ? 'These activities show lower accuracy compared to others, suggesting the underlying skills (such as letter-sound association, visual tracking, or spelling patterns) may benefit from additional practice.' : 'All game areas show healthy accuracy levels, indicating well-rounded skill development.'} Common dyslexia-related patterns to watch for include B/D letter reversal and difficulty with phonics blending.`;

    const paragraph3 = `🏠 Home Recommendations: Here are some actionable steps for home practice: (1) Spend 10-15 minutes daily on the platform, focusing on ${weakAreas.length > 0 ? weakAreas[0].game : 'any game module'} for targeted improvement. (2) Read aloud together for 10 minutes before bedtime using books with large, well-spaced text. (3) Play word games like "I Spy" with letter sounds to reinforce phonics skills in everyday life. (4) Celebrate effort, not just results — praise ${student.name} for trying hard, not just for getting answers right. Remember, consistency is more important than intensity for dyslexic learners.`;

    const report = {
      studentId: student.id,
      studentName: student.name,
      generatedAt: new Date().toISOString(),
      baseline: {
        gamesPlayed: baseline.length,
        avgAccuracy: baselineAvgAccuracy,
        avgPoints: baselineAvgPoints
      },
      current: {
        gamesPlayed: current.length,
        avgAccuracy: currentAvgAccuracy,
        avgPoints: currentAvgPoints
      },
      accuracyChange,
      pointsChange,
      weakAreas,
      report: {
        overallGrowth: paragraph1,
        areasToFocus: paragraph2,
        homeRecommendations: paragraph3
      }
    };

    res.json(report);
  } catch (error) {
    console.error('AI report error:', error);
    res.status(500).json({ error: 'Internal server error while generating report.' });
  }
});

export default router;
