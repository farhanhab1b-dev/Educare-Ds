import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import api from './api';
import type { ChildProfile, UserAccount, Role } from './store';

export type { ChildProfile, UserAccount, Role } from './store';

interface AuthContextType {
  user: UserAccount | null;
  /**
   * The child whose data the screens show:
   *  - child  -> themselves
   *  - parent -> the selected child
   *  - others -> null
   */
  activeChild: ChildProfile | null;
  setActiveChild: (child: ChildProfile | null) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  childLogin: (username: string, pin: string) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const loginError = (err: unknown) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed';

// Landing page for each role after login.
export function homeFor(role?: Role | null): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'teacher':
    case 'therapist':
      return '/classes';
    case 'parent':
    case 'child':
      return '/home';
    default:
      return '/login';
  }
}

const normaliseChild = (c: ChildProfile): ChildProfile => {
  const id = String(c._id ?? c.id ?? '');
  return { ...c, _id: id, id };
};

const normaliseUser = (u: UserAccount): UserAccount => ({
  ...u,
  id: String(u.id),
  children: (u.children || []).map(normaliseChild),
});

// A logged-in child is their own "active child".
const childSelf = (u: UserAccount): ChildProfile =>
  normaliseChild({
    _id: u.id,
    name: u.name,
    username: u.username,
    age: u.age ?? 0,
    avatar: u.avatar || '🧒',
    classId: u.classId ?? null,
    className: u.className ?? null,
    learningLevel: u.learningLevel ?? 'beginner',
    speechDifficulty: u.speechDifficulty ?? 'mild',
    preferredStyle: u.preferredStyle ?? 'visual',
  });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [activeChild, setActiveChildState] = useState<ChildProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Picks the active child for a freshly loaded user.
  const applyUser = useCallback((u: UserAccount, preferredChildId?: string | null) => {
    setUser(u);
    if (u.role === 'child') {
      setActiveChildState(childSelf(u));
    } else if (u.role === 'parent') {
      const found = preferredChildId ? u.children.find((c) => c._id === preferredChildId) : undefined;
      setActiveChildState(found ?? u.children[0] ?? null);
    } else {
      setActiveChildState(null);
    }
  }, []);

  // On mount: restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('bl_token');
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => applyUser(normaliseUser(res.data), localStorage.getItem('bl_active_child')))
      .catch(() => localStorage.removeItem('bl_token'))
      .finally(() => setIsLoading(false));
  }, [applyUser]);

  const startSession = (token: string, userData: UserAccount) => {
    localStorage.setItem('bl_token', token);
    localStorage.removeItem('bl_active_child');
    applyUser(normaliseUser(userData));
  };

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      startSession(res.data.token, res.data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: loginError(err) };
    }
  };

  const childLogin = async (username: string, pin: string) => {
    try {
      const res = await api.post('/auth/child-login', { username, pin });
      startSession(res.data.token, res.data.user);
      return { ok: true };
    } catch (err) {
      return { ok: false, message: loginError(err) };
    }
  };

  const logout = () => {
    localStorage.removeItem('bl_token');
    localStorage.removeItem('bl_active_child');
    setUser(null);
    setActiveChildState(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      applyUser(normaliseUser(res.data), activeChild?._id);
    } catch (err) {
      console.error('refreshUser error:', err);
    }
  };

  const setActiveChild = (child: ChildProfile | null) => {
    setActiveChildState(child);
    if (child) localStorage.setItem('bl_active_child', child._id);
    else localStorage.removeItem('bl_active_child');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeChild,
        setActiveChild,
        login,
        childLogin,
        logout,
        refreshUser,
        isAuthenticated: !!user,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
