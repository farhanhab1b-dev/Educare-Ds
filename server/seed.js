// Wipes the database and fills it with demo data for every role.
// Usage: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Class = require('./models/Class');
const Assignment = require('./models/Assignment');
const GameScore = require('./models/GameScore');
const SpeechAttempt = require('./models/SpeechAttempt');
const ScheduleItem = require('./models/ScheduleItem');

const { dayKey, occurrenceDays, activityKind } = require('./lib/progress');

// Dates are made on this machine's calendar, like the browser's.
const TZ = new Date().getTimezoneOffset();
const atNoon = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(12, 0, 0, 0);
  return d;
};
const day = (n) => dayKey(atNoon(n), TZ);
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const chance = (p) => Math.random() < p;

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/EduCare-DS';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Class.deleteMany({}),
      Assignment.deleteMany({}),
      GameScore.deleteMany({}),
      SpeechAttempt.deleteMany({}),
      ScheduleItem.deleteMany({}),
    ]);
    // Drop stale indexes from the old schema (e.g. the old embedded children)
    await User.syncIndexes();

    const password = await bcrypt.hash('password123', 12);
    const pin = await bcrypt.hash('1234', 12);

    console.log('🌱 Seeding accounts...');
    const [admin, teacher, therapist, parent1, parent2] = await User.create([
      { name: 'System Admin', email: 'admin@example.com', role: 'admin', passwordHash: password },
      { name: 'Ms. Ayesha Khan', email: 'teacher@example.com', role: 'teacher', passwordHash: password },
      { name: 'Dr. Sarah Smith', email: 'therapist@example.com', role: 'therapist', passwordHash: password },
      { name: 'John Doe', email: 'parent@example.com', role: 'parent', passwordHash: password },
      { name: 'Emma Watson', email: 'emma@example.com', role: 'parent', passwordHash: password },
    ]);

    // Sign-ups waiting for the admin
    const [, pendingParent] = await User.create([
      { name: 'Mr. Bilal Ahmed', email: 'bilal@example.com', role: 'teacher', status: 'pending', passwordHash: password },
      { name: 'Sara Ali', email: 'sara@example.com', role: 'parent', status: 'pending', passwordHash: password },
    ]);
    await User.create({
      name: 'Zara', username: 'zara', role: 'child', status: 'pending', passwordHash: pin, age: 5, avatar: '👧',
      learningLevel: 'beginner', speechDifficulty: 'mild', preferredStyle: 'visual', parentId: pendingParent._id,
    });

    const [sunflowers, rainbows] = await Class.create([
      { name: 'Sunflowers', description: 'Ages 4–6, early learners', staffIds: [teacher._id, therapist._id] },
      { name: 'Rainbows', description: 'Ages 6–8', staffIds: [teacher._id] },
    ]);

    const children = await User.create([
      {
        name: 'Leo', username: 'leo', role: 'child', passwordHash: pin, age: 6, avatar: '👦',
        learningLevel: 'intermediate', speechDifficulty: 'mild', preferredStyle: 'visual',
        parentId: parent1._id, classId: rainbows._id, enrolledAt: atNoon(90),
      },
      {
        name: 'Mia', username: 'mia', role: 'child', passwordHash: pin, age: 4, avatar: '👧',
        learningLevel: 'beginner', speechDifficulty: 'moderate', preferredStyle: 'auditory',
        parentId: parent1._id, classId: sunflowers._id, enrolledAt: atNoon(90),
      },
      {
        name: 'Noah', username: 'noah', role: 'child', passwordHash: pin, age: 5, avatar: '🧒',
        learningLevel: 'beginner', speechDifficulty: 'severe', preferredStyle: 'mixed',
        parentId: parent2._id, classId: sunflowers._id, enrolledAt: atNoon(90),
      },
    ]);

    console.log('📝 Seeding assignments...');
    const assignments = await Assignment.create([
      // Sunflowers
      { classId: sunflowers._id, activity: 'colors', level: 'easy', title: 'Daily Color Match', instructions: 'Find each color!', repeat: 'daily', startDate: day(45), assignedBy: teacher._id },
      { classId: sunflowers._id, activity: 'speech', title: 'Say 5 words', instructions: 'Practice 5 words out loud.', targetCount: 5, repeat: 'daily', startDate: day(30), assignedBy: therapist._id },
      { classId: sunflowers._id, activity: 'shapes', level: 'easy', title: 'Shapes Quiz', repeat: 'once', startDate: day(3), assignedBy: teacher._id },
      { classId: sunflowers._id, activity: 'memory', level: 'easy', title: 'Memory Match', repeat: 'once', startDate: day(0), assignedBy: teacher._id },
      // Rainbows
      { classId: rainbows._id, activity: 'sort-numbers', level: 'medium', title: 'Sort the Numbers', repeat: 'daily', startDate: day(40), assignedBy: teacher._id },
      { classId: rainbows._id, activity: 'numbers', level: 'easy', title: 'Count to 10', repeat: 'once', startDate: day(2), assignedBy: teacher._id },
      { classId: rainbows._id, activity: 'match-alphabets', level: 'medium', title: 'Match the Letter', repeat: 'once', startDate: day(0), assignedBy: teacher._id },
    ]);

    console.log('🎮 Seeding task history, speech and schedules...');
    const words = ['Cat', 'Dog', 'Ball', 'Sun', 'Fish', 'Bird', 'Tree'];
    const maxFor = { colors: 3, shapes: 4, memory: 3, 'sort-numbers': 9, numbers: 6, 'match-alphabets': 6 };
    // How reliably each child does their tasks
    const effort = { Leo: 0.85, Mia: 0.75, Noah: 0.55 };

    for (const child of children) {
      const childId = String(child._id);
      const scores = [];
      const speech = [];
      const mine = assignments.filter((a) => String(a.classId) === String(child.classId));

      // Past days: each task done on most days. Today: only Mia has started.
      for (let n = 60; n >= 0; n--) {
        const d = day(n);
        const when = atNoon(n);
        for (const a of mine) {
          if (!occurrenceDays(a, d, d).length) continue;
          const doIt = n === 0 ? child.name === 'Mia' && a.repeat === 'daily' : chance(effort[child.name]);
          if (!doIt) continue;
          if (activityKind(a.activity) === 'speech') {
            const count = chance(0.8) ? a.targetCount : rand(1, a.targetCount - 1);
            for (let i = 0; i < count; i++) {
              speech.push({ userId: child._id, childId, word: words[i % words.length], score: rand(55, 100), assignmentId: a._id, date: when });
            }
          } else {
            const max = maxFor[a.activity] || 3;
            scores.push({ userId: child._id, childId, gameType: `${a.activity}-${a.level}`, score: rand(Math.ceil(max / 3), max), maxScore: max, assignmentId: a._id, date: when });
          }
        }
      }

      await GameScore.insertMany(scores);
      await SpeechAttempt.insertMany(speech);
      await ScheduleItem.insertMany(
        [
          { title: 'Wake Up & Brush Teeth', icon: '🪥', time: '7:00 AM', completed: true },
          { title: 'Breakfast', icon: '🥣', time: '7:30 AM', completed: true },
          { title: 'Learning Games', icon: '🎮', time: '9:00 AM', completed: false },
          { title: 'Speech Practice', icon: '🎤', time: '10:00 AM', completed: false },
          { title: 'Lunch', icon: '🍕', time: '12:00 PM', completed: false },
        ].map((item, order) => ({ ...item, order, userId: child.parentId, childId }))
      );
    }

    console.log('\n✨ Seeding complete!');
    console.log('----------------------------------------------------');
    console.log('Grown-ups (password: password123)');
    console.log('  Admin:     admin@example.com');
    console.log('  Teacher:   teacher@example.com   (Sunflowers, Rainbows)');
    console.log('  Therapist: therapist@example.com (Sunflowers)');
    console.log('  Parent:    parent@example.com    (Leo, Mia)');
    console.log('  Parent:    emma@example.com      (Noah)');
    console.log('Kids (PIN: 1234)');
    console.log('  leo (Rainbows), mia (Sunflowers), noah (Sunflowers)');
    console.log('Waiting for approval: bilal@example.com (teacher), sara@example.com (parent, child zara)');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
