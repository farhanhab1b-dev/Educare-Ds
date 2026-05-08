import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface ColorItem { name: string; bgClass: string; emoji: string; }
interface ShapeItem { name: string; emoji: string; }

const COLORS: ColorItem[] = [
  { name: 'Red',    bgClass: 'bg-red-500',    emoji: '🔴' },
  { name: 'Blue',   bgClass: 'bg-blue-500',   emoji: '🔵' },
  { name: 'Yellow', bgClass: 'bg-yellow-400', emoji: '🟡' },
  { name: 'Green',  bgClass: 'bg-green-500',  emoji: '🟢' },
  { name: 'Purple', bgClass: 'bg-purple-500', emoji: '🟣' },
  { name: 'Orange', bgClass: 'bg-orange-500', emoji: '🟠' },
];

const SHAPES: ShapeItem[] = [
  { name: 'Circle',   emoji: '⭕' },
  { name: 'Square',   emoji: '🟦' },
  { name: 'Triangle', emoji: '🔺' },
  { name: 'Star',     emoji: '⭐' },
  { name: 'Heart',    emoji: '❤️' },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

// Generate 3 unique color options always including the correct one
function genColorOptions(correct: ColorItem): ColorItem[] {
  const others = COLORS.filter(c => c.name !== correct.name);
  const picked = others.sort(() => Math.random() - 0.5).slice(0, 2);
  return [correct, ...picked].sort(() => Math.random() - 0.5);
}

// Generate 3 unique shape options always including the correct one
function genShapeOptions(correct: ShapeItem): ShapeItem[] {
  const others = SHAPES.filter(s => s.name !== correct.name);
  const picked = others.sort(() => Math.random() - 0.5).slice(0, 2);
  return [correct, ...picked].sort(() => Math.random() - 0.5);
}

export default function ColorShapeGame({ onBack }: { onBack?: () => void }) {
  const [gameMode, setGameMode] = useState<'color-learn' | 'color-match' | 'shape-learn' | 'shape-match' | null>(null);
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  const [currentShapeIndex, setCurrentShapeIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [pickedName, setPickedName] = useState<string | null>(null);
  const [gameComplete, setGameComplete] = useState(false);

  const currentColor = COLORS[currentColorIndex];
  const currentShape = SHAPES[currentShapeIndex];

  // Stable options per round
  const colorMatchOptions = useMemo(
    () => genColorOptions(currentColor),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentColorIndex]
  );
  const shapeMatchOptions = useMemo(
    () => genShapeOptions(currentShape),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentShapeIndex]
  );

  const handleNextColor = useCallback(() => {
    setFeedback(null); setPickedName(null);
    if (currentColorIndex < COLORS.length - 1) setCurrentColorIndex(i => i + 1);
    else setGameComplete(true);
  }, [currentColorIndex]);

  const handleNextShape = useCallback(() => {
    setFeedback(null); setPickedName(null);
    if (currentShapeIndex < SHAPES.length - 1) setCurrentShapeIndex(i => i + 1);
    else setGameComplete(true);
  }, [currentShapeIndex]);

  const handlePickColor = (color: ColorItem) => {
    if (feedback) return;
    setPickedName(color.name);
    const ok = color.name === currentColor.name;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNextColor, 1000);
  };

  const handlePickShape = (shape: ShapeItem) => {
    if (feedback) return;
    setPickedName(shape.name);
    const ok = shape.name === currentShape.name;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 10);
    setTimeout(handleNextShape, 1000);
  };

  const handleRestart = () => {
    setCurrentColorIndex(0); setCurrentShapeIndex(0); setScore(0);
    setFeedback(null); setPickedName(null); setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-100 to-blue-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          {onBack && <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>}
          <div className="text-8xl mb-6">🎨</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Colors & Shapes</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('color-learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
              🎨 Learn Colors
            </Button>
            <Button onClick={() => setGameMode('color-match')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-red-500 hover:bg-red-600">
              🎯 Match Colors
            </Button>
            <Button onClick={() => setGameMode('shape-learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
              🔷 Learn Shapes
            </Button>
            <Button onClick={() => setGameMode('shape-match')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
              🎯 Match Shapes
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const isLearnMode = gameMode === 'color-learn' || gameMode === 'shape-learn';

  // ── Complete ───────────────────────────────────────────────────────────────
  if (gameComplete) {
    const isColorLearn = gameMode === 'color-learn';
    const isShapeLearn = gameMode === 'shape-learn';
    return (
      <GameComplete
        score={score}
        total={isColorLearn || gameMode === 'color-match' ? COLORS.length : SHAPES.length}
        isLearnMode={isLearnMode}
        learnLabel={isColorLearn ? `You learned ${COLORS.length} colors! 🌈` : isShapeLearn ? `You learned ${SHAPES.length} shapes! 🔷` : undefined}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  const isColorMode = gameMode === 'color-learn' || gameMode === 'color-match';
  const total = isColorMode ? COLORS.length : SHAPES.length;
  const idx = isColorMode ? currentColorIndex : currentShapeIndex;

  const Header = () => (
    <div className="flex items-center justify-between mb-6">
      <BackBtn onBack={() => setGameMode(null)} />
      <span className="font-bold text-purple-600 text-xl">Score: {score} · {idx + 1}/{total}</span>
    </div>
  );

  // ── Color Learn ────────────────────────────────────────────────────────────
  if (gameMode === 'color-learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-50 to-blue-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentColorIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className={`${currentColor.bgClass} w-48 h-48 rounded-3xl mx-auto mb-6`}
              animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.5, repeat: Infinity }} />
            <h3 className="text-5xl font-bold text-gray-800 mb-4">{currentColor.name}</h3>
            <div className="text-7xl mb-6">{currentColor.emoji}</div>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(currentColor.name)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNextColor} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-pink-500 to-purple-500 h-4 rounded-full"
                animate={{ width: `${((currentColorIndex + 1) / COLORS.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Color Match ────────────────────────────────────────────────────────────
  if (gameMode === 'color-match') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-50 to-blue-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentColorIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
            <p className="text-2xl font-bold text-gray-600 mb-3">Find this color:</p>
            <div className="text-7xl mb-3">{currentColor.emoji}</div>
            <h3 className="text-4xl font-bold text-gray-800 mb-4">{currentColor.name}</h3>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => speak(`Find the color ${currentColor.name}`)} variant="outline"
                className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
              <Button onClick={() => { setFeedback(null); handleNextColor(); }} variant="outline"
                className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
            </div>
          </motion.div>

          {/* Color options — all neutral boxes, no pre-highlighting */}
          <div className="grid grid-cols-3 gap-4">
            {colorMatchOptions.map(color => {
              const isPicked = pickedName === color.name;
              const isCorrect = isPicked && feedback === 'correct';
              const isWrong = isPicked && feedback === 'wrong';
              const isReveal = !isPicked && feedback === 'wrong' && color.name === currentColor.name;
              return (
                <motion.button key={color.name} whileTap={{ scale: 0.93 }}
                  onClick={() => handlePickColor(color)} disabled={!!feedback}
                  className={`h-28 rounded-3xl border-4 transition-all
                    ${isCorrect ? 'ring-4 ring-green-400 scale-105' : ''}
                    ${isWrong ? 'opacity-50' : ''}
                    ${isReveal ? 'ring-4 ring-green-400 scale-105' : ''}
                    ${color.bgClass} border-white`}>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {feedback === 'correct' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
                <span className="text-5xl block">🎉</span>
                <p className="font-bold text-2xl text-green-600 mt-1">Correct! That's {currentColor.name}!</p>
              </motion.div>
            )}
            {feedback === 'wrong' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
                <span className="text-5xl block">💪</span>
                <p className="font-bold text-2xl text-orange-500 mt-1">It was {currentColor.name}!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // ── Shape Learn ────────────────────────────────────────────────────────────
  if (gameMode === 'shape-learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-purple-50 to-blue-50 p-4">
        <Header />
        <div className="max-w-lg mx-auto">
          <motion.div key={currentShapeIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl mb-6" animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 2, repeat: Infinity }}>
              {currentShape.emoji}
            </motion.div>
            <h3 className="text-5xl font-bold text-gray-800 mb-8">{currentShape.name}</h3>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(currentShape.name)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
                🔊 Hear
              </Button>
              <Button onClick={handleNextShape} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-purple-500 to-blue-500 h-4 rounded-full"
                animate={{ width: `${((currentShapeIndex + 1) / SHAPES.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Shape Match ────────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-purple-50 to-blue-50 p-4">
      <Header />
      <div className="max-w-lg mx-auto">
        <motion.div key={currentShapeIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-8 text-center mb-6">
          <p className="text-2xl font-bold text-gray-600 mb-3">Find this shape:</p>
          <div className="text-9xl mb-3">{currentShape.emoji}</div>
          <h3 className="text-4xl font-bold text-gray-800 mb-4">{currentShape.name}</h3>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => speak(`Find the shape ${currentShape.name}`)} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">🔊 Hint</Button>
            <Button onClick={() => { setFeedback(null); handleNextShape(); }} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">⏭ Skip</Button>
          </div>
        </motion.div>

        {/* Shape options — all neutral, no pre-highlighting */}
        <div className="grid grid-cols-3 gap-4">
          {shapeMatchOptions.map(shape => {
            const isPicked = pickedName === shape.name;
            const isCorrect = isPicked && feedback === 'correct';
            const isWrong = isPicked && feedback === 'wrong';
            const isReveal = !isPicked && feedback === 'wrong' && shape.name === currentShape.name;
            return (
              <motion.button key={shape.name} whileTap={{ scale: 0.93 }}
                onClick={() => handlePickShape(shape)} disabled={!!feedback}
                className={`min-h-[110px] rounded-3xl border-4 font-bold text-xl transition-all flex flex-col items-center justify-center gap-2
                  ${isCorrect ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                  ${isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                  ${!isCorrect && !isWrong && !isReveal ? 'bg-gray-100 border-gray-200 text-gray-800 hover:border-purple-400' : ''}`}>
                <span className="text-5xl">{shape.emoji}</span>
                <span>{shape.name}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {feedback === 'correct' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
              <span className="text-5xl block">🎉</span>
              <p className="font-bold text-2xl text-green-600 mt-1">Correct! It's a {currentShape.name}!</p>
            </motion.div>
          )}
          {feedback === 'wrong' && (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
              className="mt-5 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
              <span className="text-5xl block">💪</span>
              <p className="font-bold text-2xl text-orange-500 mt-1">It was a {currentShape.name}!</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-5 w-full bg-gray-200 rounded-full h-4">
          <motion.div className="bg-gradient-to-r from-purple-500 to-blue-500 h-4 rounded-full"
            animate={{ width: `${((currentShapeIndex + 1) / SHAPES.length) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
