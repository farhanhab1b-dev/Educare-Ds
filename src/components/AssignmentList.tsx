import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AssignmentWithStatus, getActivity, assignmentLink, resultLabel, STATUS_STYLE, LEVEL_LABEL,
} from '@/lib/activities';

const formatDate = (d: string) => new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

function StatusPill({ a }: { a: AssignmentWithStatus }) {
  const s = STATUS_STYLE[a.status];
  return <span className={`px-2.5 py-1 rounded-full text-xs font-heading font-bold whitespace-nowrap ${s.className}`}>{s.label}</span>;
}

/**
 * Assignments for one child.
 *  - variant "kid": big tappable cards with a Play button (child's own home)
 *  - variant "report": compact rows with results (parent / staff reports)
 */
export default function AssignmentList({
  assignments,
  variant,
}: {
  assignments: AssignmentWithStatus[];
  variant: 'kid' | 'report';
}) {
  if (!assignments.length) {
    return (
      <p className="text-center text-muted-foreground py-6 font-heading">
        {variant === 'kid' ? 'No exercises yet. Play any game you like! 🎮' : 'No exercises assigned yet.'}
      </p>
    );
  }

  if (variant === 'kid') {
    // To-do first, then done
    const sorted = [...assignments].sort(
      (a, b) => Number(a.status === 'completed') - Number(b.status === 'completed')
    );
    return (
      <div className="grid sm:grid-cols-2 gap-4">
        {sorted.map((a, i) => {
          const act = getActivity(a.activity);
          const done = a.status === 'completed';
          return (
            <motion.div key={a._id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link
                to={assignmentLink(a)}
                className={`flex items-center gap-4 p-5 rounded-3xl border-4 shadow-md transition-all hover:scale-[1.02] ${
                  done ? 'bg-success/10 border-success/30' : 'bg-card border-primary/30 hover:border-primary'
                }`}
              >
                <span className="text-5xl shrink-0">{done ? '⭐' : act.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-extrabold text-lg leading-tight">{a.title}</p>
                  {a.instructions && <p className="text-sm text-muted-foreground mt-0.5">{a.instructions}</p>}
                  <div className="mt-2"><StatusPill a={a} /></div>
                </div>
                <span className="text-3xl shrink-0">{done ? '🔁' : '▶️'}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-muted-foreground border-b border-border">
            <th className="py-2 pr-3 font-heading">Exercise</th>
            <th className="py-2 pr-3 font-heading">Assigned by</th>
            <th className="py-2 pr-3 font-heading">Due</th>
            <th className="py-2 pr-3 font-heading">Status</th>
            <th className="py-2 font-heading">Result</th>
          </tr>
        </thead>
        <tbody>
          {assignments.map((a) => {
            const act = getActivity(a.activity);
            return (
              <tr key={a._id} className="border-b border-border/60 last:border-0">
                <td className="py-2.5 pr-3">
                  <span className="mr-1.5">{act.emoji}</span>
                  <span className="font-heading font-semibold">{a.title}</span>
                  {act.kind === 'game' && <span className="text-xs text-muted-foreground ml-1.5">{LEVEL_LABEL[a.level]}</span>}
                </td>
                <td className="py-2.5 pr-3 text-muted-foreground">
                  {a.assignedBy ? `${a.assignedBy.name} (${a.assignedBy.role})` : '—'}
                </td>
                <td className="py-2.5 pr-3 text-muted-foreground">{a.dueDate ? formatDate(a.dueDate) : '—'}</td>
                <td className="py-2.5 pr-3"><StatusPill a={a} /></td>
                <td className="py-2.5 font-heading font-semibold">{resultLabel(a)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
