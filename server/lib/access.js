const mongoose = require('mongoose');
const User = require('../models/User');
const Class = require('../models/Class');

const isStaff = (role) => User.STAFF_ROLES.includes(role);

// Fields safe to send to the client for any account.
function publicUser(u) {
  if (!u) return null;
  return {
    _id: String(u._id),
    id: String(u._id),
    name: u.name,
    role: u.role,
    status: u.status || 'active',
    email: u.email,
    username: u.username,
    age: u.age,
    learningLevel: u.learningLevel,
    speechDifficulty: u.speechDifficulty,
    preferredStyle: u.preferredStyle,
    avatar: u.avatar,
    parentId: u.parentId ? String(u.parentId) : null,
    classId: u.classId ? String(u.classId) : null,
    createdAt: u.createdAt,
  };
}

// Is this user a teacher/therapist of the class?
async function isStaffOfClass(user, classId) {
  if (!isStaff(user.role) || !mongoose.isValidObjectId(classId)) return false;
  return !!(await Class.exists({ _id: classId, staffIds: user.id }));
}

// Can this user see the class (its info and assignments)?
//   staff of the class, a child in it, or a parent of a child in it.
async function canViewClass(user, classId) {
  if (!mongoose.isValidObjectId(classId)) return false;
  if (isStaff(user.role)) return isStaffOfClass(user, classId);
  if (user.role === 'child') {
    return !!(await User.exists({ _id: user.id, classId }));
  }
  if (user.role === 'parent') {
    return !!(await User.exists({ role: 'child', parentId: user.id, classId }));
  }
  return false;
}

// Returns the child document if this user may see that child's data, else null.
//   child  -> only themselves
//   parent -> only their own children
//   staff  -> only children in a class they are assigned to
async function getAccessibleChild(user, childId) {
  if (!mongoose.isValidObjectId(childId)) return null;
  const child = await User.findOne({ _id: childId, role: 'child' });
  if (!child) return null;

  if (user.role === 'child') return String(child._id) === String(user.id) ? child : null;
  if (user.role === 'parent') return String(child.parentId) === String(user.id) ? child : null;
  if (isStaff(user.role)) {
    return child.classId && (await isStaffOfClass(user, child.classId)) ? child : null;
  }
  return null;
}

// Only the child and their parent record results or edit the child's schedule.
function canRecordFor(user) {
  return user.role === 'child' || user.role === 'parent';
}

module.exports = {
  isStaff,
  publicUser,
  isStaffOfClass,
  canViewClass,
  getAccessibleChild,
  canRecordFor,
};
