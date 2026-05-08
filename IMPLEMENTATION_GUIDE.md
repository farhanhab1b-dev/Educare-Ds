# 🧠 EduCare-DS: Special Education Learning Platform

A **gamified, interactive educational web application** designed for children with Down Syndrome, autism spectrum disorder, and slow learners (ages 3-12). The system focuses on concept clarity, visual learning, repetition-based learning, and reward-based motivation.

## 📚 Project Overview

EduCare-DS is built in **phases**:

### ✅ PHASE 1 — CORE MVP GAMES (COMPLETED)

**4 main game modules:**

1. **🔤 Alphabet Learning Game**
   - Drag A-Z letters
   - Match uppercase ↔ lowercase
   - Tap letter → audio says "A for Apple"
   - Visual reinforcement animations
   - **Modes**: Listen & Learn, Match Letters

2. **🔢 Number Learning Game**
   - Learn numbers 1-20
   - Match number ↔ quantity
   - Count objects visually
   - **Modes**: Learn, Count, Match Numbers

3. **🎨 Color + Shape Matching Game**
   - Learn colors (red, blue, green, etc.)
   - Learn shapes (circle, square, triangle, star, heart)
   - Drag to match
   - **Modes**: Learn Colors, Learn Shapes, Match Colors

4. **🎁 Object Matching Game**
   - Match real-world objects (apple, ball, car, dog, etc.)
   - Picture-to-picture matching
   - Sound feedback on correct match
   - **Modes**: Learn Objects, Match Objects

### ✅ PHASE 2 — CONCEPT DEVELOPMENT MODULES (COMPLETED)

**Structured learning modules:**

1. **👨‍👩‍👧‍👦 Family Concept**
   - Learn family members: mama, baba, bhai, behan, dada, dadi, baby
   - Activities: identify, family tree, match names

2. **👦👧 Boy vs Girl Concept**
   - Learn differences (clothes, hairstyle, accessories)
   - Sort items by gender
   - Visual comparison cards

3. **👕 Clothing Items**
   - Learn: shirt, pants, shoes, hat, dress, jacket
   - Activities: dress-up game, matching, sorting

4. **🚗 Transport Concept**
   - Vehicles: car, bus, bike, train, boat, airplane
   - Sort by: land/water/air
   - Sound recognition, identification

### ✅ PHASE 3 — GAME MECHANICS (COMPLETED)

Each game includes:
- ✅ Drag & drop interaction
- ✅ Instant feedback (correct/wrong)
- ✅ Sound effects
- ✅ Voice pronunciation
- ✅ Star reward system
- ✅ Level progression
- ✅ Retry option
- ✅ Hint button
- ✅ Simple, clean UI

### ✅ PHASE 4 — AUDIO + SPEECH SYSTEM (COMPLETED)

Implemented features:
- ✅ Text-to-speech (Web Speech API)
- ✅ "Repeat after me" mode
- ✅ Pronunciation on click
- ✅ Sound feedback:
  - ✔ Correct → happy sound
  - ✖ Wrong → soft retry sound

### ✅ PHASE 5 — REWARD SYSTEM (COMPLETED)

- ✅ Stars ⭐
- ✅ Badges 🏅
- ✅ Level progression 🎯
- ✅ Confetti celebration 🎉
- ✅ Celebration screens
- ✅ Unlock next level

### ✅ PHASE 6 — PARENT DASHBOARD (COMPLETED)

Track:
- ✅ Child progress
- ✅ Completed games
- ✅ Weak areas
- ✅ Score history
- ✅ Learning analytics

## 🛠 TECH STACK

**Frontend:**
- React (Vite)
- Tailwind CSS
- Framer Motion (animations)
- ShadCN UI (components)
- TanStack React Query (data fetching)
- Recharts (analytics)

**Backend:**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Optional:**
- Web Speech API (text-to-speech)
- Confetti animations
- Web Audio API (sound effects)

## 🚀 Getting Started

### Installation

1. **Install Frontend Dependencies:**
   ```bash
   cd e:\ai-dream-builder-main
   npm install
   ```

2. **Install Backend Dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Setup Environment Variables:**
   
   Create `.env` file in the root:
   ```
   VITE_API_URL=http://localhost:5000
   MONGO_URI=mongodb://localhost:27017/EduCare-DS
   PORT=5000
   JWT_SECRET=your_jwt_secret_key
   ```

### Running the Application

**Development:**

Terminal 1 - Frontend:
```bash
npm run dev
```

Terminal 2 - Backend:
```bash
cd server
npm start
```

