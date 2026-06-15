import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modulesFile = path.join(__dirname, '..', 'data', 'modules.json');

const router = Router();

function readModules() {
  const raw = fs.readFileSync(modulesFile, 'utf-8');
  return JSON.parse(raw);
}

// GET /api/modules — List modules with optional filters: class, subject, type
router.get('/', (req, res) => {
  try {
    let modules = readModules();

    const { class: classFilter, subject, type } = req.query;

    if (classFilter) {
      const classNum = parseInt(classFilter, 10);
      if (!isNaN(classNum)) {
        modules = modules.filter((m) => m.class === classNum);
      }
    }

    if (subject) {
      modules = modules.filter(
        (m) => m.subject.toLowerCase() === subject.toLowerCase()
      );
    }

    if (type) {
      modules = modules.filter(
        (m) => m.type.toLowerCase() === type.toLowerCase()
      );
    }

    res.json(modules);
  } catch (error) {
    console.error('Get modules error:', error);
    res.status(500).json({ error: 'Internal server error while fetching modules.' });
  }
});

// GET /api/modules/:id — Get single module by ID
router.get('/:id', (req, res) => {
  try {
    const modules = readModules();
    const mod = modules.find((m) => m.id === req.params.id);

    if (!mod) {
      return res.status(404).json({ error: 'Module not found.' });
    }

    res.json(mod);
  } catch (error) {
    console.error('Get module error:', error);
    res.status(500).json({ error: 'Internal server error while fetching module.' });
  }
});

export default router;
