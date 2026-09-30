import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  // Keep a stable string `uid` for JWT payloads so existing tokens still work
  uid: { type: String, unique: true, required: true },
  name:         { type: String, required: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, required: true, select: false },
  role:         { type: String, enum: ['student', 'teacher', 'parent'], default: 'student' },
  class:        { type: Number, default: null },
  village:      { type: String, default: '' },
  district:     { type: String, default: '' },
  state:        { type: String, default: '' },
  avatarId:     { type: Number, default: 1 },
  totalPoints:  { type: Number, default: 0 },
  badges:       [String],
  teacherId:    { type: String, default: null },  // uid of assigned teacher
  childIds:     [String],                          // uids of children (parent role)
  parentId:     { type: String, default: null },   // uid of parent
}, { timestamps: true });

// Strip password from any toJSON / toObject call
userSchema.set('toJSON', {
  transform(doc, ret) {
    delete ret.password;
    return ret;
  }
});

export default mongoose.model('User', userSchema);
