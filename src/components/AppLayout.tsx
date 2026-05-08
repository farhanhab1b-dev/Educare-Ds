import { ReactNode, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, Gamepad2, Mic, Bot, CalendarDays, BarChart3,
  LogOut, Menu, X, ShieldCheck, Users
} from 'lucide-react';

const parentNavItems = [
  { path: '/games', label: 'Games', icon: Gamepad2, color: 'text-game-green' },
  { path: '/speech', label: 'Speech', icon: Mic, color: 'text-game-orange' },
  { path: '/companion', label: 'Buddy', icon: Bot, color: 'text-game-purple' },
  { path: '/schedule', label: 'Schedule', icon: CalendarDays, color: 'text-game-blue' },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3, color: 'text-game-pink' },
];

const adminExtraItem = { path: '/admin', label: 'Manage', icon: Users, color: 'text-game-teal' };

const roleBadge: Record<string, { label: string; color: string; icon: string }> = {
  parent: { label: 'Parent', color: 'bg-game-blue/20 text-game-blue', icon: '👨‍👩‍👧' },
  therapist: { label: 'Therapist', color: 'bg-game-green/20 text-game-green', icon: '👩‍⚕️' },
  admin: { label: 'Admin', color: 'bg-game-purple/20 text-game-purple', icon: '⚙️' },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, activeChild, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isPrivileged = user?.role === 'therapist' || user?.role === 'admin';
  const navItems = isPrivileged ? [...parentNavItems, adminExtraItem] : parentNavItems;
  const badge = user ? roleBadge[user.role] : null;

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b-2 border-primary/10 shadow-sm">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/home" className="flex items-center gap-2 font-heading font-bold text-xl">
            <span className="text-3xl">🌟</span>
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              EduCare-DS
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl font-heading font-semibold text-sm transition-all ${
                    active
                      ? 'bg-primary/10 text-primary shadow-sm'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  <item.icon className={`w-4 h-4 ${active ? '' : item.color}`} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {/* Role badge */}
            {badge && (
              <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-heading font-semibold ${badge.color}`}>
                <span>{badge.icon}</span>
                {badge.label}
              </div>
            )}
            {/* Active child chip */}
            {activeChild && (
              <div className="hidden sm:flex items-center gap-2 bg-accent/30 px-3 py-1.5 rounded-xl">
                <span className="text-lg">{activeChild.avatar || '🧒'}</span>
                <span className="font-heading font-semibold text-sm">{activeChild.name}</span>
              </div>
            )}
            <button
              onClick={logout}
              className="p-2 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden border-t border-border overflow-hidden bg-card"
            >
              <nav className="flex flex-col p-3 gap-1">
                {badge && (
                  <div className={`flex items-center gap-2 px-4 py-2 rounded-xl mb-1 ${badge.color}`}>
                    <span>{badge.icon}</span>
                    <span className="font-heading font-semibold text-sm">{badge.label}: {user?.name}</span>
                  </div>
                )}
                {navItems.map((item) => {
                  const active = location.pathname.startsWith(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl font-heading font-semibold ${
                        active ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                      }`}
                    >
                      <item.icon className={`w-5 h-5 ${item.color}`} />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="container mx-auto px-4 py-6">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
