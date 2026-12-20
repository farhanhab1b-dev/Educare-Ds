import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import { AssignmentContext } from '@/lib/assignment-context';
import GameCard from '@/components/GameCard';
import { motion, AnimatePresence } from 'framer-motion';
import { useAddGameScore } from '@/hooks/useGameScores';
import { useAuth } from '@/lib/auth-context';
import RewardAnimation from '@/components/RewardAnimation';
import AlphabetGame from '@/components/games/AlphabetGame';
import NumberGame from '@/components/games/NumberGame';
import ColorShapeGame from '@/components/games/ColorShapeGame';
import ObjectMatchGame from '@/components/games/ObjectMatchGame';
import FamilyConceptGame from '@/components/games/FamilyConceptGame';
import BoyGirlGame from '@/components/games/BoyGirlGame';
import ClothesGame from '@/components/games/ClothesGame';
import TransportGame from '@/components/games/TransportGame';

// ─── Shared Types ─────────────────────────────────────────────────────────────
type Level = 'easy' | 'medium' | 'hard';

const LEVEL_CONFIG: Record<Level, { label: string; emoji: string; color: string; border: string; bg: string; desc: string }> = {
  easy:   { label: 'Easy',   emoji: '🌱', color: 'text-green-600',  border: 'border-green-400',  bg: 'bg-green-50',   desc: '2 choices · Slow pace' },
  medium: { label: 'Medium', emoji: '🌿', color: 'text-yellow-600', border: 'border-yellow-400', bg: 'bg-yellow-50',  desc: '3 choices · Normal pace' },
  hard:   { label: 'Hard',   emoji: '🌳', color: 'text-red-500',    border: 'border-red-400',    bg: 'bg-red-50',     desc: '4 choices · Fast pace' },
};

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