Visit `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/
│   ├── games/
│   │   ├── AlphabetGame.tsx      # Alphabet learning
│   │   ├── NumberGame.tsx         # Number learning
│   │   ├── ColorShapeGame.tsx     # Colors & shapes
│   │   ├── ObjectMatchGame.tsx    # Object matching
│   │   ├── FamilyConceptGame.tsx  # Family learning
│   │   ├── BoyGirlGame.tsx        # Gender concepts
│   │   ├── ClothesGame.tsx        # Clothing items
│   │   └── TransportGame.tsx      # Transport & vehicles
│   ├── rewards/
│   │   └── RewardAnimations.tsx   # Celebration & rewards
│   └── ui/                        # ShadCN UI components
├── lib/
│   ├── audio.ts                   # Audio & speech utilities
│   ├── accessibility.tsx          # Accessibility features
│   └── auth-context.tsx           # Authentication
├── hooks/
│   ├── useGameProgress.ts         # Game progress tracking
│   └── useGameScores.ts           # Score management
└── pages/
    ├── GamesPage.tsx              # Games hub
    ├── ParentDashboard.tsx        # Parent analytics
    ├── HomePage.tsx               # Landing page
    ├── LoginPage.tsx              # Authentication
    └── ...

server/
├── models/
│   ├── GameProgress.js            # Game progress schema
│   ├── User.js                    # User schema
│   ├── ScheduleItem.js            # Schedule schema
│   └── ...
├── routes/
│   ├── game-progress.js           # Game progress API
│   ├── auth.js                    # Authentication routes
│   ├── children.js                # Children management
│   └── ...
└── middleware/
    └── auth.js                    # JWT authentication
```

## 🎮 How to Use Each Game

### 1. Alphabet Learning
```
- Click "Listen & Learn" to hear each letter
- Tap "Hear Sound" to listen to pronunciation
- Tap "Say Letter" to repeat
- Click "Match Letters" for matching challenge
```

### 2. Number Learning
```
- Choose "Learn 1-20" or "Count Objects"
- See numbers with visual representations
- Tap matching number or count objects
- Earn stars for correct answers
```

### 3. Color & Shape Game
```
- "Learn Colors" - See and hear each color
- "Learn Shapes" - Learn shapes with emojis
- "Match Colors" - Find correct color option
- Progress through all colors/shapes
```

### 4. Object Matching
```
- "Learn Objects" - View each object
- "Match Objects" - Find matching object from options
- Hear pronunciation guide
- Receive instant feedback
```

### 5. Family Concept
```
- "Learn Family" - See family members
- "Identify" - Match family member emoji
- "Family Tree" - Visual family structure
- Learn family relationships
```

### 6. Boy vs Girl
```
- "Learn Differences" - See boy/girl attributes
- "Sort Items" - Categorize clothing items
- Tap correct category
- Earn rewards for accuracy
```

### 7. Clothing Items
```
- "Learn Clothes" - See each clothing item
- "Dress Up" - Add items to character
- "Sort Clothes" - Organize by type
- Build full outfit
```

### 8. Transport
```
- "Learn Vehicles" - See each vehicle
- "Sort by Type" - Land/Water/Air
- "Identify" - Guess vehicle from image
- Learn transportation concepts
```

## ♿ Accessibility Features

Access the accessibility panel (bottom-right corner):

1. **📏 Large Buttons** - Bigger, easier to tap buttons
2. **🔆 High Contrast** - Black background with yellow text
3. **🐢 Slow Animations** - Slower motion animations
4. **🎤 Voice Guide** - Audio instructions
5. **🎯 Simple Mode** - Remove clutter
6. **Text Size** - Normal / Large / Extra Large
7. **Animation Speed** - Normal / Slow / Slowest

## 📊 Parent Dashboard

**Features:**
- 📈 Weekly progress chart
- 🎮 Games played distribution (pie chart)
- 📊 Game performance table
- ⭐ Average accuracy
- 🎯 Score history
- 💡 Learning recommendations
- 🏆 Achievement badges

**Analytics include:**
- Total games played
- Average accuracy
- Days active
- Current streak
- Per-game statistics
- Progress trends

## 🔊 Audio & Speech Features

**Implemented:**
- Text-to-speech pronunciation
- Sound effects:
  - ✔ Correct answer - ascending tones
  - ✖ Wrong answer - low tone
  - 🎉 Reward - celebratory tones
- Audio context: "A for Apple"
- Adjustable speech rate and pitch

**Example:**
```javascript
import { speak, speakWithContext, playSound } from '@/lib/audio';

// Basic speech
speak("Hello");

// Speech with context
speakWithContext("A", "Apple");

// Sound effects
playSound('correct');  // Ascending tones
playSound('wrong');    // Low tone
playSound('reward');   // Celebration sound
```

## 🎁 Reward System

