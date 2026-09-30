import { Router } from 'express';
import NGO from '../models/NGO.js';

const router = Router();

// GET /api/ngo — list all NGOs (public)
router.get('/', async (req, res) => {
  try {
    const { specialty } = req.query;
    const filter = specialty ? { specialty: { $regex: specialty, $options: 'i' } } : {};
    const ngos = await NGO.find(filter).sort({ organizationName: 1 });
    res.json(ngos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch NGOs.' });
  }
});

// POST /api/ngo — admin adds NGO (no auth for demo)
router.post('/', async (req, res) => {
  try {
    const ngo = await NGO.create(req.body);
    res.status(201).json(ngo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create NGO.' });
  }
});

export default router;
