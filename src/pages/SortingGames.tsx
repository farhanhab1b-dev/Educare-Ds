import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import RewardAnimation from '@/components/RewardAnimation';
import { useAddGameScore } from '@/hooks/useGameScores';
import { useAuth } from '@/lib/auth-context';

// ─── Shared Types ─────────────────────────────────────────────────────────────
type Level = 'easy' | 'medium' | 'hard';

// ─── Shared Helpers ───────────────────────────────────────────────────────────
function speak(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.75; u.pitch = 1.2;
  window.speechSynthesis.speak(u);
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ─── Level Config ─────────────────────────────────────────────────────────────
const LEVEL_CONFIG = {
  easy:   { label: 'Easy',   emoji: '🌱', color: 'text-green-600',  border: 'border-green-400',  bg: 'bg-green-50' },
  medium: { label: 'Medium', emoji: '🌿', color: 'text-yellow-600', border: 'border-yellow-400', bg: 'bg-yellow-50' },
  hard:   { label: 'Hard',   emoji: '🌳', color: 'text-red-500',    border: 'border-red-400',    bg: 'bg-red-50' },
};

// ─── LevelBadge ───────────────────────────────────────────────────────────────
function LevelBadge({ level }: { level: Level }) {
  const cfg = LEVEL_CONFIG[level];
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 ${cfg.border} ${cfg.bg} font-heading font-bold text-sm ${cfg.color}`}>
      {cfg.emoji} {cfg.label}
    </span>
  );
}

// ─── FeedbackBanner ───────────────────────────────────────────────────────────
function FeedbackBanner({ feedback, correctLabel }: { feedback: 'correct' | 'wrong' | null; correctLabel?: string }) {
  return (
    <AnimatePresence>
      {feedback === 'correct' && (
        <motion.div key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
          className="mt-6 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
          <span className="text-5xl block">🎉</span>
          <p className="font-heading font-bold text-2xl text-green-600 mt-1">Correct! Great job!</p>
        </motion.div>
      )}
      {feedback === 'wrong' && (
        <motion.div key="w" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
          className="mt-6 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-4">
          <span className="text-5xl block">💪</span>
          <p className="font-heading font-bold text-2xl text-orange-500 mt-1">
            {correctLabel ? `It goes in: ${correctLabel}!` : 'Try again!'}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── 6. SORT BY SHAPE GAME ────────────────────────────────────────────────────
type ShapeBin = 'Circle' | 'Square' | 'Triangle' | 'Star';

const SHAPE_ITEMS: { emoji: string; bin: ShapeBin }[] = [
  { emoji: '⭕', bin: 'Circle' },
  { emoji: '🔵', bin: 'Circle' },
  { emoji: '🌕', bin: 'Circle' },
  { emoji: '🟦', bin: 'Square' },
  { emoji: '🟥', bin: 'Square' },
  { emoji: '🟩', bin: 'Square' },
  { emoji: '🔺', bin: 'Triangle' },
  { emoji: '🔻', bin: 'Triangle' },
  { emoji: '⭐', bin: 'Star' },
  { emoji: '🌟', bin: 'Star' },
  { emoji: '💫', bin: 'Star' },
  { emoji: '🔶', bin: 'Square' },
];

const SHAPE_BINS: { name: ShapeBin; emoji: string }[] = [
  { name: 'Circle',   emoji: '⭕' },
  { name: 'Square',   emoji: '🟦' },
  { name: 'Triangle', emoji: '🔺' },
  { name: 'Star',     emoji: '⭐' },
];

function SortByShapeGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { binCount: 2, itemCount: 6 },
    medium: { binCount: 3, itemCount: 9 },
    hard:   { binCount: 4, itemCount: 12 },
  }[level];

  const bins = SHAPE_BINS.slice(0, cfg.binCount);
  const validItems = SHAPE_ITEMS.filter(i => bins.some(b => b.name === i.bin));
  const items = shuffle(validItems).slice(0, cfg.itemCount);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const current = items[round];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handleBin = (binName: string) => {
    if (feedback) return;
    const correct = binName === current.bin;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');
    if (!correct) setWrongBin(binName);

    setTimeout(() => {
      setFeedback(null);
      setWrongBin(null);
      const next = round + 1;
      if (next >= items.length) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `sort-shapes-${level}`, score: newScore, maxScore: items.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      } else {
        setRound(next);
      }
    }, delay);
  };

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🗂️ Sort by Shape!</h2>
        <p className="text-muted-foreground text-lg mt-1">Put it in the right bin!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {items.length} · Score: {score}
        </p>
      </div>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl block">{current.emoji}</span>
        <p className="font-heading font-bold text-xl mt-3 text-muted-foreground">Which shape is this?</p>
        <button
          onClick={() => speak('Which shape is this?')}
          className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : cfg.binCount === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {bins.map(bin => {
          const isCorrect = feedback === 'correct' && bin.name === current.bin;
          const isWrong = feedback === 'wrong' && bin.name === wrongBin;
          const isReveal = feedback === 'wrong' && bin.name === current.bin;
          return (
            <motion.button
              key={bin.name}
              whileTap={{ scale: 0.93 }}
              animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              onClick={() => handleBin(bin.name)}
              disabled={!!feedback}
              className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex flex-col items-center justify-center gap-1 p-3
                ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                ${!isCorrect && !isWrong && !isReveal ? 'bg-card border-border hover:border-primary/50 text-foreground' : ''}`}
            >
              <span className="text-4xl">{bin.emoji}</span>
              <span className="text-base">{bin.name}</span>
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={current.bin} />
      <RewardAnimation
        show={showReward}
        stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${items.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 7. SORT BY OBJECT GAME ───────────────────────────────────────────────────
type ObjectBin = 'Animals' | 'Food' | 'Things';

const OBJECT_ITEMS: { emoji: string; bin: ObjectBin }[] = [
  { emoji: '🐱', bin: 'Animals' },
  { emoji: '🐶', bin: 'Animals' },
  { emoji: '🐰', bin: 'Animals' },
  { emoji: '🦁', bin: 'Animals' },
  { emoji: '🐸', bin: 'Animals' },
  { emoji: '🐼', bin: 'Animals' },
  { emoji: '🍎', bin: 'Food' },
  { emoji: '🍌', bin: 'Food' },
  { emoji: '🍕', bin: 'Food' },
  { emoji: '🎂', bin: 'Food' },
  { emoji: '🍦', bin: 'Food' },
  { emoji: '🍇', bin: 'Food' },
  { emoji: '🚗', bin: 'Things' },
  { emoji: '🏠', bin: 'Things' },
  { emoji: '📚', bin: 'Things' },
  { emoji: '⚽', bin: 'Things' },
  { emoji: '🎈', bin: 'Things' },
  { emoji: '✏️', bin: 'Things' },
];

const OBJECT_BINS: { name: ObjectBin; emoji: string }[] = [
  { name: 'Animals', emoji: '🐾' },
  { name: 'Food',    emoji: '🍽️' },
  { name: 'Things',  emoji: '🧸' },
];

function SortByObjectGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { binCount: 2, itemCount: 6 },
    medium: { binCount: 3, itemCount: 9 },
    hard:   { binCount: 3, itemCount: 12 },
  }[level];

  const bins = OBJECT_BINS.slice(0, cfg.binCount);
  const validItems = OBJECT_ITEMS.filter(i => bins.some(b => b.name === i.bin));
  const items = shuffle(validItems).slice(0, cfg.itemCount);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const current = items[round];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handleBin = (binName: string) => {
    if (feedback) return;
    const correct = binName === current.bin;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');
    if (!correct) setWrongBin(binName);

    setTimeout(() => {
      setFeedback(null);
      setWrongBin(null);
      const next = round + 1;
      if (next >= items.length) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `sort-objects-${level}`, score: newScore, maxScore: items.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      } else {
        setRound(next);
      }
    }, delay);
  };

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">📦 Sort the Objects!</h2>
        <p className="text-muted-foreground text-lg mt-1">Put it in the right group!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {items.length} · Score: {score}
        </p>
      </div>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl block">{current.emoji}</span>
        <p className="font-heading font-bold text-xl mt-3 text-muted-foreground">Where does this go?</p>
        <button
          onClick={() => speak('Where does this go?')}
          className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => {
          const isCorrect = feedback === 'correct' && bin.name === current.bin;
          const isWrong = feedback === 'wrong' && bin.name === wrongBin;
          const isReveal = feedback === 'wrong' && bin.name === current.bin;
          return (
            <motion.button
              key={bin.name}
              whileTap={{ scale: 0.93 }}
              animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              onClick={() => handleBin(bin.name)}
              disabled={!!feedback}
              className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex flex-col items-center justify-center gap-1 p-3
                ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                ${!isCorrect && !isWrong && !isReveal ? 'bg-card border-border hover:border-primary/50 text-foreground' : ''}`}
            >
              <span className="text-4xl">{bin.emoji}</span>
              <span className="text-base">{bin.name}</span>
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={current.bin} />
      <RewardAnimation
        show={showReward}
        stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${items.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 8. SORT BY COLOR GAME ────────────────────────────────────────────────────
type ColorBin = 'Red' | 'Blue' | 'Green' | 'Yellow';

const COLOR_ITEMS: { bg: string; bin: ColorBin }[] = [
  { bg: 'bg-red-500',    bin: 'Red' },
  { bg: 'bg-red-400',    bin: 'Red' },
  { bg: 'bg-red-600',    bin: 'Red' },
  { bg: 'bg-blue-500',   bin: 'Blue' },
  { bg: 'bg-blue-400',   bin: 'Blue' },
  { bg: 'bg-blue-600',   bin: 'Blue' },
  { bg: 'bg-green-500',  bin: 'Green' },
  { bg: 'bg-green-400',  bin: 'Green' },
  { bg: 'bg-green-600',  bin: 'Green' },
  { bg: 'bg-yellow-400', bin: 'Yellow' },
  { bg: 'bg-yellow-300', bin: 'Yellow' },
  { bg: 'bg-yellow-500', bin: 'Yellow' },
];

const COLOR_BINS: { name: ColorBin; bg: string; text: string }[] = [
  { name: 'Red',    bg: 'bg-red-400',    text: 'text-white' },
  { name: 'Blue',   bg: 'bg-blue-400',   text: 'text-white' },
  { name: 'Green',  bg: 'bg-green-400',  text: 'text-white' },
  { name: 'Yellow', bg: 'bg-yellow-300', text: 'text-gray-800' },
];

function SortByColorGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { binCount: 2, itemCount: 6 },
    medium: { binCount: 3, itemCount: 9 },
    hard:   { binCount: 4, itemCount: 12 },
  }[level];

  const bins = COLOR_BINS.slice(0, cfg.binCount);
  const validItems = COLOR_ITEMS.filter(i => bins.some(b => b.name === i.bin));
  const items = shuffle(validItems).slice(0, cfg.itemCount);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const current = items[round];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handleBin = (binName: string) => {
    if (feedback) return;
    const correct = binName === current.bin;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');
    if (!correct) setWrongBin(binName);

    setTimeout(() => {
      setFeedback(null);
      setWrongBin(null);
      const next = round + 1;
      if (next >= items.length) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `sort-colors-${level}`, score: newScore, maxScore: items.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      } else {
        setRound(next);
      }
    }, delay);
  };

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🌈 Sort by Color!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the right color bin!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {items.length} · Score: {score}
        </p>
      </div>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="flex justify-center mb-8">
        <div className={`w-32 h-32 rounded-3xl ${current.bg} shadow-xl border-4 border-white`} />
      </motion.div>

      <p className="text-center font-heading font-bold text-xl mb-4 text-muted-foreground">What color is this?</p>
      <div className="flex justify-center mb-4">
        <button
          onClick={() => speak('What color is this?')}
          className="bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </div>

      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : cfg.binCount === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {bins.map(bin => {
          const isCorrect = feedback === 'correct' && bin.name === current.bin;
          const isWrong = feedback === 'wrong' && bin.name === wrongBin;
          const isReveal = feedback === 'wrong' && bin.name === current.bin;
          return (
            <motion.button
              key={bin.name}
              whileTap={{ scale: 0.93 }}
              animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              onClick={() => handleBin(bin.name)}
              disabled={!!feedback}
              className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex items-center justify-center
                ${isCorrect || isReveal ? 'ring-4 ring-green-400 scale-105' : ''}
                ${isWrong ? 'opacity-60' : ''}
                ${bin.bg} ${bin.text} border-white`}
            >
              {bin.name}
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={current.bin} />
      <RewardAnimation
        show={showReward}
        stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${items.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 9. SORT BY NUMBER GAME ───────────────────────────────────────────────────
type NumberBin = 'Small 1-3' | 'Medium 4-6' | 'Big 7-10';

function getNumberBin(n: number): NumberBin {
  if (n <= 3) return 'Small 1-3';
  if (n <= 6) return 'Medium 4-6';
  return 'Big 7-10';
}

const NUMBER_BINS: { name: NumberBin; emoji: string; range: string }[] = [
  { name: 'Small 1-3',  emoji: '🤏', range: '1 – 3' },
  { name: 'Medium 4-6', emoji: '✋', range: '4 – 6' },
  { name: 'Big 7-10',   emoji: '🙌', range: '7 – 10' },
];

function SortByNumberGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { binCount: 2, maxNum: 6,  rounds: 6 },
    medium: { binCount: 3, maxNum: 9,  rounds: 9 },
    hard:   { binCount: 3, maxNum: 10, rounds: 12 },
  }[level];

  const bins = NUMBER_BINS.slice(0, cfg.binCount);

  const genNumber = () => Math.floor(Math.random() * cfg.maxNum) + 1;

  const [items] = useState<number[]>(() =>
    Array.from({ length: cfg.rounds }, () => genNumber())
  );

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const current = items[round];
  const correctBin = getNumberBin(current);
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handleBin = (binName: string) => {
    if (feedback) return;
    const correct = binName === correctBin;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');
    if (!correct) setWrongBin(binName);

    setTimeout(() => {
      setFeedback(null);
      setWrongBin(null);
      const next = round + 1;
      if (next >= items.length) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `sort-numbers-${level}`, score: newScore, maxScore: items.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      } else {
        setRound(next);
      }
    }, delay);
  };

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔢 Sort the Numbers!</h2>
        <p className="text-muted-foreground text-lg mt-1">Is it small, medium, or big?</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {items.length} · Score: {score}
        </p>
      </div>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{current}</span>
        <div className="flex flex-wrap justify-center gap-1 mt-4 min-h-[48px] items-center">
          {Array.from({ length: current }).map((_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.06 }}
              className="text-3xl">⭐</motion.span>
          ))}
        </div>
        <button
          onClick={() => speak('Is this number small, medium, or big?')}
          className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => {
          const isCorrect = feedback === 'correct' && bin.name === correctBin;
          const isWrong = feedback === 'wrong' && bin.name === wrongBin;
          const isReveal = feedback === 'wrong' && bin.name === correctBin;
          return (
            <motion.button
              key={bin.name}
              whileTap={{ scale: 0.93 }}
              animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              onClick={() => handleBin(bin.name)}
              disabled={!!feedback}
              className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-lg transition-all flex flex-col items-center justify-center gap-1 p-3
                ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                ${!isCorrect && !isWrong && !isReveal ? 'bg-card border-border hover:border-primary/50 text-foreground' : ''}`}
            >
              <span className="text-4xl">{bin.emoji}</span>
              <span className="text-sm font-bold">{bin.name}</span>
              <span className="text-xs text-muted-foreground">{bin.range}</span>
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={correctBin} />
      <RewardAnimation
        show={showReward}
        stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${items.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 10. SORT BY ALPHABET GAME ────────────────────────────────────────────────
type AlphaBin = 'Beginning A-E' | 'Middle F-J' | 'End K-O';

const ALPHA_DATA = [
  { letter: 'A', word: 'Apple',    emoji: '🍎', bin: 'Beginning A-E' as AlphaBin },
  { letter: 'B', word: 'Bee',      emoji: '🐝', bin: 'Beginning A-E' as AlphaBin },
  { letter: 'C', word: 'Cat',      emoji: '🐱', bin: 'Beginning A-E' as AlphaBin },
  { letter: 'D', word: 'Dog',      emoji: '🐶', bin: 'Beginning A-E' as AlphaBin },
  { letter: 'E', word: 'Elephant', emoji: '🐘', bin: 'Beginning A-E' as AlphaBin },
  { letter: 'F', word: 'Frog',     emoji: '🐸', bin: 'Middle F-J' as AlphaBin },
  { letter: 'G', word: 'Grape',    emoji: '🍇', bin: 'Middle F-J' as AlphaBin },
  { letter: 'H', word: 'House',    emoji: '🏠', bin: 'Middle F-J' as AlphaBin },
  { letter: 'I', word: 'Ice cream',emoji: '🍦', bin: 'Middle F-J' as AlphaBin },
  { letter: 'J', word: 'Jellyfish',emoji: '🎃', bin: 'Middle F-J' as AlphaBin },
  { letter: 'K', word: 'Kite',     emoji: '🪁', bin: 'End K-O' as AlphaBin },
  { letter: 'L', word: 'Lion',     emoji: '🦁', bin: 'End K-O' as AlphaBin },
  { letter: 'M', word: 'Moon',     emoji: '🌙', bin: 'End K-O' as AlphaBin },
  { letter: 'N', word: 'Nest',     emoji: '🪺', bin: 'End K-O' as AlphaBin },
  { letter: 'O', word: 'Orange',   emoji: '🍊', bin: 'End K-O' as AlphaBin },
];

const ALPHA_BINS: { name: AlphaBin; range: string }[] = [
  { name: 'Beginning A-E', range: 'A · B · C · D · E' },
  { name: 'Middle F-J',    range: 'F · G · H · I · J' },
  { name: 'End K-O',       range: 'K · L · M · N · O' },
];

function SortByAlphabetGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { binCount: 2, rounds: 6 },
    medium: { binCount: 3, rounds: 9 },
    hard:   { binCount: 3, rounds: 12 },
  }[level];

  const bins = ALPHA_BINS.slice(0, cfg.binCount);
  const validLetters = ALPHA_DATA.filter(l => bins.some(b => b.name === l.bin));
  const items = shuffle(validLetters).slice(0, cfg.rounds);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [wrongBin, setWrongBin] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const current = items[round];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handleBin = (binName: string) => {
    if (feedback) return;
    const correct = binName === current.bin;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');
    if (!correct) setWrongBin(binName);

    setTimeout(() => {
      setFeedback(null);
      setWrongBin(null);
      const next = round + 1;
      if (next >= items.length) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `sort-alphabets-${level}`, score: newScore, maxScore: items.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      } else {
        setRound(next);
      }
    }, delay);
  };

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔤 Sort the Letters!</h2>
        <p className="text-muted-foreground text-lg mt-1">Put the letter in the right group!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {items.length} · Score: {score}
        </p>
      </div>

      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{current.letter}</span>
        <span className="text-6xl block mt-3">{current.emoji}</span>
        <p className="font-heading font-bold text-xl mt-2 text-muted-foreground">
          {current.letter} for {current.word}
        </p>
        <button
          onClick={() => speak('Where does this letter go?')}
          className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => {
          const isCorrect = feedback === 'correct' && bin.name === current.bin;
          const isWrong = feedback === 'wrong' && bin.name === wrongBin;
          const isReveal = feedback === 'wrong' && bin.name === current.bin;
          return (
            <motion.button
              key={bin.name}
              whileTap={{ scale: 0.93 }}
              animate={isWrong ? { x: [0, -8, 8, -8, 8, 0] } : {}}
              onClick={() => handleBin(bin.name)}
              disabled={!!feedback}
              className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-base transition-all flex flex-col items-center justify-center gap-1 p-3
                ${isCorrect || isReveal ? 'bg-green-100 border-green-400 text-green-700' : ''}
                ${isWrong ? 'bg-red-100 border-red-400 text-red-600' : ''}
                ${!isCorrect && !isWrong && !isReveal ? 'bg-card border-border hover:border-primary/50 text-foreground' : ''}`}
            >
              <span className="font-extrabold text-lg">{bin.name}</span>
              <span className="text-xs text-muted-foreground mt-0.5">{bin.range}</span>
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={current.bin} />
      <RewardAnimation
        show={showReward}
        stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${items.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── Exports ──────────────────────────────────────────────────────────────────
export { SortByShapeGame, SortByObjectGame, SortByColorGame, SortByNumberGame, SortByAlphabetGame };
