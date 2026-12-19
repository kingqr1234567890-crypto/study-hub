import { useCallback, useEffect, useState } from 'react';
import type { Exam, Session, Settings, Task } from './types';
import { supabase } from './supabase';

export function uid() { return crypto.randomUUID(); }
const todayISO = () => new Date().toISOString().slice(0, 10);
const addDaysISO = (d: number) => { const x = new Date(); x.setDate(x.getDate() + d); return x.toISOString().slice(0, 10); };

const taskRow = (t: Task, u: string) => ({ id: t.id, user_id: u, title: t.title, subject_id: t.subjectId, due_date: t.dueDate, priority: t.priority, status: t.status, is_done: t.status === 'completed', created_at: t.createdAt, completed_at: t.completedAt ?? null });
const toTask = (r: any): Task => ({ id: r.id, title: r.title, subjectId: r.subject_id ?? 'math', dueDate: r.due_date ?? todayISO(), priority: r.priority ?? 'medium', status: r.status ?? 'pending', createdAt: r.created_at, completedAt: r.completed_at ?? undefined });
const examRow = (e: Exam, u: string) => ({ id: e.id, user_id: u, title: e.title, subject_id: e.subjectId, exam_date: e.date, notes: e.notes });
const toExam = (r: any): Exam => ({ id: r.id, title: r.title ?? 'اختبار', subjectId: r.subject_id ?? 'math', date: r.exam_date ?? todayISO(), notes: r.notes ?? '' });
const sessRow = (s: Session, u: string) => ({ id: s.id, user_id: u, subject_id: s.subjectId, title: s.title, day: s.day, start_time: s.start, end_time: s.end });
const toSess = (r: any): Session => ({ id: r.id, subjectId: r.subject_id ?? 'math', title: r.title ?? '', day: r.day ?? 0, start: r.start_time ?? '16:00', end: r.end_time ?? '17:00' });

async function userId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

export function useStore() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [settings, setSettings] = useState<Settings>(() => {
    try { const r = localStorage.getItem('studyhub.settings'); if (r) return JSON.parse(r); } catch {}
    return { displayName: 'طالب StudyHub', theme: 'light' };
  });

  useEffect(() => {
    try { localStorage.setItem('studyhub.settings', JSON.stringify(settings)); } catch {}
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings]);

  const loadAll = useCallback(async () => {
    const u = await userId();
    if (!u) { setTasks([]); setSessions([]); setExams([]); return; }
    const [t, e, s] = await Promise.all([
      supabase.from('tasks').select('*').order('created_at', { ascending: false }),
      supabase.from('exams').select('*').order('exam_date'),
      supabase.from('planner_sessions').select('*'),
    ]);
    if (t.error) alert('خطأ قراءة المهام: ' + t.error.message);
    setTasks((t.data ?? []).map(toTask));
    setExams((e.data ?? []).map(toExam));
    setSessions((s.data ?? []).map(toSess));
  }, []);

  useEffect(() => {
    loadAll();
    const { data } = supabase.auth.onAuthStateChange(() => setTimeout(loadAll, 0));
    return () => data.subscription.unsubscribe();
  }, [loadAll]);

  const addTask = useCallback(async (task: Omit<Task, 'id' | 'createdAt' | 'status'>) => {
    const n: Task = { ...task, id: uid(), status: 'pending', createdAt: new Date().toISOString() };
    setTasks((p) => [n, ...p]);
    const u = await userId();
    if (!u) return alert('مش مسجل دخول');
    const { error } = await supabase.from('tasks').insert(taskRow(n, u));
    if (error) alert('خطأ حفظ المهمة: ' + error.message);
  }, []);

  const updateTask = useCallback(async (id: string, patch: Partial<Task>) => {
    let n: Task | undefined;
    setTasks((p) => p.map((t) => t.id === id ? (n = { ...t, ...patch }) : t));
    const u = await userId();
    if (n && u) await supabase.from('tasks').update(taskRow(n, u)).eq('id', id);
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    setTasks((p) => p.filter((t) => t.id !== id));
    await supabase.from('tasks').delete().eq('id', id);
  }, []);

  const toggleTask = useCallback(async (id: string) => {
    let n: Task | undefined;
    setTasks((p) => p.map((t) => t.id === id ? (n = { ...t, status: t.status === 'completed' ? 'pending' : 'completed', completedAt: t.status === 'completed' ? undefined : new Date().toISOString() }) : t));
    const u = await userId();
    if (n && u) await supabase.from('tasks').update(taskRow(n, u)).eq('id', id);
  }, []);

  const addSession = useCallback(async (session: Omit<Session, 'id'>) => {
    const n: Session = { ...session, id: uid() };
    setSessions((p) => [...p, n]);
    const u = await userId();
    if (u) await supabase.from('planner_sessions').insert(sessRow(n, u));
  }, []);

  const updateSession = useCallback(async (id: string, patch: Partial<Session>) => {
    let n: Session | undefined;
    setSessions((p) => p.map((s) => s.id === id ? (n = { ...s, ...patch }) : s));
    const u = await userId();
    if (n && u) await supabase.from('planner_sessions').update(sessRow(n, u)).eq('id', id);
  }, []);

  const deleteSession = useCallback(async (id: string) => {
    setSessions((p) => p.filter((s) => s.id !== id));
    await supabase.from('planner_sessions').delete().eq('id', id);
  }, []);

  const addExam = useCallback(async (exam: Omit<Exam, 'id'>) => {
    const n: Exam = { ...exam, id: uid() };
    setExams((p) => [...p, n]);
    const u = await userId();
    if (u) await supabase.from('exams').insert(examRow(n, u));
  }, []);

  const updateExam = useCallback(async (id: string, patch: Partial<Exam>) => {
    let n: Exam | undefined;
    setExams((p) => p.map((e) => e.id === id ? (n = { ...e, ...patch }) : e));
    const u = await userId();
    if (n && u) await supabase.from('exams').update(examRow(n, u)).eq('id', id);
  }, []);

  const deleteExam = useCallback(async (id: string) => {
    setExams((p) => p.filter((e) => e.id !== id));
    await supabase.from('exams').delete().eq('id', id);
  }, []);

  const clearAllData = useCallback(async () => {
    setTasks([]); setSessions([]); setExams([]);
    await Promise.all([
      supabase.from('tasks').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('exams').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('planner_sessions').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
    ]);
  }, []);

  return { tasks, sessions, exams, settings, setSettings, addTask, updateTask, deleteTask, toggleTask, addSession, updateSession, deleteSession, addExam, updateExam, deleteExam, clearAllData };
}

export type Store = ReturnType<typeof useStore>;

export function formatArabicDate(d: Date): string {
  return new Intl.DateTimeFormat('ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}
export function daysUntil(iso: string): number {
  const n = new Date(); n.setHours(0, 0, 0, 0);
  return Math.round((new Date(iso + 'T00:00:00').getTime() - n.getTime()) / 86400000);
}
export function remainingDaysText(iso: string): string {
  const d = daysUntil(iso);
  if (d === 0) return 'اليوم';
  if (d === 1) return 'غداً';
  if (d > 1) return 'بعد ' + d + ' يوم';
  if (d === -1) return 'أمس';
  return 'منذ ' + Math.abs(d) + ' يوم';
}
export function isToday(iso: string): boolean { return iso === todayISO(); }
export function toISODate(d: Date): string {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
export function startOfWeekSaturday(d = new Date()): Date {
  const c = new Date(d); c.setHours(0, 0, 0, 0);
  c.setDate(c.getDate() - ((c.getDay() + 1) % 7));
  return c;
}
