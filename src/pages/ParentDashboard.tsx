import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Button } from '@/components/ui/button';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/auth-context';

interface GameProgress {
  gameType: string;
  totalPlayed: number;
  averageScore: number;
  lastPlayed: string;
  emoji: string;
}

interface ProgressData {
  date: string;
  score: number;
  game: string;
}

const GAME_EMOJIS: Record<string, string> = {
  alphabet: '🔤',
  numbers: '🔢',
  colors: '🎨',
  objects: '🎁',
  family: '👨‍👩‍👧‍👦',
  shapes: '🔷',
  speech: '🎤',
  memory: '🧠',
};

export default function ParentDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [gameProgress, setGameProgress] = useState<GameProgress[]>([]);
  const [weeklyData, setWeeklyData] = useState<ProgressData[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'analytics'>('overview');

  // Mock data - in production, fetch from backend
  useEffect(() => {
    const mockData: GameProgress[] = [
      { gameType: 'Alphabet', totalPlayed: 15, averageScore: 85, lastPlayed: '2 hours ago', emoji: '🔤' },
      { gameType: 'Numbers', totalPlayed: 12, averageScore: 78, lastPlayed: '1 day ago', emoji: '🔢' },
      { gameType: 'Colors', totalPlayed: 20, averageScore: 92, lastPlayed: '30 mins ago', emoji: '🎨' },
      { gameType: 'Objects', totalPlayed: 10, averageScore: 88, lastPlayed: '3 days ago', emoji: '🎁' },
      { gameType: 'Family', totalPlayed: 8, averageScore: 75, lastPlayed: '1 week ago', emoji: '👨‍👩‍👧‍👦' },
      { gameType: 'Shapes', totalPlayed: 14, averageScore: 82, lastPlayed: '2 days ago', emoji: '🔷' },
    ];
    setGameProgress(mockData);

    const mockWeekly = [
      { date: 'Mon', score: 70, game: 'Alphabet' },
      { date: 'Tue', score: 85, game: 'Numbers' },
      { date: 'Wed', score: 78, game: 'Colors' },
      { date: 'Thu', score: 92, game: 'Objects' },
      { date: 'Fri', score: 88, game: 'Family' },
      { date: 'Sat', score: 95, game: 'Shapes' },
      { date: 'Sun', score: 80, game: 'Alphabet' },
    ];
    setWeeklyData(mockWeekly);
  }, [selectedChild]);

  const totalScore = gameProgress.reduce((sum, g) => sum + g.averageScore * g.totalPlayed, 0) / gameProgress.reduce((sum, g) => sum + g.totalPlayed, 0);
  const totalGamesPlayed = gameProgress.reduce((sum, g) => sum + g.totalPlayed, 0);
  const averageAccuracy = Math.round((gameProgress.reduce((sum, g) => sum + g.averageScore, 0) / gameProgress.length) || 0);

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-purple-50 p-6">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-8"
          >
            <div>
              <h1 className="text-4xl font-bold text-gray-800">📊 Parent Dashboard</h1>
              <p className="text-gray-600 mt-2">Track your child's learning progress</p>
            </div>
            <Button
              onClick={() => setViewMode(viewMode === 'overview' ? 'detailed' : 'overview')}
              className="rounded-2xl bg-blue-500 hover:bg-blue-600 text-white font-bold"
            >
              {viewMode === 'overview' ? '📈 Detailed View' : '📊 Overview'}
            </Button>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <motion.div
              className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl p-8 text-white shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0 }}
            >
              <div className="text-5xl mb-3">🎮</div>
              <p className="text-sm opacity-90 mb-1">Total Games Played</p>
              <p className="text-4xl font-bold">{totalGamesPlayed}</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-green-400 to-green-600 rounded-3xl p-8 text-white shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              <div className="text-5xl mb-3">⭐</div>
              <p className="text-sm opacity-90 mb-1">Average Accuracy</p>
              <p className="text-4xl font-bold">{averageAccuracy}%</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-3xl p-8 text-white shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <div className="text-5xl mb-3">📅</div>
              <p className="text-sm opacity-90 mb-1">Days Active</p>
              <p className="text-4xl font-bold">24</p>
            </motion.div>

            <motion.div
              className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-3xl p-8 text-white shadow-lg"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="text-5xl mb-3">🏆</div>
              <p className="text-sm opacity-90 mb-1">Current Streak</p>
              <p className="text-4xl font-bold">7 days</p>
            </motion.div>
          </div>

          {/* Charts Section */}
          {viewMode === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {/* Weekly Progress Chart */}
              <motion.div
                className="bg-white rounded-3xl p-8 shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">📈 Weekly Progress</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', r: 5 }}
                      activeDot={{ r: 8 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              {/* Game Distribution */}
              <motion.div
                className="bg-white rounded-3xl p-8 shadow-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-6">🎮 Games Played</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={gameProgress}
                      dataKey="totalPlayed"
                      nameKey="gameType"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {gameProgress.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'][index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          )}

          {/* Game Performance Table */}
          <motion.div
            className="bg-white rounded-3xl p-8 shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: viewMode === 'overview' ? 0.2 : 0 }}
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-6">📊 Game Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left py-4 px-6 font-bold text-gray-700">Game</th>
                    <th className="text-center py-4 px-6 font-bold text-gray-700">Times Played</th>
                    <th className="text-center py-4 px-6 font-bold text-gray-700">Avg Score</th>
                    <th className="text-center py-4 px-6 font-bold text-gray-700">Last Played</th>
                    <th className="text-center py-4 px-6 font-bold text-gray-700">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {gameProgress.map((game, idx) => (
                    <motion.tr
                      key={game.gameType}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-all"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                    >
                      <td className="py-4 px-6 flex items-center gap-3">
                        <span className="text-3xl">{game.emoji}</span>
                        <span className="font-bold text-gray-800">{game.gameType}</span>
                      </td>
                      <td className="text-center py-4 px-6">
                        <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-bold">
                          {game.totalPlayed}
                        </span>
                      </td>
                      <td className="text-center py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{ width: `${game.averageScore}%` }}
                            />
                          </div>
                          <span className="font-bold text-gray-800">{game.averageScore}%</span>
                        </div>
                      </td>
                      <td className="text-center py-4 px-6 text-gray-600">{game.lastPlayed}</td>
                      <td className="text-center py-4 px-6">
                        <span className="text-2xl">📈</span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Recommendations */}
          <motion.div
            className="bg-gradient-to-r from-yellow-100 to-orange-100 rounded-3xl p-8 mt-8 border-4 border-yellow-300"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-2xl font-bold text-gray-800 mb-4">💡 Recommendations</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex gap-3">
                <span className="text-3xl">✅</span>
                <div>
                  <p className="font-bold text-gray-800">Strong in Colors</p>
                  <p className="text-gray-600">Your child excels in color recognition. Try more advanced shape games!</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-3xl">🎯</span>
                <div>
                  <p className="font-bold text-gray-800">Practice More Numbers</p>
                  <p className="text-gray-600">Numbers need a bit more practice. Suggest 5-10 min daily session.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}
