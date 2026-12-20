import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AssignmentList from '@/components/AssignmentList';
import { useChildDay, useChildStats, type Period, type StatsRow } from '@/hooks/useSchool';
import { formatDay, relativeDay, shiftDay, todayKey } from '@/lib/activities';

// ─── Day picker ──────────────────────────────────────────────────────────────

export function DayPicker({ value, onChange }: { value: string; onChange: (day: string) => void }) {
  const today = todayKey();
  return (
    <div className="flex items-center gap-1.5 flex-wrap print:hidden">
      <Button variant="outline" size="icon" className="rounded-xl h-9 w-9" onClick={() => onChange(shiftDay(value, -1))} aria-label="Previous day">
        <ChevronLeft className="w-4 h-4" />
      </Button>
      <input
        type="date"
        value={value}
        max={today}
        onChange={(e) => e.target.value && onChange(e.target.value > today ? today : e.target.value)}
        className="h-9 rounded-xl border border-input bg-background px-3 text-sm font-heading"
        aria-label="Pick a day"
      />
      <Button
        variant="outline" size="icon" className="rounded-xl h-9 w-9"
        onClick={() => onChange(shiftDay(value, 1))} disabled={value >= today} aria-label="Next day"
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
      {value !== today && (
        <Button variant="ghost" size="sm" className="rounded-xl font-heading" onClick={() => onChange(today)}>
          Today
        </Button>
      )}
    </div>
  );
}

// ─── One child's report for a chosen day ─────────────────────────────────────

export function DaySummary({ done, pending, gamesPlayed, speechAttempts }: {
  done: number; pending: number; gamesPlayed: number; speechAttempts: number;
}) {
  const items = [
    { label: 'Done', value: done, className: 'bg-success/10 text-success' },
    { label: 'Pending', value: pending, className: 'bg-game-orange/10 text-game-orange' },
    { label: 'Games played', value: gamesPlayed, className: 'bg-game-blue/10 text-game-blue' },
    { label: 'Words practiced', value: speechAttempts, className: 'bg-game-purple/10 text-game-purple' },
  ];
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
      {items.map((i) => (
        <div key={i.label} className={`rounded-2xl px-3 py-2.5 text-center ${i.className}`}>
          <p className="text-2xl font-heading font-extrabold">{i.value}</p>
          <p className="text-xs font-heading font-semibold">{i.label}</p>
        </div>
      ))}
    </div>
  );
}

export function ChildDayReport({ childId, day, onDayChange, title = 'Daily Report' }: {
  childId: string; day: string; onDayChange: (day: string) => void; title?: string;
}) {
  const { data, isLoading } = useChildDay(childId, day);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <h3 className="font-heading font-bold text-lg">📅 {title}: {relativeDay(day)}</h3>
        <DayPicker value={day} onChange={onDayChange} />
      </div>
      {isLoading || !data ? (
        <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : (
        <>
          <DaySummary done={data.done} pending={data.pending} gamesPlayed={data.gamesPlayed} speechAttempts={data.speechAttempts} />
          <AssignmentList tasks={data.tasks} variant="report" />
        </>
      )}
    </div>
  );
}

// ─── Stats table ─────────────────────────────────────────────────────────────

export const PERIOD_LABEL: Record<Period, string> = { day: 'Daily', week: 'Weekly', month: 'Monthly', year: 'Yearly' };

export function periodRowLabel(period: Period, key: string): string {
  if (period === 'day') return relativeDay(key);
  if (period === 'week') {
    const end = shiftDay(key, 6);
    return `${formatDay(key, { weekday: false })} – ${formatDay(end, { weekday: false })}`;
  }
  if (period === 'month') {
    const [y, m] = key.split('-').map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  }
  return key;
}

