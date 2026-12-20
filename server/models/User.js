const mongoose = require('mongoose');

const ROLES = ['admin', 'teacher', 'therapist', 'parent', 'child'];
const STAFF_ROLES = ['teacher', 'therapist'];

// One collection for every account. Children are real accounts (role 'child')
// that log in with a username + 4-digit PIN; adults log in with email + password.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, enum: ROLES, required: true },
    // Self-registered accounts wait for the admin. Accounts the admin creates are active.
    status: { type: String, enum: ['pending', 'active'], default: 'active' },

    // Adults
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    // Children
    username: { type: String, lowercase: true, trim: true, unique: true, sparse: true },

    // bcrypt hash of the password (adults) or PIN (children)
    passwordHash: { type: String, required: true },

    // Child profile
    age: { type: Number, min: 1, max: 18 },
    learningLevel: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: undefined },
    speechDifficulty: { type: String, enum: ['mild', 'moderate', 'severe'], default: undefined },
    preferredStyle: { type: String, enum: ['visual', 'auditory', 'mixed'], default: undefined },
    avatar: { type: String },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: 'Class', default: null },
    // When the child was put in their current class. Tasks count from this day on,
    // so a new student isn't marked as missing earlier tasks.
    enrolledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ role: 1, status: 1 });
userSchema.index({ parentId: 1 });
userSchema.index({ classId: 1 });

// Whenever a child's class changes, restart their enrollment date.
userSchema.pre('save', function setEnrolledAt(next) {
  if (this.role === 'child' && this.isModified('classId') && !this.isModified('enrolledAt')) {
    this.enrolledAt = this.classId ? new Date() : null;
  }
  next();
});

const User = mongoose.model('User', userSchema);
User.ROLES = ROLES;
User.STAFF_ROLES = STAFF_ROLES;

module.exports = User;
