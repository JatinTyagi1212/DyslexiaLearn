import { Router }      from 'express';
import { verifyToken } from '../middleware/auth.js';
import User             from '../models/User.js';

const router = Router();

// GET /api/users — teachers see their own students; others see all
router.get('/', verifyToken, async (req, res) => {
  try {
    const filter = req.user.role === 'teacher'
      ? { teacherId: req.user.id }   // req.user.id = uid
      : {};
    const users = await User.find(filter);
    res.json(users.map(u => u.toJSON()));
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Internal server error while fetching users.' });
  }
});

// GET /api/users/:id — single user by uid
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const user = await User.findOne({ uid: req.params.id });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user.toJSON());
  } catch (err) {
    console.error('Get user error:', err);
    res.status(500).json({ error: 'Internal server error while fetching user.' });
  }
});

// PUT /api/users/:id — update allowed fields
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const allowed = ['name', 'avatarId', 'village', 'district', 'state', 'class', 'teacherId'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const user = await User.findOneAndUpdate(
      { uid: req.params.id },
      { $set: updates },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user.toJSON());
  } catch (err) {
    console.error('Update user error:', err);
    res.status(500).json({ error: 'Internal server error while updating user.' });
  }
});

export default router;
