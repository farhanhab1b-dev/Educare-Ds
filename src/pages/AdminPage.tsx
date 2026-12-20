import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, KeyRound, Check, X } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import api from '@/lib/api';
import { useAdminOverview, useAdminAction, apiError, type AdminOverview, type PendingSignup } from '@/hooks/useSchool';

type Tab = 'approvals' | 'classes' | 'children' | 'staff';

const selectClass = 'w-full mt-1.5 h-11 rounded-xl border border-input bg-background px-3 text-sm';
const avatars = ['🧒', '👧', '👦', '🧒🏽', '👧🏻', '👦🏾', '🧒🏼', '👧🏿'];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="font-heading font-semibold">{label}</Label>
      {children}
    </div>
  );
}

function FormCard({ title, error, children }: { title: string; error?: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
      <div className="p-5 mb-5 bg-card rounded-2xl border-2 border-primary/20 space-y-4">
        <h3 className="font-heading font-bold text-lg">{title}</h3>
        {error && <p className="text-sm text-destructive">{error}</p>}
        {children}
      </div>
    </motion.div>
  );
}

// Checkbox list of teachers/therapists
function StaffPicker({ staff, value, onChange }: { staff: AdminOverview['staff']; value: string[]; onChange: (ids: string[]) => void }) {
  if (!staff.length) return <p className="text-sm text-muted-foreground mt-1.5">Add teachers or therapists first (Staff tab).</p>;
  return (
    <div className="flex flex-wrap gap-2 mt-1.5">
      {staff.map((s) => {
        const on = value.includes(s._id);
        return (
          <button key={s._id} type="button"
            onClick={() => onChange(on ? value.filter((id) => id !== s._id) : [...value, s._id])}
            className={`px-3 py-1.5 rounded-xl border-2 text-sm font-heading font-semibold transition-all ${
              on ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/30'
            }`}>
            {s.role === 'therapist' ? '👩‍⚕️' : '🧑‍🏫'} {s.name}
          </button>
        );
      })}
    </div>
  );
}

