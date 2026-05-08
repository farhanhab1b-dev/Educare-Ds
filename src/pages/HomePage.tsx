import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import AppLayout from '@/components/AppLayout';

const quickActions = [
  { path: '/games', emoji: '🎮', label: 'Play Games', color: 'from-game-green to-game-teal', desc: 'Colors, shapes & memory' },
  { path: '/speech', emoji: '🎤', label: 'Speech Practice', color: 'from-game-orange to-game-yellow', desc: 'Practice pronunciation' },
  { path: '/companion', emoji: '🤖', label: 'Talk to Buddy', color: 'from-game-purple to-game-pink', desc: 'Your AI friend' },
  { path: '/schedule', emoji: '📅', label: 'My Schedule', color: 'from-game-blue to-primary', desc: 'Daily routines' },
];

export default function HomePage() {
  const { user, activeChild } = useAuth();

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto">
        {/* Greeting */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <motion.span
            animate={{ rotate: [0, 14, -8, 14, -4, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2.5, repeatDelay: 3 }}
            className="text-5xl inline-block"
          >
            👋
          </motion.span>
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl mt-4">
            Hi {activeChild?.name || user?.name || 'there'}! 🌟
          </h1>
          <p className="text-muted-foreground text-lg mt-2">What would you like to do today?</p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <motion.div
              key={action.path}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={action.path}>
                <motion.div
                  whileHover={{ scale: 1.05, y: -4 }}
                  whileTap={{ scale: 0.95 }}
                  className={`bg-gradient-to-br ${action.color} p-6 rounded-3xl text-center cursor-pointer shadow-lg`}
                >
                  <span className="text-5xl block mb-3">{action.emoji}</span>
                  <h3 className="font-heading font-bold text-primary-foreground">{action.label}</h3>
                  <p className="text-primary-foreground/80 text-xs mt-1">{action.desc}</p>
                </motion.div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* No child profile prompt */}
        {user && user.children.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-6 bg-accent/30 rounded-3xl text-center border-2 border-accent/50"
          >
            <span className="text-4xl block mb-2">👶</span>
            <h3 className="font-heading font-bold text-lg">Set up a child profile first!</h3>
            <p className="text-muted-foreground text-sm mt-1">Personalize the learning experience for your child</p>
            <Link to="/profile/setup">
              <motion.button
                whileHover={{ scale: 1.05 }}
                className="mt-4 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-heading font-bold"
              >
                Add Child Profile ✨
              </motion.button>
            </Link>
          </motion.div>
        )}

        {/* Today's progress */}
        {activeChild && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-8 bg-card rounded-3xl p-6 shadow-md border-2 border-border"
          >
            <h2 className="font-heading font-bold text-xl mb-4">Today's Progress 📈</h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Games Played', value: '3', emoji: '🎮' },
                { label: 'Words Practiced', value: '8', emoji: '🎤' },
                { label: 'Tasks Done', value: '5/7', emoji: '✅' },
              ].map((stat) => (
                <div key={stat.label} className="text-center p-4 bg-muted/50 rounded-2xl">
                  <span className="text-2xl block">{stat.emoji}</span>
                  <span className="font-heading font-bold text-2xl block mt-1">{stat.value}</span>
                  <span className="text-xs text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
