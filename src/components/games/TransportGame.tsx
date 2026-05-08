import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface Vehicle {
  name: string;
  emoji: string;
  type: 'land' | 'water' | 'air';
}

const VEHICLES: Vehicle[] = [
  { name: 'Car',         emoji: '🚗', type: 'land'  },
  { name: 'Bus',         emoji: '🚌', type: 'land'  },
  { name: 'Bike',        emoji: '🏍️', type: 'land'  },
  { name: 'Train',       emoji: '🚂', type: 'land'  },
  { name: 'Boat',        emoji: '⛵', type: 'water' },
  { name: 'Ship',        emoji: '🚢', type: 'water' },
  { name: 'Airplane',    emoji: '✈️', type: 'air'   },
  { name: 'Helicopter',  emoji: '🚁', type: 'air'   },
];

const TYPE_CONFIG = {
  land:  { label: '🌍 Land',  bg: 'bg-green-500',  border: 'border-green-600' },
  water: { label: '💧 Water', bg: 'bg-blue-500',   border: 'border-blue-600'  },
  air:   { label: '☁️ Sky',   bg: 'bg-yellow-400', border: 'border-yellow-500'},
};

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

export default function TransportGame({ onBack }: { onBack: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'sort' | 'identify' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongType, setWrongType] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn';

  const current = VEHICLES[currentIndex];

  const handleNext = () => {
    setFeedback(null); setWrongType(null);
    if (currentIndex < VEHICLES.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  };

  // Stable identify options per round
  const identifyOptions = useMemo(() => {
    const others = VEHICLES.filter(v => v.name !== current.name);
    const picked = others.sort(() => Math.random() - 0.5).slice(0, 3);
    return [current, ...picked].sort(() => Math.random() - 0.5);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const handleSortType = (type: 'land' | 'water' | 'air') => {
    if (feedback) return;
    const ok = type === current.type;
    setFeedback(ok ? 'correct' : 'wrong');
    if (!ok) setWrongType(type);
    if (ok) setScore(s => s + 15);
    setTimeout(handleNext, 1000);
  };

  const handleIdentify = (vehicle: Vehicle) => {
    if (feedback) return;
    const ok = vehicle.name === current.name;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 15);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setWrongType(null); setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-100 to-yellow-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>
          <div className="text-8xl mb-6">🚗</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Transport & Vehicles</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
              🚀 Learn Vehicles
            </Button>
            <Button onClick={() => setGameMode('sort')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-yellow-500 hover:bg-yellow-600">
              🎯 Sort by Type
            </Button>
            <Button onClick={() => setGameMode('identify')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
              🔍 Identify Vehicle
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
        total={VEHICLES.length}
        isLearnMode={isLearnMode}
        learnLabel={`You learned ${VEHICLES.length} vehicles! 🚗✈️⛵`}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-yellow-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <span className="font-bold text-blue-600 text-xl">{currentIndex + 1}/{VEHICLES.length}</span>
        </div>
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl mb-6" animate={{ x: [0, 15, -15, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              {current.emoji}
            </motion.div>
            <h2 className="text-5xl font-bold text-blue-600 mb-3">{current.name}</h2>
            <p className="text-2xl text-gray-700 mb-8">
              Travels on {current.type === 'land' ? '🌍 Land' : current.type === 'water' ? '💧 Water' : '☁️ Sky'}
            </p>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(current.name)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNext} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-blue-500 to-yellow-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / VEHICLES.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Sort mode ──────────────────────────────────────────────────────────────
  if (gameMode === 'sort') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-yellow-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <span className="font-bold text-blue-600 text-xl">Score: {score} · {currentIndex + 1}/{VEHICLES.length}</span>
        </div>
        <div className="max-w-lg mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Where does it travel?</h2>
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

          <div className="grid grid-cols-3 gap-4">
            {(Object.entries(TYPE_CONFIG) as [keyof typeof TYPE_CONFIG, typeof TYPE_CONFIG['land']][]).map(([type, cfg]) => {
              const isCorrect = feedback === 'correct' && type === current.type;
              const isWrong = feedback === 'wrong' && type === wrongType;
              const isReveal = feedback === 'wrong' && type === current.type;
              return (
                <motion.button key={type} whileTap={{ scale: 0.93 }}
                  animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
                  onClick={() => handleSortType(type)} disabled={!!feedback}
                  className={`min-h-[90px] rounded-3xl border-4 font-bold text-xl transition-all flex items-center justify-center
                    ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                    ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                    ${!isCorrect && !isWrong && !isReveal ? `${cfg.bg} ${cfg.border} text-white` : ''}`}>
                  {cfg.label}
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
                <p className="font-bold text-2xl text-orange-500 mt-1">
                  {current.name} travels on {current.type === 'land' ? 'Land' : current.type === 'water' ? 'Water' : 'Sky'}!
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
            <motion.div className="bg-gradient-to-r from-blue-500 to-yellow-500 h-4 rounded-full"
              animate={{ width: `${((currentIndex + 1) / VEHICLES.length) * 100}%` }} />
          </div>
        </div>
      </div>
    );
  }

  // ── Identify mode ──────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-yellow-50 p-4">
      <div className="flex items-center justify-between mb-6">
        <BackBtn onBack={() => setGameMode(null)} />
        <span className="font-bold text-blue-600 text-xl">Score: {score} · {currentIndex + 1}/{VEHICLES.length}</span>
      </div>
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">What vehicle is this?</h2>
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
            {current.emoji}
          </motion.div>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak('What vehicle is this?')} variant="outline" className="h-12 px-5 text-base font-bold rounded-xl">
              🔊 Hint
            </Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">
              ⏭ Skip
            </Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-2 gap-4">
          {identifyOptions.map(vehicle => {
            const isCorrect = feedback !== null && vehicle.name === current.name;
            return (
              <motion.button key={vehicle.name} whileTap={{ scale: 0.93 }}
                onClick={() => handleIdentify(vehicle)} disabled={!!feedback}
                className={`p-5 rounded-3xl border-4 font-bold text-xl transition-all min-h-[90px] flex items-center justify-center gap-2
                  ${isCorrect ? 'bg-green-100 border-green-400 text-green-700' : 'bg-card border-gray-200 text-gray-800 hover:border-blue-400'}`}>
                <span className="text-4xl">{vehicle.emoji}</span>
                <span>{vehicle.name}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
              <span className="text-5xl block">🎉</span>
              <p className="font-bold text-2xl text-green-600 mt-1">Correct! It's a {current.name}!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
              <span className="text-5xl block">💪</span>
              <p className="font-bold text-2xl text-orange-500 mt-1">It was a {current.name}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-blue-500 to-yellow-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / VEHICLES.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
