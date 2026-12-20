import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { AlertCircle, Delete } from 'lucide-react';

type Tab = 'kid' | 'adult';

function ErrorBox({ message }: { message: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl mb-4 text-sm"
    >
      <AlertCircle className="w-4 h-4 shrink-0" />
      {message}
    </motion.div>
  );
}

// Grown-ups: admin, teacher, therapist, parent
function AdultLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    // On success the router redirects to the right home page for the role.
    if (!result.ok) setError(result.message || 'Login failed');
  };

  return (
    <>
      {error && <ErrorBox message={error} />}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label className="font-heading font-semibold">Email</Label>
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com" className="mt-1.5 rounded-xl h-12 text-base" required />
        </div>
        <div>
          <Label className="font-heading font-semibold">Password</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••" className="mt-1.5 rounded-xl h-12 text-base" required />
        </div>
        <Button type="submit" disabled={loading}
          className="w-full h-12 rounded-xl font-heading font-bold text-base bg-primary text-primary-foreground">
          {loading ? '🌀 Logging in...' : 'Log In 🚀'}
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground mt-6">
        New teacher, therapist or parent?{' '}
        <Link to="/register" className="font-heading font-bold text-primary hover:underline">Sign up</Link>
        <span className="block text-xs mt-1">The school admin approves every new account.</span>
      </p>
    </>
  );
}

// Children: username + 4-digit PIN on a big keypad
function KidLogin() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { childLogin } = useAuth();

  const submit = async (fullPin: string) => {
    if (!username.trim()) {
      setError('Type your name first!');
      setPin('');
      return;
    }
    setError('');
    setLoading(true);
    const result = await childLogin(username.trim(), fullPin);
    setLoading(false);
    if (!result.ok) {
      setError(result.message || 'Wrong name or PIN. Try again!');
      setPin('');
    }
  };

  const press = (digit: string) => {
    if (loading || pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) submit(next);
  };

  return (
    <>
      {error && <ErrorBox message={error} />}
      <div className="space-y-5">
        <div>
          <Label className="font-heading font-semibold text-lg">👋 My name</Label>
          <Input value={username} onChange={(e) => setUsername(e.target.value)}
            placeholder="your username" autoCapitalize="none" autoCorrect="off"
            className="mt-1.5 rounded-2xl h-14 text-xl text-center font-heading" />
        </div>

        <div>
          <Label className="font-heading font-semibold text-lg block text-center">🔑 My secret number</Label>
          <div className="flex justify-center gap-3 my-3" aria-label={`${pin.length} of 4 digits entered`}>
            {[0, 1, 2, 3].map((i) => (
              <motion.div key={i} animate={{ scale: i < pin.length ? 1.15 : 1 }}
                className={`w-5 h-5 rounded-full border-2 border-primary ${i < pin.length ? 'bg-primary' : 'bg-transparent'}`} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <motion.button key={d} type="button" whileTap={{ scale: 0.9 }} onClick={() => press(d)} disabled={loading}
                className="h-16 rounded-2xl bg-primary/10 hover:bg-primary/20 font-heading font-extrabold text-3xl text-primary">
                {d}
              </motion.button>
            ))}
            <div />
            <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => press('0')} disabled={loading}
              className="h-16 rounded-2xl bg-primary/10 hover:bg-primary/20 font-heading font-extrabold text-3xl text-primary">
              0
            </motion.button>
            <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => setPin((p) => p.slice(0, -1))}
              disabled={loading} aria-label="Delete"
              className="h-16 rounded-2xl bg-muted hover:bg-muted/70 flex items-center justify-center text-muted-foreground">
              <Delete className="w-7 h-7" />
            </motion.button>
          </div>
          {loading && <p className="text-center mt-3 font-heading text-muted-foreground animate-pulse">Checking... 🌀</p>}
        </div>
      </div>
    </>
  );
}

export default function LoginPage() {
  const [tab, setTab] = useState<Tab>('kid');

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-2xl">
            <span className="text-3xl">🌟</span>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">EduCare-DS</span>
          </Link>
          <p className="text-muted-foreground mt-2">Welcome back! Let's keep learning 🎉</p>
        </div>

        <div className="flex gap-2 mb-4 bg-muted p-1 rounded-2xl">
          {([
            { key: 'kid' as Tab, label: '🎒 I am a kid' },
            { key: 'adult' as Tab, label: '🧑 Grown-ups' },
          ]).map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 py-3 rounded-xl font-heading font-bold transition-all ${
                tab === t.key ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="bg-card rounded-3xl p-8 shadow-lg border-2 border-border">
          {tab === 'kid' ? <KidLogin /> : <AdultLogin />}
        </div>
      </motion.div>
    </div>
  );
}
