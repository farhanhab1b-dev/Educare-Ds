import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ChildProfile, GameScore, ScheduleItem, SpeechAttempt, Role } from '@/lib/store';
import { TZ, type Assignment, type DayTask, type AssignmentStatus, type AssignmentResult, type Level } from '@/lib/activities';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface StaffSummary {
  _id: string;
  name: string;
  role: Role;
}

export interface ClassSummary {
  _id: string;
  name: string;
  description: string;
  staff: StaffSummary[];
  childCount: number;
}

export interface ClassDetail {
  _id: string;
  name: string;
  description: string;
  staff: StaffSummary[];
  children?: ChildProfile[];
}

/** One child's report for one day */
export interface DayReport {
  date: string;
  tasks: DayTask[];
  total: number;
  done: number;
  pending: number;
  gamesPlayed: number;
  avgGamePercent: number | null;
  speechAttempts: number;
  avgSpeechScore: number | null;
}

export interface ChildProgress {
  child: ChildProfile;
  class: { _id: string; name: string; description: string; staff: StaffSummary[] } | null;
  today: DayReport;
  scores: GameScore[];
  speech: SpeechAttempt[];
  schedule: ScheduleItem[];
}

export type Period = 'day' | 'week' | 'month' | 'year';

/** One row of a stats table. `key` is a day, the Monday of a week, 'YYYY-MM' or 'YYYY'. */
export interface StatsRow {
  key: string;
  assigned: number;
  done: number;
  pending: number;
  completion: number | null;
  gamesPlayed: number;
  avgGamePercent: number | null;
  speechAttempts: number;
  avgSpeechScore: number | null;
}

export interface ClassDayRow {
  child: ChildProfile;
  done: number;
  total: number;
  gamesPlayed: number;
  avgGamePercent: number | null;
  speechAttempts: number;
  avgSpeechScore: number | null;
  tasks: Record<string, { status: AssignmentStatus; result: AssignmentResult | null }>;
}

export interface ClassDay {
  date: string;
  tasks: Assignment[];
  rows: ClassDayRow[];
}

export interface ClassStats {
  period: Period;
  key: string;
  rows: StatsRow[];
  students: (StatsRow & { child: ChildProfile })[];
}

export interface AdminAccount {
  _id: string;
  name: string;
  role: Role;
  email?: string;
  username?: string;
  age?: number;
  avatar?: string;
  learningLevel?: string;
  speechDifficulty?: string;
  parentId?: string | null;
  classId?: string | null;
  status?: 'pending' | 'active';
  createdAt?: string;
}

/** A sign-up waiting for the admin; a parent's children come with it. */
export interface PendingSignup extends AdminAccount {
  children: AdminAccount[];
}

export interface AdminOverview {
  classes: { _id: string; name: string; description: string; staffIds: string[] }[];
  staff: AdminAccount[];
  parents: AdminAccount[];
  children: AdminAccount[];
  pending: PendingSignup[];
}

// ─── Classes, assignments, progress ──────────────────────────────────────────

export function useMyClasses() {
  return useQuery<ClassSummary[]>({
    queryKey: ['classes', 'mine'],
    queryFn: async () => (await api.get('/classes/mine')).data,
  });
}

export function useClassDetail(classId?: string) {
  return useQuery<ClassDetail>({
    queryKey: ['classes', classId],
    queryFn: async () => (await api.get(`/classes/${classId}`)).data,
    enabled: !!classId,
  });
}

const tz = { tz: TZ };

export function useClassAssignments(classId?: string) {
  return useQuery<Assignment[]>({
    queryKey: ['progress', 'assignments', classId],
    queryFn: async () => (await api.get('/assignments', { params: { classId } })).data,
    enabled: !!classId,
  });
}

export function useClassDay(classId?: string, date?: string) {
  return useQuery<ClassDay>({
    queryKey: ['progress', 'class', classId, 'day', date],
    queryFn: async () => (await api.get(`/progress/class/${classId}`, { params: { date, ...tz } })).data,
    enabled: !!classId && !!date,
  });
}

export function useClassStats(classId: string | undefined, period: Period, key?: string) {
  return useQuery<ClassStats>({
    queryKey: ['progress', 'class', classId, 'stats', period, key],
    queryFn: async () => (await api.get(`/progress/class/${classId}/stats`, { params: { period, key, ...tz } })).data,
    enabled: !!classId,
    placeholderData: (prev) => (prev?.period === period ? prev : undefined),
  });
}

export function useChildProgress(childId?: string) {
  return useQuery<ChildProgress>({
    queryKey: ['progress', 'child', childId],
    queryFn: async () => (await api.get(`/progress/child/${childId}`, { params: tz })).data,
    enabled: !!childId,
    staleTime: 15_000,
  });
}

export function useChildDay(childId?: string, date?: string) {
  return useQuery<DayReport>({
    queryKey: ['progress', 'child', childId, 'day', date],
    queryFn: async () => (await api.get(`/progress/child/${childId}/day`, { params: { date, ...tz } })).data,
    enabled: !!childId && !!date,
  });
}

export function useChildStats(childId: string | undefined, period: Period) {
  return useQuery<{ period: Period; rows: StatsRow[] }>({
    queryKey: ['progress', 'child', childId, 'stats', period],
    queryFn: async () => (await api.get(`/progress/child/${childId}/stats`, { params: { period, ...tz } })).data,
    enabled: !!childId,
  });
}

export interface NewAssignment {
  classId: string;
  activity: string;
  level?: Level;
  title?: string;
  instructions?: string;
  targetCount?: number;
  repeat: 'once' | 'daily';
  startDate: string;
  endDate?: string | null;
}

export function useCreateAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: NewAssignment) => (await api.post('/assignments', data)).data as Assignment,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress'] }),
  });
}

export function useDeleteAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => api.delete(`/assignments/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['progress'] }),
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useAdminOverview() {
  return useQuery<AdminOverview>({
    queryKey: ['admin', 'overview'],
    queryFn: async () => (await api.get('/admin/overview')).data,
  });
}

// One mutation hook for every admin action; refreshes the overview afterwards.
export function useAdminAction<TVars>(fn: (vars: TVars) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin'] });
      qc.invalidateQueries({ queryKey: ['classes'] });
    },
  });
}

/** Pulls the server's error message out of an axios error. */
export function apiError(err: unknown, fallback = 'Something went wrong'): string {
  const e = err as { response?: { data?: { message?: string } } };
  return e?.response?.data?.message || fallback;
}
