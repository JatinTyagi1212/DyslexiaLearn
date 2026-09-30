import { Router }      from 'express';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../middleware/auth.js';
import LiveClass        from '../models/LiveClass.js';
import User             from '../models/User.js';

const router = Router();

// GET /api/liveclasses
router.get('/', verifyToken, async (req, res) => {
  try {
    const filter = req.user.role === 'teacher'
      ? { teacherId: req.user.id }
      : { studentIds: req.user.id };

    const classes = await LiveClass.find(filter).sort({ scheduledAt: -1 });
    // Expose `id` as the stable `lid` for frontend
    res.json(classes.map(c => ({ ...c.toObject(), id: c.lid })));
  } catch (err) {
    console.error('Get live classes error:', err);
    res.status(500).json({ error: 'Internal server error while fetching live classes.' });
  }
});

// POST /api/liveclasses — teacher only
router.post('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher')
      return res.status(403).json({ error: 'Only teachers can create live classes.' });

    const { title, scheduledAt, studentIds } = req.body;
    if (!title || !scheduledAt)
      return res.status(400).json({ error: 'Title and scheduledAt are required.' });

    const teacher = await User.findOne({ uid: req.user.id });

    const newClass = await LiveClass.create({
      lid:         uuidv4(),
      title,
      teacherId:   req.user.id,
      teacherName: teacher ? teacher.name : req.user.name,
      scheduledAt: new Date(scheduledAt),
      status:      'scheduled',
      studentIds:  studentIds || [],
    });

    res.status(201).json({ ...newClass.toObject(), id: newClass.lid });
  } catch (err) {
    console.error('Create live class error:', err);
    res.status(500).json({ error: 'Internal server error while creating live class.' });
  }
});

// PUT /api/liveclasses/:id — full update (teacher only)
router.put('/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher')
      return res.status(403).json({ error: 'Only teachers can update live classes.' });

    const cls = await LiveClass.findOne({ lid: req.params.id });
    if (!cls) return res.status(404).json({ error: 'Live class not found.' });
    if (cls.teacherId !== req.user.id)
      return res.status(403).json({ error: 'You can only update your own live classes.' });

    const allowed = ['title', 'scheduledAt', 'status', 'studentIds'];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const updated = await LiveClass.findOneAndUpdate(
      { lid: req.params.id },
      { $set: updates },
      { new: true }
    );
    res.json({ ...updated.toObject(), id: updated.lid });
  } catch (err) {
    console.error('Update live class error:', err);
    res.status(500).json({ error: 'Internal server error while updating live class.' });
  }
});

// PUT /api/liveclasses/:id/status — quick status toggle (teacher only)
router.put('/:id/status', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher')
      return res.status(403).json({ error: 'Only teachers can update class status.' });

    const { status } = req.body;
    if (!['scheduled', 'live', 'ended'].includes(status))
      return res.status(400).json({ error: 'Status must be: scheduled | live | ended.' });

    const cls = await LiveClass.findOne({ lid: req.params.id });
    if (!cls) return res.status(404).json({ error: 'Live class not found.' });
    if (cls.teacherId !== req.user.id)
      return res.status(403).json({ error: 'You can only update your own live classes.' });

    cls.status = status;
    await cls.save();
    res.json({ ...cls.toObject(), id: cls.lid });
  } catch (err) {
    console.error('Update class status error:', err);
    res.status(500).json({ error: 'Internal server error while updating class status.' });
  }
});

export default router;
