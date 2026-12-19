import { useMemo, useState } from 'react';
import type { Store } from '@/lib/store';
import type { Session } from '@/lib/types';
import { SUBJECTS, subjectById, DAYS_AR } from '@/lib/subjects';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { CalendarDays, Plus, Pencil, Trash2, Clock } from 'lucide-react';

interface SessionFormProps {
  initial?: Session | null;
  defaultDay?: number;
  onSubmit: (data: Omit<Session, 'id'>) => void;
  onCancel: () => void;
}

function SessionForm({ initial, defaultDay = 0, onSubmit, onCancel }: SessionFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? SUBJECTS[0].id);
  const [day, setDay] = useState(initial?.day ?? defaultDay);
  const [start, setStart] = useState(initial?.start ?? '16:00');
  const [end, setEnd] = useState(initial?.end ?? '17:30');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('يرجى إدخال عنوان الجلسة.');
      return;
    }
    if (!start || !end) {
      setError('يرجى تحديد وقت البداية والنهاية.');
      return;
    }
    if (end <= start) {
      setError('يجب أن يكون وقت النهاية بعد وقت البداية.');
      return;
    }
    onSubmit({ title: title.trim(), subjectId, day, start, end });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="session-title">عنوان الجلسة</label>
        <input
          id="session-title"
          className="input"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          placeholder="مثال: حل تمارين الوحدة الثالثة"
          autoFocus
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="session-subject">المادة</label>
          <select id="session-subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="session-day">اليوم</label>
          <select id="session-day" className="input" value={day} onChange={(e) => setDay(Number(e.target.value))}>
            {DAYS_AR.map((d, i) => (
              <option key={d} value={i}>{d}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="session-start">من</label>
          <input id="session-start" type="time" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="session-end">إلى</label>
          <input id="session-end" type="time" className="input" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-500 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
      <div className="flex gap-3 pt-1">
        <button type="submit" className="btn-primary flex-1">
          {initial ? 'حفظ التعديلات' : 'إضافة الجلسة'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">إلغاء</button>
      </div>
    </form>
  );
}

export function Planner({ store }: { store: Store }) {
  const { sessions, addSession, updateSession, deleteSession } = store;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Session | null>(null);
  const [presetDay, setPresetDay] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null);

  const todayDay = (new Date().getDay() + 1) % 7;

  const byDay = useMemo(() => {
    const map: Record<number, Session[]> = {};
    DAYS_AR.forEach((_, i) => (map[i] = []));
    sessions.forEach((s) => {
      if (map[s.day]) map[s.day].push(s);
    });
    Object.values(map).forEach((list) => list.sort((a, b) => a.start.localeCompare(b.start)));
    return map;
  }, [sessions]);

  const openAdd = (day: number) => {
    setEditing(null);
    setPresetDay(day);
    setModalOpen(true);
  };

  const totalHours = useMemo(() => {
    return sessions.reduce((acc, s) => {
      const [sh, sm] = s.start.split(':').map(Number);
      const [eh, em] = s.end.split(':').map(Number);
      return acc + (eh * 60 + em - (sh * 60 + sm)) / 60;
    }, 0);
  }, [sessions]);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="جدول المذاكرة"
        subtitle="خطط جلستك الدراسية على مدار الأسبوع"
        icon={CalendarDays}
        action={
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 rounded-xl bg-turquoise/10 px-3.5 py-2 text-sm font-bold text-turquoise-deep dark:text-turquoise-light sm:flex">
              <Clock size={15} />
              {totalHours.toFixed(1)} ساعة أسبوعياً
            </div>
            <button onClick={() => openAdd(0)} className="btn-primary">
              <Plus size={17} />
              جلسة جديدة
            </button>
          </div>
        }
      />

      {sessions.length === 0 ? (
        <EmptyState icon={CalendarDays} title="جدولك فارغ" message="أضف أول جلسة مذاكرة لتنظم أسبوعك الدراسي بجدول واضح." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {DAYS_AR.map((dayName, i) => (
            <div
              key={dayName}
              className={`card flex flex-col p-4 ${i === todayDay ? 'ring-2 ring-primary/40' : ''}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold">
                  {dayName}
                  {i === todayDay && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-white">اليوم</span>
                  )}
                </h2>
                <button onClick={() => openAdd(i)} className="icon-btn !h-7 !w-7" aria-label={`إضافة جلسة يوم ${dayName}`}>
                  <Plus size={14} />
                </button>
              </div>
              {byDay[i].length === 0 ? (
                <p className="rounded-xl border-2 border-dashed border-slate-100 py-6 text-center text-xs text-slate-400 dark:border-white/5">
                  لا جلسات في هذا اليوم
                </p>
              ) : (
                <ul className="flex-1 space-y-2.5">
                  {byDay[i].map((s) => {
                    const subj = subjectById(s.subjectId);
                    return (
                      <li
                        key={s.id}
                        className="group rounded-xl p-3 text-white shadow-sm transition-transform hover:-translate-y-0.5"
                        style={{ background: `linear-gradient(135deg, ${subj.color}, ${subj.color}CC)` }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">{s.title}</p>
                            <p className="mt-0.5 text-[11px] opacity-80">{subj.name}</p>
                          </div>
                          <div className="flex shrink-0 gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              onClick={() => {
                                setEditing(s);
                                setModalOpen(true);
                              }}
                              className="rounded-lg bg-white/20 p-1.5 transition-colors hover:bg-white/30"
                              aria-label="تعديل الجلسة"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(s)}
                              className="rounded-lg bg-white/20 p-1.5 transition-colors hover:bg-rose-500"
                              aria-label="حذف الجلسة"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <span className="mt-2 inline-block rounded-lg bg-white/20 px-2 py-0.5 text-[11px] font-bold" dir="ltr">
                          {s.start} - {s.end}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الجلسة' : 'جلسة مذاكرة جديدة'}>
        <SessionForm
          initial={editing}
          defaultDay={presetDay}
          onCancel={() => setModalOpen(false)}
          onSubmit={(data) => {
            if (editing) updateSession(editing.id, data);
            else addSession(data);
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الجلسة"
        message={`هل أنت متأكد من حذف جلسة «${deleteTarget?.title ?? ''}»؟`}
        onConfirm={() => {
          if (deleteTarget) deleteSession(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
