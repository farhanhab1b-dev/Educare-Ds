import { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Trash2, ChevronDown, ChevronUp, Users, Baby, BarChart2, Mic, AlertCircle } from 'lucide-react';
import { useChildScoresAdmin } from '@/hooks/useGameScores';
import { useChildSpeechAdmin } from '@/hooks/useSpeechAttempts';

interface ParentUser {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  children: Array<{
    _id: string;
    name: string;
    age: number;
    learningLevel: string;
    speechDifficulty: string;
    avatar: string;
  }>;
}

function ChildDetail({ childId, userId }: { childId: string; userId: string }) {
  const { data: scores = [] } = useChildScoresAdmin(childId);
  const { data: speech = [] } = useChildSpeechAdmin(childId);
  const avgScore = scores.length
    ? Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length)
    : 0;
  const avgSpeech = speech.length
    ? Math.round(speech.reduce((a, s) => a + s.score, 0) / speech.length)
    : 0;

  const gameBreakdown: Record<string, number> = {};
  scores.forEach((s) => {
    gameBreakdown[s.gameType] = (gameBreakdown[s.gameType] || 0) + 1;
  });

  return (
    <div className="mt-3 p-4 bg-muted/40 rounded-xl space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <div className="text-center p-3 bg-card rounded-xl border border-border">
          <span className="text-2xl block">🎮</span>
          <span className="font-heading font-bold text-lg block">{scores.length}</span>
          <span className="text-xs text-muted-foreground">Games played</span>
        </div>
        <div className="text-center p-3 bg-card rounded-xl border border-border">
          <span className="text-2xl block">🎯</span>
          <span className="font-heading font-bold text-lg block">{avgScore}%</span>
          <span className="text-xs text-muted-foreground">Avg game score</span>
        </div>
        <div className="text-center p-3 bg-card rounded-xl border border-border">
          <span className="text-2xl block">🎤</span>
          <span className="font-heading font-bold text-lg block">{avgSpeech}%</span>
          <span className="text-xs text-muted-foreground">Avg speech score</span>
        </div>
      </div>
      {Object.keys(gameBreakdown).length > 0 && (
        <div>
          <p className="text-xs font-heading font-semibold text-muted-foreground mb-2">Games breakdown:</p>
          <div className="flex flex-wrap gap-2">
            {Object.entries(gameBreakdown).map(([type, count]) => (
              <span key={type} className="px-2 py-1 bg-primary/10 text-primary text-xs rounded-lg font-heading font-semibold capitalize">
                {type.replace('-', ' ')} × {count}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [expandedChild, setExpandedChild] = useState<string | null>(null);

  const { data: parentUsers = [], isLoading, error } = useQuery<ParentUser[]>({
    queryKey: ['admin-all-users'],
    queryFn: async () => {
      const res = await api.get('/children/all');
      return res.data;
    },
  });

  const deleteChild = useMutation({
    mutationFn: async ({ userId, childId }: { userId: string; childId: string }) => {
      // We call as admin — use a dedicated endpoint or the standard one
      await api.delete(`/children/${childId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-all-users'] });
    },
  });

  const totalChildren = parentUsers.reduce((a, u) => a + u.children.length, 0);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <span className="text-5xl block mb-2">{user?.role === 'admin' ? '⚙️' : '👩‍⚕️'}</span>
          <h1 className="font-heading font-bold text-3xl">
            {user?.role === 'admin' ? 'Admin Panel' : 'Therapist View'}
          </h1>
          <p className="text-muted-foreground mt-1">
            Monitor all registered children and their progress
          </p>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total Parents', value: parentUsers.length, emoji: '👨‍👩‍👧', color: 'from-game-blue to-primary' },
            { label: 'Total Children', value: totalChildren, emoji: '👶', color: 'from-game-green to-game-teal' },
            { label: 'Active Accounts', value: parentUsers.length, emoji: '✅', color: 'from-game-purple to-game-pink' },
          ].map((stat) => (
            <div key={stat.label} className={`bg-gradient-to-br ${stat.color} p-5 rounded-2xl text-center shadow-lg`}>
              <span className="text-3xl block">{stat.emoji}</span>
              <span className="font-heading font-extrabold text-2xl text-primary-foreground block mt-1">{stat.value}</span>
              <span className="text-primary-foreground/80 text-xs">{stat.label}</span>
            </div>
          ))}
        </div>

        {isLoading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground animate-pulse font-heading">Loading users...</p>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 p-4 bg-destructive/10 text-destructive rounded-xl mb-4">
            <AlertCircle className="w-5 h-5" />
            <p>Failed to load users. Ensure you are logged in as admin/therapist.</p>
          </div>
        )}

        {/* Parent user list */}
        <div className="space-y-4">
          {parentUsers.map((parentUser) => (
            <motion.div
              key={parentUser._id}
              layout
              className="bg-card rounded-2xl border-2 border-border shadow-md overflow-hidden"
            >
              {/* User header */}
              <button
                onClick={() => setExpandedUser(expandedUser === parentUser._id ? null : parentUser._id)}
                className="w-full flex items-center gap-4 p-5 text-left hover:bg-muted/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground font-heading font-bold text-lg shrink-0">
                  {parentUser.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-heading font-bold truncate">{parentUser.name}</p>
                  <p className="text-sm text-muted-foreground truncate">{parentUser.email}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Baby className="w-4 h-4" /> {parentUser.children.length}
                  </span>
                  {expandedUser === parentUser._id ? (
                    <ChevronUp className="w-5 h-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
              </button>

              {/* Children list */}
              <AnimatePresence>
                {expandedUser === parentUser._id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-border"
                  >
                    <div className="p-4 space-y-3">
                      {parentUser.children.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-4">No children added yet</p>
                      ) : (
                        parentUser.children.map((child) => (
                          <div key={child._id} className="bg-muted/30 rounded-xl overflow-hidden">
                            <div className="flex items-center gap-3 p-3">
                              <span className="text-2xl">{child.avatar || '🧒'}</span>
                              <div className="flex-1">
                                <p className="font-heading font-semibold">{child.name}</p>
                                <p className="text-xs text-muted-foreground capitalize">
                                  Age {child.age} · {child.learningLevel} · Speech: {child.speechDifficulty}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => setExpandedChild(expandedChild === child._id ? null : child._id)}
                                  className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                  title="View progress"
                                >
                                  <BarChart2 className="w-4 h-4" />
                                </button>
                                {user?.role === 'admin' && (
                                  <button
                                    onClick={() => {
                                      if (confirm(`Remove ${child.name}?`)) {
                                        deleteChild.mutate({ userId: parentUser._id, childId: child._id });
                                      }
                                    }}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
                                    title="Remove child"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <AnimatePresence>
                              {expandedChild === child._id && (
                                <motion.div
                                  initial={{ height: 0 }}
                                  animate={{ height: 'auto' }}
                                  exit={{ height: 0 }}
                                  className="overflow-hidden px-3 pb-3"
                                >
                                  <ChildDetail childId={child._id} userId={parentUser._id} />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}

          {!isLoading && parentUsers.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-heading">No parent accounts registered yet</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
