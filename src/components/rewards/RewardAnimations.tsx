import { motion } from 'framer-motion';

interface RewardProps {
  show: boolean;
  type: 'star' | 'badge' | 'confetti' | 'celebration';
  onComplete?: () => void;
}

export const StarReward = ({ show, onComplete }: Omit<RewardProps, 'type'>) => {
  if (!show) return null;

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onAnimationComplete={onComplete}
    >
      <motion.div
        className="text-9xl"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 180 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
      >
        ⭐
      </motion.div>
    </motion.div>
  );
};

export const BadgeReward = ({ show, onComplete }: Omit<RewardProps, 'type'>) => {
  if (!show) return null;

  const badges = ['🏅', '🏆', '👑', '💎', '🎖️'];
  const randomBadge = badges[Math.floor(Math.random() * badges.length)];

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onAnimationComplete={onComplete}
    >
      <motion.div
        className="text-8xl"
        initial={{ scale: 0, y: 100 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0, y: -100 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 100 }}
      >
        {randomBadge}
      </motion.div>
    </motion.div>
  );
};

export const CelebrationScreen = ({ show, score = 0 }: { show: boolean; score?: number }) => {
  if (!show) return null;

  const celebrations = [
    { emoji: '🎉', text: 'Fantastic!' },
    { emoji: '🎊', text: 'Amazing!' },
    { emoji: '✨', text: 'Brilliant!' },
    { emoji: '🌟', text: 'Superstar!' },
    { emoji: '🚀', text: 'Rockstar!' },
  ];

  const random = celebrations[Math.floor(Math.random() * celebrations.length)];

  return (
    <motion.div
      className="fixed inset-0 bg-black/20 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <motion.div
          className="text-9xl mb-4"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 1 }}
        >
          {random.emoji}
        </motion.div>
        <motion.h2
          className="text-5xl font-bold text-white drop-shadow-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {random.text}
        </motion.h2>
        {score > 0 && (
          <motion.p
            className="text-4xl font-bold text-yellow-300 mt-4 drop-shadow-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            +{score} Points ⭐
          </motion.p>
        )}
      </motion.div>
    </motion.div>
  );
};

export const FloatingReward = ({ value }: { value: number }) => {
  return (
    <motion.div
      className="fixed pointer-events-none text-4xl font-bold"
      initial={{ opacity: 1, y: 0 }}
      animate={{ opacity: 0, y: -100 }}
      transition={{ duration: 1.5 }}
    >
      +{value} ⭐
    </motion.div>
  );
};

// Level Up Celebration
export const LevelUpAnimation = ({ level, show }: { level: number; show: boolean }) => {
  if (!show) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-gradient-to-b from-yellow-300/50 to-purple-300/50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        exit={{ scale: 0, rotate: 180 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <motion.div className="text-8xl mb-6">🎯</motion.div>
        <h1 className="text-6xl font-bold text-white drop-shadow-xl mb-4">LEVEL UP!</h1>
        <p className="text-5xl font-bold text-yellow-300 drop-shadow-xl">Level {level}</p>

        {/* Sparkles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl"
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: [1, 0],
              scale: [1, 0],
              x: Math.cos((i / 8) * Math.PI * 2) * 200,
              y: Math.sin((i / 8) * Math.PI * 2) * 200,
            }}
            transition={{ duration: 1.5 }}
          >
            ✨
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

// Perfect Score Animation
export const PerfectScoreAnimation = ({ show }: { show: boolean }) => {
  if (!show) return null;

  return (
    <motion.div
      className="fixed inset-0 bg-gradient-to-b from-pink-300/50 to-blue-300/50 flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 100 }}
      >
        <motion.div
          className="text-9xl mb-6"
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          💯
        </motion.div>
        <h1 className="text-6xl font-bold text-white drop-shadow-xl">PERFECT!</h1>

        {/* Burst effect */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl"
            initial={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            animate={{
              opacity: 0,
              scale: 0,
              x: Math.cos((i / 12) * Math.PI * 2) * 300,
              y: Math.sin((i / 12) * Math.PI * 2) * 300,
            }}
            transition={{ duration: 1.5 }}
          >
            ⭐
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default {
  StarReward,
  BadgeReward,
  CelebrationScreen,
  FloatingReward,
  LevelUpAnimation,
  PerfectScoreAnimation,
};
