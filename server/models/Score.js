import mongoose from 'mongoose';

const scoreSchema = new mongoose.Schema({
  userId:      { type: String, required: true, index: true }, // uid of the student
  gameId:      { type: String, required: true },
  gameTitle:   { type: String, required: true },
  points:      { type: Number, required: true },
  accuracy:    { type: Number, required: true },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Score', scoreSchema);
