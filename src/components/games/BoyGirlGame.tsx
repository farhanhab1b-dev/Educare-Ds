import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface Item {
  name: string;
  emoji: string;
  category: 'boy' | 'girl' | 'both';
}

const ITEMS: Item[] = [
  { name: 'Shirt',       emoji: '👕', category: 'both' },
  { name: 'Pants',       emoji: '👖', category: 'both' },
  { name: 'Dress',       emoji: '👗', category: 'girl' },
  { name: 'Hat',         emoji: '🎩', category: 'both' },
  { name: 'Shoes',       emoji: '👞', category: 'both' },
  { name: 'Bow',         emoji: '🎀', category: 'girl' },
  { name: 'Tie',         emoji: '👔', category: 'boy'  },
  { name: 'Jacket',      emoji: '🧥', category: 'both' },
  { name: 'Handbag',     emoji: '👜', category: 'girl' },
  { name: 'Cap',         emoji: '🧢', category: 'boy'  },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

export default function BoyGirlGame({ onBack }: { onBack: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'sort' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn';

  const current = ITEMS[currentIndex];

  const handleNext = () => {
    setFeedback(null);
    if (currentIndex < ITEMS.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  };

  const handleSelectCategory = (category: 'boy' | 'girl') => {
    if (feedback) return;
    const ok =
      (category === 'boy'  && (current.category === 'boy'  || current.category === 'both')) ||
      (category === 'girl' && (current.category === 'girl' || current.category === 'both'));
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-100 to-pink-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>
          <div className="text-8xl mb-6">👦👧</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Boy vs Girl</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
              👀 Learn Differences
            </Button>
            <Button onClick={() => setGameMode('sort')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
              🎯 Sort Items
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
        total={ITEMS.length}
        isLearnMode={isLearnMode}
        learnLabel="You learned about boy and girl items! 👦👧"
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-pink-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <h1 className="text-2xl font-bold text-gray-800">Boy vs Girl</h1>
          <div />
        </div>
        <div className="max-w-2xl mx-auto grid grid-cols-2 gap-6">
          <div className="bg-blue-500 rounded-3xl p-8 text-center text-white">
            <div className="text-7xl mb-4">👦</div>
            <h2 className="text-3xl font-bold mb-4">Boys</h2>
            <div className="space-y-2 text-lg text-left">
              <p>👕 Shirts & Pants</p>
              <p>👔 Ties</p>
              <p>🧢 Caps</p>
              <p>🧥 Jackets</p>
              <p>👞 Shoes</p>
            </div>
          </div>
          <div className="bg-pink-500 rounded-3xl p-8 text-center text-white">
            <div className="text-7xl mb-4">👧</div>
            <h2 className="text-3xl font-bold mb-4">Girls</h2>
            <div className="space-y-2 text-lg text-left">
              <p>👗 Dresses</p>
              <p>🎀 Bows</p>
              <p>👜 Handbags</p>
              <p>🧥 Jackets</p>
              <p>👞 Shoes</p>
            </div>
          </div>
        </div>
        <div className="text-center mt-8">
          <Button onClick={() => setGameMode('sort')} size="lg"
            className="h-16 px-10 text-xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
            🎯 Now Sort Items!
          </Button>
        </div>
      </div>
    );
  }

  // ── Sort mode ──────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-pink-50 p-4">
      <div className="flex items-center justify-between mb-6">
        <BackBtn onBack={() => setGameMode(null)} />
        <span className="font-bold text-purple-600 text-xl">Score: {score} · {currentIndex + 1}/{ITEMS.length}</span>
      </div>
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Where does this belong?</h2>
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-10 text-center mb-6">
          <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {current.emoji}
          </motion.div>
          <h3 className="text-4xl font-bold text-gray-800 mb-4">{current.name}</h3>
          <div className="flex gap-3 justify-center mb-2">
            <Button onClick={() => speak(current.name)} variant="outline" className="h-12 px-5 text-base font-bold rounded-xl">
              🔊 Hear
            </Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">
              ⏭ Skip
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-5">
          {(['boy', 'girl'] as const).map(cat => (
            <motion.button key={cat} whileTap={{ scale: 0.93 }}
              onClick={() => handleSelectCategory(cat)} disabled={!!feedback}
              className={`p-8 rounded-3xl text-2xl font-bold border-4 min-h-[120px] transition-all
                ${cat === 'boy'  ? 'bg-blue-500 text-white border-blue-600 hover:bg-blue-600' : ''}
                ${cat === 'girl' ? 'bg-pink-500 text-white border-pink-600 hover:bg-pink-600' : ''}`}>
              {cat === 'boy' ? '👦 Boy' : '👧 Girl'}
            </motion.button>
          ))}
        </div>

        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
              <span className="text-5xl block">🎉</span>
              <p className="font-bold text-2xl text-green-600 mt-1">Correct!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
              <span className="text-5xl block">💪</span>
              <p className="font-bold text-2xl text-orange-500 mt-1">
                {current.category === 'both' ? 'Both can wear it!' : `It belongs to ${current.category}!`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-blue-500 to-pink-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / ITEMS.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
