// Types only — data is now persisted in MongoDB via the API.
// These interfaces are kept for backward compatibility with existing components.

export interface ChildProfile {
  _id: string;
  id?: string;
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

export interface GameScore {
  _id?: string;
  userId?: string;
  childId: string;
  gameType: string;
  score: number;
  maxScore: number;
  date: string;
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
}
