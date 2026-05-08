import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface GameObject {
  name: string;
  emoji: string;
}

const GAME_OBJECTS: GameObject[] = [
  { name: 'Apple',    emoji: '🍎' },
  { name: 'Ball',     emoji: '⚽' },
  { name: 'Cat',      emoji: '🐱' },
  { name: 'Dog',      emoji: '🐶' },
  { name: 'Elephant', emoji: '🐘' },
  { name: 'Fish',     emoji: '🐟' },
  { name: 'Banana',   emoji: '🍌' },
  { name: 'House',    emoji: '🏠' },
  { name: 'Car',      emoji: '🚗' },
  { name: 'Flower',   emoji: '🌸' },
  { name: 'Sun',      emoji: '☀️' },
  { name: 'Moon',     emoji: '🌙' },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

// Generate 3 unique options always including the correct one — no duplicates
function genOptions(correct: GameObject): GameObject[] {
  const others = GAME_OBJECTS.filter(o => o.name !== correct.name);
  const picked = others.sort(() => Math.random() - 0.5).slice(0, 2);
  return [correct, ...picked].sort(() => Math.random() - 0.5);
}

export default function ObjectMatchGame({ onBack }: { onBack?: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'match' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn';

  const current = GAME_OBJECTS[currentIndex];

  // Stable options per round — recalculate only when index changes
  const matchOptions = useMemo(
    () => genOptions(current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIndex]
  );

  const handleNext = useCallback(() => {
    setFeedback(null); setPickedName(null);
    if (currentIndex < GAME_OBJECTS.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  }, [currentIndex]);

  const handlePick = (obj: GameObject) => {
    if (feedback) return;
    setPickedName(obj.name);
    const ok = obj.name === current.name;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setPickedName(null); setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-green-100 to-blue-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          {onBack && <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>}
          <div className="text-8xl mb-6">🎁</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Object Matching</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-green-500 hover:bg-green-600">
              📚 Learn Objects
            </Button>
            <Button onClick={() => setGameMode('match')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
              🎯 Match Objects
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Complete ───────────────────────────────────────────────────────────────
  if (gameComplete) {
    return (
      <GameComplete
        score={score}
        total={GAME_OBJECTS.length}
        isLearnMode={isLearnMode}
        learnLabel={`You learned ${GAME_OBJECTS.length} objects! 🎁`}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  const Header = () => (
    <div className="flex items-center justify-between mb-6">
      <BackBtn onBack={() => setGameMode(null)} />
      <span className="font-bold text-green-600 text-xl">Score: {score} · {currentIndex + 1}/{GAME_OBJECTS.length}</span>
    </div>
  );

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-green-50 to-blue-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl mb-6"
              animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              {current.emoji}
            </motion.div>
            <h2 className="text-5xl font-bold text-gray-800 mb-4">{current.name.toUpperCase()}</h2>
            <p className="text-xl text-gray-500 mb-8 italic">Can you find this around you?</p>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(current.name)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-green-500 hover:bg-green-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNext} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-green-500 to-blue-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / GAME_OBJECTS.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Match mode ─────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-green-50 to-blue-50 p-4">
      <Header />
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Find the matching object!</h2>
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {current.emoji}
          </motion.div>
          <h3 className="text-4xl font-bold text-gray-800 mb-4">{current.name}</h3>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak(`Find the ${current.name}`)} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
          </div>
        </motion.div>

        {/* Options — all neutral, no pre-highlighting */}
        <div className="grid grid-cols-3 gap-4">
          {matchOptions.map((obj, idx) => {
            const isPicked = pickedName === obj.name;
            const isCorrect = isPicked && feedback === 'correct';
            const isWrong = isPicked && feedback === 'wrong';
            const isReveal = !isPicked && feedback === 'wrong' && obj.name === current.name;
            return (
              <motion.button key={obj.name} whileTap={{ scale: 0.93 }}
                onClick={() => handlePick(obj)} disabled={!!feedback}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className={`min-h-[120px] rounded-3xl border-4 font-bold text-7xl transition-all flex items-center justify-center
                  ${isCorrect ? 'bg-green-100 border-green-400 scale-110' : ''}
                  ${isWrong ? 'bg-red-100 border-red-400 scale-95' : ''}
                  ${isReveal ? 'bg-green-100 border-green-400' : ''}
                  ${!isCorrect && !isWrong && !isReveal ? 'bg-gray-100 border-gray-200 hover:border-green-400' : ''}`}>
                {obj.emoji}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
              <span className="text-5xl block">🎉</span>
              <p className="font-bold text-2xl text-green-600 mt-1">Great! That's a {current.name}!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
              <span className="text-5xl block">💪</span>
              <p className="font-bold text-2xl text-orange-500 mt-1">It was the {current.name}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-green-500 to-blue-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / GAME_OBJECTS.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