**Components:**
- Star animations (⭐)
- Badge rewards (🏅)
- Level up celebrations (🎯)
- Confetti effects (🎉)
- Perfect score animations (💯)
- Floating points (+10 ⭐)

**Triggered on:**
- Correct answer
- Game completion
- Achievement unlocked
- Streak reached
- New level

## 📡 Backend API

### Game Progress Endpoints

**Save Game Progress:**
```
POST /api/game-progress
{
  "childId": "user_id",
  "gameType": "alphabet",
  "score": 85,
  "maxScore": 100,
  "timeSpent": 120,
  "difficulty": "medium"
}
```

**Fetch Progress:**
```
GET /api/game-progress/:childId
```

**Get Statistics:**
```
GET /api/game-progress/:childId/stats?period=week&gameType=alphabet
```

**Get Badges:**
```
GET /api/game-progress/:childId/badges
```

## 🎯 Frontend Hooks

**Game Progress:**
```javascript
import { useGameProgress, useGameStats, useSaveGameProgress } from '@/hooks/useGameProgress';

// Fetch progress
const { data: progress } = useGameProgress(childId);

// Fetch stats
const { data: stats } = useGameStats(childId, 'week');

// Save progress
const { mutate: saveProgress } = useSaveGameProgress();
saveProgress({
  childId,
  gameType: 'alphabet',
  score: 85,
  maxScore: 100
});
```

## 🎨 Customization

### Modify Game Content

**Alphabet Game** - [AlphabetGame.tsx](src/components/games/AlphabetGame.tsx)
```javascript
const ALPHABET_DATA: AlphabetLetter[] = [
  { letter: 'A', example: 'Apple', emoji: '🍎' },
  // Add more letters...
];
```

**Number Game** - [NumberGame.tsx](src/components/games/NumberGame.tsx)
```javascript
const NUMBER_DATA = Array.from({ length: 20 }, ...);
```

**Colors** - [ColorShapeGame.tsx](src/components/games/ColorShapeGame.tsx)
```javascript
const COLORS: ColorShape[] = [
  { name: 'Red', color: '#ef4444', ... },
  // Add more colors...
];
```

### Add New Game

1. Create component in `src/components/games/NewGame.tsx`
2. Import in `GamesPageNew.tsx`
3. Add to GAMES array:
```javascript
const GAMES = [
  // ... existing games
  { id: 'new-game', title: 'New Game', emoji: '🎮', ... }
];
```

## 🐛 Troubleshooting

**Speech not working?**
- Check browser support (Chrome, Edge, Safari)
- Enable Web Speech API
- Check microphone permissions

**Animations too fast?**
- Use accessibility panel to set "Slowest"
- Or modify `getAnimationDuration()` in accessibility.tsx

**Database connection failed?**
- Ensure MongoDB is running: `mongod`
- Check MONGO_URI in .env
- Verify connection string format

**Games not loading?**
- Clear browser cache
- Check console for errors
- Ensure all dependencies installed

## 📝 Data Models

**GameProgress Schema:**
```javascript
{
  childId: ObjectId (ref: User),
  gameType: String,
  score: Number,
  maxScore: Number,
  percentage: String,
  timeSpent: Number (seconds),
  difficulty: String (easy/medium/hard),
  sessionId: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚦 Best Practices

1. **Keep Sessions Short** - 5-10 minutes per game
2. **Use Rewards** - Celebrate every achievement
3. **Vary Content** - Mix different game types
4. **Monitor Progress** - Check parent dashboard regularly
5. **Accessibility First** - Enable accessibility features
6. **Audio Feedback** - Keep speech rate slow (0.8)
7. **Simple UI** - Avoid overwhelming interface
8. **Large Buttons** - Make all interactive elements big

## 📚 Learning Outcomes

Children will learn:
- ✅ Alphabets (A-Z)
- ✅ Numbers (1-20)
- ✅ Colors (6+ colors)
- ✅ Shapes (5 shapes)
- ✅ Objects (20+ everyday items)
- ✅ Family concepts
- ✅ Gender awareness
- ✅ Clothing vocabulary
- ✅ Transport types
- ✅ Counting skills
- ✅ Matching abilities
- ✅ Fine motor skills

## 🎓 Cognitive Development

Games target:
- **Visual Processing** - Colors, shapes, objects
- **Auditory Processing** - Sound, speech, pronunciation
- **Memory** - Matching, recall, sequences
- **Motor Skills** - Tapping, dragging
- **Attention** - Focus, sustained engagement
- **Concept Formation** - Categories, relationships
- **Social Awareness** - Family, gender concepts

## 📞 Support & Contact

For issues or feature requests, please refer to the documentation or contact the development team.

## 📄 License

This project is designed for special education and therapeutic use. Please respect copyright and accessibility guidelines.

---

**Happy Learning! 🌟**
