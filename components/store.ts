import { useCallback, useEffect, useState } from 'react';
import type { Exam, Session, Settings, Task } from './types';

const KEYS = {
  tasks: 'studyhub.tasks',
  sessions: 'studyhub.sessions',
  exams: 'studyhub.exams',
  settings: 'studyhub.settings',
  seeded: 'studyhub.seeded',
} as const;

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode) — keep the app running in-memory
  }
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

const todayISO = () => new Date().toISOString().slice(0, 10);

function addDaysISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function seedTasks(): Task[] {
  const t = todayISO();
  return [
    {
      id: uid(),
      title: 'مراجعة الرياضيات',
      subjectId: 'math',
      dueDate: t,
      priority: 'high',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: uid(),
      title: 'حل واجب العلوم',
      subjectId: 'science',
      dueDate: addDaysISO(1),
      priority: 'medium',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: uid(),
      title: 'مذاكرة اللغة العربية',
      subjectId: 'arabic',
      dueDate: addDaysISO(2),
      priority: 'low',
      status: 'pending',
      createdAt: new Date().toISOString(),
    },
    {
      id: uid(),
      title: 'مراجعة الوحدة الأولى',
      subjectId: 'english',
      dueDate: addDaysISO(-1),
      priority: 'medium',
      status: 'completed',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      completedAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];
}

function seedSessions(): Session[] {
  return [
    { id: uid(), subjectId: 'math', title: 'حل تمارين الجبر', day: 0, start: '16:00', end: '17:30' },
    { id: uid(), subjectId: 'science', title: 'مراجعة تجارب الوحدة', day: 1, start: '17:00', end: '18:00' },
    { id: uid(), subjectId: 'arabic', title: 'حفظ وتفسير النصوص', day: 2, start: '16:30', end: '18:00' },
    { id: uid(), subjectId: 'english', title: 'تدريب على القواعد', day: 3, start: '18:00', end: '19:00' },
    { id: uid(), subjectId: 'math', title: 'مراجعة الاختبار القادم', day: 5, start: '10:00', end: '12:00' },
  ];
}

function seedExams(): Exam[] {
  return [
    {
      id: uid(),
      title: 'اختبار الرياضيات',
      subjectId: 'math',
      date: addDaysISO(5),
      notes: 'الوحدات الأولى والثانية — ركز على المسائل.',
    },
    {
      id: uid(),
      title: 'اختبار العلوم',
      subjectId: 'science',
      date: addDaysISO(12),
      notes: '',
    },
  ];
}

export function useStore() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const existing = load<Task[] | null>(KEYS.tasks, null);
    if (existing) return existing;
    const seeded = seedTasks();
    save(KEYS.tasks, seeded);
    save(KEYS.seeded, true);
    return seeded;
  });

  const [sessions, setSessions] = useState<Session[]>(() => {
    const existing = load<Session[] | null>(KEYS.sessions, null);
    if (existing) return existing;
    const seeded = seedSessions();
    save(KEYS.sessions, seeded);
    return seeded;
  });

  const [exams, setExams] = useState<Exam[]>(() => {
    const existing = load<Exam[] | null>(KEYS.exams, null);
    if (existing) return existing;
    const seeded = seedExams();
    save(KEYS.exams, seeded);
    return seeded;
  });

  const [settings, setSettings] = useState<Settings>(() => {
    const existing = load<Settings | null>(KEYS.settings, null);
    return existing ?? { displayName: 'طالب StudyHub', theme: 'light' };
  });

  useEffect(() => save(KEYS.tasks, tasks), [tasks]);
  useEffect(() => save(KEYS.sessions, sessions), [sessions]);
  useEffect(() => save(KEYS.exams, exams), [exams]);
  useEffect(() => {
    save(KEYS.settings, settings);
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  // Tasks
  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
    setTasks((prev) => [
      { ...task, id: uid(), status: 'pending', createdAt: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === 'completed' ? 'pending' : 'completed',
              completedAt: t.status === 'completed' ? undefined : new Date().toISOString(),
            }
          : t,
      ),
    );
  }, []);

  // Sessions
  const addSession = useCallback((session: Omit<Session, 'id'>) => {
    setSessions((prev) => [...prev, { ...session, id: uid() }]);
  }, []);

  const updateSession = useCallback((id: string, patch: Partial<Session>) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  // Exams
  const addExam = useCallback((exam: Omit<Exam, 'id'>) => {
    setExams((prev) => [...prev, { ...exam, id: uid() }]);
  }, []);

  const updateExam = useCallback((id: string, patch: Partial<Exam>) => {
    setExams((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }, []);

  const deleteExam = useCallback((id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const clearAllData = useCallback(() => {
    setTasks([]);
    setSessions([]);
    setExams([]);
    try {
      Object.values(KEYS).forEach((k) => {
        if (k !== KEYS.settings) localStorage.removeItem(k);
      });
    } catch {
      // ignore
    }
  }, []);

  return {
    tasks,
    sessions,
    exams,
    settings,
    setSettings,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    addSession,
    updateSession,
    deleteSession,
    addExam,
    updateExam,
    deleteExam,
    clearAllData,
  };
}

export type Store = ReturnType<typeof useStore>;

// ---- Date helpers (shared across pages) ----

export function formatArabicDate(d: Date): string {
  try {
    return new Intl.DateTimeFormat('ar', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return d.toDateString();
  }
}

export function daysUntil(iso: string): number {
  const target = new Date(`${iso}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / 86400000);
}

export function remainingDaysText(iso: string): string {
  const diff = daysUntil(iso);
  if (diff === 0) return 'اليوم';
  if (diff === 1) return 'غداً';
  if (diff > 1) return `بعد ${diff} يوم`;
  if (diff === -1) return 'أمس';
  return `منذ ${Math.abs(diff)} يوم`;
}

export function isToday(iso: string): boolean {
  return iso === todayISO();
}

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function startOfWeekSaturday(d = new Date()): Date {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  // JS: 0=Sunday .. 6=Saturday. Our planner week starts on Saturday.
  const offset = (copy.getDay() + 1) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}
