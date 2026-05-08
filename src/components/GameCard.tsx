import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GameCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  color: string;
  onClick: () => void;
  locked?: boolean;
}

export default function GameCard({ title, description, icon, color, onClick, locked }: GameCardProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.04, y: -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={locked}
      className={`child-card p-6 text-left w-full ${color} ${locked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    >
      <div className="flex items-start gap-4">
        <div className="text-4xl">{icon}</div>
        <div>
          <h3 className="font-heading font-bold text-lg text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
      {locked && (
        <span className="inline-block mt-3 text-xs bg-muted px-3 py-1 rounded-full font-semibold">
          🔒 Complete previous level
        </span>
      )}
    </motion.button>
  );
}
