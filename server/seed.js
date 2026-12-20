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

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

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

    const [sunflowers, rainbows] = await Class.create([
      { name: 'Sunflowers', description: 'Ages 4–6, early learners', staffIds: [teacher._id, therapist._id] },
      { name: 'Rainbows', description: 'Ages 6–8', staffIds: [teacher._id] },
    ]);

    const children = await User.create([
      {
        name: 'Leo', username: 'leo', role: 'child', passwordHash: pin, age: 6, avatar: '👦',
        learningLevel: 'intermediate', speechDifficulty: 'mild', preferredStyle: 'visual',
        parentId: parent1._id, classId: rainbows._id,
      },
      {
        name: 'Mia', username: 'mia', role: 'child', passwordHash: pin, age: 4, avatar: '👧',
        learningLevel: 'beginner', speechDifficulty: 'moderate', preferredStyle: 'auditory',
        parentId: parent1._id, classId: sunflowers._id,
      },
      {
        name: 'Noah', username: 'noah', role: 'child', passwordHash: pin, age: 5, avatar: '🧒',
        learningLevel: 'beginner', speechDifficulty: 'severe', preferredStyle: 'mixed',
        parentId: parent2._id, classId: sunflowers._id,
      },
    ]);

    console.log('📝 Seeding assignments...');
    const assignments = await Assignment.create([
      { classId: sunflowers._id, activity: 'colors', level: 'easy', title: 'Color Match', instructions: 'Find each color!', assignedBy: teacher._id, dueDate: daysAgo(-3) },
      { classId: sunflowers._id, activity: 'speech', title: 'Say 5 words', instructions: 'Practice 5 words out loud.', targetCount: 5, assignedBy: therapist._id },
      { classId: sunflowers._id, activity: 'memory', level: 'easy', title: 'Memory Match', assignedBy: teacher._id },
      { classId: rainbows._id, activity: 'sort-numbers', level: 'medium', title: 'Sort the Numbers', assignedBy: teacher._id, dueDate: daysAgo(-5) },
      { classId: rainbows._id, activity: 'match-alphabets', level: 'medium', title: 'Match the Letter', assignedBy: teacher._id },
    ]);

    console.log('🎮 Seeding scores, speech and schedules...');
    const games = [
      { type: 'color-match-easy', max: 3 },
      { type: 'memory-easy', max: 3 },
      { type: 'shapes-medium', max: 4 },
      { type: 'numbers-easy', max: 6 },
    ];
    const words = ['Cat', 'Dog', 'Ball', 'Sun', 'Fish', 'Bird', 'Tree'];

    for (const child of children) {
      const childId = String(child._id);

      // Free play
      const scores = Array.from({ length: 8 }, () => {
        const g = games[rand(0, games.length - 1)];
        return { userId: child._id, childId, gameType: g.type, score: rand(1, g.max), maxScore: g.max, date: daysAgo(rand(0, 6)) };
      });
      const speech = Array.from({ length: 6 }, () => ({
        userId: child._id, childId, word: words[rand(0, words.length - 1)], score: rand(60, 100), date: daysAgo(rand(0, 6)),
      }));

      // Some assignment work so the progress screens have data
      const mine = assignments.filter((a) => String(a.classId) === String(child.classId));
      mine.slice(0, 2).forEach((a) => {
        if (a.activity === 'speech') {
          const n = child.name === 'Mia' ? 5 : 2; // Mia finished, Noah is in progress
          for (let i = 0; i < n; i++) {
            speech.push({ userId: child._id, childId, word: words[i], score: rand(65, 100), assignmentId: a._id, date: daysAgo(1) });
          }
        } else {
          const max = a.activity === 'sort-numbers' ? 9 : 3;
          scores.push({ userId: child._id, childId, gameType: `${a.activity}-${a.level}`, score: rand(1, max), maxScore: max, assignmentId: a._id, date: daysAgo(1) });
        }
      });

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
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
