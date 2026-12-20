import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import api from '@/lib/api';
import { apiError } from '@/hooks/useSchool';

type SignupRole = 'teacher' | 'therapist' | 'parent';

const ROLES: { key: SignupRole; label: string; emoji: string }[] = [
  { key: 'parent', label: 'Parent', emoji: '👨‍👩‍👧' },
  { key: 'teacher', label: 'Teacher', emoji: '🧑‍🏫' },
  { key: 'therapist', label: 'Therapist', emoji: '👩‍⚕️' },
];

const AVATARS = ['🧒', '👦', '👧', '🧑', '👶', '🦁', '🐻', '🐼'];

interface KidForm { name: string; age: string; username: string; pin: string; avatar: string }
const emptyKid = (): KidForm => ({ name: '', age: '', username: '', pin: '', avatar: '🧒' });

// Self sign-up for teachers, therapists and parents (with their children).
// Every account waits for the school admin to approve it.
export default function RegisterPage() {
  const [role, setRole] = useState<SignupRole>('parent');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [kids, setKids] = useState<KidForm[]>([emptyKid()]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const setKid = (i: number, patch: Partial<KidForm>) =>
    setKids((ks) => ks.map((k, j) => (j === i ? { ...k, ...patch } : k)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/register', {
        role,
        name,
        email,
        password,
        children: role === 'parent' ? kids.map((k) => ({ ...k, age: Number(k.age) })) : undefined,
      });
      setDone(true);
    } catch (err) {
      setError(apiError(err, 'Sign-up failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-2xl">
            <span className="text-3xl">🌟</span>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">EduCare-DS</span>
          </Link>
          <p className="text-muted-foreground mt-2">Create an account</p>
        </div>

        <div className="bg-card rounded-3xl p-8 shadow-lg border-2 border-border">
          {done ? (
            <div className="text-center py-4">
              <span className="text-6xl block mb-3">⏳</span>
              <h2 className="font-heading font-extrabold text-2xl">Thanks for signing up!</h2>
              <p className="text-muted-foreground mt-2">
                The school admin will check your details and approve your account.
                {role === 'parent' ? ' Your children can log in with their username and PIN once approved.' : ''}
              </p>
              <Link to="/login">
                <Button className="mt-6 rounded-xl font-heading font-bold">Back to log in</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {error}
                </div>
              )}

              <div>
                <Label className="font-heading font-semibold">I am a…</Label>
                <div className="grid grid-cols-3 gap-2 mt-1.5">
                  {ROLES.map((r) => (
                    <button
                      key={r.key} type="button" onClick={() => setRole(r.key)}
                      className={`p-3 rounded-2xl border-2 font-heading font-bold transition-all ${
                        role === r.key ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <span className="text-2xl block">{r.emoji}</span>{r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <Label className="font-heading font-semibold">Full name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 rounded-xl h-11" required />
                </div>
                <div>
                  <Label className="font-heading font-semibold">Email</Label>
                  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 rounded-xl h-11" required />
                </div>
                <div>
                  <Label className="font-heading font-semibold">Password</Label>
                  <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="6+ characters" minLength={6} className="mt-1.5 rounded-xl h-11" required />
                </div>
              </div>

              {role === 'parent' && (
                <div className="space-y-3">
                  <Label className="font-heading font-semibold text-base">Your children</Label>
                  {kids.map((k, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-muted/40 border border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1">
                          {AVATARS.map((a) => (
                            <button key={a} type="button" onClick={() => setKid(i, { avatar: a })}
                              className={`text-xl w-8 h-8 rounded-lg ${k.avatar === a ? 'bg-primary/20 ring-2 ring-primary' : ''}`}>
                              {a}
                            </button>
                          ))}
                        </div>
                        {kids.length > 1 && (
                          <Button type="button" variant="ghost" size="icon" onClick={() => setKids((ks) => ks.filter((_, j) => j !== i))}
                            aria-label="Remove child">
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <Input className="col-span-2 rounded-xl" placeholder="Child's name" value={k.name}
                          onChange={(e) => setKid(i, { name: e.target.value })} required />
                        <Input className="rounded-xl" type="number" min={1} max={18} placeholder="Age" value={k.age}
                          onChange={(e) => setKid(i, { age: e.target.value })} required />
                        <Input className="col-span-2 rounded-xl" placeholder="Login username, e.g. ali.k" value={k.username}
                          onChange={(e) => setKid(i, { username: e.target.value.toLowerCase().replace(/\s/g, '') })}
                          autoCapitalize="none" required />
                        <Input className="rounded-xl" placeholder="4-digit PIN" inputMode="numeric" maxLength={4} value={k.pin}
                          onChange={(e) => setKid(i, { pin: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                          pattern="\d{4}" title="Exactly 4 digits" required />
                      </div>
                    </div>
                  ))}
                  <Button type="button" variant="outline" className="rounded-xl gap-1.5 font-heading" onClick={() => setKids((ks) => [...ks, emptyKid()])}>
                    <Plus className="w-4 h-4" /> Add another child
                  </Button>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl font-heading font-bold text-base">
                {loading ? 'Sending…' : 'Sign up'}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Already have an account? <Link to="/login" className="font-heading font-bold text-primary hover:underline">Log in</Link>
              </p>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
