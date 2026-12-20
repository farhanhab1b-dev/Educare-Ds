const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Class = require('../models/Class');
const auth = require('../middleware/auth');
const { publicUser } = require('../lib/access');

// Teachers, therapists and parents can sign up (a parent signs up their children
// in the same form); every sign-up waits for the admin to approve it.

const PIN_RE = /^\d{4}$/;
const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SELF_ROLES = ['teacher', 'therapist', 'parent'];

const PENDING_MESSAGE = 'Your account is waiting for the admin to approve it.';

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Builds the /me payload: the account plus, for parents, their children,
// and for children, their class name.
async function buildSession(user) {
  const me = publicUser(user);
  me.children = [];

  if (user.role === 'parent') {
    const children = await User.find({ role: 'child', status: 'active', parentId: user._id }).sort({ name: 1 });
    const classIds = children.map((c) => c.classId).filter(Boolean);
    const classes = await Class.find({ _id: { $in: classIds } }).select('name');
    const classNames = Object.fromEntries(classes.map((c) => [String(c._id), c.name]));
    me.children = children.map((c) => ({
      ...publicUser(c),
      className: c.classId ? classNames[String(c.classId)] || null : null,
    }));
  }

  if (user.role === 'child' && user.classId) {
    const cls = await Class.findById(user.classId).select('name');
    me.className = cls?.name || null;
  }

  return me;
}

// POST /api/auth/login — adults (admin, teacher, therapist, parent)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user || user.role === 'child' || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    if (user.status === 'pending') return res.status(403).json({ message: PENDING_MESSAGE, pending: true });

    res.json({ token: signToken(user), user: await buildSession(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/child-login — children log in with username + 4-digit PIN
router.post('/child-login', async (req, res) => {
  try {
    const { username, pin } = req.body;
    if (!username || !pin) {
      return res.status(400).json({ message: 'Username and PIN are required' });
    }

    const user = await User.findOne({ username: String(username).toLowerCase().trim(), role: 'child' });
    if (!user || !(await bcrypt.compare(String(pin), user.passwordHash))) {
      return res.status(400).json({ message: 'Wrong name or PIN. Try again!' });
    }
    if (user.status === 'pending') {
      return res.status(403).json({ message: 'Your account is waiting for approval. Ask a grown-up!', pending: true });
    }

    res.json({ token: signToken(user), user: await buildSession(user) });
  } catch (err) {
    console.error('Child login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/register
// { role: teacher|therapist|parent, name, email, password,
//   children?: [{ name, age, username, pin, avatar? }] }   (parents: at least one child)
// Creates the accounts as pending; nobody can log in until the admin approves.
router.post('/register', async (req, res) => {
  const bad = (message) => res.status(400).json({ message });
  try {
    const { role, name, password } = req.body;
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!SELF_ROLES.includes(role)) return bad('Choose teacher, therapist or parent');
    if (!name || !String(name).trim()) return bad('Your name is required');
    if (!EMAIL_RE.test(email)) return bad('Enter a valid email');
    if (String(password || '').length < 6) return bad('Password must be at least 6 characters');
    if (await User.exists({ email })) return bad('An account with this email already exists');

    let children = [];
    if (role === 'parent') {
      children = Array.isArray(req.body.children) ? req.body.children : [];
      if (!children.length) return bad('Add at least one child');
      const seen = new Set();
      for (const [i, c] of children.entries()) {
        const n = i + 1;
        c.username = String(c.username || '').toLowerCase().trim();
        if (!c.name || !String(c.name).trim()) return bad(`Child ${n}: name is required`);
        const age = Number(c.age);
        if (!Number.isInteger(age) || age < 1 || age > 18) return bad(`Child ${n}: age must be 1–18`);
        if (!USERNAME_RE.test(c.username)) {
          return bad(`Child ${n}: username must be 3–30 letters, numbers, dot, dash or underscore`);
        }
        if (seen.has(c.username) || (await User.exists({ username: c.username }))) {
          return bad(`Child ${n}: the username "${c.username}" is taken`);
        }
        seen.add(c.username);
        if (!PIN_RE.test(String(c.pin || ''))) return bad(`Child ${n}: PIN must be exactly 4 digits`);
      }
    }

    const account = await User.create({
      name: String(name).trim(),
      email,
      role,
      status: 'pending',
      passwordHash: await bcrypt.hash(String(password), 12),
    });
    for (const c of children) {
      await User.create({
        name: String(c.name).trim(),
        role: 'child',
        status: 'pending',
        username: c.username,
        passwordHash: await bcrypt.hash(String(c.pin), 12),
        age: Number(c.age),
        avatar: c.avatar || '🧒',
        learningLevel: 'beginner',
        speechDifficulty: 'mild',
        preferredStyle: 'visual',
        parentId: account._id,
      });
    }

    res.status(201).json({ message: PENDING_MESSAGE });
  } catch (err) {
    if (err.code === 11000) return bad('That email or username is already taken');
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me — refresh current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.status === 'pending') return res.status(403).json({ message: PENDING_MESSAGE, pending: true });
    res.json(await buildSession(user));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
