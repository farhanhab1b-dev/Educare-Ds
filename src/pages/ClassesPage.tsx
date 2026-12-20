import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import AppLayout from '@/components/AppLayout';
import { useAuth } from '@/lib/auth-context';
import { useMyClasses } from '@/hooks/useSchool';

// Teacher / therapist: the classes they are assigned to.
export default function ClassesPage() {
  const { user } = useAuth();
  const { data: classes = [], isLoading, error } = useMyClasses();

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-2">{user?.role === 'therapist' ? '👩‍⚕️' : '🧑‍🏫'}</span>
          <h1 className="font-heading font-bold text-3xl">My Classes</h1>
          <p className="text-muted-foreground mt-1">Assign exercises and follow each child's progress</p>
        </div>

        {isLoading && <p className="text-center text-muted-foreground animate-pulse py-12 font-heading">Loading classes...</p>}
        {error && <p className="text-center text-destructive py-6">Could not load your classes.</p>}

        {!isLoading && classes.length === 0 && (
          <div className="text-center py-12 bg-muted/30 rounded-3xl">
            <span className="text-5xl block mb-3">🏫</span>
            <p className="font-heading font-semibold">You are not assigned to any class yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Ask your school admin to add you to a class.</p>
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-5">
          {classes.map((c, i) => (
            <motion.div key={c._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <Link to={`/classes/${c._id}`}
                className="block bg-card rounded-3xl p-6 border-2 border-border shadow-md hover:border-primary/40 hover:shadow-lg transition-all">
                <div className="flex items-center gap-3">
                  <span className="text-4xl">🏫</span>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-heading font-extrabold text-xl truncate">{c.name}</h2>
                    {c.description && <p className="text-sm text-muted-foreground truncate">{c.description}</p>}
                  </div>
                  <span className="text-2xl text-muted-foreground">▶</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-heading font-semibold">
                    👶 {c.childCount} {c.childCount === 1 ? 'child' : 'children'}
                  </span>
                  {c.staff.map((s) => (
                    <span key={s._id} className="px-3 py-1 rounded-full bg-muted font-heading">
                      {s.role === 'therapist' ? '👩‍⚕️' : '🧑‍🏫'} {s.name}
                    </span>
                  ))}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
