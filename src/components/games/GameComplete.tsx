import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface GameCompleteProps {
  score: number;
  total: number;
  isLearnMode?: boolean;
  learnLabel?: string;       // e.g. "You learned 8 vehicles!"
  onRestart: () => void;
  onBack?: () => void;
}

function getStars(score: number, total: number): number {
  const pct = total > 0 ? score / total : 0;
  if (pct >= 0.8) return 3;
  if (pct >= 0.5) return 2;
  return 1;
}

function getTitle(score: number, total: number, isLearnMode: boolean): string {
  if (isLearnMode) return 'Great Job! 🌟';
  const pct = total > 0 ? score / total : 0;
  if (pct >= 0.8) return 'Amazing! 🏆';
  if (pct >= 0.5) return 'Well Done! 🎉';
  return 'Keep Trying! 💪';
}

function getEncouragement(score: number, total: number, isLearnMode: boolean): string {
  if (isLearnMode) return "You explored everything! Ready to play?";
  const pct = total > 0 ? score / total : 0;
  if (pct >= 0.8) return "You're a superstar! 🌟";
  if (pct >= 0.5) return "Good effort! Try again to get more stars!";
  return "Practice makes perfect! Try again! 🎯";
}

export default function GameComplete({
  score,
  total,
  isLearnMode = false,
  learnLabel,
  onRestart,
  onBack,
}: GameCompleteProps) {
  const stars = isLearnMode ? 3 : getStars(score, total);
  const title = getTitle(score, total, isLearnMode);
  const encouragement = getEncouragement(score, total, isLearnMode);

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-yellow-50 via-green-50 to-blue-50 flex items-center justify-center p-4">
      <motion.div
        className="text-center max-w-sm w-full"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 12 }}
      >
        {/* Big emoji */}
        <motion.div
          className="text-8xl mb-4"
          animate={{ rotate: [0, -10, 10, -10, 10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          {isLearnMode ? '📚' : stars === 3 ? '🏆' : stars === 2 ? '🎉' : '💪'}
        </motion.div>

        {/* Title */}
        <h1 className="text-5xl font-extrabold text-gray-800 mb-3">{title}</h1>

        {/* Stars — only for game modes */}
        {!isLearnMode && (
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3].map(s => (
              <motion.span
                key={s}
                className={`text-5xl ${s <= stars ? '' : 'opacity-20'}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4 + s * 0.15, type: 'spring' }}
              >
                ⭐
              </motion.span>
            ))}
          </div>
        )}

        {/* Score — only for game modes */}
        {!isLearnMode && (
          <motion.div
            className="bg-white rounded-3xl shadow-lg px-8 py-4 mb-4 inline-block"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-2xl font-bold text-gray-600">Score</p>
            <p className="text-6xl font-extrabold text-green-600">{score}<span className="text-3xl text-gray-400">/{total}</span></p>
          </motion.div>
        )}

        {/* Learn mode label */}
        {isLearnMode && learnLabel && (
          <motion.div
            className="bg-white rounded-3xl shadow-lg px-8 py-4 mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <p className="text-2xl font-bold text-blue-600">{learnLabel}</p>
          </motion.div>
        )}

        {/* Encouragement */}
        <motion.p
          className="text-xl text-gray-600 mb-8 font-semibold"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
        >
          {encouragement}
        </motion.p>

        {/* Buttons */}
        <motion.div
          className="flex gap-4 justify-center flex-wrap"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button
            onClick={onRestart}
            size="lg"
            className="h-16 px-8 text-xl font-bold rounded-2xl bg-green-500 hover:bg-green-600 text-white"
          >
            🔄 Play Again
          </Button>
          {onBack && (
            <Button
              onClick={onBack}
              size="lg"
              variant="outline"
              className="h-16 px-8 text-xl font-bold rounded-2xl border-2"
            >
              🎮 Games
            </Button>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
