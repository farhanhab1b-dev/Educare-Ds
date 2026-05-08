import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface AlphabetLetter {
  letter: string;
  example: string;
  emoji: string;
}

const ALPHABET_DATA: AlphabetLetter[] = [
  { letter: 'A', example: 'Apple',     emoji: '🍎' },
  { letter: 'B', example: 'Ball',      emoji: '⚽' },
  { letter: 'C', example: 'Cat',       emoji: '🐱' },
  { letter: 'D', example: 'Dog',       emoji: '🐶' },
  { letter: 'E', example: 'Elephant',  emoji: '🐘' },
  { letter: 'F', example: 'Fish',      emoji: '🐟' },
  { letter: 'G', example: 'Giraffe',   emoji: '🦒' },
  { letter: 'H', example: 'House',     emoji: '🏠' },
  { letter: 'I', example: 'Ice Cream', emoji: '🍦' },
  { letter: 'J', example: 'Jellyfish', emoji: '🪼' },
  { letter: 'K', example: 'Kite',      emoji: '🪁' },
  { letter: 'L', example: 'Lion',      emoji: '🦁' },
  { letter: 'M', example: 'Monkey',    emoji: '🐵' },
  { letter: 'N', example: 'Nest',      emoji: '🪺' },
  { letter: 'O', example: 'Orange',    emoji: '🍊' },
  { letter: 'P', example: 'Penguin',   emoji: '🐧' },
  { letter: 'Q', example: 'Queen',     emoji: '👑' },
  { letter: 'R', example: 'Rabbit',    emoji: '🐰' },
  { letter: 'S', example: 'Sun',       emoji: '☀️' },
  { letter: 'T', example: 'Tiger',     emoji: '🐯' },
  { letter: 'U', example: 'Umbrella',  emoji: '☂️' },
  { letter: 'V', example: 'Violin',    emoji: '🎻' },
  { letter: 'W', example: 'Watch',     emoji: '⌚' },
  { letter: 'X', example: 'Xylophone', emoji: '🎵' },
  { letter: 'Y', example: 'Yo-yo',     emoji: '🪀' },
  { letter: 'Z', example: 'Zebra',     emoji: '🦓' },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

// Generate 4 unique letter options that always include the correct one
function genLetterOptions(correct: AlphabetLetter): AlphabetLetter[] {
  const others = ALPHABET_DATA.filter(l => l.letter !== correct.letter);
  const picked = others.sort(() => Math.random() - 0.5).slice(0, 3);
  return [correct, ...picked].sort(() => Math.random() - 0.5);
}

export default function AlphabetGame({ onBack }: { onBack?: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'match' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [pickedLetter, setPickedLetter] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn';

  const current = ALPHABET_DATA[currentIndex];

  // Stable options per round — recalculate only when index changes
  const matchOptions = useMemo(
    () => genLetterOptions(current),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIndex]
  );

  const handleNext = useCallback(() => {
    setFeedback(null); setPickedLetter(null);
    if (currentIndex < ALPHABET_DATA.length - 1) setCurrentIndex(i => i + 1);
    else setGameComplete(true);
  }, [currentIndex]);

  const handlePick = (letter: AlphabetLetter) => {
    if (feedback) return;
    setPickedLetter(letter.letter);
    const ok = letter.letter === current.letter;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNext, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setPickedLetter(null); setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-100 to-purple-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          {onBack && <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>}
          <div className="text-8xl mb-6">🔤</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Learn Alphabet</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
              👂 Listen & Learn
            </Button>
            <Button onClick={() => setGameMode('match')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
              🎯 Match Letters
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
        total={ALPHABET_DATA.length}
        isLearnMode={isLearnMode}
        learnLabel="You learned all 26 letters A to Z! 🔤"
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  const Header = () => (
    <div className="flex items-center justify-between mb-6">
      <BackBtn onBack={() => setGameMode(null)} />
      <span className="font-bold text-purple-600 text-xl">Score: {score} · {currentIndex + 1}/{ALPHABET_DATA.length}</span>
    </div>
  );

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl font-bold mb-6 text-blue-600"
              animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}>
              {current.letter}
            </motion.div>
            <motion.div className="text-8xl mb-6" animate={{ y: [-8, 8, -8] }} transition={{ duration: 2, repeat: Infinity }}>
              {current.emoji}
            </motion.div>
            <h2 className="text-4xl font-bold text-gray-800 mb-8">{current.example}</h2>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(`${current.letter} for ${current.example}`)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-orange-500 hover:bg-orange-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNext} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / ALPHABET_DATA.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Match mode ─────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-4">
      <Header />
      <div className="max-w-lg mx-auto">
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <p className="text-2xl font-bold text-gray-600 mb-3">Find the letter:</p>
          <div className="text-9xl font-bold text-blue-600 mb-3">{current.letter}</div>
          <div className="text-6xl mb-3">{current.emoji}</div>
          <p className="text-2xl text-gray-700 mb-4">{current.example}</p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak(`Find the letter ${current.letter} for ${current.example}`)} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
            <Button onClick={() => { setFeedback(null); handleNext(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
          </div>
        </motion.div>

        {/* Options — all neutral, no pre-highlighting */}
        <div className="grid grid-cols-2 gap-4">
          {matchOptions.map(letter => {
            const isPicked = pickedLetter === letter.letter;
            const isCorrect = isPicked && feedback === 'correct';
            const isWrong = isPicked && feedback === 'wrong';
            const isReveal = !isPicked && feedback === 'wrong' && letter.letter === current.letter;
            return (
              <motion.button key={letter.letter} whileTap={{ scale: 0.93 }}
                onClick={() => handlePick(letter)} disabled={!!feedback}
                className={`min-h-[110px] rounded-3xl border-4 font-bold text-5xl transition-all flex flex-col items-center justify-center gap-2
                  ${isCorrect ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                  ${isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${!isCorrect && !isWrong && !isReveal ? 'bg-gray-100 border-gray-200 text-gray-800 hover:border-blue-400' : ''}`}>
                <span>{letter.letter}</span>
                <span className="text-3xl">{letter.emoji}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
              <span className="text-5xl block">🎉</span>
              <p className="font-bold text-2xl text-green-600 mt-1">Correct! {current.letter} for {current.example}!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
              <span className="text-5xl block">💪</span>
              <p className="font-bold text-2xl text-orange-500 mt-1">It was {current.letter} for {current.example}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-blue-500 to-purple-500 h-4 rounded-full"
            animate={{ width: `${((currentIndex + 1) / ALPHABET_DATA.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
