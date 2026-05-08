const mongoose = require('mongoose');

const childProfileSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  learningLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  speechDifficulty: { type: String, enum: ['mild', 'moderate', 'severe'], default: 'mild' },
  preferredStyle: { type: String, enum: ['visual', 'auditory', 'mixed'], default: 'visual' },
  avatar: { type: String, default: '🧒' },
});

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['parent', 'therapist', 'admin'], default: 'parent' },
    children: [childProfileSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
