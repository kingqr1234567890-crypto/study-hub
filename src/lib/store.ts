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
    { id: uid
