import { useMemo, useState } from 'react';
import type { Store } from '@/lib/store';
import type { Exam } from '@/lib/types';
import { SUBJECTS, subjectById } from '@/lib/subjects';
import { remainingDaysText, daysUntil } from '@/lib/store';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { BookOpenCheck, Plus, Pencil, Trash2, CalendarClock, StickyNote } from 'lucide-react';

interface ExamFormProps {
  initial?: Exam | null;
  onSubmit: (data: Omit<Exam, 'id'>) => void;
  onCancel: () => void;
}

function ExamForm({ initial, onSubmit, onCancel }: ExamFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? SUBJECTS[0].id);
  const [date, setDate] = useState(initial?.date ?? new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('يرجى إدخال اسم الاختبار.');
      return;
    }
    if (!date) {
      setError('يرجى اختيار تاريخ الاختبار.');
      return;
    }
    onSubmit({ title: title.trim(), subjectId, date, notes: notes.trim() });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="exam-title">اسم الاختبار</label>
        <input
          id="exam-title"
          className="input"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          placeholder="مثال: اختبار الرياضيات التجميعي"
          autoFocus
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="exam-subject">المادة</label>
          <select id="exam-subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="exam-date">تاريخ الاختبار</label>
          <input id="exam-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="exam-notes">ملاحظات (اختياري)</label>
        <textarea
          id="exam-notes"
          className="input min-h-24 resize-y"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="مثال: يشمل الوحدتين الأولى والثانية، ركز على المسائل."
        />
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-500 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
      <div className="flex gap-3 pt-1">
        <button type="submit" className="btn-primary flex-1">
          {initial ? 'حفظ التعديلات' : 'إضافة الاختبار'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">إلغاء</button>
      </div>
    </form>
  );
}

function CountdownRing({ iso }: { iso: string }) {
  const diff = daysUntil(iso);
  const past = diff < 0;
  const color = diff <= 2 && !past ? '#E06D5A' : diff <= 7 && !past ? '#E0A83A' : past ? '#94A3B8' : '#35B9A5';
  return (
    <div
      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-white"
      style={{ backgroundColor: color }}
    >
      <span className="text-xl font-extrabold leading-none">{past ? '·' : Math.max(diff, 0)}</span>
      <span className="mt-0.5 text-[10px] font-bold">{past ? 'انتهى' : 'يوم'}</span>
    </div>
  );
}

export function Exams({ store }: { store: Store }) {
  const { exams, addExam, updateExam, deleteExam } = store;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Exam | null>(null);

  const sorted = useMemo(() => [...exams].sort((a, b) => a.date.localeCompare(b.date)), [exams]);
  const upcoming = sorted.filter((e) => daysUntil(e.date) >= 0);
  const past = sorted.filter((e) => daysUntil(e.date) < 0).reverse();

  const renderExam = (e: Exam, isPast = false) => {
    const subj = subjectById(e.subjectId);
    return (
      <li key={e.id} className={`card flex items-start gap-4 p-5 transition-all hover:shadow-md ${isPast ? 'opacity-60' : ''}`}>
        <CountdownRing iso={e.date} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold">{e.title}</h3>
            <span className="rounded-md px-2 py-0.5 text-[11px] font-bold text-white" style={{ backgroundColor: subj.color }}>
              {subj.name}
            </span>
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <CalendarClock size={13} />
            <span dir="ltr">{e.date}</span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            {remainingDaysText(e.date)}
          </p>
          {e.notes && (
            <p className="mt-2.5 flex items-start gap-1.5 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-white/5 dark:text-slate-300">
              <StickyNote size={13} className="mt-0.5 shrink-0 text-amber-400" />
              {e.notes}
            </p>
          )}
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => {
              setEditing(e);
              setModalOpen(true);
            }}
            className="icon-btn"
            aria-label="تعديل الاختبار"
          >
            <Pencil size={16} />
          </button>
          <button onClick={() => setDeleteTarget(e)} className="icon-btn hover:!text-rose-500" aria-label="حذف الاختبار">
            <Trash2 size={16} />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="الاختبارات"
        subtitle="تابع اختباراتك القادمة والوقت المتبقي لها"
        icon={BookOpenCheck}
        action={
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus size={17} />
            اختبار جديد
          </button>
        }
      />

      {exams.length === 0 ? (
        <EmptyState icon={BookOpenCheck} title="لا توجد اختبارات" message="أضف اختبارك القادم لتحسب الأيام المتبقية وتنظم مذاكرتك قبله." />
      ) : (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span className="h-2 w-2 rounded-full bg-turquoise" />
                اختبارات قادمة ({upcoming.length})
              </h2>
              <ul className="space-y-3">{upcoming.map((e) => renderExam(e))}</ul>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                اختبارات سابقة ({past.length})
              </h2>
              <ul className="space-y-3">{past.map((e) => renderExam(e, true))}</ul>
            </section>
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل الاختبار' : 'اختبار جديد'}>
        <ExamForm
          initial={editing}
          onCancel={() => setModalOpen(false)}
          onSubmit={(data) => {
            if (editing) updateExam(editing.id, data);
            else addExam(data);
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الاختبار"
        message={`هل أنت متأكد من حذف «${deleteTarget?.title ?? ''}»؟`}
        onConfirm={() => {
          if (deleteTarget) deleteExam(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
