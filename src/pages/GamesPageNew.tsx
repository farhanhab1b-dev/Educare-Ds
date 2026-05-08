import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import AlphabetGame from '@/components/games/AlphabetGame';
import NumberGame from '@/components/games/NumberGame';
import ColorShapeGame from '@/components/games/ColorShapeGame';
import ObjectMatchGame from '@/components/games/ObjectMatchGame';
import FamilyConceptGame from '@/components/games/FamilyConceptGame';
import BoyGirlGame from '@/components/games/BoyGirlGame';
import ClothesGame from '@/components/games/ClothesGame';
import TransportGame from '@/components/games/TransportGame';

type GameType = 'alphabet' | 'numbers' | 'colors-shapes' | 'objects' | 'family' | 'boy-girl' | 'clothes' | 'transport' | null;

const GAMES = [
  { id: 'alphabet',     title: 'Alphabet Learning', emoji: '🔤', color: 'from-blue-400 to-purple-400',   desc: 'Learn A-Z with fun interactions' },
  { id: 'numbers',      title: 'Number Learning',   emoji: '🔢', color: 'from-yellow-400 to-orange-400', desc: 'Learn 1-20 with counting' },
  { id: 'colors-shapes',title: 'Colors & Shapes',   emoji: '🎨', color: 'from-pink-400 to-purple-400',   desc: 'Match colors and shapes' },
  { id: 'objects',      title: 'Object Matching',   emoji: '🎁', color: 'from-green-400 to-blue-400',    desc: 'Find matching objects' },
  { id: 'family',       title: 'Family Concept',    emoji: '👨‍👩‍👧‍👦', color: 'from-red-400 to-pink-400',     desc: 'Learn family members' },
  { id: 'boy-girl',     title: 'Boy vs Girl',       emoji: '👦👧',color: 'from-blue-400 to-pink-400',    desc: 'Learn gender concepts' },
  { id: 'clothes',      title: 'Clothing Items',    emoji: '👕', color: 'from-purple-400 to-orange-400', desc: 'Learn clothes vocabulary' },
  { id: 'transport',    title: 'Transport',         emoji: '🚗', color: 'from-blue-400 to-yellow-400',   desc: 'Learn vehicles & transport' },
];

export default function GamesPageNew() {
  const [currentGame, setCurrentGame] = useState<GameType>(null);
  const goBack = () => setCurrentGame(null);

  if (currentGame === 'alphabet')     return <AlphabetGame    onBack={goBack} />;
  if (currentGame === 'numbers')      return <NumberGame      onBack={goBack} />;
  if (currentGame === 'colors-shapes')return <ColorShapeGame  onBack={goBack} />;
  if (currentGame === 'objects')      return <ObjectMatchGame onBack={goBack} />;
  if (currentGame === 'family')       return <FamilyConceptGame onBack={goBack} />;
  if (currentGame === 'boy-girl')     return <BoyGirlGame     onBack={goBack} />;
  if (currentGame === 'clothes')      return <ClothesGame     onBack={goBack} />;
  if (currentGame === 'transport')    return <TransportGame   onBack={goBack} />;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <motion.div className="text-7xl mb-4" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}>🎮</motion.div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Learning Games</h1>
          <p className="text-xl text-gray-600">Pick a game to learn and have fun!</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {GAMES.map((game, i) => (
            <motion.button
              key={game.id}
              onClick={() => setCurrentGame(game.id as GameType)}
              className={`bg-gradient-to-br ${game.color} rounded-3xl p-8 text-white shadow-lg min-h-[240px] flex flex-col items-center justify-center text-center`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="text-6xl mb-4">{game.emoji}</div>
              <h2 className="text-2xl font-bold mb-2">{game.title}</h2>
              <p className="text-sm opacity-90 mb-4">{game.desc}</p>
              <div className="text-3xl">▶</div>
            </motion.button>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
