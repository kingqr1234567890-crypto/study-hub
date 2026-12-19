export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // yyyy-mm-dd
  priority: Priority;
  status: TaskStatus;
  createdAt: string; // ISO
  completedAt?: string; // ISO
}

export interface Session {
  id: string;
  subjectId: string;
  title: string;
  day: number; // 0 = السبت ... 6 = الجمعة
  start: string; // HH:mm
  end: string; // HH:mm
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string; // yyyy-mm-dd
  notes: string;
}

export interface Settings {
  displayName: string;
  theme: 'light' | 'dark';
}

export interface Subject {
  id: string;
  name: string;
  color: string; // tailwind-independent hex used inline
}
