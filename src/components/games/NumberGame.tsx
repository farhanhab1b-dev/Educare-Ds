import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface NumberLesson {
  number: number;
  word: string;
  emoji: string;
}

const NUMBER_DATA: NumberLesson[] = Array.from({ length: 20 }, (_, i) => {
  const num = i + 1;
  const emojis = ['🍎','⭐','🎈','🎀','🐝','🦋','🌺','🍕','🎂','🎁','🐠','🦖','🐢','🐙','🦑','🐌','🦗','🐛','🦂','🕷️'];
  const words = ['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
  return { number: num, word: words[i], emoji: emojis[i] };
});

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

// Generate 4 random unique options that include the correct answer
function genOptions(correct: number, max: number): number[] {
  const pool = new Set<number>([correct]);
  let attempts = 0;
  while (pool.size < 4 && attempts < 100) {
    const r = Math.floor(Math.random() * max) + 1;
    if (r !== correct) pool.add(r);
    attempts++;
  }
  return [...pool].sort(() => Math.random() - 0.5);
}

export default function NumberGame({ onBack }: { onBack?: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'count' | 'match' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [pickedNum, setPickedNum] = useState<number | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn';

  const current = NUMBER_DATA[currentIndex];

  // Stable options per round — only recalculate when index changes
  const countOptions = useMemo(
    () => genOptions(current.number, Math.min(current.number + 4, 10)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIndex]
  );
  const matchOptions = useMemo(
    () => genOptions(current.number, 20),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIndex]
  );

  const handleNext = useCallback(() => {
    setFeedback(null); setPickedNum(null);
    if (currentIndex < NUMBER_DATA.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  }, [currentIndex]);

  const handlePick = (num: number) => {
    if (feedback) return;
    setPickedNum(num);
    const ok = num === current.number;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setPickedNum(null); setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-yellow-100 to-orange-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          {onBack && <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>}
          <div className="text-8xl mb-6">🔢</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Learn Numbers</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-yellow-500 hover:bg-yellow-600">
              📚 Learn 1–20
            </Button>
            <Button onClick={() => setGameMode('count')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
              🔢 Count Objects
            </Button>
            <Button onClick={() => setGameMode('match')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-red-500 hover:bg-red-600">
              🎯 Match Numbers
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
        total={NUMBER_DATA.length}
        isLearnMode={isLearnMode}
        learnLabel={`You learned numbers 1 to ${NUMBER_DATA.length}! 🔢`}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  // ── Shared header ──────────────────────────────────────────────────────────
  const Header = () => (
    <div className="flex items-center justify-between mb-6">
      <BackBtn onBack={() => setGameMode(null)} />
      <span className="font-bold text-orange-600 text-xl">Score: {score} · {currentIndex + 1}/{NUMBER_DATA.length}</span>
    </div>
  );

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-yellow-50 to-orange-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl font-bold mb-4 text-yellow-600"
              animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}>
              {current.number}
            </motion.div>
            <h2 className="text-4xl font-bold text-gray-800 mb-6">{current.word.toUpperCase()}</h2>
            <div className="flex flex-wrap justify-center gap-2 mb-8 min-h-[80px] items-center">
              {Array.from({ length: current.number }).map((_, i) => (
                <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.08 }}
                  className="text-4xl">{current.emoji}</motion.span>
              ))}
            </div>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(current.word)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNext} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-yellow-500 to-orange-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / NUMBER_DATA.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Count mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'count') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-yellow-50 to-orange-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">How many do you see?</h2>
          <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
            <div className="flex flex-wrap justify-center gap-3 min-h-[100px] items-center mb-4">
              {Array.from({ length: current.number }).map((_, i) => (
                <motion.span key={i} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }} className="text-6xl">{current.emoji}</motion.span>
              ))}
            </div>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => speak(`Count them! How many ${current.word}s?`)} variant="outline"
                className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
              <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
                className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
            </div>
          </motion.div>

          {/* Options — all same neutral color, no pre-highlighting */}
          <div className="grid grid-cols-4 gap-3">
            {countOptions.map(num => {
              const isPicked = pickedNum === num;
              const isCorrect = isPicked && feedback === 'correct';
              const isWrong = isPicked && feedback === 'wrong';
              const isReveal = !isPicked && feedback === 'wrong' && num === current.number;
              return (
                <motion.button key={num} whileTap={{ scale: 0.9 }}
                  onClick={() => handlePick(num)} disabled={!!feedback}
                  className={`min-h-[80px] rounded-2xl font-bold text-3xl border-4 transition-all
                    ${isCorrect ? 'bg-green-100 border-green-400 text-green-700' : ''}
                    ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                    ${isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                    ${!isCorrect && !isWrong && !isReveal ? 'bg-gray-100 border-gray-200 text-gray-800 hover:border-orange-400' : ''}`}>
                  {num}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {feedback === 'correct' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
                <span className="text-5xl block">🎉</span>
                <p className="font-bold text-2xl text-green-600 mt-1">Correct! It's {current.number}!</p>
              </motion.div>
            )}
            {feedback === 'wrong' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
                <span className="text-5xl block">💪</span>
                <p className="font-bold text-2xl text-orange-500 mt-1">It was {current.number}!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ── Match mode ─────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-yellow-50 to-orange-50 p-4">
      <Header />
      <div className="max-w-lg mx-auto">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Find the number: <span className="text-yellow-600">{current.number}</span>
        </h2>
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <div className="text-8xl font-bold text-yellow-600 mb-4">{current.number}</div>
          <div className="flex flex-wrap justify-center gap-1 min-h-[48px] items-center mb-4">
            {Array.from({ length: current.number }).map((_, i) => (
              <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.05 }}
                className="text-3xl">{current.emoji}</motion.span>
            ))}
          </div>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak(`Find the number ${current.number}`)} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
          </div>
        </motion.div>

        <div className="grid grid-cols-4 gap-3">
          {matchOptions.map(num => {
            const isPicked = pickedNum === num;
            const isCorrect = isPicked && feedback === 'correct';
            const isWrong = isPicked && feedback === 'wrong';
            const isReveal = !isPicked && feedback === 'wrong' && num === current.number;
            return (
              <motion.button key={num} whileTap={{ scale: 0.9 }}
                onClick={() => handlePick(num)} disabled={!!feedback}
                className={`min-h-[80px] rounded-2xl font-bold text-3xl border-4 transition-all
                  ${isCorrect ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                  ${isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${!isCorrect && !isWrong && !isReveal ? 'bg-gray-100 border-gray-200 text-gray-800 hover:border-orange-400' : ''}`}>
                {num}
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
              <p className="font-bold text-2xl text-orange-500 mt-1">It was {current.number}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-yellow-500 to-orange-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / NUMBER_DATA.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
