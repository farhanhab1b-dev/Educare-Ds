import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'framer-motion';

const avatars = ['🧒', '👧', '👦', '🧒🏽', '👧🏻', '👦🏾', '🧒🏼', '👧🏿'];

export default function ChildProfileSetup() {
  const [name, setName] = useState('');
  const [age, setAge] = useState(5);
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [speech, setSpeech] = useState<'mild' | 'moderate' | 'severe'>('moderate');
  const [style, setStyle] = useState<'visual' | 'auditory' | 'mixed'>('visual');
  const [avatar, setAvatar] = useState('🧒');
  const { addChild } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await addChild({
      name,
      age,
      learningLevel: level,
      speechDifficulty: speech,
      preferredStyle: style,
      avatar,
    });
    if (result) {
      navigate('/home');
    } else {
      alert('Failed to save profile. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-3">👶</span>
          <h1 className="font-heading font-bold text-3xl">Set Up Child Profile</h1>
          <p className="text-muted-foreground mt-2">Tell us about your child so we can personalize their experience</p>
        </div>

        <div className="bg-card rounded-3xl p-8 shadow-lg border-2 border-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="font-heading font-semibold">Child's Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Child's name" className="mt-1.5 rounded-xl h-12" required />
            </div>

            <div>
              <Label className="font-heading font-semibold">Choose an Avatar</Label>
              <div className="flex gap-2 mt-2 flex-wrap">
                {avatars.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAvatar(a)}
                    className={`text-3xl p-2 rounded-xl transition-all ${avatar === a ? 'bg-primary/20 ring-2 ring-primary scale-110' : 'hover:bg-muted'}`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="font-heading font-semibold">Age: {age} years</Label>
              <input
                type="range" min={3} max={12} value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full mt-2 accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>3</span><span>12</span>
              </div>
            </div>

            <div>
              <Label className="font-heading font-semibold">Learning Level</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {(['beginner', 'intermediate', 'advanced'] as const).map((l) => (
                  <button key={l} type="button" onClick={() => setLevel(l)}
                    className={`p-3 rounded-xl border-2 font-heading font-semibold text-sm capitalize transition-all ${level === l ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/30'}`}>
                    {l === 'beginner' ? '🌱' : l === 'intermediate' ? '🌿' : '🌳'} {l}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="font-heading font-semibold">Speech Difficulty</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {(['mild', 'moderate', 'severe'] as const).map((s) => (
                  <button key={s} type="button" onClick={() => setSpeech(s)}
                    className={`p-3 rounded-xl border-2 font-heading font-semibold text-sm capitalize transition-all ${speech === s ? 'border-secondary bg-secondary/10' : 'border-border hover:border-secondary/30'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label className="font-heading font-semibold">Preferred Learning Style</Label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {([
                  { value: 'visual' as const, emoji: '👁️', label: 'Visual' },
                  { value: 'auditory' as const, emoji: '👂', label: 'Auditory' },
                  { value: 'mixed' as const, emoji: '🔀', label: 'Mixed' },
                ]).map((s) => (
                  <button key={s.value} type="button" onClick={() => setStyle(s.value)}
                    className={`p-3 rounded-xl border-2 font-heading font-semibold text-sm transition-all ${style === s.value ? 'border-game-blue bg-game-blue/10' : 'border-border hover:border-game-blue/30'}`}>
                    {s.emoji} {s.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full h-12 rounded-xl font-heading font-bold text-base bg-primary text-primary-foreground">
              Save & Start Learning 🎉
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
