import { useCallback, useEffect, useState } from 'react';
import type { Exam, Session, Settings, Task } from './types';
import { supabase } from './supabase';

export function uid(): string {
  return crypto.randomUUID();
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
    { id: uid(), title: 'مراجعة الرياضيات', subjectId: 'math', dueDate: t, priority: 'high', status: 'pending', createdAt: new Date().toISOString() },
    { id: uid(), title: 'حل واجب العلوم', subjectId: 'science', dueDate: addDaysISO(1), priority: 'medium', status: 'pending', createdAt: new Date().toISOString() },
    { id: uid(), title: 'مذاكرة اللغة العربية', subjectId: 'arabic', dueDate: addDaysISO(2), priority: 'low', status: 'pending', createdAt: new Date().toISOString() },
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
    { id: uid(), title: 'اختبار الرياضيات', subjectId: 'math', date: addDaysISO(5), notes: 'الوحدات الأولى والثانية — ركز على المسائل.' },
    { id: uid(), title: 'اختبار العلوم', subjectId: 'science', date: addDaysISO(12), notes: '' },
  ];
}

const taskToRow = (t: Task) => ({
  id: t.id,
  title: t.title,
  subject_id: t.subjectId,
  due_date: t.dueDate,
  priority: t.priority,
  status: t.status,
  is_done: t.status === 'completed',
  created_at: t.createdAt,
  completed_at: t.completedAt ?? null,
});

const rowToTask = (r: any): Task => ({
  id: r.id,
  title: r.title,
  subjectId: r.subject_id ?? 'math',
  dueDate: r.due_date ?? todayISO(),
  priority: r.priority ?? 'medium',
  status: r.status ?? (r.is_done ? 'completed' : 'pending'),
  createdAt: r.created_at,
  completedAt: r.completed_at ?? undefined,
});

const examToRow = (e: Exam) => ({
  id: e.id,
  title: e.title,
  subject_id: e.subjectId,
  exam_date: e.date,
  notes: e.notes,
});

const rowToExam = (r: any): Exam => ({
  id: r.id,
  title: r.title ?? 'اختبار',
  subjectId: r.subject_id ?? 'math',
  date: r.exam_date ?? todayISO(),
  notes: r.notes ?? '',
});

const sessionToRow = (s: Session) => ({
  id: s.id,
  subject_id: s.subjectId,
  title: s.title,
  day: s.day,
  start_time: s.start,
  end_time: s.end,
});

const rowToSession = (r: any): Session => ({
  id: r.id,
  subjectId: r.subject_id ?? 'math',
  title: r.title ?? '',
  day: r.day ?? 0,
  start: r.start_time ?? '16:00',
  end: r.end_time ?? '17:00',
});

export function useStore() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      const raw = localStorage.getItem('studyhub.settings');
      if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { displayName: 'طالب StudyHub', theme: 'light' };
  });

  useEffect(() => {
    try { localStorage.setItem('studyhub.settings', JSON.stringify(settings)); } catch { /* ignore */ }
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  const loadAll = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setTasks([]); setSessions([]); setExams([]);
      return;
    }

    const [t, e, s] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('exams').select('*').order('exam_date', { ascending: true }),
      supabase.from('planner_sessions').select('*'),
    ]);

    let taskRows = t.data ?? [];
    let examRows = e.data ?? [];
    let sessionRows = s.data ?? [];

    const seedKey = `studyhub.seeded.${user.id}`;
    if (taskRows.length === 0 && examRows.length === 0 && sessionRows.length === 0 && !localStorage.getItem(seedKey)) {
      const st = seedTasks(); const se = seedExams(); const ss = seedSessions();
      await Promise.all([
        supabase.from('tasks').insert(st.map(taskToRow)),
        supabase.from('exams').insert(se.map(examToRow)),
        supabase.from('planner_sessions').insert(ss.map(sessionToRow)),
      ]);
      localStorage.setItem(seedKey, '1');
      taskRows = st.map(taskToRow); examRows = se.map(examToRow); sessionRows = ss.map(sessionToRow);
    }

    setTasks(taskRows.map(rowToTask));
    setExams(examRows.map(rowToExam));
    setSessions(sessionRows.map(rowToSession));
  }, []);

  useEffect(() => {
    loadAll();
    const { data: listener } = supabase.auth.onAuthStateChange(() => loadAll());
    return () => listener.subscription.unsubscribe();
  }, [loadAll]);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
    const newTask: Task = { ...task, id: uid(), status: 'pending', createdAt: new Date().toISOString() };
    setTasks((prev) => [newTask, ...prev]);
    supabase.from('tasks').insert(taskToRow(newTask)).then();
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...patch } : t));
      const updated = next.find((t) => t.id === id);
      if (updated) supabase.from('tasks').update(taskToRow(updated)).eq('id', id).then();
      return next;
    });
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    supabase.from('tasks').delete().eq('id', id).then();
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated: Task = {
          ...t,
          status: t.status === 'completed' ? 'pending' : 'completed',
          completedAt: t.status === 'completed' ? undefined : new Date().toISOString(),
        };
        supabase.from('tasks').update(taskToRow(updated)).eq('id', id).then();
        return updated;
      }),
    );
  }, []);

  const addSession = useCallback((session: Omit<Session, 'id'>) => {
    const newSession: Session = { ...session, id: uid() };
    setSessions((prev) => [...prev, newSession]);
    supabase.from('planner_sessions').insert(sessionToRow(newSession)).then();
  }, []);

  const updateSession = useCallback((id: string, patch: Partial<Session>) => {
    setSessions((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
      const updated = next.find((s) => s.id === id);
      if (updated) supabase.from('planner_sessions').update(sessionToRow(updated)).eq('id', id).then();
      return next;
    });
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    supabase.from('planner_sessions').delete().eq('id', id).then();
  }, []);

  const addExam = useCallback((exam: Omit<Exam, 'id'>) => {
    const newExam: Exam = { ...exam, id: uid() };
    setExams((prev) => [...prev, newExam]);
    supabase.from('exams').insert(examToRow(newExam)).then();
  }, []);

  const updateExam = useCallback((id: string, patch: Partial<Exam>) => {
    setExams((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...patch } : e));
      const updated = next.find((e) => e.id === id);
      if (updated) supabase.from('exams').update(examToRow(updated)).eq('id', id).then();
      return next;
    });
  }, []);

  const deleteExam = useCallback((id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
    supabase.from('exams').delete().eq('id', id).then();
  }, []);

  const clearAllData = useCallback(() => {
    setTasks([]); setSessions([]); setExams([]);
    supabase.from('tasks').delete().neq('id', '00000000-0000-0000-0000-000000000000').then();
    supabase.from('exams').delete().neq('id', '00000000-0000-0000-0000-000000000000').then();
    supabase.from('planner_sessions').delete().neq('id', '00000000-0000-0000-0000-000000000000').then();
  }, []);

  return {
    tasks, sessions, exams, settings, setSettings,
    addTask, updateTask, deleteTask, toggleTask,
    addSession, updateSession, deleteSession,
    addExam, updateExam, deleteExam, clearAllData,
  };
}

export type Store = ReturnType<typeof useStore>;

export function formatArabicDate(d: Date): string {
  try {
    return new Intl.DateTimeFormat('ar', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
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
  const offset = (copy.getDay() + 1) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}
