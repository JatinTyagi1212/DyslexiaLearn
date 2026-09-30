import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, default: '' },
  subject:     { type: String, required: true },    // 'Math', 'Reading', 'Science', etc.
  teacherId:   { type: String, required: true },    // uid of teacher
  teacherName: { type: String, default: '' },
  classLevel:  { type: Number, required: true },    // which class number (1-8)
  dueDate:     { type: Date,   default: null },
  attachmentUrl: { type: String, default: null },
  // Per-student submission tracking
  submissions: [{
    studentId:   { type: String },
    studentName: { type: String },
    submittedAt: { type: Date },
    note:        { type: String, default: '' },
    status:      { type: String, enum: ['submitted', 'graded', 'late'], default: 'submitted' },
    grade:       { type: String, default: null },
  }],
}, { timestamps: true });

export default mongoose.model('Assignment', assignmentSchema);
