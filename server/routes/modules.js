import { Router } from 'express';
import Module      from '../models/Module.js';

const router = Router();

// GET /api/modules?class=1&subject=Reading&type=game
router.get('/', async (req, res) => {
  try {
    const { class: classFilter, subject, type } = req.query;
    const filter = {};

    if (classFilter) {
      const classNum = parseInt(classFilter, 10);
      if (!isNaN(classNum)) filter.class = classNum;
    }
    if (subject) filter.subject = { $regex: new RegExp(`^${subject}$`, 'i') };
    if (type)    filter.type    = { $regex: new RegExp(`^${type}$`,    'i') };

    const modules = await Module.find(filter);
    // Return with `id` field for frontend compatibility
    res.json(modules.map(m => ({ ...m.toObject(), id: m.mid })));
  } catch (err) {
    console.error('Get modules error:', err);
    res.status(500).json({ error: 'Internal server error while fetching modules.' });
  }
});

// GET /api/modules/:id — by mid (string ID)
router.get('/:id', async (req, res) => {
  try {
    const mod = await Module.findOne({ mid: req.params.id });
    if (!mod) return res.status(404).json({ error: 'Module not found.' });
    res.json({ ...mod.toObject(), id: mod.mid });
  } catch (err) {
    console.error('Get module error:', err);
    res.status(500).json({ error: 'Internal server error while fetching module.' });
  }
});

export default router;
