import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { ChildProfile, GameScore, ScheduleItem, SpeechAttempt, Role } from '@/lib/store';
import type { Assignment, AssignmentWithStatus, AssignmentStatus, AssignmentResult, Level } from '@/lib/activities';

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

export interface ChildProgress {
  child: ChildProfile;
  class: { _id: string; name: string; description: string; staff: StaffSummary[] } | null;
  assignments: AssignmentWithStatus[];
  scores: GameScore[];
  speech: SpeechAttempt[];
  schedule: ScheduleItem[];
}

export interface ClassProgressRow {
  child: ChildProfile;
  completed: number;
  gamesPlayed: number;
  avgGamePercent: number | null;
  avgSpeechScore: number | null;
  assignments: Record<string, { status: AssignmentStatus; result: AssignmentResult | null }>;
}

export interface ClassProgress {
  assignments: Assignment[];
  rows: ClassProgressRow[];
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
}

export interface AdminOverview {
  classes: { _id: string; name: string; description: string; staffIds: string[] }[];
  staff: AdminAccount[];
  parents: AdminAccount[];
  children: AdminAccount[];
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

export function useClassProgress(classId?: string) {
  return useQuery<ClassProgress>({
    queryKey: ['progress', 'class', classId],
    queryFn: async () => (await api.get(`/progress/class/${classId}`)).data,
    enabled: !!classId,
  });
}

export function useChildProgress(childId?: string) {
  return useQuery<ChildProgress>({
    queryKey: ['progress', 'child', childId],
    queryFn: async () => (await api.get(`/progress/child/${childId}`)).data,
    enabled: !!childId,
    staleTime: 15_000,
  });
}

export interface NewAssignment {
  classId: string;
  activity: string;
  level?: Level;
  title?: string;
  instructions?: string;
  targetCount?: number;
  dueDate?: string | null;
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
