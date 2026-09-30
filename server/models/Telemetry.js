import mongoose from 'mongoose';

const telemetrySchema = new mongoose.Schema({
  studentId:           { type: String, required: true, index: true },  // uid
  studentName:         { type: String, default: '' },
  gameModule:          { type: String, required: true },  // e.g. 'WordFruits', 'DeepSeaSpelling'
  errorPattern:        [String],                           // e.g. ['b/d confusion', 'vowel skipping']
  timeToCompletion:    { type: Number, default: 0 },       // seconds
  score:               { type: Number, default: 0 },
  accuracy:            { type: Number, default: 0 },       // 0-100
  aiInterventionRequired: { type: Boolean, default: false },
  interventionNote:    { type: String, default: '' },
  classLevel:          { type: Number, default: 1 },
  sessionDate:         { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Telemetry', telemetrySchema);
