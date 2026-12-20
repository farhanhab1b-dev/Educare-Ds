// Shared data types — data is persisted in MongoDB via the API.

export type Role = 'admin' | 'teacher' | 'therapist' | 'parent' | 'child';
export const STAFF_ROLES: Role[] = ['teacher', 'therapist'];
export const isStaffRole = (role?: Role | null) => !!role && STAFF_ROLES.includes(role);

// A child account (role 'child'), as seen by the child, their parent and staff.
export interface ChildProfile {
  _id: string;
  id?: string;
  name: string;
  username?: string;
  age: number;
  learningLevel: 'beginner' | 'intermediate' | 'advanced';
  speechDifficulty: 'mild' | 'moderate' | 'severe';
  preferredStyle: 'visual' | 'auditory' | 'mixed';
  avatar: string;
  parentId?: string | null;
  classId?: string | null;
  className?: string | null;
}

export interface UserAccount {
  id: string;
  name: string;
  email?: string;
  username?: string;
  role: Role;
  /** Parents: their children. Empty for every other role. */
  children: ChildProfile[];
  /** Children: their own profile fields. */
  age?: number;
  avatar?: string;
  learningLevel?: ChildProfile['learningLevel'];
  speechDifficulty?: ChildProfile['speechDifficulty'];
  preferredStyle?: ChildProfile['preferredStyle'];
  classId?: string | null;
  className?: string | null;
}

export interface GameScore {
  _id?: string;
  userId?: string;
  childId: string;
  gameType: string;
  score: number;
  maxScore: number;
  date: string;
  assignmentId?: string | null;
}

export interface ScheduleItem {
  _id?: string;
  id?: string;
  userId?: string;
  childId: string;
  title: string;
  icon: string;
  time: string;
  completed: boolean;
  order?: number;
}

export interface SpeechAttempt {
  _id?: string;
  userId?: string;
  childId: string;
  word: string;
  score: number;
  date: string;
  assignmentId?: string | null;
}
