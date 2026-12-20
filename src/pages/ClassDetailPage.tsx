import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useClassDetail, useClassProgress, useCreateAssignment, useDeleteAssignment, apiError,
} from '@/hooks/useSchool';
import {
  ACTIVITIES, getActivity, LEVEL_LABEL, STATUS_STYLE, resultLabel, type Level,
} from '@/lib/activities';

const selectClass = 'w-full mt-1.5 h-11 rounded-xl border border-input bg-background px-3 text-sm';

// ─── New assignment form ─────────────────────────────────────────────────────
function AssignForm({ classId, onDone }: { classId: string; onDone: () => void }) {
  const [activity, setActivity] = useState(ACTIVITIES[0].key);
  const [level, setLevel] = useState<Level>('easy');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [targetCount, setTargetCount] = useState(5);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const create = useCreateAssignment();
  const act = getActivity(activity);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    create.mutate(
      {
        classId,
        activity,
        level: act.kind === 'game' ? level : undefined,
        targetCount: act.kind === 'speech' ? targetCount : undefined,
        title: title.trim() || undefined,
        instructions: instructions.trim() || undefined,
        dueDate: dueDate || null,
      },
      { onSuccess: onDone, onError: (err) => setError(apiError(err)) }
    );
  };

  return (
    <form onSubmit={submit} className="p-5 bg-card rounded-2xl border-2 border-primary/20 space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <Label className="font-heading font-semibold">Game or exercise</Label>
          <select value={activity} onChange={(e) => setActivity(e.target.value)} className={selectClass}>
            {ACTIVITIES.map((a) => <option key={a.key} value={a.key}>{a.emoji} {a.title}</option>)}
          </select>
        </div>
        {act.kind === 'game' ? (
          <div>
            <Label className="font-heading font-semibold">Level</Label>
            <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className={selectClass}>
              {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
            </select>
          </div>
        ) : (
          <div>
            <Label className="font-heading font-semibold">Words to practice</Label>
            <Input type="number" min={1} max={50} value={targetCount}
              onChange={(e) => setTargetCount(Number(e.target.value))} className="mt-1.5 rounded-xl h-11" />
          </div>
        )}
        <div>
          <Label className="font-heading font-semibold">Title <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={act.title} className="mt-1.5 rounded-xl h-11" />
        </div>
        <div>
          <Label className="font-heading font-semibold">Due date <span className="text-muted-foreground font-normal">(optional)</span></Label>
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1.5 rounded-xl h-11" />
        </div>
      </div>
      <div>
        <Label className="font-heading font-semibold">Instructions for the child <span className="text-muted-foreground font-normal">(optional)</span></Label>
        <Input value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Try to find every color!" className="mt-1.5 rounded-xl h-11" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={create.isPending} className="flex-1 rounded-xl font-heading font-bold">
          {create.isPending ? 'Assigning...' : 'Assign to class ✨'}
        </Button>
        <Button type="button" variant="outline" onClick={onDone} className="rounded-xl">Cancel</Button>
      </div>
    </form>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ClassDetailPage() {
  const { classId = '' } = useParams();
  const { data: cls, isLoading, error } = useClassDetail(classId);
  const { data: progress } = useClassProgress(classId);
  const del = useDeleteAssignment();
  const [showForm, setShowForm] = useState(false);

  const assignments = progress?.assignments ?? [];
  const rows = progress?.rows ?? [];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <Link to="/classes" className="inline-flex items-center gap-2 text-primary font-heading font-semibold mb-4">
          <ArrowLeft className="w-4 h-4" /> My Classes
        </Link>

        {isLoading && <p className="text-center text-muted-foreground animate-pulse py-12 font-heading">Loading class...</p>}
        {error && <p className="text-center text-destructive py-12">You don't have access to this class.</p>}

        {cls && (
          <>
            <div className="mb-6">
              <h1 className="font-heading font-extrabold text-3xl">🏫 {cls.name}</h1>
              {cls.description && <p className="text-muted-foreground">{cls.description}</p>}
              <p className="text-sm text-muted-foreground mt-1">
                Staff: {cls.staff.map((s) => `${s.name} (${s.role})`).join(', ') || '—'} · {cls.children?.length ?? 0} children
              </p>
            </div>

            {/* Assignments */}
            <section className="bg-card rounded-2xl p-6 shadow-md border-2 border-border mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-bold text-xl">📝 Assigned Exercises</h2>
                {!showForm && (
                  <Button onClick={() => setShowForm(true)} className="rounded-xl font-heading font-semibold gap-1">
                    <Plus className="w-4 h-4" /> Assign
                  </Button>
                )}
              </div>
              <AnimatePresence>
                {showForm && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
                    <AssignForm classId={classId} onDone={() => setShowForm(false)} />
                  </motion.div>
                )}
              </AnimatePresence>

              {assignments.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">Nothing assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {assignments.map((a) => {
                    const act = getActivity(a.activity);
                    const done = rows.filter((r) => r.assignments[a._id]?.status === 'completed').length;
                    return (
                      <div key={a._id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/40">
                        <span className="text-2xl">{act.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-heading font-semibold">
                            {a.title}{' '}
                            <span className="text-xs text-muted-foreground font-normal">
                              {act.kind === 'game' ? LEVEL_LABEL[a.level] : `${a.targetCount} words`}
                              {a.dueDate && ` · due ${new Date(a.dueDate).toLocaleDateString()}`}
                              {a.assignedBy && ` · by ${a.assignedBy.name}`}
                            </span>
                          </p>
                          {a.instructions && <p className="text-xs text-muted-foreground">{a.instructions}</p>}
                        </div>
                        <span className="text-sm font-heading font-semibold text-primary whitespace-nowrap">{done}/{rows.length} done</span>
                        <button
                          onClick={() => { if (confirm(`Remove "${a.title}" from this class?`)) del.mutate(a._id); }}
                          className="p-1.5 text-muted-foreground hover:text-destructive" title="Remove assignment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Progress grid */}
            <section className="bg-card rounded-2xl p-6 shadow-md border-2 border-border">
              <h2 className="font-heading font-bold text-xl mb-4">📊 Children's Progress</h2>
              {rows.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No children in this class yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-muted-foreground">
                        <th className="py-2 pr-4 font-heading">Child</th>
                        <th className="py-2 pr-4 font-heading whitespace-nowrap">Done</th>
                        <th className="py-2 pr-4 font-heading whitespace-nowrap">Avg game</th>
                        <th className="py-2 pr-4 font-heading whitespace-nowrap">Avg speech</th>
                        {assignments.map((a) => (
                          <th key={a._id} className="py-2 pr-4 font-heading whitespace-nowrap" title={a.title}>
                            {getActivity(a.activity).emoji} {a.title.length > 14 ? `${a.title.slice(0, 14)}…` : a.title}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r) => (
                        <tr key={r.child._id} className="border-b border-border/60 last:border-0">
                          <td className="py-2.5 pr-4">
                            <Link to={`/classes/${classId}/children/${r.child._id}`} className="flex items-center gap-2 font-heading font-semibold text-primary hover:underline whitespace-nowrap">
                              <span className="text-xl">{r.child.avatar}</span> {r.child.name}
                            </Link>
                          </td>
                          <td className="py-2.5 pr-4 font-heading font-semibold">{r.completed}/{assignments.length}</td>
                          <td className="py-2.5 pr-4">{r.avgGamePercent != null ? `${r.avgGamePercent}%` : '—'}</td>
                          <td className="py-2.5 pr-4">{r.avgSpeechScore != null ? `${r.avgSpeechScore}%` : '—'}</td>
                          {assignments.map((a) => {
                            const cell = r.assignments[a._id];
                            const st = STATUS_STYLE[cell?.status ?? 'not-started'];
                            return (
                              <td key={a._id} className="py-2.5 pr-4">
                                <span className={`px-2 py-1 rounded-lg text-xs font-heading font-semibold whitespace-nowrap ${st.className}`}>
                                  {cell?.result ? resultLabel({ activity: a.activity, result: cell.result }) : st.label}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-3">Click a child's name for their full report.</p>
            </section>
          </>
        )}
      </div>
    </AppLayout>
  );
}
