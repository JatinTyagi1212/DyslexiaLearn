import 'dotenv/config';
import { Router }  from 'express';
import bcrypt       from 'bcryptjs';
import jwt          from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import User         from '../models/User.js';
import { JWT_SECRET } from '../middleware/auth.js';

const router = Router();

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign(
      { id: user.uid, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: user.toJSON() });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const {
      name, email, password, role,
      class: userClass, village, district, state,
      avatarId, teacherId, childIds, parentId
    } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password are required.' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'A user with this email already exists.' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const validRole = role || 'student';

    const newUser = await User.create({
      uid:       uuidv4(),
      name,
      email:     email.toLowerCase(),
      password:  hashedPassword,
      role:      validRole,
      class:     userClass || null,
      village:   village   || '',
      district:  district  || '',
      state:     state     || '',
      avatarId:  avatarId  || 1,
      totalPoints: 0,
      badges:    [],
      teacherId: teacherId || null,
      childIds:  validRole === 'parent' ? (childIds || []) : [],
      parentId:  parentId  || null,
    });

    const token = jwt.sign(
      { id: newUser.uid, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ token, user: newUser.toJSON() });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
});

export default router;
