import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import AssignmentList from '@/components/AssignmentList';
import { DayPicker } from '@/components/reports';
import { useAuth } from '@/lib/auth-context';
import { useChildDay, useChildStats } from '@/hooks/useSchool';
import { relativeDay, todayKey } from '@/lib/activities';

// A student's own task reports: the last two weeks at a glance, and any day's tasks.
export default function StudentReportsPage() {
  const { activeChild } = useAuth();
  const childId = activeChild?._id;
  const [day, setDay] = useState(todayKey);
  const { data: stats } = useChildStats(childId, 'day');
  const { data: report, isLoading } = useChildDay(childId, day);

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-6">
          <span className="text-5xl block mb-2">📊</span>
          <h1 className="font-heading font-extrabold text-3xl">My Reports</h1>
          <p className="text-muted-foreground mt-1">Tap a day to see your tasks.</p>
        </div>

        {/* Last 14 days: one tile per day with stars */}
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-6">
          {[...(stats?.rows ?? [])].reverse().map((r, i) => {
            const all = r.assigned > 0 && r.done === r.assigned;
            return (
              <motion.button
                key={r.key}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => setDay(r.key)}
                className={`rounded-2xl p-2 border-2 text-center transition-all ${
                  day === r.key ? 'border-primary bg-primary/10' : 'border-border bg-card hover:border-primary/40'
                }`}
              >
                <p className="text-[11px] font-heading font-semibold text-muted-foreground truncate">{relativeDay(r.key)}</p>
                <p className="text-2xl">{r.assigned === 0 ? '·' : all ? '🌟' : r.done > 0 ? '⭐' : '⭕'}</p>
                <p className="text-xs font-heading font-bold">{r.assigned ? `${r.done}/${r.assigned}` : '—'}</p>
              </motion.button>
            );
          })}
        </div>

        <section className="bg-card rounded-3xl p-6 shadow-md border-2 border-border">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <h2 className="font-heading font-bold text-2xl">{relativeDay(day)}</h2>
            <DayPicker value={day} onChange={setDay} />
          </div>
          {isLoading || !report ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-2xl p-4 text-center bg-success/10 text-success">
                  <p className="text-3xl font-heading font-extrabold">{report.done}</p>
                  <p className="font-heading font-semibold">Done ✅</p>
                </div>
                <div className="rounded-2xl p-4 text-center bg-game-orange/10 text-game-orange">
                  <p className="text-3xl font-heading font-extrabold">{report.pending}</p>
                  <p className="font-heading font-semibold">Still to do ⏳</p>
                </div>
              </div>
              <AssignmentList tasks={report.tasks} variant="report" emptyText="No tasks on this day." />
            </>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
