import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { speak } from '@/lib/audio';
import GameComplete from './GameComplete';

interface FamilyMember {
  relation: string;
  name: string;
  emoji: string;
  description: string;
}

const FAMILY_MEMBERS: FamilyMember[] = [
  { relation: 'Mama',  name: 'Mother',      emoji: '👩',    description: 'Takes care of you' },
  { relation: 'Baba',  name: 'Father',      emoji: '👨',    description: 'Loves and protects you' },
  { relation: 'Bhai',  name: 'Brother',     emoji: '👦',    description: 'Your brother' },
  { relation: 'Behan', name: 'Sister',      emoji: '👧',    description: 'Your sister' },
  { relation: 'Dada',  name: 'Grandfather', emoji: '👨‍🦳',   description: 'Grandpa' },
  { relation: 'Dadi',  name: 'Grandmother', emoji: '👩‍🦳',   description: 'Grandma' },
  { relation: 'Baby',  name: 'Baby',        emoji: '👶',    description: 'Little one' },
];

function BackBtn({ onBack }: { onBack: () => void }) {
  return (
    <button onClick={onBack}
      className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-5 py-3 rounded-2xl font-bold text-lg text-gray-700 active:scale-95 transition-transform">
      ← Back
    </button>
  );
}

export default function FamilyConceptGame({ onBack }: { onBack: () => void }) {
  const [gameMode, setGameMode] = useState<'learn' | 'identify' | 'tree' | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameComplete, setGameComplete] = useState(false);
  const isLearnMode = gameMode === 'learn' || gameMode === 'tree';

  const current = FAMILY_MEMBERS[currentIndex];

  // Stable shuffled options per round — useMemo keyed on currentIndex
  const options = useMemo(() => {
    const pool = [...FAMILY_MEMBERS];
    // ensure correct answer is included
    const others = pool.filter(m => m.relation !== current.relation);
    const picked = others.sort(() => Math.random() - 0.5).slice(0, 3);
    return [current, ...picked].sort(() => Math.random() - 0.5);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const handleNext = () => {
    if (currentIndex < FAMILY_MEMBERS.length - 1) {
      setCurrentIndex(i => i + 1);
      setFeedback(null);
    } else {
      setGameComplete(true);
    }
  };

  const handleSkip = () => handleNext();

  const handleSelect = (member: FamilyMember) => {
    if (feedback) return;
    const ok = member.relation === current.relation;
    setFeedback(ok ? 'correct' : 'wrong');
    if (ok) setScore(s => s + 15);
    setTimeout(() => {
      setFeedback(null);
      handleNext();
    }, 1000);
  };

  const handleRestart = () => {
    setCurrentIndex(0); setScore(0); setFeedback(null);
    setGameComplete(false); setGameMode(null);
  };

  // ── Mode selector ──────────────────────────────────────────────────────────
  if (!gameMode) {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-100 to-purple-100 flex items-center justify-center p-4">
        <div className="text-center w-full max-w-sm">
          <div className="flex justify-start mb-6"><BackBtn onBack={onBack} /></div>
          <div className="text-8xl mb-6">👨‍👩‍👧‍👦</div>
          <h1 className="text-4xl font-bold text-gray-800 mb-8">Family Members</h1>
          <div className="space-y-4">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
              📚 Learn Family
            </Button>
            <Button onClick={() => setGameMode('identify')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-purple-500 hover:bg-purple-600">
              🎯 Identify Members
            </Button>
            <Button onClick={() => setGameMode('tree')} size="lg"
              className="w-full h-20 text-2xl font-bold rounded-2xl bg-red-500 hover:bg-red-600">
              🌳 Family Tree
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Complete screen ────────────────────────────────────────────────────────
  if (gameComplete) {
    return (
      <GameComplete
        score={score}
        total={FAMILY_MEMBERS.length}
        isLearnMode={isLearnMode}
        learnLabel={`You learned ${FAMILY_MEMBERS.length} family members! 👨‍👩‍👧‍👦`}
        onRestart={handleRestart}
        onBack={onBack}
      />
    );
  }

  // ── Learn mode ─────────────────────────────────────────────────────────────
  if (gameMode === 'learn') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <span className="font-bold text-purple-600 text-xl">{currentIndex + 1}/{FAMILY_MEMBERS.length} ⭐</span>
        </div>
        <div className="max-w-lg mx-auto">
          <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl p-10 text-center">
            <motion.div className="text-9xl mb-6" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
              {current.emoji}
            </motion.div>
            <h2 className="text-5xl font-bold text-pink-600 mb-3">{current.relation}</h2>
            <p className="text-3xl text-gray-700 mb-2">{current.name}</p>
            <p className="text-2xl text-gray-500 mb-8">{current.description}</p>
            <div className="flex gap-3 justify-center flex-wrap mb-6">
              <Button onClick={() => speak(current.relation)} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
                🔊 Hear
              </Button>
              <Button onClick={handleSkip} size="lg"
                className="h-16 px-8 text-xl font-bold rounded-2xl bg-blue-500 hover:bg-blue-600">
                ➜ Next
              </Button>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <motion.div className="bg-gradient-to-r from-pink-500 to-purple-500 h-4 rounded-full"
                animate={{ width: `${((currentIndex + 1) / FAMILY_MEMBERS.length) * 100}%` }} />
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ── Tree mode ──────────────────────────────────────────────────────────────
  if (gameMode === 'tree') {
    return (
      <div className="w-full min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 p-4">
        <div className="flex items-center justify-between mb-6">
          <BackBtn onBack={() => setGameMode(null)} />
          <h1 className="text-2xl font-bold text-gray-800">Family Tree 🌳</h1>
          <div />
        </div>
        <div className="max-w-lg mx-auto bg-white rounded-3xl shadow-xl p-8">
          <div className="flex flex-col items-center gap-6">
            <div className="flex gap-8 justify-center">
              {[{ emoji: '👨‍🦳', label: 'Dada' }, { emoji: '👩‍🦳', label: 'Dadi' }].map(m => (
                <div key={m.label} className="text-center">
                  <div className="text-6xl mb-1">{m.emoji}</div>
                  <p className="text-xl font-bold">{m.label}</p>
                </div>
              ))}
            </div>
            <div className="h-8 border-b-2 border-l-2 border-r-2 border-gray-400 w-48" />
            <div className="flex gap-8 justify-center">
              {[{ emoji: '👨', label: 'Baba' }, { emoji: '👩', label: 'Mama' }].map(m => (
                <div key={m.label} className="text-center">
                  <div className="text-6xl mb-1">{m.emoji}</div>
                  <p className="text-xl font-bold">{m.label}</p>
                </div>
              ))}
            </div>
            <div className="h-8 border-b-2 border-l-2 border-r-2 border-gray-400 w-48" />
            <div className="flex gap-8 justify-center">
              {[{ emoji: '👦', label: 'Bhai' }, { emoji: '👧', label: 'Behan' }, { emoji: '👶', label: 'Baby' }].map(m => (
                <div key={m.label} className="text-center">
                  <div className="text-6xl mb-1">{m.emoji}</div>
                  <p className="text-xl font-bold">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="text-center mt-8">
            <Button onClick={() => setGameMode('learn')} size="lg"
              className="h-14 px-8 text-lg font-bold rounded-2xl bg-pink-500 hover:bg-pink-600">
              Learn More 📚
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Identify mode ──────────────────────────────────────────────────────────
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-pink-50 to-purple-50 p-4">
      <div className="flex items-center justify-between mb-6">
        <BackBtn onBack={() => setGameMode(null)} />
        <span className="font-bold text-purple-600 text-xl">Score: {score} · {currentIndex + 1}/{FAMILY_MEMBERS.length}</span>
      </div>
      <div className="max-w-lg mx-auto">
        <motion.div key={currentIndex} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-xl p-10 text-center">
          <p className="text-2xl font-bold text-gray-600 mb-4">Who is this?</p>
          <motion.div className="text-9xl mb-4" animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}>
            {current.emoji}
          </motion.div>
          <div className="flex gap-3 justify-center mb-6">
            <Button onClick={() => speak(`Who is this? ${current.relation}`)} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">
              🔊 Hint
            </Button>
            <Button onClick={handleSkip} variant="outline"
              className="h-12 px-5 text-base font-bold rounded-xl">
              ⏭ Skip
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {options.map(member => {
              const isPicked = feedback !== null && member.relation === current.relation;
              return (
                <motion.button key={member.relation} whileTap={{ scale: 0.93 }}
                  onClick={() => handleSelect(member)} disabled={!!feedback}
                  className={`p-5 rounded-2xl text-2xl font-bold border-4 transition-all min-h-[80px]
                    ${isPicked && feedback === 'correct' ? 'bg-green-100 border-green-400 text-green-700' : ''}
                    ${isPicked && feedback === 'wrong' ? 'bg-green-100 border-green-400 text-green-700' : ''}
                    ${!isPicked ? 'bg-gray-100 border-gray-200 text-gray-800 hover:border-pink-300' : ''}`}>
                  {member.emoji} {member.relation}
                </motion.button>
              );
            })}
          </div>
          <AnimatePresence>
            {feedback === 'correct' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-4 text-center bg-green-50 border-2 border-green-300 rounded-2xl py-3">
                <span className="text-4xl">🎉</span>
                <p className="font-bold text-xl text-green-600">Correct!</p>
              </motion.div>
            )}
            {feedback === 'wrong' && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ opacity: 0 }}
                className="mt-4 text-center bg-orange-50 border-2 border-orange-300 rounded-2xl py-3">
                <span className="text-4xl">💪</span>
                <p className="font-bold text-xl text-orange-500">It was {current.relation}!</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
