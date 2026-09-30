import mongoose from 'mongoose';

const ngoSchema = new mongoose.Schema({
  organizationName: { type: String, required: true },
  contactEmail:     { type: String, required: true },
  specialty:        { type: String, required: true }, // e.g. 'Phonological Therapy'
  description:      { type: String, default: '' },
  website:          { type: String, default: '' },
  phone:            { type: String, default: '' },
  city:             { type: String, default: '' },
  state:            { type: String, default: '' },
  isVerified:       { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('NGO', ngoSchema);
