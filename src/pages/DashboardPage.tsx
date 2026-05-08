import { useMemo, useRef } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { useGameScores } from '@/hooks/useGameScores';
import { useSpeechAttempts } from '@/hooks/useSpeechAttempts';
import { useSchedule } from '@/hooks/useSchedule';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COLORS = [
  'hsl(210, 90%, 55%)',
  'hsl(340, 82%, 62%)',
  'hsl(145, 65%, 50%)',
  'hsl(45, 100%, 60%)',
  'hsl(270, 70%, 60%)',
];

// ─── Print Report Component ─────────────────────────────────────────────────
function PrintReport({
  child,
  scores,
  speech,
  schedule,
  gameData,
}: {
  child: any;
  scores: any[];
  speech: any[];
  schedule: any[];
  gameData: any[];
}) {
  const completedTasks = schedule.filter((i) => i.completed).length;
  const avgSpeech = speech.length
    ? Math.round(speech.reduce((a, s) => a + s.score, 0) / speech.length)
    : 0;
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div id="print-report" className="hidden print:block print-report">
      <div className="print-header">
        <h1 className="print-title">🌟 EduCare-DS Progress Report</h1>
        <p className="print-subtitle">Generated on {today}</p>
      </div>

      {child && (
        <div className="print-section">
          <h2 className="print-section-title">Child Profile</h2>
          <table className="print-table">
            <tbody>
              <tr><td className="print-label">Name</td><td>{child.avatar} {child.name}</td></tr>
              <tr><td className="print-label">Age</td><td>{child.age} years</td></tr>
              <tr><td className="print-label">Learning Level</td><td className="capitalize">{child.learningLevel}</td></tr>
              <tr><td className="print-label">Speech Difficulty</td><td className="capitalize">{child.speechDifficulty}</td></tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="print-section">
        <h2 className="print-section-title">Summary Statistics</h2>
        <table className="print-table">
          <tbody>
            <tr><td className="print-label">🎮 Games Played</td><td>{scores.length}</td></tr>
            <tr><td className="print-label">🎤 Words Practiced</td><td>{speech.length}</td></tr>
            <tr><td className="print-label">📈 Avg Speech Score</td><td>{avgSpeech}%</td></tr>
            <tr><td className="print-label">✅ Schedule Tasks Completed</td><td>{completedTasks} / {schedule.length}</td></tr>
          </tbody>
        </table>
      </div>

      {gameData.length > 0 && (
        <div className="print-section">
          <h2 className="print-section-title">Game Performance</h2>
          <table className="print-table print-table-full">
            <thead>
              <tr>
                <th>Game</th>
                <th>Sessions</th>
                <th>Avg Score</th>
              </tr>
            </thead>
            <tbody>
              {gameData.map((g) => (
                <tr key={g.name}>
                  <td className="capitalize">{g.name}</td>
                  <td>{g.sessions}</td>
                  <td>{g.avg}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {speech.slice(0, 10).length > 0 && (
        <div className="print-section">
          <h2 className="print-section-title">Recent Speech Practice</h2>
          <table className="print-table print-table-full">
            <thead>
              <tr><th>Word</th><th>Score</th><th>Date</th></tr>
            </thead>
            <tbody>
              {speech.slice(0, 10).map((s, i) => (
                <tr key={i}>
                  <td>{s.word}</td>
                  <td>{s.score}%</td>
                  <td>{new Date(s.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="print-footer">
        EduCare-DS — Interactive Learning & Support for Children with Down Syndrome
      </div>
    </div>
  );
}

// ─── Main Dashboard ──────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, activeChild } = useAuth();
  const childId = activeChild?._id;

  const { data: scores = [], isLoading: scoresLoading } = useGameScores(childId);
  const { data: speechAttempts = [], isLoading: speechLoading } = useSpeechAttempts(childId);
  const { data: schedule = [] } = useSchedule(childId);

  const gameData = useMemo(() => {
    const types: Record<string, { total: number; count: number }> = {};
    scores.forEach((s) => {
      if (!types[s.gameType]) types[s.gameType] = { total: 0, count: 0 };
      types[s.gameType].total += s.score;
      types[s.gameType].count += 1;
    });
    return Object.entries(types).map(([name, data]) => ({
      name: name.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      avg: Math.round(data.total / data.count),
      sessions: data.count,
    }));
  }, [scores]);

  const speechData = useMemo(
    () => speechAttempts.slice(-10).map((a) => ({ word: a.word, score: a.score })),
    [speechAttempts]
  );

  const activityDistribution = [
    { name: 'Games', value: scores.length || 1 },
    { name: 'Speech', value: speechAttempts.length || 1 },
    { name: 'Schedule', value: schedule.filter((i) => i.completed).length || 1 },
  ];

  const avgSpeechScore = speechAttempts.length
    ? Math.round(speechAttempts.reduce((a, s) => a + s.score, 0) / speechAttempts.length)
    : 0;
  const completedTasks = schedule.filter((i) => i.completed).length;

  const isLoading = scoresLoading || speechLoading;

  return (
    <AppLayout>
      {/* Hidden print report */}
      <PrintReport
        child={activeChild}
        scores={scores}
        speech={speechAttempts}
        schedule={schedule}
        gameData={gameData}
      />

      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8 flex flex-col items-center">
          <span className="text-5xl block mb-2">📊</span>
          <h1 className="font-heading font-bold text-3xl">
            {user?.role === 'therapist' ? 'Therapist' : 'Parent'} Dashboard
          </h1>
          <p className="text-muted-foreground">
            {activeChild
              ? `Tracking progress for ${activeChild.name} ${activeChild.avatar}`
              : 'Overview of all activities'}
          </p>
          {/* Download Report button */}
          <Button
            onClick={() => window.print()}
            variant="outline"
            className="mt-4 rounded-xl font-heading font-semibold border-2 gap-2"
          >
            <Printer className="w-4 h-4" />
            Download Report
          </Button>
        </div>

        {isLoading && (
          <div className="text-center py-8">
            <p className="text-muted-foreground animate-pulse font-heading">Loading data from database...</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Games Played', value: scores.length, emoji: '🎮', color: 'from-game-green to-game-teal' },
            { label: 'Words Practiced', value: speechAttempts.length, emoji: '🎤', color: 'from-game-orange to-game-yellow' },
            { label: 'Avg Speech Score', value: `${avgSpeechScore}%`, emoji: '📈', color: 'from-primary to-game-blue' },
            { label: 'Schedule Tasks', value: `${completedTasks}/${schedule.length}`, emoji: '✅', color: 'from-game-purple to-game-pink' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`bg-gradient-to-br ${stat.color} p-5 rounded-2xl text-center shadow-lg`}
            >
              <span className="text-3xl block">{stat.emoji}</span>
              <span className="font-heading font-extrabold text-2xl text-primary-foreground block mt-1">{stat.value}</span>
              <span className="text-primary-foreground/80 text-xs">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Activity Distribution */}
          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎯 Activity Distribution</h3>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={activityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {activityDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              {activityDistribution.map((item, i) => (
                <div key={item.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Game Performance */}
          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎮 Game Performance</h3>
            {gameData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={gameData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 30%, 88%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="avg" fill="hsl(145, 65%, 50%)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p>Play some games to see scores here! 🎮</p>
              </div>
            )}
          </div>

          {/* Speech Progress */}
          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎤 Speech Scores</h3>
            {speechData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={speechData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 30%, 88%)" />
                  <XAxis dataKey="word" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(340, 82%, 62%)"
                    strokeWidth={3}
                    dot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p>Practice some words to see scores here! 🎤</p>
              </div>
            )}
          </div>

          {/* Schedule summary */}
          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">📅 Today's Schedule</h3>
            {schedule.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {schedule.map((item) => (
                  <div
                    key={item._id ?? item.id}
                    className={`flex items-center gap-3 p-2 rounded-xl ${
                      item.completed ? 'bg-success/10' : 'bg-muted/40'
                    }`}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className={`font-heading text-sm flex-1 ${item.completed ? 'line-through opacity-60' : ''}`}>
                      {item.title}
                    </span>
                    {item.completed && <span className="text-success text-xs font-heading font-bold">✓</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p>No schedule items yet 📅</p>
              </div>
            )}
            {schedule.length > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-xs font-heading font-semibold mb-1">
                  <span>Completion</span>
                  <span className="text-primary">{completedTasks}/{schedule.length}</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-gradient-to-r from-game-green to-game-teal transition-all"
                    style={{ width: schedule.length ? `${(completedTasks / schedule.length) * 100}%` : '0%' }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Child Profile Summary */}
        {activeChild && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 bg-card rounded-2xl p-6 shadow-md border-2 border-border"
          >
            <h3 className="font-heading font-bold text-lg mb-4">👶 Child Profile</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Name', value: `${activeChild.avatar} ${activeChild.name}` },
                { label: 'Age', value: `${activeChild.age} years` },
                { label: 'Level', value: activeChild.learningLevel },
                { label: 'Speech', value: activeChild.speechDifficulty },
              ].map((item) => (
                <div key={item.label} className="p-3 bg-muted/50 rounded-xl text-center">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="font-heading font-bold capitalize">{item.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
