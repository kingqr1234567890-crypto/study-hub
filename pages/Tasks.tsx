import { useMemo, useState } from 'react';
import type { Store } from '@/lib/store';
import type { Priority, Task } from '@/lib/types';
import { SUBJECTS, subjectById, PRIORITY_LABELS, PRIORITY_STYLES } from '@/lib/subjects';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { Modal, ConfirmDialog } from '@/components/ui/Modal';
import { CheckSquare, Plus, Search, Pencil, Trash2, ListFilter, CircleCheck } from 'lucide-react';

interface TaskFormProps {
  initial?: Task | null;
  onSubmit: (data: { title: string; subjectId: string; dueDate: string; priority: Priority }) => void;
  onCancel: () => void;
}

function TaskForm({ initial, onSubmit, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? SUBJECTS[0].id);
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('يرجى إدخال عنوان المهمة.');
      return;
    }
    if (!dueDate) {
      setError('يرجى اختيار تاريخ الاستحقاق.');
      return;
    }
    onSubmit({ title: title.trim(), subjectId, dueDate, priority });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="task-title">عنوان المهمة</label>
        <input
          id="task-title"
          className="input"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError('');
          }}
          placeholder="مثال: مراجعة الرياضيات"
          autoFocus
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="task-subject">المادة</label>
          <select id="task-subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="task-date">تاريخ الاستحقاق</label>
          <input id="task-date" type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>
      <div>
        <span className="label">الأولوية</span>
        <div className="grid grid-cols-3 gap-2">
          {(['high', 'medium', 'low'] as Priority[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition-all ${
                priority === p
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-slate-200 text-slate-500 hover:border-slate-300 dark:border-white/10 dark:text-slate-400'
              }`}
            >
              {PRIORITY_LABELS[p]}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-500 dark:bg-rose-500/10 dark:text-rose-300">{error}</p>}
      <div className="flex gap-3 pt-1">
        <button type="submit" className="btn-primary flex-1">
          {initial ? 'حفظ التعديلات' : 'إضافة المهمة'}
        </button>
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">إلغاء</button>
      </div>
    </form>
  );
}

export function Tasks({ store }: { store: Store }) {
  const { tasks, addTask, updateTask, deleteTask, toggleTask } = store;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');

  const filtered = useMemo(() => {
    return tasks
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .filter((t) => (priorityFilter === 'all' ? true : t.priority === priorityFilter))
      .filter((t) => t.title.includes(search.trim()))
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        const order: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
        return order[a.priority] - order[b.priority];
      });
  }, [tasks, search, statusFilter, priorityFilter]);

  const pending = filtered.filter((t) => t.status === 'pending');
  const completed = filtered.filter((t) => t.status === 'completed');

  const renderTask = (t: Task) => {
    const subj = subjectById(t.subjectId);
    return (
      <li
        key={t.id}
        className="card group flex items-center gap-3 p-4 transition-all hover:shadow-md"
      >
        <button
          onClick={() => toggleTask(t.id)}
          aria-label={t.status === 'completed' ? 'إلغاء الإنجاز' : 'تحديد كمنجزة'}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
            t.status === 'completed'
              ? 'border-turquoise bg-turquoise text-white'
              : 'border-slate-300 hover:border-turquoise dark:border-slate-500'
          }`}
        >
          {t.status === 'completed' && <CircleCheck size={14} />}
        </button>
        <div className="min-w-0 flex-1">
          <p className={`truncate text-sm font-bold ${t.status === 'completed' ? 'text-slate-400 line-through dark:text-slate-500' : ''}`}>
            {t.title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
            <span className="rounded-md px-2 py-0.5 font-bold text-white" style={{ backgroundColor: subj.color }}>
              {subj.name}
            </span>
            <span className={`rounded-md px-2 py-0.5 font-bold ring-1 ${PRIORITY_STYLES[t.priority]}`}>
              {PRIORITY_LABELS[t.priority]}
            </span>
            <span className="text-slate-400" dir="ltr">{t.dueDate}</span>
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button
            onClick={() => {
              setEditing(t);
              setModalOpen(true);
            }}
            className="icon-btn"
            aria-label="تعديل المهمة"
          >
            <Pencil size={16} />
          </button>
          <button onClick={() => setDeleteTarget(t)} className="icon-btn hover:!text-rose-500" aria-label="حذف المهمة">
            <Trash2 size={16} />
          </button>
        </div>
      </li>
    );
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="المهام"
        subtitle="أضف ونظّم مهامك الدراسية وحدد أولوياتها"
        icon={CheckSquare}
        action={
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-primary"
          >
            <Plus size={17} />
            مهمة جديدة
          </button>
        }
      />

      {/* Filters */}
      <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input !pr-10"
            placeholder="ابحث في المهام..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <ListFilter size={18} className="shrink-0 text-slate-400" />
          <select className="input !w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="تصفية حسب الحالة">
            <option value="all">كل الحالات</option>
            <option value="pending">المعلقة</option>
            <option value="completed">المكتملة</option>
          </select>
          <select className="input !w-auto" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)} aria-label="تصفية حسب الأولوية">
            <option value="all">كل الأولويات</option>
            <option value="high">عالية</option>
            <option value="medium">متوسطة</option>
            <option value="low">منخفضة</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={tasks.length === 0 ? 'لا توجد مهام بعد' : 'لا نتائج مطابقة'}
          message={tasks.length === 0 ? 'ابدأ بإضافة أول مهمة دراسية لك وابنِ عادة الإنجاز اليومي.' : 'جرّب تغيير كلمة البحث أو الفلاتر لتظهر المهام.'}
        />
      ) : (
        <div className="space-y-6">
          {pending.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                مهام معلقة ({pending.length})
              </h2>
              <ul className="space-y-3">{pending.map(renderTask)}</ul>
            </section>
          )}
          {completed.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-500 dark:text-slate-400">
                <span className="h-2 w-2 rounded-full bg-turquoise" />
                مهام مكتملة ({completed.length})
              </h2>
              <ul className="space-y-3 opacity-80">{completed.map(renderTask)}</ul>
            </section>
          )}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل المهمة' : 'مهمة جديدة'}>
        <TaskForm
          initial={editing}
          onCancel={() => setModalOpen(false)}
          onSubmit={(data) => {
            if (editing) updateTask(editing.id, data);
            else addTask(data);
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف المهمة"
        message={`هل أنت متأكد من حذف المهمة «${deleteTarget?.title ?? ''}»؟ لا يمكن التراجع عن هذا الإجراء.`}
        onConfirm={() => {
          if (deleteTarget) deleteTask(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
