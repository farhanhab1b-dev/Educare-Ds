import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from './api';

export interface ChildProfile {
  _id: string;
  id?: string; // alias for _id used in some places
  name: string;
  age: number;
  learningLevel: 'beginner' | 'intermediate' | 'advanced';
  speechDifficulty: 'mild' | 'moderate' | 'severe';
  preferredStyle: 'visual' | 'auditory' | 'mixed';
  avatar: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'parent' | 'therapist' | 'admin';
  children: ChildProfile[];
}

interface AuthContextType {
  user: UserAccount | null;
  activeChild: ChildProfile | null;
  setActiveChild: (child: ChildProfile | null) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
    role: UserAccount['role']
  ) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  addChild: (child: Omit<ChildProfile, '_id' | 'id'>) => Promise<ChildProfile | null>;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [activeChild, setActiveChild] = useState<ChildProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Normalise child to always have both _id and id
  const normaliseChild = (c: ChildProfile): ChildProfile => ({
    ...c,
    id: c._id?.toString() ?? c.id ?? '',
    _id: c._id?.toString() ?? c.id ?? '',
  });

  const normaliseUser = (u: UserAccount): UserAccount => ({
    ...u,
    children: (u.children || []).map(normaliseChild),
  });

  // On mount: restore session from localStorage
  useEffect(() => {
    const token = localStorage.getItem('bl_token');
    if (!token) {
      setIsLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        const u = normaliseUser(res.data);
        setUser(u);
        // Restore active child
        const savedChildId = localStorage.getItem('bl_active_child');
        if (savedChildId) {
          const found = u.children.find((c) => c._id === savedChildId);
          if (found) setActiveChild(found);
        } else if (u.children.length > 0) {
          setActiveChild(u.children[0]);
        }
      })
      .catch(() => {
        localStorage.removeItem('bl_token');
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const { token, user: userData } = res.data;
      localStorage.setItem('bl_token', token);
      const u = normaliseUser(userData);
      setUser(u);
      if (u.children.length > 0) setActiveChild(u.children[0]);
      return { ok: true };
    } catch (err: any) {
      return { ok: false, message: err.response?.data?.message || 'Login failed' };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: UserAccount['role']
  ) => {
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      const { token, user: userData } = res.data;
      localStorage.setItem('bl_token', token);
      const u = normaliseUser(userData);
      setUser(u);
      return { ok: true };
    } catch (err: any) {
      return { ok: false, message: err.response?.data?.message || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('bl_token');
    localStorage.removeItem('bl_active_child');
    setUser(null);
    setActiveChild(null);
  };

  const addChild = async (childData: Omit<ChildProfile, '_id' | 'id'>) => {
    try {
      const res = await api.post('/children', childData);
      const newChild = normaliseChild(res.data);
      setUser((prev) =>
        prev ? { ...prev, children: [...prev.children, newChild] } : prev
      );
      if (!activeChild) setActiveChild(newChild);
      return newChild;
    } catch (err) {
      console.error('addChild error:', err);
      return null;
    }
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      const u = normaliseUser(res.data);
      setUser(u);
      // Sync active child
      if (activeChild) {
        const found = u.children.find((c) => c._id === activeChild._id);
        if (found) setActiveChild(found);
      }
    } catch (err) {
      console.error('refreshUser error:', err);
    }
  };

  const handleSetActiveChild = (child: ChildProfile | null) => {
    setActiveChild(child);
    if (child) localStorage.setItem('bl_active_child', child._id);
    else localStorage.removeItem('bl_active_child');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeChild,
        setActiveChild: handleSetActiveChild,
        login,
        register,
        logout,
        addChild,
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
