import mongoose from 'mongoose';

const liveClassSchema = new mongoose.Schema({
  // Keep a stable string `lid` so existing frontend IDs still work
  lid:          { type: String, unique: true, required: true },
  title:        { type: String, required: true },
  teacherId:    { type: String, required: true },  // uid of teacher
  teacherName:  { type: String, default: '' },
  scheduledAt:  { type: Date, required: true },
  status:       { type: String, enum: ['scheduled', 'live', 'ended'], default: 'scheduled' },
  studentIds:   [String],                           // uids of enrolled students
}, { timestamps: true });

export default mongoose.model('LiveClass', liveClassSchema);
