const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Class = require('../models/Class');
const auth = require('../middleware/auth');
const { publicUser } = require('../lib/access');

// There is no public sign-up: the admin creates every account.

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// Builds the /me payload: the account plus, for parents, their children,
// and for children, their class name.
async function buildSession(user) {
  const me = publicUser(user);
  me.children = [];

  if (user.role === 'parent') {
    const children = await User.find({ role: 'child', parentId: user._id }).sort({ name: 1 });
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

    res.json({ token: signToken(user), user: await buildSession(user) });
  } catch (err) {
    console.error('Child login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/auth/me — refresh current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(await buildSession(user));
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
