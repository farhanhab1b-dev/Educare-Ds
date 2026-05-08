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
            {correctLabel ? `It was: ${correctLabel}!` : 'Try again!'}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── 1. MATCH SAME COLORS GAME ────────────────────────────────────────────────
const ALL_COLORS = [
  { name: 'Red',    bg: 'bg-red-400',    emoji: '🔴' },
  { name: 'Blue',   bg: 'bg-blue-400',   emoji: '🔵' },
  { name: 'Green',  bg: 'bg-green-400',  emoji: '🟢' },
  { name: 'Yellow', bg: 'bg-yellow-300', emoji: '🟡' },
  { name: 'Purple', bg: 'bg-purple-400', emoji: '🟣' },
  { name: 'Orange', bg: 'bg-orange-400', emoji: '🟠' },
  { name: 'Pink',   bg: 'bg-pink-400',   emoji: '🩷' },
  { name: 'Brown',  bg: 'bg-amber-700',  emoji: '🟤' },
];

function MatchSameColorsGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { rounds: 3, choices: 2 },
    medium: { rounds: 5, choices: 3 },
    hard:   { rounds: 8, choices: 4 },
  }[level];

  const colors = ALL_COLORS.slice(0, cfg.rounds);

  const makeOptions = (idx: number) => {
    const pool = shuffle(ALL_COLORS).slice(0, cfg.choices);
    if (!pool.find(c => c.name === colors[idx].name)) pool[0] = colors[idx];
    return shuffle(pool);
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => makeOptions(0));

  const target = colors[currentIndex];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handlePick = (name: string) => {
    if (feedback) return;
    const correct = name === target.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      const next = currentIndex + 1;
      if (next < colors.length) {
        setCurrentIndex(next);
        setOptions(makeOptions(next));
      } else {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `match-colors-${level}`, score: newScore, maxScore: colors.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      }
    }, delay);
  };

  const gridCols = cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2';

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🎨 Match the Color!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the color that matches!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {currentIndex + 1} of {colors.length} · Score: {score}
        </p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8">
        <div className={`w-40 h-40 rounded-3xl mx-auto ${target.bg} shadow-xl flex items-center justify-center border-4 border-white`}>
          <span className="text-7xl">{target.emoji}</span>
        </div>
        <p className="font-heading font-extrabold text-2xl mt-4">
          Find: <span className="text-primary">{target.name}</span>
        </p>
        <button
          onClick={() => speak(`Find the matching color: ${target.name}`)}
          className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid ${gridCols} gap-4 max-w-md mx-auto`}>
        {options.map(c => (
          <motion.button
            key={c.name}
            whileTap={{ scale: 0.93 }}
            onClick={() => handlePick(c.name)}
            disabled={!!feedback}
            className={`${c.bg} min-h-[100px] rounded-3xl shadow-lg font-heading font-extrabold text-white text-xl border-4 border-white transition-all
              ${feedback && c.name === target.name ? 'ring-4 ring-green-400 scale-105' : ''}`}
          >
            {c.name}
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={target.name} />
      <RewardAnimation
        show={showReward}
        stars={score >= colors.length * 0.8 ? 3 : score >= colors.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${colors.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 2. MATCH SAME SHAPES GAME ────────────────────────────────────────────────
const ALL_SHAPES = [
  { name: 'Circle',   emoji: '⭕' },
  { name: 'Square',   emoji: '🟦' },
  { name: 'Triangle', emoji: '🔺' },
  { name: 'Star',     emoji: '⭐' },
  { name: 'Heart',    emoji: '❤️' },
  { name: 'Diamond',  emoji: '💎' },
];

function MatchSameShapesGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { rounds: 3, choices: 2 },
    medium: { rounds: 4, choices: 3 },
    hard:   { rounds: 6, choices: 4 },
  }[level];

  const shapes = ALL_SHAPES.slice(0, cfg.rounds);

  const makeOptions = (idx: number) => {
    const pool = shuffle(ALL_SHAPES).slice(0, cfg.choices);
    if (!pool.find(s => s.name === shapes[idx].name)) pool[0] = shapes[idx];
    return shuffle(pool);
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => makeOptions(0));

  const target = shapes[currentIndex];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handlePick = (name: string) => {
    if (feedback) return;
    const correct = name === target.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      const next = currentIndex + 1;
      if (next < shapes.length) {
        setCurrentIndex(next);
        setOptions(makeOptions(next));
      } else {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `match-shapes-${level}`, score: newScore, maxScore: shapes.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      }
    }, delay);
  };

  const gridCols = cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2';

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔷 Match the Shape!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the shape that matches!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {currentIndex + 1} of {shapes.length} · Score: {score}
        </p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8">
        <span className="text-9xl block">{target.emoji}</span>
        <p className="font-heading font-extrabold text-2xl mt-3">
          Find: <span className="text-primary">{target.name}</span>
        </p>
        <button
          onClick={() => speak(`Find the matching shape: ${target.name}`)}
          className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid ${gridCols} gap-4 max-w-md mx-auto`}>
        {options.map(s => (
          <motion.button
            key={s.name}
            whileTap={{ scale: 0.93 }}
            onClick={() => handlePick(s.name)}
            disabled={!!feedback}
            className={`p-4 bg-card rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all min-h-[110px] flex flex-col items-center justify-center gap-1
              ${feedback && s.name === target.name ? 'border-green-400 bg-green-50' : 'border-border hover:border-primary/50'}`}
          >
            <span className="text-5xl">{s.emoji}</span>
            <span className="text-lg mt-1">{s.name}</span>
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={target.name} />
      <RewardAnimation
        show={showReward}
        stars={score >= shapes.length * 0.8 ? 3 : score >= shapes.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${shapes.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 3. MATCH SAME OBJECTS GAME ───────────────────────────────────────────────
const ALL_OBJECTS = [
  { name: 'Cat',    emoji: '🐱' },
  { name: 'Dog',    emoji: '🐶' },
  { name: 'Apple',  emoji: '🍎' },
  { name: 'Ball',   emoji: '⚽' },
  { name: 'Flower', emoji: '🌸' },
  { name: 'Car',    emoji: '🚗' },
  { name: 'House',  emoji: '🏠' },
  { name: 'Cake',   emoji: '🎂' },
  { name: 'Book',   emoji: '📚' },
  { name: 'Moon',   emoji: '🌙' },
];

function MatchSameObjectsGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { rounds: 4, choices: 2 },
    medium: { rounds: 6, choices: 3 },
    hard:   { rounds: 8, choices: 4 },
  }[level];

  const objects = ALL_OBJECTS.slice(0, cfg.rounds);

  const makeOptions = (idx: number) => {
    const pool = shuffle(ALL_OBJECTS).slice(0, cfg.choices);
    if (!pool.find(o => o.name === objects[idx].name)) pool[0] = objects[idx];
    return shuffle(pool);
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => makeOptions(0));

  const target = objects[currentIndex];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handlePick = (name: string) => {
    if (feedback) return;
    const correct = name === target.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      const next = currentIndex + 1;
      if (next < objects.length) {
        setCurrentIndex(next);
        setOptions(makeOptions(next));
      } else {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `match-objects-${level}`, score: newScore, maxScore: objects.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      }
    }, delay);
  };

  const gridCols = cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2';

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔍 Match the Object!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the same object!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {currentIndex + 1} of {objects.length} · Score: {score}
        </p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8">
        <span className="text-9xl block">{target.emoji}</span>
        <p className="font-heading font-extrabold text-2xl mt-3">
          Find: <span className="text-primary">{target.name}</span>
        </p>
        <button
          onClick={() => speak(`Find the matching object: ${target.name}`)}
          className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid ${gridCols} gap-4 max-w-md mx-auto`}>
        {options.map(o => (
          <motion.button
            key={o.name}
            whileTap={{ scale: 0.93 }}
            onClick={() => handlePick(o.name)}
            disabled={!!feedback}
            className={`bg-card rounded-3xl border-4 shadow-lg transition-all min-h-[130px] flex items-center justify-center
              ${feedback && o.name === target.name ? 'border-green-400 bg-green-50' : 'border-border hover:border-primary/50'}`}
          >
            <span className="text-7xl">{o.emoji}</span>
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={target.name} />
      <RewardAnimation
        show={showReward}
        stars={score >= objects.length * 0.8 ? 3 : score >= objects.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${objects.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 4. MATCH SAME NUMBERS GAME ───────────────────────────────────────────────
function MatchSameNumbersGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { rounds: 5, maxNum: 5,  choices: 2 },
    medium: { rounds: 7, maxNum: 7,  choices: 3 },
    hard:   { rounds: 10, maxNum: 10, choices: 4 },
  }[level];

  const genTarget = () => Math.floor(Math.random() * cfg.maxNum) + 1;

  const genOptions = (num: number) => {
    const opts = new Set<number>([num]);
    while (opts.size < cfg.choices) {
      opts.add(Math.floor(Math.random() * cfg.maxNum) + 1);
    }
    return shuffle([...opts]);
  };

  const [current, setCurrent] = useState(() => genTarget());
  const [options, setOptions] = useState<number[]>(() => {
    const t = genTarget();
    return genOptions(t);
  });
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);

  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handlePick = (picked: number) => {
    if (feedback) return;
    const correct = picked === current;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      const nextRound = round + 1;
      if (nextRound >= cfg.rounds) {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `match-numbers-${level}`, score: newScore, maxScore: cfg.rounds, date: new Date().toISOString() });
        }
        setShowReward(true);
        return;
      }
      const next = genTarget();
      setCurrent(next);
      setOptions(genOptions(next));
      setRound(nextRound);
    }, delay);
  };

  const gridCols = cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔢 Match the Number!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the matching number!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {round + 1} of {cfg.rounds} · Score: {score}
        </p>
      </div>

      <motion.div key={`${round}-${current}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{current}</span>
        <div className="flex flex-wrap justify-center gap-1 mt-4 min-h-[48px] items-center">
          {Array.from({ length: current }).map((_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.06 }}
              className="text-3xl">⭐</motion.span>
          ))}
        </div>
        <button
          onClick={() => speak(`Find the number: ${current}`)}
          className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid ${gridCols} gap-4 max-w-md mx-auto`}>
        {options.map(num => (
          <motion.button
            key={num}
            whileTap={{ scale: 0.93 }}
            onClick={() => handlePick(num)}
            disabled={!!feedback}
            className={`min-h-[80px] rounded-2xl font-heading font-extrabold text-3xl shadow-lg border-4 transition-all
              ${feedback && num === current ? 'bg-green-100 border-green-400 text-green-700' : 'bg-gradient-to-br from-blue-400 to-primary text-white border-transparent'}`}
          >
            {num}
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={String(current)} />
      <RewardAnimation
        show={showReward}
        stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1}
        message={`You scored ${score}/${cfg.rounds}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── 5. MATCH SAME ALPHABETS GAME ─────────────────────────────────────────────
