require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const GameScore = require('./models/GameScore');
const SpeechAttempt = require('./models/SpeechAttempt');
const ScheduleItem = require('./models/ScheduleItem');

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/EduCare-DS';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // 1. Clear database
    console.log('🗑️ Clearing existing data...');
    await User.deleteMany({});
    await GameScore.deleteMany({});
    await SpeechAttempt.deleteMany({});
    await ScheduleItem.deleteMany({});

    // 2. Setup passwords
    const passwordHash = await bcrypt.hash('password123', 12);

    // 3. Create Users
    console.log('🌱 Seeding Users and Children...');
    
    // Therapist Account
    const therapist = await User.create({
      name: 'Dr. Sarah Smith',
      email: 'therapist@example.com',
      passwordHash,
      role: 'therapist',
      children: []
    });

    // Admin Account
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      passwordHash,
      role: 'admin',
      children: []
    });

    // Parent Account 1 (with 2 children)
    const parent1 = await User.create({
      name: 'John Doe',
      email: 'parent@example.com',
      passwordHash,
      role: 'parent',
      children: [
        {
          name: 'Leo',
          age: 6,
          learningLevel: 'intermediate',
          speechDifficulty: 'mild',
          preferredStyle: 'visual',
          avatar: '👦'
        },
        {
          name: 'Mia',
          age: 4,
          learningLevel: 'beginner',
          speechDifficulty: 'moderate',
          preferredStyle: 'auditory',
          avatar: '👧'
        }
      ]
    });

    // Parent Account 2 (with 1 child)
    const parent2 = await User.create({
      name: 'Emma Watson',
      email: 'emma@example.com',
      passwordHash,
      role: 'parent',
      children: [
        {
          name: 'Noah',
          age: 5,
          learningLevel: 'beginner',
          speechDifficulty: 'severe',
          preferredStyle: 'mixed',
          avatar: '🧒'
        }
      ]
    });

    const children = [...parent1.children, ...parent2.children];
    const userMap = {
      'Leo': parent1._id,
      'Mia': parent1._id,
      'Noah': parent2._id
    };

    console.log('🎮 Seeding Game Scores & Speech Attempts...');

    // 4. Generate random scores and speech attempts for each child
    const games = ['color-match', 'memory', 'shapes', 'numbers'];
    const words = ['Cat', 'Dog', 'Ball', 'Sun', 'Fish', 'Bird', 'Tree'];

    for (const child of children) {
      const parentId = userMap[child.name];

      // Add 10 random game scores per child
      const scorePromises = [];
      for (let i = 0; i < 15; i++) {
        const gameType = games[Math.floor(Math.random() * games.length)];
        const maxScore = gameType === 'color-match' ? 6 : gameType === 'memory' ? 6 : gameType === 'shapes' ? 5 : 8;
        const randomScore = Math.max(1, Math.floor(Math.random() * (maxScore + 1)));
        
        // Spread dates over the last 7 days
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 7));

        scorePromises.push({
          userId: parentId,
          childId: child._id,
          gameType,
          score: randomScore,
          maxScore,
          date
        });
      }
      await GameScore.insertMany(scorePromises);

      // Add 10 random speech attempts per child
      const speechPromises = [];
      for (let i = 0; i < 15; i++) {
        const word = words[Math.floor(Math.random() * words.length)];
        const randomScore = Math.floor(Math.random() * 40) + 60; // 60-100%
        
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 7));

        speechPromises.push({
          userId: parentId,
          childId: child._id,
          word,
          score: randomScore,
          date
        });
      }
      await SpeechAttempt.insertMany(speechPromises);

      // Seed schedule
      const defaultItems = [
        { title: 'Wake Up & Brush Teeth', icon: '🪥', time: '7:00 AM', completed: true },
        { title: 'Breakfast', icon: '🥣', time: '7:30 AM', completed: true },
        { title: 'Learning Games', icon: '🎮', time: '9:00 AM', completed: Math.random() > 0.5 },
        { title: 'Speech Practice', icon: '🎤', time: '10:00 AM', completed: false },
        { title: 'Lunch', icon: '🍕', time: '12:00 PM', completed: false }
      ];

      const schedulePromises = defaultItems.map((item, index) => ({
        ...item,
        userId: parentId,
        childId: child._id,
        order: index
      }));
      
      await ScheduleItem.insertMany(schedulePromises);
    }

    console.log('✨ Database seeding successfully completed for showcase!');
    console.log('----------------------------------------------------');
    console.log('Login credentials to test:');
    console.log('1. Parent: parent@example.com (Password: password123)');
    console.log('2. Parent 2: emma@example.com (Password: password123)');
    console.log('3. Therapist: therapist@example.com (Password: password123)');
    console.log('4. Admin: admin@example.com (Password: password123)');
    console.log('----------------------------------------------------');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
