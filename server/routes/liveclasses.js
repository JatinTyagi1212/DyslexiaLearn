import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const liveclassesFile = path.join(__dirname, '..', 'data', 'liveclasses.json');
const usersFile = path.join(__dirname, '..', 'data', 'users.json');

const router = Router();

function readLiveClasses() {
  const raw = fs.readFileSync(liveclassesFile, 'utf-8');
  return JSON.parse(raw);
}

function writeLiveClasses(classes) {
  fs.writeFileSync(liveclassesFile, JSON.stringify(classes, null, 2), 'utf-8');
}

function readUsers() {
  const raw = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(raw);
}

// GET /api/liveclasses — List live classes for the authenticated user
router.get('/', verifyToken, (req, res) => {
  try {
    const classes = readLiveClasses();

    let filtered;
    if (req.user.role === 'teacher') {
      // Teachers see only their own classes
      filtered = classes.filter((c) => c.teacherId === req.user.id);
    } else {
      // Students see classes they are enrolled in
      filtered = classes.filter((c) => c.studentIds.includes(req.user.id));
    }

    res.json(filtered);
  } catch (error) {
    console.error('Get live classes error:', error);
    res.status(500).json({ error: 'Internal server error while fetching live classes.' });
  }
});

// POST /api/liveclasses — Create a new live class (teachers only)
router.post('/', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can create live classes.' });
    }

    const { title, scheduledAt, studentIds } = req.body;

    if (!title || !scheduledAt) {
      return res.status(400).json({ error: 'Title and scheduledAt are required.' });
    }

    // Look up the teacher's name
    const users = readUsers();
    const teacher = users.find((u) => u.id === req.user.id);

    const newClass = {
      id: uuidv4(),
      title,
      teacherId: req.user.id,
      teacherName: teacher ? teacher.name : req.user.name,
      scheduledAt,
      status: 'scheduled',
      studentIds: studentIds || []
    };

    const classes = readLiveClasses();
    classes.push(newClass);
    writeLiveClasses(classes);

    res.status(201).json(newClass);
  } catch (error) {
    console.error('Create live class error:', error);
    res.status(500).json({ error: 'Internal server error while creating live class.' });
  }
});

// PUT /api/liveclasses/:id — Update a live class (teachers only)
router.put('/:id', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can update live classes.' });
    }

    const classes = readLiveClasses();
    const index = classes.findIndex((c) => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Live class not found.' });
    }

    if (classes[index].teacherId !== req.user.id) {
      return res.status(403).json({ error: 'You can only update your own live classes.' });
    }

    const allowedFields = ['title', 'scheduledAt', 'status', 'studentIds'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    classes[index] = { ...classes[index], ...updates };
    writeLiveClasses(classes);

    res.json(classes[index]);
  } catch (error) {
    console.error('Update live class error:', error);
    res.status(500).json({ error: 'Internal server error while updating live class.' });
  }
});

// PUT /api/liveclasses/:id/status — Quick status toggle (teachers only)
router.put('/:id/status', verifyToken, (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can update class status.' });
    }

    const { status } = req.body;

    if (!status || !['scheduled', 'live', 'ended'].includes(status)) {
      return res.status(400).json({ error: 'Status must be one of: scheduled, live, ended.' });
    }

    const classes = readLiveClasses();
    const index = classes.findIndex((c) => c.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Live class not found.' });
    }

    if (classes[index].teacherId !== req.user.id) {
      return res.status(403).json({ error: 'You can only update your own live classes.' });
    }

    classes[index].status = status;
    writeLiveClasses(classes);

    res.json(classes[index]);
  } catch (error) {
    console.error('Update class status error:', error);
    res.status(500).json({ error: 'Internal server error while updating class status.' });
  }
});

export default router;
