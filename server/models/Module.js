import mongoose from 'mongoose';

const moduleSchema = new mongoose.Schema({
  mid:          { type: String, unique: true, required: true }, // original string ID from JSON
  class:        { type: Number, required: true },
  subject:      { type: String, required: true },
  title:        { type: String, required: true },
  type:         { type: String, enum: ['game', 'video', 'story', 'activity'], required: true },
  description:  { type: String, default: '' },
  content: {
    instructions: { type: String, default: '' },
    difficulty:   { type: String, default: 'easy' },
  },
  videoUrl:     { type: String, default: null },
}, { timestamps: true });

export default mongoose.model('Module', moduleSchema);
