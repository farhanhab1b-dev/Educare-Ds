const router = require('express').Router();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/auth');
const User = require('../models/User');
const Class = require('../models/Class');
const Assignment = require('../models/Assignment');
const GameScore = require('../models/GameScore');
const SpeechAttempt = require('../models/SpeechAttempt');
const ScheduleItem = require('../models/ScheduleItem');
const { publicUser } = require('../lib/access');

// Everything here is admin-only: managing classes, staff, children and parents.
router.use(auth, requireRole('admin'));

const PIN_RE = /^\d{4}$/;
const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

const bad = (res, message) => res.status(400).json({ message });

// Accepts only ids of existing teacher/therapist accounts.
async function validStaffIds(ids) {
  if (!Array.isArray(ids)) return [];
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  const staff = await User.find({ _id: { $in: valid }, role: { $in: User.STAFF_ROLES } }).select('_id');
  return staff.map((s) => s._id);
}

async function validClassId(classId) {
  if (!classId) return null;
  if (!mongoose.isValidObjectId(classId) || !(await Class.exists({ _id: classId }))) {
    throw new Error('Class not found');
  }
  return classId;
}

// GET /api/admin/overview — everything the admin screen needs in one call.
// `pending` holds sign-ups waiting for approval; a parent's children are listed under them.
router.get('/overview', async (req, res) => {
  try {
    const [classes, users] = await Promise.all([
      Class.find().sort({ name: 1 }),
      User.find({ role: { $ne: 'admin' } }).sort({ name: 1 }),
    ]);
    const active = users.filter((u) => u.status !== 'pending');
    const pending = users.filter((u) => u.status === 'pending');
    const byRole = (role) => active.filter((u) => u.role === role).map(publicUser);
    res.json({
      classes: classes.map((c) => ({
        _id: String(c._id),
        name: c.name,
        description: c.description,
        staffIds: c.staffIds.map(String),
      })),
      staff: active.filter((u) => User.STAFF_ROLES.includes(u.role)).map(publicUser),
      parents: byRole('parent'),
      children: byRole('child'),
      pending: pending
        .filter((u) => u.role !== 'child')
        .sort((a, b) => a.createdAt - b.createdAt)
        .map((u) => ({
          ...publicUser(u),
          children: pending
            .filter((c) => c.role === 'child' && String(c.parentId) === String(u._id))
            .map(publicUser),
        })),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Sign-up approvals ──────────────────────────────────────────────────────

// POST /api/admin/registrations/:id/approve
//   teacher/therapist: { classIds?: [] }          -> also added to those classes
//   parent:            { children?: { [childId]: classId } } -> the parent and all their
//                      signed-up children are approved; each child goes into its class
router.post('/registrations/:id/approve', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
    const user = await User.findOne({ _id: req.params.id, status: 'pending', role: { $ne: 'child' } });
    if (!user) return res.status(404).json({ message: 'No pending sign-up with that id' });

    if (User.STAFF_ROLES.includes(user.role)) {
      const classIds = Array.isArray(req.body.classIds) ? req.body.classIds : [];
      for (const id of classIds) {
        try {
          await validClassId(id);
        } catch (e) {
          return bad(res, e.message);
        }
      }
      user.status = 'active';
      await user.save();
      if (classIds.length) await Class.updateMany({ _id: { $in: classIds } }, { $addToSet: { staffIds: user._id } });
    } else {
      const placements = req.body.children && typeof req.body.children === 'object' ? req.body.children : {};
      const kids = await User.find({ role: 'child', status: 'pending', parentId: user._id });
      const classFor = {};
      for (const kid of kids) {
        try {
          classFor[kid._id] = await validClassId(placements[String(kid._id)] || null);
        } catch (e) {
          return bad(res, `${kid.name}: ${e.message}`);
        }
      }
      user.status = 'active';
      await user.save();
      for (const kid of kids) {
        kid.status = 'active';
        kid.classId = classFor[kid._id];
        await kid.save();
      }
    }
    res.json({ message: `${user.name} approved` });
  } catch (err) {
    console.error('Approve error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/admin/registrations/:id/reject — deletes the sign-up (and a parent's children)
router.post('/registrations/:id/reject', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Not found' });
    const user = await User.findOneAndDelete({ _id: req.params.id, status: 'pending', role: { $ne: 'child' } });
    if (!user) return res.status(404).json({ message: 'No pending sign-up with that id' });
    await User.deleteMany({ role: 'child', status: 'pending', parentId: user._id });
    res.json({ message: `${user.name}'s sign-up was rejected` });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Staff (teachers & therapists) ─────────────────────────────────────────

// POST /api/admin/staff { name, email, password, role }
router.post('/staff', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return bad(res, 'Name, email and password are required');
    if (!User.STAFF_ROLES.includes(role)) return bad(res, 'Role must be teacher or therapist');
    if (String(password).length < 6) return bad(res, 'Password must be at least 6 characters');
    if (await User.exists({ email: String(email).toLowerCase().trim() })) {
      return bad(res, 'An account with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      role,
      passwordHash: await bcrypt.hash(String(password), 12),
    });
    res.status(201).json(publicUser(user));
  } catch (err) {
    console.error('Create staff error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/admin/staff/:id — also removes them from every class
router.delete('/staff/:id', async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ _id: req.params.id, role: { $in: User.STAFF_ROLES } });
    if (!user) return res.status(404).json({ message: 'Staff member not found' });
    await Class.updateMany({}, { $pull: { staffIds: user._id } });
    res.json({ message: 'Staff member removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Classes ────────────────────────────────────────────────────────────────

// POST /api/admin/classes { name, description?, staffIds? }
router.post('/classes', async (req, res) => {
  try {
    const { name, description, staffIds } = req.body;
    if (!name || !String(name).trim()) return bad(res, 'Class name is required');
    const cls = await Class.create({
      name,
      description: description || '',
      staffIds: await validStaffIds(staffIds),
    });
    res.status(201).json(cls);
  } catch (err) {
    console.error('Create class error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/admin/classes/:id { name?, description?, staffIds? }
router.patch('/classes/:id', async (req, res) => {
  try {
    const cls = await Class.findById(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    const { name, description, staffIds } = req.body;
    if (name !== undefined) {
      if (!String(name).trim()) return bad(res, 'Class name is required');
      cls.name = name;
    }
    if (description !== undefined) cls.description = description;
    if (staffIds !== undefined) cls.staffIds = await validStaffIds(staffIds);
    await cls.save();
    res.json(cls);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/admin/classes/:id — children become unassigned, assignments are removed
router.delete('/classes/:id', async (req, res) => {
  try {
    const cls = await Class.findByIdAndDelete(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    await User.updateMany({ classId: cls._id }, { $set: { classId: null } });
    await Assignment.deleteMany({ classId: cls._id });
    res.json({ message: 'Class removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── Children (and their parents) ───────────────────────────────────────────

// POST /api/admin/children
// { name, age, avatar?, learningLevel?, speechDifficulty?, preferredStyle?,
//   username, pin, classId?, parent: { name?, email, password? } }
// The parent account is found by email, or created when it doesn't exist yet
// (then name and password are required).
router.post('/children', async (req, res) => {
  try {
    const { name, age, avatar, learningLevel, speechDifficulty, preferredStyle, pin, classId, parent } = req.body;
    const username = String(req.body.username || '').toLowerCase().trim();

    if (!name || !age) return bad(res, "Child's name and age are required");
    if (!USERNAME_RE.test(username)) {
      return bad(res, 'Username must be 3–30 characters: letters, numbers, dot, dash or underscore');
    }
    if (!PIN_RE.test(String(pin || ''))) return bad(res, 'PIN must be exactly 4 digits');
    if (await User.exists({ username })) return bad(res, 'That username is already taken');
    if (!parent || !parent.email) return bad(res, "Parent's email is required");

    let cls;
    try {
      cls = await validClassId(classId);
    } catch (e) {
      return bad(res, e.message);
    }

    // Find or create the parent
    const parentEmail = String(parent.email).toLowerCase().trim();
    let parentUser = await User.findOne({ email: parentEmail });
    let parentCreated = false;
    if (parentUser && parentUser.role !== 'parent') {
      return bad(res, 'That email belongs to a non-parent account');
    }
    if (parentUser && parentUser.status === 'pending') {
      return bad(res, 'That parent signed up and is waiting for approval: approve them first');
    }
    if (!parentUser) {
      if (!parent.name || !parent.password) {
        return bad(res, "New parent: the parent's name and a password are required");
      }
      if (String(parent.password).length < 6) return bad(res, 'Parent password must be at least 6 characters');
      parentUser = await User.create({
        name: parent.name,
        email: parentEmail,
        role: 'parent',
        passwordHash: await bcrypt.hash(String(parent.password), 12),
      });
      parentCreated = true;
    }

    const child = await User.create({
      name,
      role: 'child',
      username,
      passwordHash: await bcrypt.hash(String(pin), 12),
      age,
      avatar: avatar || '🧒',
      learningLevel: learningLevel || 'beginner',
      speechDifficulty: speechDifficulty || 'mild',
      preferredStyle: preferredStyle || 'visual',
      parentId: parentUser._id,
      classId: cls,
    });

    res.status(201).json({ child: publicUser(child), parent: publicUser(parentUser), parentCreated });
  } catch (err) {
    console.error('Create child error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PATCH /api/admin/children/:id { classId?, pin?, name?, age?, avatar?, ... }
router.patch('/children/:id', async (req, res) => {
  try {
    const child = await User.findOne({ _id: req.params.id, role: 'child' });
    if (!child) return res.status(404).json({ message: 'Child not found' });

    const { classId, pin } = req.body;
    if (classId !== undefined) {
      try {
        child.classId = await validClassId(classId);
      } catch (e) {
        return bad(res, e.message);
      }
    }
    if (pin !== undefined) {
      if (!PIN_RE.test(String(pin))) return bad(res, 'PIN must be exactly 4 digits');
      child.passwordHash = await bcrypt.hash(String(pin), 12);
    }
    for (const f of ['name', 'age', 'avatar', 'learningLevel', 'speechDifficulty', 'preferredStyle']) {
      if (req.body[f] !== undefined) child[f] = req.body[f];
    }
    await child.save();
    res.json(publicUser(child));
  } catch (err) {
    if (err.name === 'ValidationError') return bad(res, err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/admin/children/:id — removes the child and all their records
router.delete('/children/:id', async (req, res) => {
  try {
    const child = await User.findOneAndDelete({ _id: req.params.id, role: 'child' });
    if (!child) return res.status(404).json({ message: 'Child not found' });
    const childId = String(child._id);
    await Promise.all([
      GameScore.deleteMany({ childId }),
      SpeechAttempt.deleteMany({ childId }),
      ScheduleItem.deleteMany({ childId }),
    ]);
    res.json({ message: 'Child removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
