import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import type { UserAccount } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const roles: { value: UserAccount['role']; label: string; emoji: string; desc: string }[] = [
  { value: 'parent', label: 'Parent', emoji: '👨‍👩‍👧', desc: "Manage your child's learning" },
  { value: 'therapist', label: 'Therapist', emoji: '👩‍⚕️', desc: 'Monitor and guide therapy' },
  { value: 'admin', label: 'Admin', emoji: '⚙️', desc: 'System administration' },
];

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserAccount['role']>('parent');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const result = await register(name, email, password, role);
    setLoading(false);
    if (result.ok) {
      navigate('/profile/setup');
    } else {
      setError(result.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-heading font-bold text-2xl">
            <span className="text-3xl">🌟</span>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">EduCare-DS</span>
          </Link>
          <p className="text-muted-foreground mt-2">Create your account to get started 🌈</p>
        </div>

        <div className="bg-card rounded-3xl p-8 shadow-lg border-2 border-border">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-xl mb-4 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </motion.div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="font-heading font-semibold">Your Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="mt-1.5 rounded-xl h-12" required />
            </div>
            <div>
              <Label className="font-heading font-semibold">Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5 rounded-xl h-12" required />
            </div>
            <div>
              <Label className="font-heading font-semibold">Password</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 6 characters" className="mt-1.5 rounded-xl h-12" required />
            </div>
            <div>
              <Label className="font-heading font-semibold mb-2 block">I am a...</Label>
              <div className="grid grid-cols-3 gap-2">
                {roles.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`p-3 rounded-xl border-2 text-center transition-all ${
                      role === r.value
                        ? 'border-primary bg-primary/10 shadow-sm'
                        : 'border-border hover:border-primary/30'
                    }`}
                  >
                    <span className="text-2xl block">{r.emoji}</span>
                    <span className="text-xs font-heading font-semibold block mt-1">{r.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl font-heading font-bold text-base bg-primary text-primary-foreground"
            >
              {loading ? '🌀 Creating account...' : 'Create Account ✨'}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Log in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
