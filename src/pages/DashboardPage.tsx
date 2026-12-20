import AppLayout from '@/components/AppLayout';
import ChildReport from '@/components/ChildReport';
import { useAuth } from '@/lib/auth-context';

// Parent reports: the selected child's class exercises, results and activity.
export default function DashboardPage() {
  const { user, activeChild, setActiveChild } = useAuth();
  const kids = user?.children ?? [];

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        {kids.length > 1 && (
          <div className="flex flex-wrap justify-center gap-2 mb-6 print:hidden">
            {kids.map((c) => (
              <button
                key={c._id}
                onClick={() => setActiveChild(c)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 font-heading font-semibold transition-all ${
                  activeChild?._id === c._id ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/40'
                }`}
              >
                <span className="text-xl">{c.avatar}</span> {c.name}
              </button>
            ))}
          </div>
        )}

        {activeChild ? (
          <ChildReport key={activeChild._id} childId={activeChild._id} />
        ) : (
          <div className="text-center py-16 text-muted-foreground">
            <span className="text-5xl block mb-3">👶</span>
            <p className="font-heading">No children are linked to your account yet. Please ask your school admin.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