// ─── Level Selector Screen ────────────────────────────────────────────────────
function LevelSelector({
  gameTitle,
  gameEmoji,
  onSelect,
  onBack,
}: {
  gameTitle: string;
  gameEmoji: string;
  onSelect: (level: Level) => void;
  onBack: () => void;
}) {
  return (
    <div className="max-w-lg mx-auto">
      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform"
      >
        ← Back
      </button>

      <div className="text-center mb-8">
        <motion.span
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-7xl block mb-3"
        >
          {gameEmoji}
        </motion.span>
        <h2 className="font-heading font-extrabold text-3xl">{gameTitle}</h2>
        <p className="text-muted-foreground text-lg mt-2">Choose your level!</p>
      </div>

      <div className="space-y-4">
        {(Object.keys(LEVEL_CONFIG) as Level[]).map((lvl) => {
          const cfg = LEVEL_CONFIG[lvl];
          return (
            <motion.button
              key={lvl}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(lvl)}
              className={`w-full flex items-center gap-5 p-6 rounded-3xl border-4 ${cfg.border} ${cfg.bg} shadow-lg transition-all`}
            >
              <span className="text-6xl">{cfg.emoji}</span>
              <div className="text-left flex-1">
                <p className={`font-heading font-extrabold text-2xl ${cfg.color}`}>{cfg.label}</p>
                <p className="text-muted-foreground text-base mt-0.5">{cfg.desc}</p>
              </div>
              <span className="text-3xl">▶</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Shared Feedback Banner ───────────────────────────────────────────────────
function FeedbackBanner({ feedback, correctLabel }: { feedback: 'correct' | 'wrong' | null; correctLabel?: string }) {
  return (
    <AnimatePresence>
      {feedback === 'correct' && (
        <motion.div key="correct" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
          className="mt-6 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
          <span className="text-5xl block">🎉</span>
          <p className="font-heading font-bold text-2xl text-green-600 mt-1">Correct! Great job!</p>
        </motion.div>
      )}
      {feedback === 'wrong' && (
        <motion.div key="wrong" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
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

// ─── Level Badge ──────────────────────────────────────────────────────────────
function LevelBadge({ level }: { level: Level }) {
  const cfg = LEVEL_CONFIG[level];
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 ${cfg.border} ${cfg.bg} font-heading font-bold text-sm ${cfg.color}`}>
      {cfg.emoji} {cfg.label}
    </span>
  );
}

// ─── 1. COLOR MATCH GAME ──────────────────────────────────────────────────────
const ALL_COLORS = [
  { name: 'Red',    hex: 'bg-red-400',    emoji: '🔴' },
  { name: 'Blue',   hex: 'bg-blue-400',   emoji: '🔵' },
  { name: 'Green',  hex: 'bg-green-400',  emoji: '🟢' },
  { name: 'Yellow', hex: 'bg-yellow-300', emoji: '🟡' },
  { name: 'Purple', hex: 'bg-purple-400', emoji: '🟣' },
  { name: 'Orange', hex: 'bg-orange-400', emoji: '🟠' },
  { name: 'Pink',   hex: 'bg-pink-400',   emoji: '🩷' },
  { name: 'Brown',  hex: 'bg-amber-700',  emoji: '🟤' },
];

function ColorMatchGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  // Easy: 3 colors 2 choices | Medium: 5 colors 3 choices | Hard: 8 colors 4 choices
  const cfg = { easy: { colors: 3, choices: 2 }, medium: { colors: 5, choices: 3 }, hard: { colors: 8, choices: 4 } }[level];
  const colors = ALL_COLORS.slice(0, cfg.colors);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => {
    const pool = shuffle(colors).slice(0, cfg.choices);
    if (!pool.find(c => c.name === colors[0].name)) { pool[0] = colors[0]; }
    return shuffle(pool);
  });

  const target = colors[currentIndex];

  const handlePick = (name: string) => {
    if (feedback) return;
    const correct = name === target.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      if (currentIndex < colors.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        const pool = shuffle(colors).slice(0, cfg.choices);
        if (!pool.find(c => c.name === colors[next].name)) { pool[0] = colors[next]; }
        setOptions(shuffle(pool));
      } else {
        if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `color-match-${level}`, score: newScore, maxScore: colors.length, date: new Date().toISOString() });
        setShowReward(true);
      }
    }, level === 'easy' ? 1200 : level === 'medium' ? 900 : 700);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🎨 Color Match!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the matching color</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {currentIndex + 1} of {colors.length} · Score: {score}</p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8">
        <div className={`w-36 h-36 rounded-3xl mx-auto ${target.hex} shadow-xl flex items-center justify-center border-4 border-white`}>
          <span className="text-6xl">{target.emoji}</span>
        </div>
        <p className="font-heading font-extrabold text-2xl mt-4">Find: <span className="text-primary">{target.name}</span></p>
        <button onClick={() => speak(`Find the color ${target.name}`)} className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>

      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map((c) => (
          <motion.button key={c.name} whileTap={{ scale: 0.9 }} onClick={() => handlePick(c.name)} disabled={!!feedback}
            className={`${c.hex} min-h-[100px] rounded-3xl shadow-lg font-heading font-extrabold text-white text-xl border-4 border-white transition-all
              ${feedback === 'correct' && c.name === target.name ? 'ring-4 ring-green-400 scale-105' : ''}
              ${feedback === 'wrong' && c.name === target.name ? 'ring-4 ring-green-400' : ''}`}>
            {c.name}
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} />
      <RewardAnimation show={showReward} stars={score >= colors.length * 0.8 ? 3 : score >= colors.length * 0.5 ? 2 : 1}
        message={`You scored ${score}/${colors.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 2. MEMORY MATCH GAME ─────────────────────────────────────────────────────
function MemoryGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  // Easy: 3 pairs (6 cards) | Medium: 5 pairs (10 cards) | Hard: 8 pairs (16 cards)
  const allEmojis = ['🐶', '🐱', '🐰', '🦁', '🐸', '🦄', '🐼', '🦊'];
  const pairCount = { easy: 3, medium: 5, hard: 8 }[level];
  const flipBackDelay = { easy: 1500, medium: 1000, hard: 700 }[level];
  const emojis = allEmojis.slice(0, pairCount);

  const [cards, setCards] = useState(() => {
    const pairs = shuffle([...emojis, ...emojis]);
    return pairs.map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
  });
  const [selected, setSelected] = useState<number[]>([]);
  const [matches, setMatches] = useState(0);
  const [showReward, setShowReward] = useState(false);
  const [locked, setLocked] = useState(false);

  const handleFlip = (id: number) => {
    if (locked || selected.length === 2) return;
    const card = cards[id];
    if (card.flipped || card.matched) return;
    const newCards = cards.map(c => c.id === id ? { ...c, flipped: true } : c);
    setCards(newCards);
    const newSelected = [...selected, id];
    setSelected(newSelected);
    if (newSelected.length === 2) {
      setLocked(true);
      const [a, b] = newSelected;
      if (newCards[a].emoji === newCards[b].emoji) {
        setTimeout(() => {
          setCards(prev => prev.map(c => c.id === a || c.id === b ? { ...c, matched: true } : c));
          const newMatches = matches + 1;
          setMatches(newMatches);
          setSelected([]);
          setLocked(false);
          if (newMatches === pairCount) {
            if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `memory-${level}`, score: pairCount, maxScore: pairCount, date: new Date().toISOString() });
            setShowReward(true);
          }
        }, 500);
      } else {
        setTimeout(() => {
          setCards(prev => prev.map(c => c.id === a || c.id === b ? { ...c, flipped: false } : c));
          setSelected([]);
          setLocked(false);
        }, flipBackDelay);
      }
    }
  };

  const cols = level === 'easy' ? 'grid-cols-3' : level === 'medium' ? 'grid-cols-4' : 'grid-cols-4';

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🧠 Memory Match!</h2>
        <p className="text-muted-foreground text-lg mt-1">Find all the matching pairs</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Pairs found: {matches} of {pairCount}</p>
      </div>

      <div className={`grid ${cols} gap-3 max-w-md mx-auto`}>
        {cards.map(card => (
          <motion.button key={card.id} whileTap={{ scale: 0.9 }} onClick={() => handleFlip(card.id)}
            className={`rounded-2xl font-heading font-bold text-4xl shadow-md transition-all min-h-[80px]
              ${card.flipped || card.matched ? 'bg-card border-4 border-primary/30' : 'bg-gradient-to-br from-primary to-purple-500'}
              ${card.matched ? 'opacity-40' : ''}`}>
            {card.flipped || card.matched ? card.emoji : '❓'}
          </motion.button>
        ))}
      </div>

      <RewardAnimation show={showReward} stars={3} message="All Pairs Found! 🎉" onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 3. SHAPE SORT GAME ───────────────────────────────────────────────────────
const ALL_SHAPES = [
  { name: 'Circle',   emoji: '⭕', desc: 'Round shape' },
  { name: 'Square',   emoji: '🟦', desc: 'Four equal sides' },
  { name: 'Triangle', emoji: '🔺', desc: 'Three sides' },
  { name: 'Star',     emoji: '⭐', desc: 'Five points' },
  { name: 'Heart',    emoji: '❤️', desc: 'Love shape' },
  { name: 'Diamond',  emoji: '💎', desc: 'Four sides, pointy' },
];

function ShapeSortGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = { easy: { shapes: 3, choices: 2 }, medium: { shapes: 4, choices: 3 }, hard: { shapes: 6, choices: 4 } }[level];
  const shapes = ALL_SHAPES.slice(0, cfg.shapes);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);
  const [options, setOptions] = useState(() => {
    const pool = shuffle(shapes).slice(0, cfg.choices);
    if (!pool.find(s => s.name === shapes[0].name)) pool[0] = shapes[0];
    return shuffle(pool);
  });

  const target = shapes[currentIndex];

  const handlePick = (name: string) => {
    if (feedback) return;
    const correct = name === target.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null);
      if (currentIndex < shapes.length - 1) {
        const next = currentIndex + 1;
        setCurrentIndex(next);
        const pool = shuffle(shapes).slice(0, cfg.choices);
        if (!pool.find(s => s.name === shapes[next].name)) pool[0] = shapes[next];
        setOptions(shuffle(pool));
      } else {
        if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `shapes-${level}`, score: newScore, maxScore: shapes.length, date: new Date().toISOString() });
        setShowReward(true);
      }
    }, level === 'easy' ? 1200 : level === 'medium' ? 900 : 700);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🔷 Shape Sorting!</h2>
        <p className="text-muted-foreground text-lg mt-1">Which shape is this?</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {currentIndex + 1} of {shapes.length} · Score: {score}</p>
      </div>

      <motion.div key={currentIndex} initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-center mb-8">
        <span className="text-9xl block">{target.emoji}</span>
        <p className="text-muted-foreground text-lg mt-2">{target.desc}</p>
        <button onClick={() => speak(`What shape is this? ${target.desc}`)} className="mt-3 bg-blue-500 text-white px-4 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>

      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {options.map(s => (
          <motion.button key={s.name} whileTap={{ scale: 0.9 }} onClick={() => handlePick(s.name)} disabled={!!feedback}
            className={`p-5 bg-card rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all min-h-[100px]
              ${feedback === 'correct' && s.name === target.name ? 'border-green-400 bg-green-50' : ''}
              ${feedback === 'wrong' && s.name === target.name ? 'border-green-400 bg-green-50' : ''}
              ${!(feedback && s.name === target.name) ? 'border-border hover:border-primary/50' : ''}`}>
            <span className="text-4xl block">{s.emoji}</span>
            <span className="mt-1 block">{s.name}</span>
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={target.name} />
      <RewardAnimation show={showReward} stars={score >= shapes.length * 0.8 ? 3 : score >= shapes.length * 0.5 ? 2 : 1}
        message={`Score: ${score}/${shapes.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 4. NUMBER COUNT GAME ─────────────────────────────────────────────────────
function NumberCountGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  // Easy: 1-5, 2 choices | Medium: 1-8, 3 choices | Hard: 1-10, 4 choices
  const cfg = { easy: { max: 5, choices: 2, rounds: 6 }, medium: { max: 8, choices: 3, rounds: 8 }, hard: { max: 10, choices: 4, rounds: 10 } }[level];
  const emojiMap: Record<number, string> = { 1:'⭐',2:'🍎',3:'🐱',4:'🌸',5:'🦋',6:'🍭',7:'🐢',8:'🎈',9:'🏆',10:'🌟' };

  const genOptions = (num: number) => {
    const opts = new Set([num]);
    while (opts.size < cfg.choices) opts.add(Math.floor(Math.random() * cfg.max) + 1);
    return shuffle([...opts]);
  };

  const [current, setCurrent] = useState(() => Math.floor(Math.random() * cfg.max) + 1);
  const [options, setOptions] = useState(() => genOptions(Math.floor(Math.random() * cfg.max) + 1));
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [showReward, setShowReward] = useState(false);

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
        if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `numbers-${level}`, score: newScore, maxScore: cfg.rounds, date: new Date().toISOString() });
        setShowReward(true);
        return;
      }
      const next = Math.floor(Math.random() * cfg.max) + 1;
      setCurrent(next);
      setOptions(genOptions(next));
      setRound(nextRound);
    }, level === 'easy' ? 1200 : level === 'medium' ? 900 : 700);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🔢 Count & Pick!</h2>
        <p className="text-muted-foreground text-lg mt-1">Count and tap the right number</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {cfg.rounds} · Score: {score}</p>
      </div>

      <motion.div key={current} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-3xl p-6 border-4 border-border shadow-lg mb-6 text-center">
        <p className="font-heading font-semibold text-muted-foreground text-lg mb-3">How many?</p>
        <div className="flex flex-wrap justify-center gap-2 min-h-[80px] items-center">
          {Array.from({ length: current }).map((_, i) => (
            <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.07 }} className="text-4xl">
              {emojiMap[current] || '⭐'}
            </motion.span>
          ))}
        </div>
        <button onClick={() => speak(`How many? Count them!`)} className="mt-3 bg-blue-500 text-white px-4 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Count!</button>
      </motion.div>

      <div className={`grid gap-4 max-w-sm mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {options.map(num => (
          <motion.button key={num} whileTap={{ scale: 0.9 }} onClick={() => handlePick(num)} disabled={!!feedback}
            className={`min-h-[80px] rounded-2xl font-heading font-extrabold text-3xl shadow-lg border-4 transition-all
              ${feedback === 'correct' && num === current ? 'bg-green-100 border-green-400 text-green-700' : ''}
              ${feedback === 'wrong' && num === current ? 'bg-green-100 border-green-400 text-green-700' : ''}
              ${!(feedback && num === current) ? 'bg-gradient-to-br from-blue-400 to-primary text-white border-transparent' : ''}`}>
            {num}
          </motion.button>
        ))}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={String(current)} />
      <RewardAnimation show={showReward} stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1}
        message={`You scored ${score}/${cfg.rounds}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 5. POINT TO OBJECT GAME ──────────────────────────────────────────────────
const ALL_POINT_ROUNDS = [
  { question: 'Where is the CAT?',    target: '🐱', pool: ['🐱','🐶','🐟','🐦','🐰','🦁'] },
  { question: 'Where is the APPLE?',  target: '🍎', pool: ['🍌','🍎','🍊','🍇','🍓','🍑'] },
  { question: 'Where is the BALL?',   target: '⚽', pool: ['⚽','🎈','🎀','🧸','🎯','🏀'] },
  { question: 'Where is the SUN?',    target: '☀️', pool: ['🌙','⭐','☀️','🌈','⛅','🌤️'] },
  { question: 'Where is the BOOK?',   target: '📚', pool: ['✏️','📚','🖍️','📝','📏','🖊️'] },
  { question: 'Where is the HOUSE?',  target: '🏠', pool: ['🏠','🚗','🌳','🛒','🏫','🏪'] },
  { question: 'Where is the FLOWER?', target: '🌸', pool: ['🌵','🌸','🍀','🌻','🌹','🌺'] },
  { question: 'Where is the CAKE?',   target: '🎂', pool: ['🍕','🍔','🎂','🍦','🍩','🍪'] },
];

function PointToObjectGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = { easy: { rounds: 4, choices: 2 }, medium: { rounds: 6, choices: 3 }, hard: { rounds: 8, choices: 4 } }[level];
  const rounds = ALL_POINT_ROUNDS.slice(0, cfg.rounds);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const [shuffledOptions] = useState<string[][]>(() =>
    rounds.map(r => {
      const distractors = r.pool.filter(x => x !== r.target);
      const chosen = shuffle(distractors).slice(0, cfg.choices - 1);
      return shuffle([r.target, ...chosen]);
    })
  );

  const current = rounds[round];

  const handlePick = (option: string) => {
    if (feedback) return;
    setPicked(option);
    const correct = option === current.target;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null); setPicked(null);
      const next = round + 1;
      if (next >= cfg.rounds) {
        if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `point-to-object-${level}`, score: newScore, maxScore: cfg.rounds, date: new Date().toISOString() });
        setShowReward(true);
      } else setRound(next);
    }, level === 'easy' ? 1200 : level === 'medium' ? 900 : 700);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">👆 Point to It!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the right picture</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {cfg.rounds} · Score: {score}</p>
      </div>

      <motion.div key={round} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-3xl p-6 mb-6 text-center border-4 border-blue-200 shadow-lg">
        <p className="font-heading font-extrabold text-2xl md:text-3xl">{current.question}</p>
        <button onClick={() => speak(current.question)} className="mt-4 bg-blue-500 text-white px-6 py-3 rounded-2xl font-heading font-bold text-lg shadow-md active:scale-95 transition-transform flex items-center gap-2 mx-auto">
          🔊 Hear it!
        </button>
      </motion.div>

      <div className={`grid gap-5 ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {shuffledOptions[round].map(option => {
          const isTarget = option === current.target;
          const isPicked = option === picked;
          let cls = 'bg-card border-4 border-border';
          if (isPicked && feedback === 'correct') cls = 'bg-green-100 border-4 border-green-500';
          if (isPicked && feedback === 'wrong') cls = 'bg-red-100 border-4 border-red-400';
          if (!isPicked && feedback === 'wrong' && isTarget) cls = 'bg-green-100 border-4 border-green-500';
          return (
            <motion.button key={option} whileTap={{ scale: 0.93 }} onClick={() => handlePick(option)} disabled={!!feedback}
              className={`${cls} rounded-3xl p-5 flex items-center justify-center shadow-lg transition-all min-h-[130px]`}>
              <span className="text-7xl leading-none">{option}</span>
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} />
      <RewardAnimation show={showReward} stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1}
        message={`You got ${score} out of ${cfg.rounds}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 6. ACTION PICTURES GAME ──────────────────────────────────────────────────
const ALL_ACTIONS = [
  { emoji: '😴', name: 'Sleeping',  pool: ['Sleeping','Running','Eating','Singing','Clapping','Reading'] },
  { emoji: '🍽️', name: 'Eating',    pool: ['Playing','Eating','Sleeping','Reading','Running','Crying'] },
  { emoji: '🎵', name: 'Singing',   pool: ['Singing','Jumping','Crying','Clapping','Eating','Playing'] },
  { emoji: '👏', name: 'Clapping',  pool: ['Running','Clapping','Eating','Sleeping','Singing','Reading'] },
  { emoji: '📖', name: 'Reading',   pool: ['Reading','Singing','Playing','Crying','Clapping','Running'] },
  { emoji: '🏃', name: 'Running',   pool: ['Sleeping','Eating','Running','Clapping','Singing','Playing'] },
  { emoji: '😢', name: 'Crying',    pool: ['Laughing','Crying','Singing','Running','Eating','Clapping'] },
  { emoji: '🤸', name: 'Playing',   pool: ['Reading','Sleeping','Playing','Eating','Running','Crying'] },
];

function ActionPicturesGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  const cfg = { easy: { rounds: 4, choices: 2 }, medium: { rounds: 6, choices: 3 }, hard: { rounds: 8, choices: 4 } }[level];
  const actions = ALL_ACTIONS.slice(0, cfg.rounds);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [showReward, setShowReward] = useState(false);

  const [shuffledOptions] = useState<string[][]>(() =>
    actions.map(a => {
      const distractors = a.pool.filter(x => x !== a.name);
      const chosen = shuffle(distractors).slice(0, cfg.choices - 1);
      return shuffle([a.name, ...chosen]);
    })
  );

  const current = actions[round];

  const handlePick = (option: string) => {
    if (feedback) return;
    setPicked(option);
    const correct = option === current.name;
    const newScore = score + (correct ? 1 : 0);
    if (correct) setScore(newScore);
    setFeedback(correct ? 'correct' : 'wrong');

    setTimeout(() => {
      setFeedback(null); setPicked(null);
      const next = round + 1;
      if (next >= cfg.rounds) {
        if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `action-pictures-${level}`, score: newScore, maxScore: cfg.rounds, date: new Date().toISOString() });
        setShowReward(true);
      } else setRound(next);
    }, level === 'easy' ? 1200 : level === 'medium' ? 900 : 700);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🎬 What Are They Doing?</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the right action!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {cfg.rounds} · Score: {score}</p>
      </div>

      <motion.div key={round} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-br from-orange-100 to-yellow-100 rounded-3xl p-8 mb-6 text-center border-4 border-orange-200 shadow-lg">
        <motion.span animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} className="text-9xl block">
          {current.emoji}
        </motion.span>
        <p className="font-heading font-bold text-xl mt-4 text-muted-foreground">What is this?</p>
        <button onClick={() => speak('What is the child doing?')} className="mt-3 bg-orange-500 text-white px-6 py-3 rounded-2xl font-heading font-bold text-lg shadow-md active:scale-95 transition-transform flex items-center gap-2 mx-auto">
          🔊 Listen
        </button>
      </motion.div>

      <div className={`grid gap-4 ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {shuffledOptions[round].map(option => {
          const isTarget = option === current.name;
          const isPicked = option === picked;
          let cls = 'bg-card border-4 border-border text-foreground';
          if (isPicked && feedback === 'correct') cls = 'bg-green-100 border-4 border-green-500 text-green-700';
          if (isPicked && feedback === 'wrong') cls = 'bg-red-100 border-4 border-red-400 text-red-600';
          if (!isPicked && feedback === 'wrong' && isTarget) cls = 'bg-green-100 border-4 border-green-500 text-green-700';
          return (
            <motion.button key={option} whileTap={{ scale: 0.93 }} onClick={() => handlePick(option)} disabled={!!feedback}
              className={`${cls} rounded-3xl p-5 font-heading font-extrabold text-2xl shadow-lg transition-all min-h-[90px]`}>
              {option}
            </motion.button>
          );
        })}
      </div>

      <FeedbackBanner feedback={feedback} correctLabel={current.name} />
      <RewardAnimation show={showReward} stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1}
        message={`You got ${score} out of ${cfg.rounds}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── 7. FIND HIDDEN OBJECT GAME ───────────────────────────────────────────────
const ALL_HIDDEN_ROUNDS = [
  { hidden: '🐱', bg: '🌳', hint: 'Find the CAT!' },
  { hidden: '⭐', bg: '☁️', hint: 'Find the STAR!' },
  { hidden: '🍎', bg: '🍃', hint: 'Find the APPLE!' },
  { hidden: '🐟', bg: '🌊', hint: 'Find the FISH!' },
  { hidden: '🌸', bg: '🌿', hint: 'Find the FLOWER!' },
  { hidden: '🦋', bg: '🌺', hint: 'Find the BUTTERFLY!' },
  { hidden: '🐝', bg: '🌻', hint: 'Find the BEE!' },
  { hidden: '🐸', bg: '🍀', hint: 'Find the FROG!' },
];

function FindHiddenObjectGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth();
  const { mutate: addScore } = useAddGameScore();

  // Easy: 4 cells (1 hidden among 3) | Medium: 6 cells | Hard: 9 cells
  const cfg = { easy: { rounds: 4, cells: 4 }, medium: { rounds: 6, cells: 6 }, hard: { rounds: 8, cells: 9 } }[level];
  const rounds = ALL_HIDDEN_ROUNDS.slice(0, cfg.rounds);

  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [found, setFound] = useState(false);
  const [wrongTap, setWrongTap] = useState<number | null>(null);
  const [showReward, setShowReward] = useState(false);

  const [scenes] = useState<string[][]>(() =>
    rounds.map(r => {
      const scene = Array(cfg.cells).fill(r.bg);
      const hiddenPos = Math.floor(Math.random() * cfg.cells);
      scene[hiddenPos] = r.hidden;
      return scene;
    })
  );

  const current = rounds[round];

  const handleTap = (item: string, idx: number) => {
    if (found) return;
    if (item === current.hidden) {
      setFound(true);
      const newScore = score + 1;
      setScore(newScore);
      setTimeout(() => {
        setFound(false);
        const next = round + 1;
        if (next >= cfg.rounds) {
          if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `find-hidden-${level}`, score: newScore, maxScore: cfg.rounds, date: new Date().toISOString() });
          setShowReward(true);
        } else setRound(next);
      }, 1200);
    } else {
      setWrongTap(idx);
      setTimeout(() => setWrongTap(null), 600);
    }
  };

  const cols = cfg.cells === 4 ? 'grid-cols-2' : cfg.cells === 6 ? 'grid-cols-3' : 'grid-cols-3';

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-6">
        <h2 className="font-heading font-bold text-3xl">🔍 Find It!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the hidden object</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {cfg.rounds} · Score: {score}</p>
      </div>

      <motion.div key={round} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl p-5 mb-6 text-center border-4 border-purple-200 shadow-lg">
        <p className="font-heading font-extrabold text-2xl md:text-3xl">{current.hint}</p>
        <div className="flex items-center justify-center gap-3 mt-3">
          <span className="text-6xl">{current.hidden}</span>
          <button onClick={() => speak(current.hint)} className="bg-purple-500 text-white px-5 py-3 rounded-2xl font-heading font-bold text-lg shadow-md active:scale-95 transition-transform flex items-center gap-2">
            🔊 Hear it!
          </button>
        </div>
      </motion.div>

      <div className={`grid ${cols} gap-4`}>
        {scenes[round].map((item, idx) => (
          <motion.button key={idx} whileTap={{ scale: 0.88 }} onClick={() => handleTap(item, idx)}
            animate={wrongTap === idx ? { x: [-6,6,-6,6,0] } : found && item === current.hidden ? { scale: [1,1.3,1] } : {}}
            transition={{ duration: 0.3 }}
            className={`rounded-3xl flex items-center justify-center shadow-lg border-4 transition-all
              ${cfg.cells === 4 ? 'min-h-[130px]' : cfg.cells === 6 ? 'min-h-[110px]' : 'min-h-[90px]'}
              ${found && item === current.hidden ? 'bg-green-100 border-green-400' : wrongTap === idx ? 'bg-red-100 border-red-300' : 'bg-card border-border hover:border-primary/40'}`}>
            <span className={`${cfg.cells === 4 ? 'text-7xl' : cfg.cells === 6 ? 'text-6xl' : 'text-5xl'}`}>{item}</span>
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {found && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
            className="mt-6 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-4">
            <span className="text-5xl block">🎉</span>
            <p className="font-heading font-bold text-2xl text-green-600 mt-1">You found it!</p>
          </motion.div>
        )}
      </AnimatePresence>

      <RewardAnimation show={showReward} stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1}
        message={`You found ${score} out of ${cfg.rounds}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// MATCHING GAMES (5 games)
// ═══════════════════════════════════════════════════════════════════════════════

// ─── M1. MATCH SAME COLORS ───────────────────────────────────────────────────
const MATCH_COLORS = [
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
  const cfg = { easy: { rounds: 3, choices: 2 }, medium: { rounds: 5, choices: 3 }, hard: { rounds: 8, choices: 4 } }[level];
  const colors = MATCH_COLORS.slice(0, cfg.rounds);
  const makeOpts = (idx: number) => { const p = shuffle(MATCH_COLORS).slice(0, cfg.choices); if (!p.find(c => c.name === colors[idx].name)) p[0] = colors[idx]; return shuffle(p); };
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<'correct'|'wrong'|null>(null);
  const [showReward, setShowReward] = useState(false);
  const [opts, setOpts] = useState(() => makeOpts(0));
  const target = colors[idx];
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const pick = (name: string) => {
    if (fb) return;
    const ok = name === target.name; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong');
    setTimeout(() => { setFb(null); const next = idx + 1; if (next < colors.length) { setIdx(next); setOpts(makeOpts(next)); } else { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `match-colors-${level}`, score: ns, maxScore: colors.length, date: new Date().toISOString() }); setShowReward(true); } }, delay);
  };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button>
        <LevelBadge level={level} />
      </div>
      <div className="text-center mb-4">
        <h2 className="font-heading font-extrabold text-3xl">🎨 Match the Color!</h2>
        <p className="text-muted-foreground text-lg mt-1">Tap the color that matches!</p>
        <p className="font-heading font-semibold text-base mt-2 text-primary">Round {idx + 1} of {colors.length} · Score: {score}</p>
      </div>
      <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8">
        <div className={`w-40 h-40 rounded-3xl mx-auto ${target.bg} shadow-xl flex items-center justify-center border-4 border-white`}><span className="text-7xl">{target.emoji}</span></div>
        <p className="font-heading font-extrabold text-2xl mt-4">Find: <span className="text-primary">{target.name}</span></p>
        <button onClick={() => speak(`Find the matching color: ${target.name}`)} className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {opts.map(c => (
          <motion.button key={c.name} whileTap={{ scale: 0.93 }} onClick={() => pick(c.name)} disabled={!!fb}
            className={`${c.bg} min-h-[100px] rounded-3xl shadow-lg font-heading font-extrabold text-white text-xl border-4 border-white transition-all ${fb && c.name === target.name ? 'ring-4 ring-green-400 scale-105' : ''}`}>
            {c.name}
          </motion.button>
        ))}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={target.name} />
      <RewardAnimation show={showReward} stars={score >= colors.length * 0.8 ? 3 : score >= colors.length * 0.5 ? 2 : 1} message={`You scored ${score}/${colors.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}
// ─── M2. MATCH SAME SHAPES ───────────────────────────────────────────────────
const MATCH_SHAPES = [
  { name: 'Circle', emoji: '⭕' }, { name: 'Square', emoji: '🟦' },
  { name: 'Triangle', emoji: '🔺' }, { name: 'Star', emoji: '⭐' },
  { name: 'Heart', emoji: '❤️' }, { name: 'Diamond', emoji: '💎' },
];
function MatchSameShapesGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { rounds: 3, choices: 2 }, medium: { rounds: 4, choices: 3 }, hard: { rounds: 6, choices: 4 } }[level];
  const shapes = MATCH_SHAPES.slice(0, cfg.rounds);
  const makeOpts = (i: number) => { const p = shuffle(MATCH_SHAPES).slice(0, cfg.choices); if (!p.find(s => s.name === shapes[i].name)) p[0] = shapes[i]; return shuffle(p); };
  const [idx, setIdx] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [showReward, setShowReward] = useState(false); const [opts, setOpts] = useState(() => makeOpts(0));
  const target = shapes[idx]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const pick = (name: string) => { if (fb) return; const ok = name === target.name; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); setTimeout(() => { setFb(null); const next = idx + 1; if (next < shapes.length) { setIdx(next); setOpts(makeOpts(next)); } else { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `match-shapes-${level}`, score: ns, maxScore: shapes.length, date: new Date().toISOString() }); setShowReward(true); } }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔷 Match the Shape!</h2><p className="text-muted-foreground text-lg mt-1">Tap the shape that matches!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {idx + 1} of {shapes.length} · Score: {score}</p></div>
      <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8">
        <span className="text-9xl block">{target.emoji}</span>
        <p className="font-heading font-extrabold text-2xl mt-3">Find: <span className="text-primary">{target.name}</span></p>
        <button onClick={() => speak(`Find the matching shape: ${target.name}`)} className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {opts.map(s => (<motion.button key={s.name} whileTap={{ scale: 0.93 }} onClick={() => pick(s.name)} disabled={!!fb} className={`p-4 bg-card rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all min-h-[110px] flex flex-col items-center justify-center gap-1 ${fb && s.name === target.name ? 'border-green-400 bg-green-50' : 'border-border'}`}><span className="text-5xl">{s.emoji}</span><span className="text-lg mt-1">{s.name}</span></motion.button>))}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={target.name} />
      <RewardAnimation show={showReward} stars={score >= shapes.length * 0.8 ? 3 : score >= shapes.length * 0.5 ? 2 : 1} message={`You scored ${score}/${shapes.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── M3. MATCH SAME OBJECTS ───────────────────────────────────────────────────
const MATCH_OBJECTS = [
  { name: 'Cat', emoji: '🐱' }, { name: 'Dog', emoji: '🐶' }, { name: 'Apple', emoji: '🍎' },
  { name: 'Ball', emoji: '⚽' }, { name: 'Flower', emoji: '🌸' }, { name: 'Car', emoji: '🚗' },
  { name: 'House', emoji: '🏠' }, { name: 'Cake', emoji: '🎂' }, { name: 'Book', emoji: '📚' }, { name: 'Moon', emoji: '🌙' },
];
function MatchSameObjectsGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { rounds: 4, choices: 2 }, medium: { rounds: 6, choices: 3 }, hard: { rounds: 8, choices: 4 } }[level];
  const objects = MATCH_OBJECTS.slice(0, cfg.rounds);
  const makeOpts = (i: number) => { const p = shuffle(MATCH_OBJECTS).slice(0, cfg.choices); if (!p.find(o => o.name === objects[i].name)) p[0] = objects[i]; return shuffle(p); };
  const [idx, setIdx] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [showReward, setShowReward] = useState(false); const [opts, setOpts] = useState(() => makeOpts(0));
  const target = objects[idx]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const pick = (name: string) => { if (fb) return; const ok = name === target.name; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); setTimeout(() => { setFb(null); const next = idx + 1; if (next < objects.length) { setIdx(next); setOpts(makeOpts(next)); } else { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `match-objects-${level}`, score: ns, maxScore: objects.length, date: new Date().toISOString() }); setShowReward(true); } }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔍 Match the Object!</h2><p className="text-muted-foreground text-lg mt-1">Tap the same object!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {idx + 1} of {objects.length} · Score: {score}</p></div>
      <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8">
        <span className="text-9xl block">{target.emoji}</span>
        <p className="font-heading font-extrabold text-2xl mt-3">Find: <span className="text-primary">{target.name}</span></p>
        <button onClick={() => speak(`Find the matching object: ${target.name}`)} className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {opts.map(o => (<motion.button key={o.name} whileTap={{ scale: 0.93 }} onClick={() => pick(o.name)} disabled={!!fb} className={`bg-card rounded-3xl border-4 shadow-lg transition-all min-h-[130px] flex items-center justify-center ${fb && o.name === target.name ? 'border-green-400 bg-green-50' : 'border-border'}`}><span className="text-7xl">{o.emoji}</span></motion.button>))}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={target.name} />
      <RewardAnimation show={showReward} stars={score >= objects.length * 0.8 ? 3 : score >= objects.length * 0.5 ? 2 : 1} message={`You scored ${score}/${objects.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}
type GameKey = 'colors' | 'memory' | 'shapes' | 'numbers' | 'point-object' | 'action-pictures' | 'find-hidden'
  | 'match-colors' | 'match-shapes' | 'match-objects' | 'match-numbers' | 'match-alphabets'
  | 'sort-shapes' | 'sort-objects' | 'sort-colors' | 'sort-numbers' | 'sort-alphabets'
  | 'alphabet' | 'number-learn' | 'color-shape' | 'object-match'
  | 'family' | 'boy-girl' | 'clothes' | 'transport';

// ─── M4. MATCH SAME NUMBERS ───────────────────────────────────────────────────
function MatchSameNumbersGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { rounds: 5, max: 5, choices: 2 }, medium: { rounds: 7, max: 7, choices: 3 }, hard: { rounds: 10, max: 10, choices: 4 } }[level];
  const genT = () => Math.floor(Math.random() * cfg.max) + 1;
  const genOpts = (n: number) => { const s = new Set<number>([n]); while (s.size < cfg.choices) s.add(Math.floor(Math.random() * cfg.max) + 1); return shuffle([...s]); };
  const [cur, setCur] = useState(() => genT()); const [opts, setOpts] = useState<number[]>(() => genOpts(genT()));
  const [score, setScore] = useState(0); const [round, setRound] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [showReward, setShowReward] = useState(false);
  const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const pick = (n: number) => { if (fb) return; const ok = n === cur; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); setTimeout(() => { setFb(null); const nr = round + 1; if (nr >= cfg.rounds) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `match-numbers-${level}`, score: ns, maxScore: cfg.rounds, date: new Date().toISOString() }); setShowReward(true); return; } const next = genT(); setCur(next); setOpts(genOpts(next)); setRound(nr); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔢 Match the Number!</h2><p className="text-muted-foreground text-lg mt-1">Tap the matching number!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {cfg.rounds} · Score: {score}</p></div>
      <motion.div key={`${round}-${cur}`} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{cur}</span>
        <div className="flex flex-wrap justify-center gap-1 mt-4 min-h-[48px] items-center">{Array.from({ length: cur }).map((_, i) => (<motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.06 }} className="text-3xl">⭐</motion.span>))}</div>
        <button onClick={() => speak(`Find the number: ${cur}`)} className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {opts.map(n => (<motion.button key={n} whileTap={{ scale: 0.9 }} onClick={() => pick(n)} disabled={!!fb} className={`min-h-[80px] rounded-2xl font-heading font-extrabold text-3xl shadow-lg border-4 transition-all ${fb && n === cur ? 'bg-green-100 border-green-400 text-green-700' : 'bg-gradient-to-br from-blue-400 to-primary text-white border-transparent'}`}>{n}</motion.button>))}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={String(cur)} />
      <RewardAnimation show={showReward} stars={score >= cfg.rounds * 0.8 ? 3 : score >= cfg.rounds * 0.5 ? 2 : 1} message={`You scored ${score}/${cfg.rounds}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── M5. MATCH SAME ALPHABETS ─────────────────────────────────────────────────
const ALPHA_DATA_MATCH = [
  { letter: 'A', word: 'Apple', emoji: '🍎' }, { letter: 'B', word: 'Bee', emoji: '🐝' },
  { letter: 'C', word: 'Cat', emoji: '🐱' }, { letter: 'D', word: 'Dog', emoji: '🐶' },
  { letter: 'E', word: 'Elephant', emoji: '🐘' }, { letter: 'F', word: 'Frog', emoji: '🐸' },
  { letter: 'G', word: 'Grape', emoji: '🍇' }, { letter: 'H', word: 'House', emoji: '🏠' },
  { letter: 'I', word: 'Ice cream', emoji: '🍦' }, { letter: 'J', word: 'Jellyfish', emoji: '🎃' },
];
function MatchSameAlphabetsGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { rounds: 5, pool: 5, choices: 2 }, medium: { rounds: 8, pool: 8, choices: 3 }, hard: { rounds: 10, pool: 10, choices: 4 } }[level];
  const letters = ALPHA_DATA_MATCH.slice(0, cfg.pool); const rounds = letters.slice(0, cfg.rounds);
  const makeOpts = (i: number) => { const p = shuffle(letters).slice(0, cfg.choices); if (!p.find(l => l.letter === rounds[i].letter)) p[0] = rounds[i]; return shuffle(p); };
  const [idx, setIdx] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [showReward, setShowReward] = useState(false); const [opts, setOpts] = useState(() => makeOpts(0));
  const target = rounds[idx]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const pick = (letter: string) => { if (fb) return; const ok = letter === target.letter; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); setTimeout(() => { setFb(null); const next = idx + 1; if (next < rounds.length) { setIdx(next); setOpts(makeOpts(next)); } else { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `match-alphabets-${level}`, score: ns, maxScore: rounds.length, date: new Date().toISOString() }); setShowReward(true); } }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔤 Match the Letter!</h2><p className="text-muted-foreground text-lg mt-1">Tap the matching letter!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {idx + 1} of {rounds.length} · Score: {score}</p></div>
      <motion.div key={idx} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{target.letter}</span>
        <span className="text-6xl block mt-3">{target.emoji}</span>
        <p className="font-heading font-bold text-xl mt-2 text-muted-foreground">{target.letter} for {target.word}</p>
        <button onClick={() => speak(`Find the letter: ${target.letter} for ${target.word}`)} className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-4 max-w-md mx-auto ${cfg.choices === 2 ? 'grid-cols-2' : cfg.choices === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {opts.map(l => (<motion.button key={l.letter} whileTap={{ scale: 0.93 }} onClick={() => pick(l.letter)} disabled={!!fb} className={`min-h-[100px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-4xl transition-all flex items-center justify-center ${fb && l.letter === target.letter ? 'bg-green-100 border-green-400 text-green-700' : 'bg-card border-border text-foreground'}`}>{l.letter}</motion.button>))}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={`${target.letter} for ${target.word}`} />
      <RewardAnimation show={showReward} stars={score >= rounds.length * 0.8 ? 3 : score >= rounds.length * 0.5 ? 2 : 1} message={`You scored ${score}/${rounds.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── S1. SORT BY SHAPE ────────────────────────────────────────────────────────
const SORT_SHAPE_ITEMS: { emoji: string; bin: string }[] = [
  { emoji: '⭕', bin: 'Circle' }, { emoji: '🔵', bin: 'Circle' }, { emoji: '🌕', bin: 'Circle' },
  { emoji: '🟦', bin: 'Square' }, { emoji: '🟥', bin: 'Square' }, { emoji: '🟩', bin: 'Square' },
  { emoji: '🔺', bin: 'Triangle' }, { emoji: '🔻', bin: 'Triangle' }, { emoji: '🔷', bin: 'Square' },
  { emoji: '⭐', bin: 'Star' }, { emoji: '🌟', bin: 'Star' }, { emoji: '💫', bin: 'Star' },
];
const SORT_SHAPE_BINS = [{ name: 'Circle', emoji: '⭕' }, { name: 'Square', emoji: '🟦' }, { name: 'Triangle', emoji: '🔺' }, { name: 'Star', emoji: '⭐' }];
function SortByShapeGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { binCount: 2, itemCount: 6 }, medium: { binCount: 3, itemCount: 9 }, hard: { binCount: 4, itemCount: 12 } }[level];
  const bins = SORT_SHAPE_BINS.slice(0, cfg.binCount);
  const items = shuffle(SORT_SHAPE_ITEMS.filter(i => bins.some(b => b.name === i.bin))).slice(0, cfg.itemCount);
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [wrongBin, setWrongBin] = useState<string|null>(null); const [showReward, setShowReward] = useState(false);
  const cur = items[round]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const handleBin = (name: string) => { if (fb) return; const ok = name === cur.bin; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); if (!ok) setWrongBin(name); setTimeout(() => { setFb(null); setWrongBin(null); const next = round + 1; if (next >= items.length) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `sort-shapes-${level}`, score: ns, maxScore: items.length, date: new Date().toISOString() }); setShowReward(true); } else setRound(next); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🗂️ Sort by Shape!</h2><p className="text-muted-foreground text-lg mt-1">Put it in the right bin!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {items.length} · Score: {score}</p></div>
      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl block">{cur.emoji}</span>
        <p className="font-heading font-bold text-xl mt-3 text-muted-foreground">Which shape is this?</p>
        <button onClick={() => speak('Which shape is this?')} className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : cfg.binCount === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {bins.map(bin => { const isOk = fb === 'correct' && bin.name === cur.bin; const isWrong = fb === 'wrong' && bin.name === wrongBin; const isReveal = fb === 'wrong' && bin.name === cur.bin; return (<motion.button key={bin.name} whileTap={{ scale: 0.93 }} animate={isWrong ? { x: [0,-8,8,-8,8,0] } : {}} onClick={() => handleBin(bin.name)} disabled={!!fb} className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex flex-col items-center justify-center gap-1 p-3 ${isOk||isReveal ? 'bg-green-100 border-green-400 text-green-700' : isWrong ? 'bg-red-100 border-red-400 text-red-600' : 'bg-card border-border text-foreground'}`}><span className="text-4xl">{bin.emoji}</span><span className="text-base">{bin.name}</span></motion.button>); })}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={cur.bin} />
      <RewardAnimation show={showReward} stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1} message={`You scored ${score}/${items.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}
const SORT_OBJ_ITEMS: { emoji: string; bin: string }[] = [
  { emoji: '🐱', bin: 'Animals' }, { emoji: '🐶', bin: 'Animals' }, { emoji: '🐰', bin: 'Animals' },
  { emoji: '🦁', bin: 'Animals' }, { emoji: '🐸', bin: 'Animals' }, { emoji: '🐼', bin: 'Animals' },
  { emoji: '🍎', bin: 'Food' }, { emoji: '🍌', bin: 'Food' }, { emoji: '🍕', bin: 'Food' },
  { emoji: '🎂', bin: 'Food' }, { emoji: '🍦', bin: 'Food' }, { emoji: '🍇', bin: 'Food' },
  { emoji: '🚗', bin: 'Things' }, { emoji: '🏠', bin: 'Things' }, { emoji: '📚', bin: 'Things' },
  { emoji: '⚽', bin: 'Things' }, { emoji: '🎈', bin: 'Things' }, { emoji: '✏️', bin: 'Things' },
];
const SORT_OBJ_BINS = [{ name: 'Animals', emoji: '🐾' }, { name: 'Food', emoji: '🍽️' }, { name: 'Things', emoji: '🧸' }];
function SortByObjectGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { binCount: 2, itemCount: 6 }, medium: { binCount: 3, itemCount: 9 }, hard: { binCount: 3, itemCount: 12 } }[level];
  const bins = SORT_OBJ_BINS.slice(0, cfg.binCount);
  const items = shuffle(SORT_OBJ_ITEMS.filter(i => bins.some(b => b.name === i.bin))).slice(0, cfg.itemCount);
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [wrongBin, setWrongBin] = useState<string|null>(null); const [showReward, setShowReward] = useState(false);
  const cur = items[round]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const handleBin = (name: string) => { if (fb) return; const ok = name === cur.bin; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); if (!ok) setWrongBin(name); setTimeout(() => { setFb(null); setWrongBin(null); const next = round + 1; if (next >= items.length) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `sort-objects-${level}`, score: ns, maxScore: items.length, date: new Date().toISOString() }); setShowReward(true); } else setRound(next); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">📦 Sort the Objects!</h2><p className="text-muted-foreground text-lg mt-1">Put it in the right group!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {items.length} · Score: {score}</p></div>
      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl block">{cur.emoji}</span>
        <p className="font-heading font-bold text-xl mt-3 text-muted-foreground">Where does this go?</p>
        <button onClick={() => speak('Where does this go?')} className="mt-3 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => { const isOk = fb === 'correct' && bin.name === cur.bin; const isWrong = fb === 'wrong' && bin.name === wrongBin; const isReveal = fb === 'wrong' && bin.name === cur.bin; return (<motion.button key={bin.name} whileTap={{ scale: 0.93 }} animate={isWrong ? { x: [0,-8,8,-8,8,0] } : {}} onClick={() => handleBin(bin.name)} disabled={!!fb} className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex flex-col items-center justify-center gap-1 p-3 ${isOk||isReveal ? 'bg-green-100 border-green-400 text-green-700' : isWrong ? 'bg-red-100 border-red-400 text-red-600' : 'bg-card border-border text-foreground'}`}><span className="text-4xl">{bin.emoji}</span><span className="text-base">{bin.name}</span></motion.button>); })}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={cur.bin} />
      <RewardAnimation show={showReward} stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1} message={`You scored ${score}/${items.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── S3. SORT BY COLOR ────────────────────────────────────────────────────────
const SORT_COLOR_ITEMS: { bg: string; bin: string }[] = [
  { bg: 'bg-red-500', bin: 'Red' }, { bg: 'bg-red-400', bin: 'Red' }, { bg: 'bg-red-600', bin: 'Red' },
  { bg: 'bg-blue-500', bin: 'Blue' }, { bg: 'bg-blue-400', bin: 'Blue' }, { bg: 'bg-blue-600', bin: 'Blue' },
  { bg: 'bg-green-500', bin: 'Green' }, { bg: 'bg-green-400', bin: 'Green' }, { bg: 'bg-green-600', bin: 'Green' },
  { bg: 'bg-yellow-400', bin: 'Yellow' }, { bg: 'bg-yellow-300', bin: 'Yellow' }, { bg: 'bg-yellow-500', bin: 'Yellow' },
];
const SORT_COLOR_BINS = [{ name: 'Red', bg: 'bg-red-400', text: 'text-white' }, { name: 'Blue', bg: 'bg-blue-400', text: 'text-white' }, { name: 'Green', bg: 'bg-green-400', text: 'text-white' }, { name: 'Yellow', bg: 'bg-yellow-300', text: 'text-gray-800' }];
function SortByColorGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { binCount: 2, itemCount: 6 }, medium: { binCount: 3, itemCount: 9 }, hard: { binCount: 4, itemCount: 12 } }[level];
  const bins = SORT_COLOR_BINS.slice(0, cfg.binCount);
  const items = shuffle(SORT_COLOR_ITEMS.filter(i => bins.some(b => b.name === i.bin))).slice(0, cfg.itemCount);
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [wrongBin, setWrongBin] = useState<string|null>(null); const [showReward, setShowReward] = useState(false);
  const cur = items[round]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const handleBin = (name: string) => { if (fb) return; const ok = name === cur.bin; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); if (!ok) setWrongBin(name); setTimeout(() => { setFb(null); setWrongBin(null); const next = round + 1; if (next >= items.length) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `sort-colors-${level}`, score: ns, maxScore: items.length, date: new Date().toISOString() }); setShowReward(true); } else setRound(next); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🌈 Sort by Color!</h2><p className="text-muted-foreground text-lg mt-1">Tap the right color bin!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {items.length} · Score: {score}</p></div>
      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex justify-center mb-6">
        <div className={`w-36 h-36 rounded-3xl ${cur.bg} shadow-xl border-4 border-white`} />
      </motion.div>
      <p className="text-center font-heading font-bold text-xl mb-3 text-muted-foreground">What color is this?</p>
      <div className="flex justify-center mb-5"><button onClick={() => speak('What color is this?')} className="bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button></div>
      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : cfg.binCount === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
        {bins.map(bin => { const isOk = fb === 'correct' && bin.name === cur.bin; const isWrong = fb === 'wrong' && bin.name === wrongBin; return (<motion.button key={bin.name} whileTap={{ scale: 0.93 }} animate={isWrong ? { x: [0,-8,8,-8,8,0] } : {}} onClick={() => handleBin(bin.name)} disabled={!!fb} className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-xl transition-all flex items-center justify-center ${isOk ? 'ring-4 ring-green-400 scale-105' : ''} ${isWrong ? 'opacity-60' : ''} ${bin.bg} ${bin.text} border-white`}>{bin.name}</motion.button>); })}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={cur.bin} />
      <RewardAnimation show={showReward} stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1} message={`You scored ${score}/${items.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── S4. SORT BY NUMBER ───────────────────────────────────────────────────────
function getNumBin(n: number) { if (n <= 3) return 'Small 1-3'; if (n <= 6) return 'Medium 4-6'; return 'Big 7-10'; }
const NUM_BINS = [{ name: 'Small 1-3', emoji: '🤏', range: '1 – 3' }, { name: 'Medium 4-6', emoji: '✋', range: '4 – 6' }, { name: 'Big 7-10', emoji: '🙌', range: '7 – 10' }];
function SortByNumberGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { binCount: 2, max: 6, rounds: 6 }, medium: { binCount: 3, max: 9, rounds: 9 }, hard: { binCount: 3, max: 10, rounds: 12 } }[level];
  const bins = NUM_BINS.slice(0, cfg.binCount);
  const [items] = useState<number[]>(() => Array.from({ length: cfg.rounds }, () => Math.floor(Math.random() * cfg.max) + 1));
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [wrongBin, setWrongBin] = useState<string|null>(null); const [showReward, setShowReward] = useState(false);
  const cur = items[round]; const correctBin = getNumBin(cur); const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const handleBin = (name: string) => { if (fb) return; const ok = name === correctBin; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); if (!ok) setWrongBin(name); setTimeout(() => { setFb(null); setWrongBin(null); const next = round + 1; if (next >= items.length) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `sort-numbers-${level}`, score: ns, maxScore: items.length, date: new Date().toISOString() }); setShowReward(true); } else setRound(next); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔢 Sort the Numbers!</h2><p className="text-muted-foreground text-lg mt-1">Is it small, medium, or big?</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {items.length} · Score: {score}</p></div>
      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{cur}</span>
        <div className="flex flex-wrap justify-center gap-1 mt-4 min-h-[48px] items-center">{Array.from({ length: cur }).map((_, i) => (<motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.06 }} className="text-3xl">⭐</motion.span>))}</div>
        <button onClick={() => speak('Is this number small, medium, or big?')} className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => { const isOk = fb === 'correct' && bin.name === correctBin; const isWrong = fb === 'wrong' && bin.name === wrongBin; const isReveal = fb === 'wrong' && bin.name === correctBin; return (<motion.button key={bin.name} whileTap={{ scale: 0.93 }} animate={isWrong ? { x: [0,-8,8,-8,8,0] } : {}} onClick={() => handleBin(bin.name)} disabled={!!fb} className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-lg transition-all flex flex-col items-center justify-center gap-1 p-3 ${isOk||isReveal ? 'bg-green-100 border-green-400 text-green-700' : isWrong ? 'bg-red-100 border-red-400 text-red-600' : 'bg-card border-border text-foreground'}`}><span className="text-4xl">{bin.emoji}</span><span className="text-sm font-bold">{bin.name}</span><span className="text-xs text-muted-foreground">{bin.range}</span></motion.button>); })}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={correctBin} />
      <RewardAnimation show={showReward} stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1} message={`You scored ${score}/${items.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

// ─── S5. SORT BY ALPHABET ─────────────────────────────────────────────────────
const SORT_ALPHA_DATA = [
  { letter: 'A', word: 'Apple', emoji: '🍎', bin: 'A – E' }, { letter: 'B', word: 'Bee', emoji: '🐝', bin: 'A – E' },
  { letter: 'C', word: 'Cat', emoji: '🐱', bin: 'A – E' }, { letter: 'D', word: 'Dog', emoji: '🐶', bin: 'A – E' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', bin: 'A – E' },
  { letter: 'F', word: 'Frog', emoji: '🐸', bin: 'F – J' }, { letter: 'G', word: 'Grape', emoji: '🍇', bin: 'F – J' },
  { letter: 'H', word: 'House', emoji: '🏠', bin: 'F – J' }, { letter: 'I', word: 'Ice cream', emoji: '🍦', bin: 'F – J' },
  { letter: 'J', word: 'Jellyfish', emoji: '🎃', bin: 'F – J' },
  { letter: 'K', word: 'Kite', emoji: '🪁', bin: 'K – O' }, { letter: 'L', word: 'Lion', emoji: '🦁', bin: 'K – O' },
  { letter: 'M', word: 'Moon', emoji: '🌙', bin: 'K – O' }, { letter: 'N', word: 'Nest', emoji: '🪺', bin: 'K – O' },
  { letter: 'O', word: 'Orange', emoji: '🍊', bin: 'K – O' },
];
const SORT_ALPHA_BINS = [{ name: 'A – E' }, { name: 'F – J' }, { name: 'K – O' }];
function SortByAlphabetGame({ level, onBack }: { level: Level; onBack: () => void }) {
  const { activeChild } = useAuth(); const { mutate: addScore } = useAddGameScore();
  const cfg = { easy: { binCount: 2, rounds: 6 }, medium: { binCount: 3, rounds: 9 }, hard: { binCount: 3, rounds: 12 } }[level];
  const bins = SORT_ALPHA_BINS.slice(0, cfg.binCount);
  const items = shuffle(SORT_ALPHA_DATA.filter(l => bins.some(b => b.name === l.bin))).slice(0, cfg.rounds);
  const [round, setRound] = useState(0); const [score, setScore] = useState(0); const [fb, setFb] = useState<'correct'|'wrong'|null>(null); const [wrongBin, setWrongBin] = useState<string|null>(null); const [showReward, setShowReward] = useState(false);
  const cur = items[round]; const delay = level === 'easy' ? 1200 : level === 'medium' ? 900 : 700;
  const handleBin = (name: string) => { if (fb) return; const ok = name === cur.bin; const ns = score + (ok ? 1 : 0); if (ok) setScore(ns); setFb(ok ? 'correct' : 'wrong'); if (!ok) setWrongBin(name); setTimeout(() => { setFb(null); setWrongBin(null); const next = round + 1; if (next >= items.length) { if (activeChild?._id) addScore({ childId: activeChild._id, gameType: `sort-alphabets-${level}`, score: ns, maxScore: items.length, date: new Date().toISOString() }); setShowReward(true); } else setRound(next); }, delay); };
  return (
    <div className="max-w-lg mx-auto pb-10">
      <div className="flex items-center justify-between mb-6"><button onClick={onBack} className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm active:scale-95 transition-transform">← Back</button><LevelBadge level={level} /></div>
      <div className="text-center mb-4"><h2 className="font-heading font-extrabold text-3xl">🔤 Sort the Letters!</h2><p className="text-muted-foreground text-lg mt-1">Put the letter in the right group!</p><p className="font-heading font-semibold text-base mt-2 text-primary">Round {round + 1} of {items.length} · Score: {score}</p></div>
      <motion.div key={round} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center mb-8 bg-card rounded-3xl border-4 border-border shadow-lg p-6">
        <span className="text-8xl font-heading font-extrabold block leading-none">{cur.letter}</span>
        <span className="text-6xl block mt-3">{cur.emoji}</span>
        <p className="font-heading font-bold text-xl mt-2 text-muted-foreground">{cur.letter} for {cur.word}</p>
        <button onClick={() => speak('Where does this letter go?')} className="mt-4 bg-blue-500 text-white px-5 py-2 rounded-xl font-heading font-bold text-base active:scale-95 transition-transform">🔊 Hear it!</button>
      </motion.div>
      <div className={`grid gap-3 ${cfg.binCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {bins.map(bin => { const isOk = fb === 'correct' && bin.name === cur.bin; const isWrong = fb === 'wrong' && bin.name === wrongBin; const isReveal = fb === 'wrong' && bin.name === cur.bin; return (<motion.button key={bin.name} whileTap={{ scale: 0.93 }} animate={isWrong ? { x: [0,-8,8,-8,8,0] } : {}} onClick={() => handleBin(bin.name)} disabled={!!fb} className={`min-h-[90px] rounded-3xl border-4 shadow-lg font-heading font-extrabold text-lg transition-all flex flex-col items-center justify-center gap-1 p-3 ${isOk||isReveal ? 'bg-green-100 border-green-400 text-green-700' : isWrong ? 'bg-red-100 border-red-400 text-red-600' : 'bg-card border-border text-foreground'}`}><span className="font-extrabold text-xl">{bin.name}</span></motion.button>); })}
      </div>
      <FeedbackBanner feedback={fb} correctLabel={cur.bin} />
      <RewardAnimation show={showReward} stars={score >= items.length * 0.8 ? 3 : score >= items.length * 0.5 ? 2 : 1} message={`You scored ${score}/${items.length}!`} onComplete={() => { setShowReward(false); onBack(); }} />
    </div>
  );
}

