import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

interface RewardAnimationProps {
  show: boolean;
  stars?: number;
  message?: string;
  onComplete?: () => void;
}

export default function RewardAnimation({ show, stars = 3, message = "Great Job!", onComplete }: RewardAnimationProps) {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => onComplete?.(), 2500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', damping: 12 }}
            className="bg-card rounded-3xl p-10 text-center shadow-2xl border-4 border-accent"
          >
            <div className="flex justify-center gap-2 mb-4">
              {Array.from({ length: stars }).map((_, i) => (
                <motion.span
                  key={i}
                  initial={{ scale: 0, rotate: 0 }}
                  animate={{ scale: 1, rotate: 360 }}
                  transition={{ delay: i * 0.2, type: 'spring' }}
                  className="text-5xl star-burst"
                >
                  ⭐
                </motion.span>
              ))}
            </div>
            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="font-heading font-bold text-3xl text-foreground"
            >
              {message}
            </motion.h2>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-3 text-lg text-muted-foreground"
            >
              🎉 Keep up the amazing work! 🎉
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
