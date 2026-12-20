import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import type { ChildProfile } from '@/lib/store';
import AppLayout from '@/components/AppLayout';
import AssignmentList from '@/components/AssignmentList';
import { useChildProgress } from '@/hooks/useSchool';

const kidTiles = [
  { path: '/games', emoji: '🎮', label: 'Play Games', color: 'from-game-green to-game-teal' },
  { path: '/speech', emoji: '🎤', label: 'Speech', color: 'from-game-orange to-game-yellow' },
  { path: '/companion', emoji: '🤖', label: 'Buddy', color: 'from-game-purple to-game-pink' },
  { path: '/schedule', emoji: '📅', label: 'My Day', color: 'from-game-blue to-primary' },
];

// ─── Child home: my class + my exercises ─────────────────────────────────────
function ChildHome() {
  const { user, activeChild } = useAuth();
  const { data, isLoading } = useChildProgress(activeChild?._id);
  const todo = data?.assignments.filter((a) => a.status !== 'completed').length ?? 0;

  return (
    <div className="max-w-3xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <motion.span
          animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 3 }}
          className="text-6xl inline-block"
        >
          {user?.avatar || '👋'}
        </motion.span>
        <h1 className="font-heading font-extrabold text-3xl md:text-4xl mt-3">Hi {user?.name}! 🌟</h1>
        {data?.class ? (
          <p className="text-muted-foreground text-lg mt-2">
            My class: <span className="font-heading font-bold text-primary">{data.class.name}</span>
            {data.class.staff.length > 0 && <> · with {data.class.staff.map((s) => s.name).join(', ')}</>}
          </p>
        ) : (
          !isLoading && <p className="text-muted-foreground text-lg mt-2">You are not in a class yet.</p>
        )}
      </motion.div>

      <section className="bg-card rounded-3xl p-6 shadow-md border-2 border-border mb-8">
        <h2 className="font-heading font-bold text-2xl mb-4">
          📝 My Exercises {todo > 0 && <span className="text-primary">({todo} to do)</span>}
        </h2>
        {isLoading ? (
          <p className="text-center text-muted-foreground animate-pulse py-6 font-heading">Loading...</p>
        ) : (
          <AssignmentList assignments={data?.assignments ?? []} variant="kid" />
        )}
      </section>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kidTiles.map((t, i) => (
          <motion.div key={t.path} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <Link to={t.path}>
              <motion.div whileHover={{ scale: 1.05, y: -4 }} whileTap={{ scale: 0.95 }}
                className={`bg-gradient-to-br ${t.color} p-6 rounded-3xl text-center shadow-lg`}>
                <span className="text-5xl block mb-2">{t.emoji}</span>
                <h3 className="font-heading font-bold text-primary-foreground">{t.label}</h3>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ─── Parent home: one card per child ─────────────────────────────────────────
function ChildCard({ child }: { child: ChildProfile }) {
  const { setActiveChild } = useAuth();
  const navigate = useNavigate();
  const { data } = useChildProgress(child._id);
  const total = data?.assignments.length ?? 0;
  const done = data?.assignments.filter((a) => a.status === 'completed').length ?? 0;

  return (
    <motion.div whileHover={{ y: -3 }} className="bg-card rounded-3xl p-6 shadow-md border-2 border-border">
      <div className="flex items-center gap-4">
        <span className="text-5xl">{child.avatar || '🧒'}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-extrabold text-xl">{child.name}</h3>
          <p className="text-sm text-muted-foreground">
            Age {child.age} · {child.className ? `Class: ${child.className}` : 'Not in a class yet'}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3 mt-5">
        {[
          { label: 'Exercises done', value: data ? `${done}/${total}` : '…', emoji: '📝' },
          { label: 'Games played', value: data ? data.scores.length : '…', emoji: '🎮' },
          { label: 'Words practiced', value: data ? data.speech.length : '…', emoji: '🎤' },
        ].map((s) => (
          <div key={s.label} className="text-center p-3 bg-muted/50 rounded-2xl">
            <span className="text-xl block">{s.emoji}</span>
            <span className="font-heading font-bold text-xl block">{s.value}</span>
            <span className="text-xs text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
      <button
        onClick={() => { setActiveChild(child); navigate('/dashboard'); }}
        className="mt-5 w-full py-3 rounded-xl bg-primary text-primary-foreground font-heading font-bold hover:bg-primary/90"
      >
        View full report 📊
      </button>
    </motion.div>
  );
}

function ParentHome() {
  const { user } = useAuth();
  const kids = user?.children ?? [];
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <span className="text-5xl block mb-2">👨‍👩‍👧</span>
        <h1 className="font-heading font-extrabold text-3xl md:text-4xl">Welcome, {user?.name}!</h1>
        <p className="text-muted-foreground text-lg mt-2">Here's how your children are doing.</p>
      </div>
      {kids.length === 0 ? (
        <div className="p-8 bg-accent/30 rounded-3xl text-center border-2 border-accent/50">
          <span className="text-4xl block mb-2">👶</span>
          <h3 className="font-heading font-bold text-lg">No children linked to your account yet</h3>
          <p className="text-muted-foreground text-sm mt-1">Please ask your school admin to add your child.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {kids.map((c) => <ChildCard key={c._id} child={c} />)}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  return <AppLayout>{user?.role === 'child' ? <ChildHome /> : <ParentHome />}</AppLayout>;
}