const GAME_META: Record<GameKey, { title: string; emoji: string }> = {
  'colors':          { title: 'Color Match',          emoji: '🎨' },
  'memory':          { title: 'Memory Match',          emoji: '🧠' },
  'shapes':          { title: 'Shape Sorting',         emoji: '🔷' },
  'numbers':         { title: 'Count & Pick',          emoji: '🔢' },
  'point-object':    { title: 'Point to It!',          emoji: '👆' },
  'action-pictures': { title: 'What Are They Doing?',  emoji: '🎬' },
  'find-hidden':     { title: 'Find It!',              emoji: '🔍' },
  'match-colors':    { title: 'Match the Color',       emoji: '🎨' },
  'match-shapes':    { title: 'Match the Shape',       emoji: '🔷' },
  'match-objects':   { title: 'Match the Object',      emoji: '🔍' },
  'match-numbers':   { title: 'Match the Number',      emoji: '🔢' },
  'match-alphabets': { title: 'Match the Letter',      emoji: '🔤' },
  'sort-shapes':     { title: 'Sort by Shape',         emoji: '🗂️' },
  'sort-objects':    { title: 'Sort the Objects',      emoji: '📦' },
  'sort-colors':     { title: 'Sort by Color',         emoji: '🌈' },
  'sort-numbers':    { title: 'Sort the Numbers',      emoji: '🔢' },
  'sort-alphabets':  { title: 'Sort the Letters',      emoji: '🔤' },
  'alphabet':        { title: 'Alphabet Learning',     emoji: '🔤' },
  'number-learn':    { title: 'Number Learning',       emoji: '🔢' },
  'color-shape':     { title: 'Colors & Shapes',       emoji: '🎨' },
  'object-match':    { title: 'Object Matching',       emoji: '🎁' },
  'family':          { title: 'Family Members',        emoji: '👨‍👩‍👧‍👦' },
  'boy-girl':        { title: 'Boy vs Girl',           emoji: '👦👧' },
  'clothes':         { title: 'Clothing Items',        emoji: '👕' },
  'transport':       { title: 'Transport & Vehicles',  emoji: '🚗' },
};

