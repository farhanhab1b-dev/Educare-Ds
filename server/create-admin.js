// Creates an admin account without wiping data (there is no public sign-up).
// Usage: npm run create-admin -- "Full Name" admin@school.org 'a-strong-password'
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

(async () => {
  const [name, email, password] = process.argv.slice(2);
  if (!name || !email || !password) {
    console.error('Usage: npm run create-admin -- "Full Name" email@example.com password');
    process.exit(1);
  }
  if (password.length < 8) {
    console.error('Use a password of at least 8 characters for admin accounts.');
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/EduCare-DS');
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      console.error('An account with that email already exists.');
      process.exit(1);
    }
    await User.create({ name, email, role: 'admin', passwordHash: await bcrypt.hash(password, 12) });
    console.log(`✅ Admin created: ${email}`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed:', err.message);
    process.exit(1);
  }
})();
