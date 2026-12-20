import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChildDayReport, ChildStats, PERIOD_LABEL, periodRowLabel } from '@/components/reports';
import {
  useChildDay, useChildProgress, useChildStats, type ChildProgress, type DayReport, type Period, type StatsRow,
} from '@/hooks/useSchool';
import { getActivity, relativeDay, resultLabel, STATUS_STYLE, todayKey } from '@/lib/activities';

const COLORS = [
  'hsl(210, 90%, 55%)',
  'hsl(340, 82%, 62%)',
  'hsl(145, 65%, 50%)',
  'hsl(45, 100%, 60%)',
  'hsl(270, 70%, 60%)',
];

// "color-match-easy" -> "Color Match"
const prettyGame = (type: string) =>
  type.replace(/-(easy|medium|hard)$/, '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

// ─── Printable version ───────────────────────────────────────────────────────
function PrintReport({ data, gameData, day, period, stats }: {
  data: ChildProgress;
  gameData: { name: string; avg: number; sessions: number }[];
  day?: DayReport;
  period: Period;
  stats?: StatsRow[];
}) {
  const { child, speech, schedule } = data;
  const completedTasks = schedule.filter((i) => i.completed).length;
  const avgSpeech = speech.length ? Math.round(speech.reduce((a, s) => a + s.score, 0) / speech.length) : 0;
  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div id="print-report" className="hidden print:block print-report">
      <div className="print-header">
        <h1 className="print-title">🌟 EduCare-DS Progress Report</h1>
        <p className="print-subtitle">Generated on {today}</p>
      </div>

      <div className="print-section">
        <h2 className="print-section-title">Child Profile</h2>
        <table className="print-table">
          <tbody>
            <tr><td className="print-label">Name</td><td>{child.avatar} {child.name}</td></tr>
            <tr><td className="print-label">Age</td><td>{child.age} years</td></tr>
            <tr><td className="print-label">Class</td><td>{data.class?.name ?? '—'}</td></tr>
            <tr><td className="print-label">Learning Level</td><td className="capitalize">{child.learningLevel}</td></tr>
            <tr><td className="print-label">Speech Difficulty</td><td className="capitalize">{child.speechDifficulty}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="print-section">
        <h2 className="print-section-title">Summary</h2>
        <table className="print-table">
          <tbody>
            <tr><td className="print-label">Today's tasks done</td><td>{data.today.done} / {data.today.total}</td></tr>
            <tr><td className="print-label">Games played</td><td>{data.scores.length}</td></tr>
            <tr><td className="print-label">Words practiced</td><td>{speech.length}</td></tr>
            <tr><td className="print-label">Avg speech score</td><td>{avgSpeech}%</td></tr>
            <tr><td className="print-label">Schedule tasks completed</td><td>{completedTasks} / {schedule.length}</td></tr>
          </tbody>
        </table>
      </div>

      {day && (
        <div className="print-section">
          <h2 className="print-section-title">Daily Report: {relativeDay(day.date)}</h2>
          <p>Done {day.done} · Pending {day.pending} · Games {day.gamesPlayed} · Words {day.speechAttempts}</p>
          {day.tasks.length > 0 && (
            <table className="print-table print-table-full">
              <thead><tr><th>Task</th><th>Assigned by</th><th>Status</th><th>Result</th></tr></thead>
              <tbody>
                {day.tasks.map((t) => (
                  <tr key={`${t.assignment._id}-${t.day}`}>
                    <td>{getActivity(t.assignment.activity).emoji} {t.assignment.title}{t.late ? ' (late)' : ''}</td>
                    <td>{t.assignment.assignedBy?.name ?? '—'}</td>
                    <td>{STATUS_STYLE[t.status].label}</td>
                    <td>{resultLabel(t.assignment.activity, t.result)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {stats && stats.length > 0 && (
        <div className="print-section">
          <h2 className="print-section-title">{PERIOD_LABEL[period]} Stats</h2>
          <table className="print-table print-table-full">
            <thead><tr><th>Period</th><th>Assigned</th><th>Done</th><th>Pending</th><th>Completion</th><th>Avg game</th><th>Avg speech</th></tr></thead>
            <tbody>
              {stats.map((r) => (
                <tr key={r.key}>
                  <td>{periodRowLabel(period, r.key)}</td><td>{r.assigned}</td><td>{r.done}</td><td>{r.pending}</td>
                  <td>{r.completion ?? '—'}{r.completion != null && '%'}</td>
                  <td>{r.avgGamePercent ?? '—'}{r.avgGamePercent != null && '%'}</td>
                  <td>{r.avgSpeechScore ?? '—'}{r.avgSpeechScore != null && '%'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {gameData.length > 0 && (
        <div className="print-section">
          <h2 className="print-section-title">Game Performance</h2>
          <table className="print-table print-table-full">
            <thead><tr><th>Game</th><th>Sessions</th><th>Avg Score</th></tr></thead>
            <tbody>
              {gameData.map((g) => (
                <tr key={g.name}><td>{g.name}</td><td>{g.sessions}</td><td>{g.avg}%</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {speech.length > 0 && (
        <div className="print-section">
          <h2 className="print-section-title">Recent Speech Practice</h2>
          <table className="print-table print-table-full">
            <thead><tr><th>Word</th><th>Score</th><th>Date</th></tr></thead>
            <tbody>
              {speech.slice(0, 10).map((s, i) => (
                <tr key={i}><td>{s.word}</td><td>{s.score}%</td><td>{new Date(s.date).toLocaleDateString()}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="print-footer">EduCare-DS — Interactive Learning & Support for Children with Down Syndrome</div>
    </div>
  );
}

// ─── On-screen report ────────────────────────────────────────────────────────
export default function ChildReport({ childId }: { childId: string }) {
  const { data, isLoading, error } = useChildProgress(childId);
  const [day, setDay] = useState(todayKey);
  const [period, setPeriod] = useState<Period>('week');
  // Same queries as the sections below (shared cache); used for the printout.
  const { data: dayData } = useChildDay(childId, day);
  const { data: statsData } = useChildStats(childId, period);

  const gameData = useMemo(() => {
    const types: Record<string, { total: number; count: number }> = {};
    (data?.scores ?? []).forEach((s) => {
      const name = prettyGame(s.gameType);
      types[name] ??= { total: 0, count: 0 };
      types[name].total += (s.score / s.maxScore) * 100;
      types[name].count += 1;
    });
    return Object.entries(types).map(([name, d]) => ({ name, avg: Math.round(d.total / d.count), sessions: d.count }));
  }, [data?.scores]);

  if (isLoading) return <p className="text-center text-muted-foreground animate-pulse py-12 font-heading">Loading report...</p>;
  if (error || !data) return <p className="text-center text-destructive py-12 font-heading">Could not load this report.</p>;

  const { child, scores, speech, schedule, today } = data;
  // Oldest -> newest, last 10
  const speechData = [...speech].reverse().slice(-10).map((a) => ({ word: a.word, score: a.score }));
  const avgSpeechScore = speech.length ? Math.round(speech.reduce((a, s) => a + s.score, 0) / speech.length) : 0;
  const completedTasks = schedule.filter((i) => i.completed).length;
  const activityDistribution = [
    { name: 'Games', value: scores.length },
    { name: 'Speech', value: speech.length },
    { name: 'Schedule', value: completedTasks },
  ].filter((d) => d.value > 0);

  return (
    <>
      <PrintReport data={data} gameData={gameData} day={dayData} period={period} stats={statsData?.rows} />

      <div className="print:hidden">
        <div className="text-center mb-8 flex flex-col items-center">
          <span className="text-5xl block mb-2">{child.avatar || '🧒'}</span>
          <h1 className="font-heading font-bold text-3xl">{child.name}'s Report</h1>
          <p className="text-muted-foreground">
            Age {child.age} · {data.class ? `Class: ${data.class.name}` : 'Not in a class yet'}
            {data.class && data.class.staff.length > 0 && <> · {data.class.staff.map((s) => `${s.name} (${s.role})`).join(', ')}</>}
          </p>
          <Button onClick={() => window.print()} variant="outline" className="mt-4 rounded-xl font-heading font-semibold border-2 gap-2">
            <Printer className="w-4 h-4" /> Download Report
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Today's Tasks Done", value: `${today.done}/${today.total}`, emoji: '📝', color: 'from-game-blue to-primary' },
            { label: 'Pending Today', value: today.pending, emoji: '⏳', color: 'from-game-green to-game-teal' },
            { label: 'Avg Speech Score', value: `${avgSpeechScore}%`, emoji: '🎤', color: 'from-game-orange to-game-yellow' },
            { label: 'Schedule Tasks', value: `${completedTasks}/${schedule.length}`, emoji: '✅', color: 'from-game-purple to-game-pink' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className={`bg-gradient-to-br ${stat.color} p-5 rounded-2xl text-center shadow-lg`}>
              <span className="text-3xl block">{stat.emoji}</span>
              <span className="font-heading font-extrabold text-2xl text-primary-foreground block mt-1">{stat.value}</span>
              <span className="text-primary-foreground/80 text-xs">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Day-by-day */}
        <div id="day-report" className="bg-card rounded-2xl p-6 shadow-md border-2 border-border mb-6 scroll-mt-24">
          <ChildDayReport childId={childId} day={day} onDayChange={setDay} />
        </div>

        {/* Daily / weekly / monthly / yearly table */}
        <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border mb-6">
          <ChildStats
            childId={childId}
            period={period}
            onPeriodChange={setPeriod}
            onPickDay={(d) => {
              setDay(d);
              document.getElementById('day-report')?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎮 Game Performance (avg %)</h3>
            {gameData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={gameData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 30%, 88%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="avg" fill="hsl(145, 65%, 50%)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground"><p>No games played yet 🎮</p></div>
            )}
          </div>

          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎤 Speech Scores</h3>
            {speechData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={speechData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 30%, 88%)" />
                  <XAxis dataKey="word" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="hsl(340, 82%, 62%)" strokeWidth={3} dot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground"><p>No words practiced yet 🎤</p></div>
            )}
          </div>

          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">🎯 Activity Distribution</h3>
            {activityDistribution.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={activityDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={5} dataKey="value">
                      {activityDistribution.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex flex-wrap gap-3 justify-center mt-2">
                  {activityDistribution.map((item, i) => (
                    <div key={item.name} className="flex items-center gap-1.5 text-xs">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                      <span>{item.name} ({item.value})</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground"><p>No activity yet</p></div>
            )}
          </div>

          <div className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
            <h3 className="font-heading font-bold text-lg mb-4">📅 Home Schedule</h3>
            {schedule.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {schedule.map((item) => (
                  <div key={item._id ?? item.id} className={`flex items-center gap-3 p-2 rounded-xl ${item.completed ? 'bg-success/10' : 'bg-muted/40'}`}>
                    <span className="text-xl">{item.icon}</span>
                    <span className={`font-heading text-sm flex-1 ${item.completed ? 'line-through opacity-60' : ''}`}>{item.title}</span>
                    {item.completed && <span className="text-success text-xs font-heading font-bold">✓</span>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground"><p>No schedule items yet 📅</p></div>
            )}
          </div>
        </div>

        <div className="mt-8 bg-card rounded-2xl p-6 shadow-md border-2 border-border">
          <h3 className="font-heading font-bold text-lg mb-4">👶 Child Profile</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Name', value: `${child.avatar} ${child.name}` },
              { label: 'Age', value: `${child.age} years` },
              { label: 'Level', value: child.learningLevel },
              { label: 'Speech', value: child.speechDifficulty },
            ].map((item) => (
              <div key={item.label} className="p-3 bg-muted/50 rounded-xl text-center">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="font-heading font-bold capitalize">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
