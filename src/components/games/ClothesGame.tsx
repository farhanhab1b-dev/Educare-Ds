import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface Clothing {
  name: string;
  emoji: string;
  description: string;
  bodyPart: string;
}

const CLOTHES: Clothing[] = [
  { name: 'Shirt',   emoji: '👕', description: 'Wear on top',    bodyPart: 'chest'     },
  { name: 'Pants',   emoji: '👖', description: 'Wear on legs',   bodyPart: 'legs'      },
  { name: 'Shoes',   emoji: '👞', description: 'Wear on feet',   bodyPart: 'feet'      },
  { name: 'Hat',     emoji: '🎩', description: 'Wear on head',   bodyPart: 'head'      },
  { name: 'Dress',   emoji: '👗', description: 'Full outfit',    bodyPart: 'full body' },
  { name: 'Jacket',  emoji: '🧥', description: 'Keeps you warm', bodyPart: 'chest'     },
  { name: 'Socks',   emoji: '🧦', description: 'Wear on feet',   bodyPart: 'feet'      },
  { name: 'Gloves',  emoji: '🧤', description: 'Wear on hands',  bodyPart: 'hands'     },
];

// Body part sort bins
const BODY_BINS = [
  { label: 'Head',      emoji: '🧢', parts: ['head'] },
  { label: 'Body',      emoji: '👕', parts: ['chest', 'full body'] },
  { label: 'Legs/Feet', emoji: '👖', parts: ['legs', 'feet'] },
  { label: 'Hands',     emoji: '🤲', parts: ['hands'] },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

export default function ClothesGame({ onBack }: { onBack: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'dress-up' | 'sort' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const [dressUpItems, setDressUpItems] = useState<string[]>([]);
  const isLearnMode = gameMode === 'learn' || gameMode === 'dress-up';

  const current = CLOTHES[currentIndex];

  const handleNext = () => {
    setFeedback(null); setWrongBin(null);
    if (currentIndex < CLOTHES.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  };

  const handleBin = (bin: typeof BODY_BINS[0]) => {
    if (feedback) return;
    const ok = bin.parts.includes(current.bodyPart);
    setFeedback(ok ? 'correct' : 'wrong');
    if (!ok) setWrongBin(bin.label);
    if (ok) setScore(s => s + 10);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setWrongBin(null); setGameComplete(false); setGameMode(null);
    setDressUpItems([]);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-purple-100 to-orange-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>
          <div className="text-8xl mb-6">👕</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Learn Clothes</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
              📚 Learn Clothes
            </Button>
            <Button onClick={() => setGameMode('dress-up')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
              👗 Dress Up
            </Button>
            <Button onClick={() => setGameMode('sort')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
              🎯 Sort by Body Part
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
        total={CLOTHES.length}
        isLearnMode={isLearnMode}
        learnLabel={`You learned ${CLOTHES.length} clothing items! 👕👗`}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-purple-50 to-orange-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <span className="font-bold text-purple-600 text-xl">{currentIndex + 1}/{CLOTHES.length}</span>
        </div>
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl mb-6" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              {current.emoji}
            </motion.div>
            <h2 className="text-5xl font-bold text-purple-600 mb-3">{current.name}</h2>
            <p className="text-2xl text-gray-700 mb-2">{current.description}</p>
            <p className="text-xl text-gray-500 mb-8">Worn on: <strong>{current.bodyPart}</strong></p>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(current.name)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNext} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-purple-500 to-orange-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / CLOTHES.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Dress-up mode ──────────────────────────────────────────────────────────
  if (gameMode === 'dress-up') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-purple-50 to-orange-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <h1 className="text-2xl font-bold text-gray-800">Dress Up! 👗</h1>
          <span className="font-bold text-purple-600">{dressUpItems.length}/{CLOTHES.length} ⭐</span>
        </div>
        <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Tap clothes to dress up!</h2>
          <div className="text-8xl mb-6">👧</div>
          <div className="flex flex-wrap gap-3 justify-center mb-8 min-h-[60px]">
            {dressUpItems.map(item => (
              <motion.span key={item} initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-5xl">
                {CLOTHES.find(c => c.name === item)?.emoji}
              </motion.span>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {CLOTHES.map(cloth => (
              <motion.button key={cloth.name} whileTap={{ scale: 0.9 }}
                onClick={() => {
                  if (!dressUpItems.includes(cloth.name)) {
                    setDressUpItems(prev => [...prev, cloth.name]);
                    setScore(s => s + 5);
                    speak(cloth.name);
                  }
                }}
                className={`p-4 rounded-2xl text-4xl transition-all border-4 ${
                  dressUpItems.includes(cloth.name)
                    ? 'bg-green-100 border-green-400 scale-105'
                    : 'bg-gray-100 border-gray-200 hover:border-purple-300'
                }`}>
                {cloth.emoji}
              </motion.button>
            ))}
          </div>
          {dressUpItems.length === CLOTHES.length && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <p className="text-3xl font-bold text-green-600 mb-4">Perfect Outfit! 🎉</p>
              <Button onClick={() => { setGameMode(null); setDressUpItems([]); }} size="lg"
                className="h-14 text-lg font-bold rounded-2xl bg-green-500 hover:bg-green-600">
                Continue 🎯
              </Button>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  // ── Sort mode ──────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-purple-50 to-orange-50 p-4">
      <div className="flex items-center justify-between mb-6">
        <BackBtn onBack={() => setGameMode(null)} />
        <span className="font-bold text-purple-600 text-xl">Score: {score} · {currentIndex + 1}/{CLOTHES.length}</span>
      </div>
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Where on your body?</h2>
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {current.emoji}
          </motion.div>
          <h3 className="text-4xl font-bold text-gray-800 mb-4">{current.name}</h3>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak(current.name)} variant="outline" className="h-12 px-5 text-base font-bold rounded-xl">
              🔊 Hear
            </Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">
              ⏭ Skip
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          {BODY_BINS.map(bin => {
            const isCorrect = feedback === 'correct' && bin.parts.includes(current.bodyPart);
            const isWrong = feedback === 'wrong' && bin.label === wrongBin;
            const isReveal = feedback === 'wrong' && bin.parts.includes(current.bodyPart);
            return (
              <motion.button key={bin.label} whileTap={{ scale: 0.93 }}
                animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
                onClick={() => handleBin(bin)} disabled={!!feedback}
                className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-bold text-xl transition-all flex flex-col items-center justify-center gap-1 p-4
                  ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                  ${!isCorrect && !isWrong && !isReveal ? 'bg-card border-gray-200 text-gray-800 hover:border-purple-400' : ''}`}>
                <span className="text-4xl">{bin.emoji}</span>
                <span className="text-base">{bin.label}</span>
              </motion.button>
            );
          })}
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
              <p className="font-bold text-2xl text-orange-500 mt-1">It goes on your {current.bodyPart}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-purple-500 to-orange-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / CLOTHES.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