export function PeriodTabs({ value, onChange, periods = ['day', 'week', 'month', 'year'] }: {
  value: Period; onChange: (p: Period) => void; periods?: Period[];
}) {
  return (
    <div className="inline-flex rounded-xl bg-muted p-1 print:hidden">
      {periods.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={`px-3 py-1.5 rounded-lg text-sm font-heading font-semibold transition-colors ${
            value === p ? 'bg-card shadow text-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {PERIOD_LABEL[p]}
        </button>
      ))}
    </div>
  );
}

const pct = (n: number | null) => (n == null ? '—' : `${n}%`);

function CompletionBar({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">—</span>;
  const color = value >= 75 ? 'bg-success' : value >= 50 ? 'bg-game-yellow' : 'bg-game-orange';
  return (
    <div className="flex items-center gap-2 min-w-[110px]">
      <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="font-heading font-bold w-10 text-right">{value}%</span>
    </div>
  );
}

/**
 * Rows of task and activity totals. `first` is the first column (period label or child name).
 * Pass onSelect to make rows clickable; `selected` highlights one row.
 */
export function StatsTable<T extends StatsRow>({ rows, first, firstHeader, onSelect, selected, rowKey }: {
  rows: T[];
  first: (row: T) => React.ReactNode;
  firstHeader: string;
  onSelect?: (row: T) => void;
  selected?: string;
  rowKey?: (row: T) => string;
}) {
  if (!rows.length) return <p className="text-center text-muted-foreground py-6 font-heading">Nothing to show yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground border-b border-border">
            <th className="py-2 pr-3 font-heading">{firstHeader}</th>
            <th className="py-2 pr-3 font-heading text-right">Assigned</th>
            <th className="py-2 pr-3 font-heading text-right">Done</th>
            <th className="py-2 pr-3 font-heading text-right">Pending</th>
            <th className="py-2 pr-3 font-heading">Completion</th>
            <th className="py-2 pr-3 font-heading text-right">Games</th>
            <th className="py-2 pr-3 font-heading text-right">Avg game</th>
            <th className="py-2 pr-3 font-heading text-right">Words</th>
            <th className="py-2 font-heading text-right">Avg speech</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const key = rowKey ? rowKey(r) : r.key;
            return (
              <tr
                key={key}
                onClick={onSelect ? () => onSelect(r) : undefined}
                className={`border-b border-border/60 last:border-0 ${onSelect ? 'cursor-pointer hover:bg-muted/50' : ''} ${
                  selected === key ? 'bg-primary/5' : ''
                }`}
              >
                <td className="py-2.5 pr-3 font-heading font-semibold whitespace-nowrap">{first(r)}</td>
                <td className="py-2.5 pr-3 text-right">{r.assigned}</td>
                <td className="py-2.5 pr-3 text-right text-success font-bold">{r.done}</td>
                <td className="py-2.5 pr-3 text-right text-game-orange font-bold">{r.pending}</td>
                <td className="py-2.5 pr-3"><CompletionBar value={r.completion} /></td>
                <td className="py-2.5 pr-3 text-right">{r.gamesPlayed}</td>
                <td className="py-2.5 pr-3 text-right">{pct(r.avgGamePercent)}</td>
                <td className="py-2.5 pr-3 text-right">{r.speechAttempts}</td>
                <td className="py-2.5 text-right">{pct(r.avgSpeechScore)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** A child's stats table with Daily / Weekly / Monthly / Yearly tabs. */
export function ChildStats({ childId, period, onPeriodChange, onPickDay }: {
  childId: string; period: Period; onPeriodChange: (p: Period) => void; onPickDay?: (day: string) => void;
}) {
  const { data, isLoading } = useChildStats(childId, period);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
        <h3 className="font-heading font-bold text-lg">📈 {PERIOD_LABEL[period]} Stats</h3>
        <PeriodTabs value={period} onChange={onPeriodChange} />
      </div>
      {isLoading || !data ? (
        <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      ) : (
        <>
          <StatsTable
            rows={data.rows}
            firstHeader={period === 'day' ? 'Day' : period === 'week' ? 'Week' : period === 'month' ? 'Month' : 'Year'}
            first={(r) => periodRowLabel(period, r.key)}
            onSelect={period === 'day' && onPickDay ? (r) => onPickDay(r.key) : undefined}
          />
          {period === 'day' && onPickDay && (
            <p className="text-xs text-muted-foreground mt-2 print:hidden">Click a day to open its report.</p>
          )}
        </>
      )}
    </div>
  );
}
