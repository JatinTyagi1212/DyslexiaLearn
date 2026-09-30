import { Router }      from 'express';
import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from '../middleware/auth.js';
import Assignment       from '../models/Assignment.js';
import User             from '../models/User.js';

const router = Router();

// ── GET /api/assignments
// Teachers: all their assignments
// Students: assignments for their class level
router.get('/', verifyToken, async (req, res) => {
  try {
    let assignments;
    if (req.user.role === 'teacher') {
      assignments = await Assignment.find({ teacherId: req.user.id }).sort({ createdAt: -1 });
    } else {
      // Find student's class level
      const student = await User.findOne({ uid: req.user.id });
      const classLevel = student?.class || 1;
      assignments = await Assignment.find({ classLevel }).sort({ createdAt: -1 });
    }
    res.json(assignments);
  } catch (err) {
    console.error('Get assignments error:', err);
    res.status(500).json({ error: 'Failed to fetch assignments.' });
  }
});

// ── POST /api/assignments — Teachers create assignment
router.post('/', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher')
      return res.status(403).json({ error: 'Only teachers can create assignments.' });

    const { title, description, subject, classLevel, dueDate, attachmentUrl } = req.body;
    if (!title || !subject || !classLevel)
      return res.status(400).json({ error: 'title, subject and classLevel are required.' });

    const teacher = await User.findOne({ uid: req.user.id });
    const assignment = await Assignment.create({
      title,
      description: description || '',
      subject,
      teacherId:   req.user.id,
      teacherName: teacher?.name || req.user.name,
      classLevel:  Number(classLevel),
      dueDate:     dueDate ? new Date(dueDate) : null,
      attachmentUrl: attachmentUrl || null,
      submissions: [],
    });

    res.status(201).json(assignment);
  } catch (err) {
    console.error('Create assignment error:', err);
    res.status(500).json({ error: 'Failed to create assignment.' });
  }
});

// ── DELETE /api/assignments/:id — teacher removes own assignment
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher')
      return res.status(403).json({ error: 'Only teachers can delete assignments.' });

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found.' });
    if (assignment.teacherId !== req.user.id)
      return res.status(403).json({ error: 'You can only delete your own assignments.' });

    await assignment.deleteOne();
    res.json({ message: 'Assignment deleted.' });
  } catch (err) {
    console.error('Delete assignment error:', err);
    res.status(500).json({ error: 'Failed to delete assignment.' });
  }
});

// ── POST /api/assignments/:id/submit — Student submits
router.post('/:id/submit', verifyToken, async (req, res) => {
  try {
    if (req.user.role !== 'student')
      return res.status(403).json({ error: 'Only students can submit assignments.' });

    const { note } = req.body;
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found.' });

    // Remove existing submission if re-submitting
    assignment.submissions = assignment.submissions.filter(s => s.studentId !== req.user.id);

    const student = await User.findOne({ uid: req.user.id });
    assignment.submissions.push({
      studentId:   req.user.id,
      studentName: student?.name || req.user.name,
      submittedAt: new Date(),
      note:        note || '',
      status:      'submitted',
    });

    await assignment.save();
    res.json({ message: 'Assignment submitted successfully!' });
  } catch (err) {
    console.error('Submit assignment error:', err);
    res.status(500).json({ error: 'Failed to submit assignment.' });
  }
});

export default router;