// Games from components/games/ — they handle their own internal modes
// We wrap them with a level selector so they fit the same flow
function LeveledGameWrapper({ gameKey, level, onBack }: { gameKey: GameKey; level: Level; onBack: () => void }) {
  // These games have their own internal mode system but we pass level as context via a simple wrapper
  // The level affects difficulty hints shown to the child
  const levelHint = level === 'easy' ? '🌱 Easy Mode' : level === 'medium' ? '🌿 Medium Mode' : '🌳 Hard Mode';
  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-10">
        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 font-heading font-bold text-sm
          ${level === 'easy' ? 'border-green-400 bg-green-50 text-green-600' : level === 'medium' ? 'border-yellow-400 bg-yellow-50 text-yellow-600' : 'border-red-400 bg-red-50 text-red-500'}`}>
          {levelHint}
        </span>
      </div>
      {gameKey === 'alphabet'    && <AlphabetGame   onBack={onBack} />}
      {gameKey === 'number-learn'&& <NumberGame     onBack={onBack} />}
      {gameKey === 'color-shape' && <ColorShapeGame onBack={onBack} />}
      {gameKey === 'object-match'&& <ObjectMatchGame onBack={onBack} />}
      {gameKey === 'family'      && <FamilyConceptGame onBack={onBack} />}
      {gameKey === 'boy-girl'    && <BoyGirlGame    onBack={onBack} />}
      {gameKey === 'clothes'     && <ClothesGame    onBack={onBack} />}
      {gameKey === 'transport'   && <TransportGame  onBack={onBack} />}
    </div>
  );
}

function GameWrapper({ gameKey, onBack, initialLevel }: { gameKey: GameKey; onBack: () => void; initialLevel?: Level }) {
  const [level, setLevel] = useState<Level | null>(initialLevel ?? null);
  const meta = GAME_META[gameKey];
  // Opened from an assignment (level fixed): leaving the game goes straight back.
  const leaveGame = initialLevel ? onBack : () => setLevel(null);

  if (!level) {
    return (
      <AppLayout>
        <LevelSelector gameTitle={meta.title} gameEmoji={meta.emoji} onSelect={setLevel} onBack={onBack} />
      </AppLayout>
    );
  }

  // 8 component-based games — have their own internal mode system
  const componentGames: GameKey[] = ['alphabet','number-learn','color-shape','object-match','family','boy-girl','clothes','transport'];
  if (componentGames.includes(gameKey)) {
    return <LeveledGameWrapper gameKey={gameKey} level={level} onBack={leaveGame} />;
  }

  const props = { level, onBack: leaveGame };

  return (
    <AppLayout>
      {gameKey === 'colors'          && <ColorMatchGame       {...props} />}
      {gameKey === 'memory'          && <MemoryGame           {...props} />}
      {gameKey === 'shapes'          && <ShapeSortGame        {...props} />}
      {gameKey === 'numbers'         && <NumberCountGame      {...props} />}
      {gameKey === 'point-object'    && <PointToObjectGame    {...props} />}
      {gameKey === 'action-pictures' && <ActionPicturesGame   {...props} />}
      {gameKey === 'find-hidden'     && <FindHiddenObjectGame {...props} />}
      {gameKey === 'match-colors'    && <MatchSameColorsGame    {...props} />}
      {gameKey === 'match-shapes'    && <MatchSameShapesGame    {...props} />}
      {gameKey === 'match-objects'   && <MatchSameObjectsGame   {...props} />}
      {gameKey === 'match-numbers'   && <MatchSameNumbersGame   {...props} />}
      {gameKey === 'match-alphabets' && <MatchSameAlphabetsGame {...props} />}
      {gameKey === 'sort-shapes'     && <SortByShapeGame        {...props} />}
      {gameKey === 'sort-objects'    && <SortByObjectGame       {...props} />}
      {gameKey === 'sort-colors'     && <SortByColorGame        {...props} />}
      {gameKey === 'sort-numbers'    && <SortByNumberGame       {...props} />}
      {gameKey === 'sort-alphabets'  && <SortByAlphabetGame     {...props} />}
    </AppLayout>
  );
}

// ─── CATEGORY DATA ────────────────────────────────────────────────────────────
type Category = 'classic' | 'matching' | 'sorting';

const CATEGORIES = [
  {
    id: 'classic' as Category,
    title: 'Classic Games',
    emoji: '🎮',
    desc: 'Fun learning games for colors, shapes, numbers & more!',
    color: 'from-game-green to-game-teal',
    count: 15,
  },
  {
    id: 'matching' as Category,
    title: 'Matching Games',
    emoji: '🔗',
    desc: 'Match colors, shapes, objects, numbers and letters!',
    color: 'from-game-purple to-game-pink',
    count: 5,
  },
  {
    id: 'sorting' as Category,
    title: 'Sorting Games',
    emoji: '🗂️',
    desc: 'Sort shapes, objects, colors, numbers and letters!',
    color: 'from-game-orange to-game-yellow',
    count: 5,
  },
];

const CLASSIC_GAMES: { key: GameKey; title: string; desc: string; emoji: string }[] = [
  { key: 'colors',          emoji: '🎨', title: 'Color Match',          desc: 'Match colors — red, blue, green and more!' },
  { key: 'memory',          emoji: '🧠', title: 'Memory Match',          desc: 'Find all the matching pairs of animals!' },
  { key: 'shapes',          emoji: '🔷', title: 'Shape Sorting',         desc: 'Learn circles, squares, triangles and more!' },
  { key: 'numbers',         emoji: '🔢', title: 'Count & Pick',          desc: 'Count the items and tap the right number!' },
  { key: 'point-object',    emoji: '👆', title: 'Point to It!',          desc: 'Hear the name and tap the right picture!' },
  { key: 'action-pictures', emoji: '🎬', title: 'What Are They Doing?',  desc: 'Look at the picture and name the action!' },
  { key: 'find-hidden',     emoji: '🔍', title: 'Find It!',              desc: 'Find the hidden object in the picture!' },
  { key: 'alphabet',        emoji: '🔤', title: 'Alphabet Learning',     desc: 'Learn A to Z with fun interactions!' },
  { key: 'number-learn',    emoji: '🔢', title: 'Number Learning',       desc: 'Learn numbers 1 to 20 with counting!' },
  { key: 'color-shape',     emoji: '🎨', title: 'Colors & Shapes',       desc: 'Match colors and shapes together!' },
  { key: 'object-match',    emoji: '🎁', title: 'Object Matching',       desc: 'Find and match everyday objects!' },
  { key: 'family',          emoji: '👨‍👩‍👧‍👦', title: 'Family Members',        desc: 'Learn about Mama, Baba, Bhai, Behan!' },
  { key: 'boy-girl',        emoji: '👦👧', title: 'Boy vs Girl',           desc: 'Learn about boy and girl items!' },
  { key: 'clothes',         emoji: '👕', title: 'Clothing Items',        desc: 'Learn clothes and dress up!' },
  { key: 'transport',       emoji: '🚗', title: 'Transport & Vehicles',  desc: 'Learn cars, boats, planes and more!' },
];

const MATCHING_GAMES: { key: GameKey; title: string; desc: string; emoji: string }[] = [
  { key: 'match-colors',    emoji: '🎨', title: 'Match the Color',    desc: 'See a color and find its match!' },
  { key: 'match-shapes',    emoji: '🔷', title: 'Match the Shape',    desc: 'See a shape and find its match!' },
  { key: 'match-objects',   emoji: '🔍', title: 'Match the Object',   desc: 'See an object and find the same one!' },
  { key: 'match-numbers',   emoji: '🔢', title: 'Match the Number',   desc: 'See a number and find its match!' },
  { key: 'match-alphabets', emoji: '🔤', title: 'Match the Letter',   desc: 'See a letter and find its match!' },
];

const SORTING_GAMES: { key: GameKey; title: string; desc: string; emoji: string }[] = [
  { key: 'sort-shapes',    emoji: '🗂️', title: 'Sort by Shape',    desc: 'Put each shape in the right bin!' },
  { key: 'sort-objects',   emoji: '📦', title: 'Sort the Objects',  desc: 'Animals, Food, or Things — where does it go?' },
  { key: 'sort-colors',    emoji: '🌈', title: 'Sort by Color',     desc: 'Put each color in the right bin!' },
  { key: 'sort-numbers',   emoji: '🔢', title: 'Sort the Numbers',  desc: 'Is it small, medium, or big?' },
  { key: 'sort-alphabets', emoji: '🔤', title: 'Sort the Letters',  desc: 'Put each letter in the right group!' },
];

// ─── MAIN GAMES PAGE ──────────────────────────────────────────────────────────
const LEVELS: Level[] = ['easy', 'medium', 'hard'];

export default function GamesPage() {
  const [activeGame, setActiveGame] = useState<GameKey | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [params] = useSearchParams();
  const navigate = useNavigate();

  // Assignment link: /games?play=<game>&level=<level>&assignment=<id>
  const playKey = params.get('play') as GameKey | null;
  const playLevel = params.get('level') as Level | null;
  const assignmentId = params.get('assignment');
  if (playKey && playKey in GAME_META) {
    return (
      <AssignmentContext.Provider value={assignmentId}>
        <GameWrapper
          key={`${playKey}-${assignmentId}`}
          gameKey={playKey}
          initialLevel={playLevel && LEVELS.includes(playLevel) ? playLevel : undefined}
          onBack={() => navigate(assignmentId ? '/home' : '/games')}
        />
      </AssignmentContext.Provider>
    );
  }

  // Game is active — show it
  if (activeGame) {
    return <GameWrapper gameKey={activeGame} onBack={() => setActiveGame(null)} />;
  }

  // Category selected — show its games grid
  if (activeCategory) {
    const games = activeCategory === 'classic' ? CLASSIC_GAMES
      : activeCategory === 'matching' ? MATCHING_GAMES
      : SORTING_GAMES;
    const cat = CATEGORIES.find(c => c.id === activeCategory)!;

    return (
      <AppLayout>
        <div className="max-w-3xl mx-auto">
          {/* Back + header */}
          <div className="flex items-center gap-4 mb-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveCategory(null)}
              className="flex items-center gap-2 bg-muted px-5 py-3 rounded-2xl font-heading font-bold text-lg text-primary shadow-sm"
            >
              ← Back
            </motion.button>
            <div>
              <h1 className="font-heading font-extrabold text-2xl">{cat.emoji} {cat.title}</h1>
              <p className="text-muted-foreground text-sm">{games.length} games · Choose one to play!</p>
            </div>
          </div>

          {/* Level legend */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {(Object.keys(LEVEL_CONFIG) as Level[]).map(lvl => (
              <span key={lvl} className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 text-sm font-heading font-bold ${LEVEL_CONFIG[lvl].border} ${LEVEL_CONFIG[lvl].bg} ${LEVEL_CONFIG[lvl].color}`}>
                {LEVEL_CONFIG[lvl].emoji} {LEVEL_CONFIG[lvl].label}
              </span>
            ))}
          </div>

          {/* Games grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {games.map((g, i) => (
              <motion.button
                key={g.key}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setActiveGame(g.key)}
                className="flex items-center gap-4 p-5 bg-card rounded-3xl border-2 border-border shadow-md hover:border-primary/40 hover:shadow-lg transition-all text-left"
              >
                <span className="text-5xl shrink-0">{g.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-extrabold text-lg leading-tight">{g.title}</p>
                  <p className="text-muted-foreground text-sm mt-0.5 leading-snug">{g.desc}</p>
                </div>
                <span className="text-2xl text-muted-foreground shrink-0">▶</span>
              </motion.button>
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  // Home — show 3 category cards
  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="text-6xl block mb-3"
          >
            🎮
          </motion.span>
          <h1 className="font-heading font-extrabold text-4xl">Learning Games</h1>
          <p className="text-muted-foreground text-lg mt-2">Choose a category to start playing!</p>
        </div>

        <div className="space-y-5">
          {CATEGORIES.map((cat, i) => (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12 }}
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveCategory(cat.id)}
              className={`w-full bg-gradient-to-br ${cat.color} rounded-3xl p-7 text-left shadow-xl flex items-center gap-6`}
            >
              <motion.span
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 2, delay: i * 0.4 }}
                className="text-7xl shrink-0"
              >
                {cat.emoji}
              </motion.span>
              <div className="flex-1">
                <h2 className="font-heading font-extrabold text-3xl text-primary-foreground">{cat.title}</h2>
                <p className="text-primary-foreground/80 text-base mt-1">{cat.desc}</p>
                <span className="inline-block mt-3 bg-white/20 text-primary-foreground font-heading font-bold text-sm px-3 py-1 rounded-full">
                  {cat.count} games →
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Level legend at bottom */}
        <div className="mt-8 p-4 bg-muted/40 rounded-2xl">
          <p className="font-heading font-bold text-sm text-muted-foreground mb-3 text-center">Each game has 3 difficulty levels:</p>
          <div className="flex justify-center gap-3 flex-wrap">
            {(Object.keys(LEVEL_CONFIG) as Level[]).map(lvl => (
              <span key={lvl} className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-2 font-heading font-bold text-sm ${LEVEL_CONFIG[lvl].border} ${LEVEL_CONFIG[lvl].bg} ${LEVEL_CONFIG[lvl].color}`}>
                {LEVEL_CONFIG[lvl].emoji} {LEVEL_CONFIG[lvl].label}
                <span className="text-xs opacity-70">— {LEVEL_CONFIG[lvl].desc}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