// ─── Approvals tab ────────────────────────────────────────────────────────────
// Sign-ups wait here. Approving a teacher/therapist can put them in classes;
// approving a parent approves their children too, each into a class.
function SignupCard({ p, data }: { p: PendingSignup; data: AdminOverview }) {
  const isStaff = p.role === 'teacher' || p.role === 'therapist';
  const [classIds, setClassIds] = useState<string[]>([]);
  const [childClass, setChildClass] = useState<Record<string, string>>({});
  const [error, setError] = useState('');

  const approve = useAdminAction(() =>
    api.post(`/admin/registrations/${p._id}/approve`, isStaff ? { classIds } : { children: childClass })
  );
  const reject = useAdminAction(() => api.post(`/admin/registrations/${p._id}/reject`));
  const onError = (err: unknown) => setError(apiError(err));

  return (
    <motion.div layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
      className="bg-card rounded-2xl border-2 border-game-orange/30 p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="text-3xl">{p.role === 'parent' ? '👨‍👩‍👧' : p.role === 'therapist' ? '👩‍⚕️' : '🧑‍🏫'}</span>
        <div className="flex-1 min-w-0">
          <p className="font-heading font-extrabold text-lg">
            {p.name} <span className="text-xs font-normal text-muted-foreground capitalize">{p.role}</span>
          </p>
          <p className="text-sm text-muted-foreground truncate">
            {p.email}{p.createdAt && ` · signed up ${new Date(p.createdAt).toLocaleDateString()}`}
          </p>
        </div>
      </div>

      {isStaff && (
        <div className="mt-4">
          <Label className="font-heading font-semibold text-sm">Assign to classes (optional)</Label>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {data.classes.length === 0 && <span className="text-sm text-muted-foreground">No classes yet.</span>}
            {data.classes.map((c) => {
              const on = classIds.includes(c._id);
              return (
                <button key={c._id} type="button"
                  onClick={() => setClassIds(on ? classIds.filter((id) => id !== c._id) : [...classIds, c._id])}
                  className={`px-3 py-1.5 rounded-xl border-2 text-sm font-heading font-semibold ${
                    on ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/30'
                  }`}>
                  🏫 {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!isStaff && (
        <div className="mt-4 space-y-2">
          <Label className="font-heading font-semibold text-sm">Children: enroll each in a class</Label>
          {p.children.length === 0 && <p className="text-sm text-muted-foreground">No children in this sign-up.</p>}
          {p.children.map((k) => (
            <div key={k._id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/40">
              <span className="text-2xl">{k.avatar || '🧒'}</span>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold">{k.name}</p>
                <p className="text-xs text-muted-foreground">@{k.username} · age {k.age}</p>
              </div>
              <select value={childClass[k._id] ?? ''} aria-label={`Class for ${k.name}`}
                onChange={(e) => setChildClass({ ...childClass, [k._id]: e.target.value })}
                className="h-9 rounded-xl border border-input bg-background px-2 text-sm">
                <option value="">No class yet</option>
                {data.classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {error && <p className="text-sm text-destructive mt-3">{error}</p>}
      <div className="flex gap-2 mt-4">
        <Button className="flex-1 rounded-xl font-heading font-bold gap-1.5 bg-success hover:bg-success/90"
          disabled={approve.isPending || reject.isPending}
          onClick={() => { setError(''); approve.mutate(undefined, { onError }); }}>
          <Check className="w-4 h-4" /> Approve{p.children.length ? ` (with ${p.children.length} ${p.children.length === 1 ? 'child' : 'children'})` : ''}
        </Button>
        <Button variant="outline" className="rounded-xl font-heading gap-1.5 text-destructive border-destructive/30"
          disabled={approve.isPending || reject.isPending}
          onClick={() => {
            if (confirm(`Reject ${p.name}'s sign-up? It will be deleted.`)) { setError(''); reject.mutate(undefined, { onError }); }
          }}>
          <X className="w-4 h-4" /> Reject
        </Button>
      </div>
    </motion.div>
  );
}

function ApprovalsTab({ data }: { data: AdminOverview }) {
  if (!data.pending.length) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <span className="text-5xl block mb-3">✅</span>
        <p className="font-heading">No sign-ups waiting for approval.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <AnimatePresence>
        {data.pending.map((p) => <SignupCard key={p._id} p={p} data={data} />)}
      </AnimatePresence>
    </div>
  );
}

// ─── Classes tab ──────────────────────────────────────────────────────────────
function ClassesTab({ data }: { data: AdminOverview }) {
  const [show, setShow] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [staffIds, setStaffIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const create = useAdminAction((body: object) => api.post('/admin/classes', body));
  const update = useAdminAction(({ id, ...body }: { id: string; staffIds: string[] }) => api.patch(`/admin/classes/${id}`, body));
  const remove = useAdminAction((id: string) => api.delete(`/admin/classes/${id}`));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    create.mutate({ name, description, staffIds }, {
      onSuccess: () => { setShow(false); setName(''); setDescription(''); setStaffIds([]); },
      onError: (err) => setError(apiError(err)),
    });
  };

  return (
    <>
      <div className="flex justify-end mb-4">
        {!show && <Button onClick={() => setShow(true)} className="rounded-xl gap-1 font-heading"><Plus className="w-4 h-4" /> New class</Button>}
      </div>
      <AnimatePresence>
        {show && (
          <FormCard title="New class" error={error}>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Class name"><Input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1.5 rounded-xl h-11" placeholder="e.g. Sunflowers" /></Field>
                <Field label="Description (optional)"><Input value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1.5 rounded-xl h-11" placeholder="e.g. Ages 4–6" /></Field>
              </div>
              <Field label="Teachers & therapists"><StaffPicker staff={data.staff} value={staffIds} onChange={setStaffIds} /></Field>
              <div className="flex gap-2">
                <Button type="submit" disabled={create.isPending} className="flex-1 rounded-xl font-heading font-bold">Create class</Button>
                <Button type="button" variant="outline" onClick={() => setShow(false)} className="rounded-xl">Cancel</Button>
              </div>
            </form>
          </FormCard>
        )}
      </AnimatePresence>

      {data.classes.length === 0 && <p className="text-center text-muted-foreground py-8">No classes yet.</p>}
      <div className="space-y-4">
        {data.classes.map((c) => {
          const kids = data.children.filter((k) => k.classId === c._id);
          return (
            <div key={c._id} className="bg-card rounded-2xl border-2 border-border p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="text-3xl">🏫</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-extrabold text-lg">{c.name}</h3>
                  {c.description && <p className="text-sm text-muted-foreground">{c.description}</p>}
                  <p className="text-sm mt-1">
                    👶 {kids.length ? kids.map((k) => k.name).join(', ') : <span className="text-muted-foreground">No children yet</span>}
                  </p>
                </div>
                <button title="Delete class" className="p-1.5 text-muted-foreground hover:text-destructive"
                  onClick={() => { if (confirm(`Delete class "${c.name}"? Its children become unassigned and its exercises are removed.`)) remove.mutate(c._id); }}>
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-3">
                <p className="text-xs font-heading font-semibold text-muted-foreground">Staff (click to add/remove):</p>
                <StaffPicker staff={data.staff} value={c.staffIds}
                  onChange={(ids) => update.mutate({ id: c._id, staffIds: ids })} />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── Children tab ─────────────────────────────────────────────────────────────
const emptyChild = {
  name: '', age: 5, avatar: '🧒', learningLevel: 'beginner', speechDifficulty: 'mild', preferredStyle: 'visual',
  username: '', pin: '', classId: '', parentEmail: '', parentName: '', parentPassword: '',
};

function ChildrenTab({ data }: { data: AdminOverview }) {
  const [show, setShow] = useState(false);
  const [f, setF] = useState(emptyChild);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const set = (k: keyof typeof emptyChild) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: k === 'age' ? Number(e.target.value) : e.target.value }));

  const existingParent = data.parents.find((p) => p.email === f.parentEmail.toLowerCase().trim());

  const create = useAdminAction((body: object) => api.post('/admin/children', body));
  const update = useAdminAction(({ id, ...body }: { id: string; classId?: string | null; pin?: string }) => api.patch(`/admin/children/${id}`, body));
  const remove = useAdminAction((id: string) => api.delete(`/admin/children/${id}`));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setNotice('');
    create.mutate({
      name: f.name, age: f.age, avatar: f.avatar, learningLevel: f.learningLevel,
      speechDifficulty: f.speechDifficulty, preferredStyle: f.preferredStyle,
      username: f.username, pin: f.pin, classId: f.classId || null,
      parent: { email: f.parentEmail, name: f.parentName, password: f.parentPassword },
    }, {
      onSuccess: (res) => {
        const r = (res as { data: { parentCreated: boolean } }).data;
        setNotice(`${f.name} added. Kid login: "${f.username.toLowerCase()}" + PIN. ${r.parentCreated ? `Parent account created for ${f.parentEmail}.` : `Linked to existing parent ${f.parentEmail}.`}`);
        setShow(false); setF(emptyChild);
      },
      onError: (err) => setError(apiError(err)),
    });
  };

  const parentOf = (id?: string | null) => data.parents.find((p) => p._id === id);

  return (
    <>
      {notice && <p className="mb-4 p-3 rounded-xl bg-success/10 text-success text-sm font-heading">{notice}</p>}
      <div className="flex justify-end mb-4">
        {!show && <Button onClick={() => setShow(true)} className="rounded-xl gap-1 font-heading"><Plus className="w-4 h-4" /> Add child</Button>}
      </div>
      <AnimatePresence>
        {show && (
          <FormCard title="Add a child" error={error}>
            <form onSubmit={submit} className="space-y-4">
              <p className="font-heading font-semibold text-sm text-primary">👶 Child</p>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Name"><Input value={f.name} onChange={set('name')} required className="mt-1.5 rounded-xl h-11" /></Field>
                <Field label="Age"><Input type="number" min={2} max={18} value={f.age} onChange={set('age')} required className="mt-1.5 rounded-xl h-11" /></Field>
                <Field label="Class">
                  <select value={f.classId} onChange={set('classId')} className={selectClass}>
                    <option value="">— No class yet —</option>
                    {data.classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </Field>
                <Field label="Learning level">
                  <select value={f.learningLevel} onChange={set('learningLevel')} className={selectClass}>
                    <option value="beginner">🌱 Beginner</option><option value="intermediate">🌿 Intermediate</option><option value="advanced">🌳 Advanced</option>
                  </select>
                </Field>
                <Field label="Speech difficulty">
                  <select value={f.speechDifficulty} onChange={set('speechDifficulty')} className={selectClass}>
                    <option value="mild">Mild</option><option value="moderate">Moderate</option><option value="severe">Severe</option>
                  </select>
                </Field>
                <Field label="Learning style">
                  <select value={f.preferredStyle} onChange={set('preferredStyle')} className={selectClass}>
                    <option value="visual">👁️ Visual</option><option value="auditory">👂 Auditory</option><option value="mixed">🔀 Mixed</option>
                  </select>
                </Field>
              </div>
              <Field label="Avatar">
                <div className="flex gap-2 mt-1.5 flex-wrap">
                  {avatars.map((a) => (
                    <button key={a} type="button" onClick={() => setF((p) => ({ ...p, avatar: a }))}
                      className={`text-2xl p-1.5 rounded-xl ${f.avatar === a ? 'bg-primary/20 ring-2 ring-primary' : 'hover:bg-muted'}`}>{a}</button>
                  ))}
                </div>
              </Field>

              <p className="font-heading font-semibold text-sm text-primary pt-2">🔑 Child's login</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Username"><Input value={f.username} onChange={set('username')} required placeholder="e.g. leo" className="mt-1.5 rounded-xl h-11" /></Field>
                <Field label="4-digit PIN"><Input value={f.pin} onChange={set('pin')} required inputMode="numeric" pattern="\d{4}" maxLength={4} placeholder="1234" className="mt-1.5 rounded-xl h-11" /></Field>
              </div>

              <p className="font-heading font-semibold text-sm text-primary pt-2">👨‍👩‍👧 Parent</p>
              <div className="grid sm:grid-cols-3 gap-4">
                <Field label="Parent's email"><Input type="email" value={f.parentEmail} onChange={set('parentEmail')} required className="mt-1.5 rounded-xl h-11" /></Field>
                {existingParent ? (
                  <p className="sm:col-span-2 self-end text-sm text-success font-heading pb-3">✓ Existing parent: {existingParent.name} — the child will be linked to this account.</p>
                ) : (
                  <>
                    <Field label="Parent's name"><Input value={f.parentName} onChange={set('parentName')} required className="mt-1.5 rounded-xl h-11" /></Field>
                    <Field label="Parent's password"><Input type="text" value={f.parentPassword} onChange={set('parentPassword')} required minLength={6} placeholder="min. 6 characters" className="mt-1.5 rounded-xl h-11" /></Field>
                  </>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={create.isPending} className="flex-1 rounded-xl font-heading font-bold">{create.isPending ? 'Saving...' : 'Add child'}</Button>
                <Button type="button" variant="outline" onClick={() => setShow(false)} className="rounded-xl">Cancel</Button>
              </div>
            </form>
          </FormCard>
        )}
      </AnimatePresence>

      {data.children.length === 0 && <p className="text-center text-muted-foreground py-8">No children yet.</p>}
      <div className="space-y-3">
        {data.children.map((k) => {
          const parent = parentOf(k.parentId);
          return (
            <div key={k._id} className="flex flex-wrap items-center gap-3 bg-card rounded-2xl border-2 border-border p-4 shadow-sm">
              <span className="text-3xl">{k.avatar || '🧒'}</span>
              <div className="flex-1 min-w-[180px]">
                <p className="font-heading font-bold">{k.name} <span className="text-xs text-muted-foreground font-normal">@{k.username} · age {k.age}</span></p>
                <p className="text-xs text-muted-foreground">Parent: {parent ? `${parent.name} (${parent.email})` : '—'}</p>
              </div>
              <select value={k.classId ?? ''} onChange={(e) => update.mutate({ id: k._id, classId: e.target.value || null })}
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm" aria-label={`Class for ${k.name}`}>
                <option value="">— No class —</option>
                {data.classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <button title="Reset PIN" className="p-1.5 text-muted-foreground hover:text-primary"
                onClick={() => {
                  const pin = prompt(`New 4-digit PIN for ${k.name}:`);
                  if (pin === null) return;
                  if (!/^\d{4}$/.test(pin)) { alert('PIN must be exactly 4 digits.'); return; }
                  update.mutate({ id: k._id, pin }, { onSuccess: () => alert(`PIN updated for ${k.name}.`) });
                }}>
                <KeyRound className="w-4 h-4" />
              </button>
              <button title="Remove child" className="p-1.5 text-muted-foreground hover:text-destructive"
                onClick={() => { if (confirm(`Remove ${k.name} and all their results? This cannot be undone.`)) remove.mutate(k._id); }}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── Staff tab ────────────────────────────────────────────────────────────────
function StaffTab({ data }: { data: AdminOverview }) {
  const [show, setShow] = useState(false);
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'teacher' });
  const [error, setError] = useState('');
  const create = useAdminAction((body: object) => api.post('/admin/staff', body));
  const remove = useAdminAction((id: string) => api.delete(`/admin/staff/${id}`));
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    create.mutate(f, {
      onSuccess: () => { setShow(false); setF({ name: '', email: '', password: '', role: 'teacher' }); },
      onError: (err) => setError(apiError(err)),
    });
  };

  const classesOf = (id: string) => data.classes.filter((c) => c.staffIds.includes(id)).map((c) => c.name);

  return (
    <>
      <div className="flex justify-end mb-4">
        {!show && <Button onClick={() => setShow(true)} className="rounded-xl gap-1 font-heading"><Plus className="w-4 h-4" /> Add teacher / therapist</Button>}
      </div>
      <AnimatePresence>
        {show && (
          <FormCard title="Add a teacher or therapist" error={error}>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Name"><Input value={f.name} onChange={set('name')} required className="mt-1.5 rounded-xl h-11" /></Field>
                <Field label="Role">
                  <select value={f.role} onChange={set('role')} className={selectClass}>
                    <option value="teacher">🧑‍🏫 Teacher</option><option value="therapist">👩‍⚕️ Therapist</option>
                  </select>
                </Field>
                <Field label="Email"><Input type="email" value={f.email} onChange={set('email')} required className="mt-1.5 rounded-xl h-11" /></Field>
                <Field label="Password"><Input type="text" value={f.password} onChange={set('password')} required minLength={6} placeholder="min. 6 characters" className="mt-1.5 rounded-xl h-11" /></Field>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={create.isPending} className="flex-1 rounded-xl font-heading font-bold">Add</Button>
                <Button type="button" variant="outline" onClick={() => setShow(false)} className="rounded-xl">Cancel</Button>
              </div>
            </form>
          </FormCard>
        )}
      </AnimatePresence>

      {data.staff.length === 0 && <p className="text-center text-muted-foreground py-8">No teachers or therapists yet.</p>}
      <div className="space-y-3">
        {data.staff.map((s) => (
          <div key={s._id} className="flex items-center gap-3 bg-card rounded-2xl border-2 border-border p-4 shadow-sm">
            <span className="text-3xl">{s.role === 'therapist' ? '👩‍⚕️' : '🧑‍🏫'}</span>
            <div className="flex-1 min-w-0">
              <p className="font-heading font-bold">{s.name} <span className="text-xs text-muted-foreground font-normal capitalize">{s.role}</span></p>
              <p className="text-xs text-muted-foreground truncate">{s.email} · Classes: {classesOf(s._id).join(', ') || '—'}</p>
            </div>
            <button title="Remove" className="p-1.5 text-muted-foreground hover:text-destructive"
              onClick={() => { if (confirm(`Remove ${s.name}? They will be removed from all classes.`)) remove.mutate(s._id); }}>
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('approvals');
  const { data, isLoading, error } = useAdminOverview();

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <span className="text-5xl block mb-2">⚙️</span>
          <h1 className="font-heading font-bold text-3xl">Manage School</h1>
          <p className="text-muted-foreground mt-1">Approve sign-ups, create classes, assign teachers and enroll students</p>
        </div>

        {data && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: 'Classes', value: data.classes.length, emoji: '🏫', color: 'from-game-blue to-primary' },
              { label: 'Children', value: data.children.length, emoji: '👶', color: 'from-game-green to-game-teal' },
              { label: 'Parents', value: data.parents.length, emoji: '👨‍👩‍👧', color: 'from-game-orange to-game-yellow' },
              { label: 'Staff', value: data.staff.length, emoji: '🧑‍🏫', color: 'from-game-purple to-game-pink' },
            ].map((s) => (
              <div key={s.label} className={`bg-gradient-to-br ${s.color} p-4 rounded-2xl text-center shadow-lg`}>
                <span className="text-2xl block">{s.emoji}</span>
                <span className="font-heading font-extrabold text-2xl text-primary-foreground block">{s.value}</span>
                <span className="text-primary-foreground/80 text-xs">{s.label}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 mb-6 bg-muted p-1 rounded-2xl">
          {([
            { key: 'approvals' as Tab, label: `⏳ Approvals${data?.pending.length ? ` (${data.pending.length})` : ''}` },
            { key: 'classes' as Tab, label: '🏫 Classes' },
            { key: 'children' as Tab, label: '👶 Children' },
            { key: 'staff' as Tab, label: '🧑‍🏫 Staff' },
          ]).map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 py-2.5 rounded-xl font-heading font-semibold text-sm transition-all ${
                tab === t.key ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        {isLoading && <p className="text-center text-muted-foreground animate-pulse py-12 font-heading">Loading...</p>}
        {error && <p className="text-center text-destructive py-6">Failed to load school data.</p>}
        {data && tab === 'approvals' && <ApprovalsTab data={data} />}
        {data && tab === 'classes' && <ClassesTab data={data} />}
        {data && tab === 'children' && <ChildrenTab data={data} />}
        {data && tab === 'staff' && <StaffTab data={data} />}
      </div>
    </AppLayout>
  );
}
