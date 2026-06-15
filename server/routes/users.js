import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { verifyToken } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const usersFile = path.join(__dirname, '..', 'data', 'users.json');

const router = Router();

function readUsers() {
  const raw = fs.readFileSync(usersFile, 'utf-8');
  return JSON.parse(raw);
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf-8');
}

function sanitizeUser(user) {
  const { password, ...safe } = user;
  return safe;
}

// GET /api/users — List all users (teachers see only their students)
router.get('/', verifyToken, (req, res) => {
  try {
    const users = readUsers();

    let filtered;
    if (req.user.role === 'teacher') {
      filtered = users.filter((u) => u.teacherId === req.user.id);
    } else {
      filtered = users;
    }

    res.json(filtered.map(sanitizeUser));
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error while fetching users.' });
  }
});

// GET /api/users/:id — Get single user by ID
router.get('/:id', verifyToken, (req, res) => {
  try {
    const users = readUsers();
    const user = users.find((u) => u.id === req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(sanitizeUser(user));
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Internal server error while fetching user.' });
  }
});

// PUT /api/users/:id — Update user fields
router.put('/:id', verifyToken, (req, res) => {
  try {
    const users = readUsers();
    const index = users.findIndex((u) => u.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'User not found.' });
    }

    // Only allow updating safe fields
    const allowedFields = ['name', 'avatarId', 'village', 'district', 'state', 'class', 'teacherId'];
    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    users[index] = { ...users[index], ...updates };
    writeUsers(users);

    res.json(sanitizeUser(users[index]));
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error while updating user.' });
  }
});

export default router;