const ALPHABET_DATA = [
  { letter: 'A', word: 'Apple',    emoji: '🍎' },
  { letter: 'B', word: 'Bee',      emoji: '🐝' },
  { letter: 'C', word: 'Cat',      emoji: '🐱' },
  { letter: 'D', word: 'Dog',      emoji: '🐶' },
  { letter: 'E', word: 'Elephant', emoji: '🐘' },
  { letter: 'F', word: 'Frog',     emoji: '🐸' },
  { letter: 'G', word: 'Grape',    emoji: '🍇' },
  { letter: 'H', word: 'House',    emoji: '🏠' },
  { letter: 'I', word: 'Ice cream',emoji: '🍦' },
  { letter: 'J', word: 'Jellyfish',emoji: '🎃' },
];

function MatchSameAlphabetsGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = {
    easy:   { rounds: 5, pool: 5,  choices: 2 },
    medium: { rounds: 8, pool: 8,  choices: 3 },
    hard:   { rounds: 10, pool: 10, choices: 4 },
  }[level];

  const letters = ALPHABET_DATA.slice(0, cfg.pool);
  const rounds = letters.slice(0, cfg.rounds);

  const makeOptions = (idx: number) => {
    const pool = shuffle(letters).slice(0, cfg.choices);
    if (!pool.find(l => l.letter === rounds[idx].letter)) pool[0] = rounds[idx];
    return shuffle(pool);
  };

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => makeOptions(0));

  const target = rounds[currentIndex];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;

  const handlePick = (letter: string) => {
    if (feedback) return;
    const correct = letter === target.letter;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      const next = currentIndex + 1;
      if (next < rounds.length) {
        setCurrentIndex(next);
        setOptions(makeOptions(next));
      } else {
        if (activeChild?._id) {
          addScore({ childId: activeChild._id, gameType: `match-alphabets-${level}`, score: newScore, maxScore: rounds.length, date: new Date().toISOString() });
        }
        setShowReward(true);
      }
    }, delay);
  };

  const gridCols = cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2';

  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">
          ← Back
        </button>
        <LevelBadge level={level} />
      </div>

      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🔤 Match the Letter!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the matching letter!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">
          Round {currentIndex + 1} of {rounds.length} · Score: {score}
        </p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{target.letter}</span>
        <span className="text-6xl block mt-3">{target.emoji}</span>
        <p className="font-heading font-bold text-xl mt-2 text-muted-foreground">
          {target.letter} for {target.word}
        </p>
        <button
          onClick={() => speak(`Find the letter: ${target.letter} for ${target.word}`)}
          className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform"
        >
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid ${gridCols} gap-4 max-w-md mx-auto`}>
        {options.map(l => (
          <motion.button
            key={l.letter}
            whileTap={{ scale: 0.93 }}
            onClick={() => handlePick(l.letter)}
            disabled={!!feedback}
            className={`min-h-[100px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-4xl transition-all flex items-center justify-center
              ${feedback && l.letter === target.letter ? 'bg-green-100 border-green-400 text-green-700' : 'bg-card border-border hover:border-primary/50 text-foreground'}`}
          >
            {l.letter}
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={`${target.letter} for ${target.word}`} />
      <RewardAnimation
        show={showReward}
        stars={score >= rounds.length * 0.8 ? 3 : score >= rounds.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${rounds.length}!`}
        onComplete={() => { setShowReward(false); onBack(); }}
      />
    </div>
  );
}

// ─── Exports ──────────────────────────────────────────────────────────────────
export { MatchSameColorsGame, MatchSameShapesGame, MatchSameObjectsGame, MatchSameNumbersGame, MatchSameAlphabetsGame };
