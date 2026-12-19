import { useMemo, useState } from 'react';
import type { Store } from '@/lib/store';
import { formatArabicDate, remainingDaysText, isToday, startOfWeekSaturday, toISODate } from '@/lib/store';
import { subjectById, DAYS_AR, MOTIVATION_QUOTES } from '@/lib/subjects';
import type { PageId } from '@/components/layout/Sidebar';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import {
  CalendarDays,
  CheckSquare,
  Clock,
  BookOpenCheck,
  Plus,
  Sparkles,
  TrendingUp,
  Flame,
  ChevronLeft,
} from 'lucide-react';

interface DashboardProps {
  store: Store;
  onNavigate: (page: PageId) => void;
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
  onClick,
}: {
  icon: typeof CheckSquare;
  label: string;
  value: number | string;
  tone: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card group flex items-center gap-4 p-5 text-right transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${tone}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-extrabold leading-tight">{value}</p>
      </div>
    </button>
  );
}

function ProgressBar({ percent, gradient }: { percent: number; gradient: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
      <div
        className={`h-full rounded-full bg-gradient-to-l ${gradient} transition-all duration-700`}
        style={{ width: `${Math.min(percent, 100)}%` }}
      />
    </div>
  );
}

export function Dashboard({ store, onNavigate }: DashboardProps) {
  const { tasks, exams, sessions, settings, toggleTask } = store;
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * MOTIVATION_QUOTES.length));

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = total - completed;
    const today = toISODate(new Date());
    const weekStart = startOfWeekSaturday();
    const weekStartISO = toISODate(weekStart);

    const todayTasks = tasks.filter((t) => t.dueDate === today);
    const todayDone = todayTasks.filter((t) => t.status === 'completed').length;
    const todayPercent = todayTasks.length ? Math.round((todayDone / todayTasks.length) * 100) : 0;

    const weekTasks = tasks.filter((t) => t.dueDate >= weekStartISO && t.dueDate <= toISODate(new Date(weekStart.getTime() + 6 * 86400000)));
    const weekDone = weekTasks.filter((t) => t.status === 'completed').length;
    const weekPercent = weekTasks.length ? Math.round((weekDone / weekTasks.length) * 100) : 0;

    const upcomingExams = exams
      .filter((e) => remainingDaysText(e.date).startsWith('بعد') || e.date === today)
      .sort((a, b) => a.date.localeCompare(b.date));

    const todaySessions = sessions.filter((s) => s.day === (new Date().getDay() + 1) % 7)
      .sort((a, b) => a.start.localeCompare(b.start));

    return { total, completed, pending, todayPercent, weekPercent, upcomingExams, todaySessions };
  }, [tasks, exams, sessions]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'صباح الخير';
    if (h < 17) return 'مساء الخير';
    return 'مساء الخير';
  }, []);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title={`${greeting}، ${settings.displayName}`}
        subtitle={formatArabicDate(new Date())}
        icon={Sparkles}
      />

      {/* Hero banner */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-l from-primary via-primary-dark to-navy p-6 text-white shadow-xl shadow-primary/20 sm:p-8">
        <div className="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-turquoise/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-14 right-1/3 h-40 w-40 rounded-full bg-primary-light/30 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-md">
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Flame size={13} />
              رسالة اليوم
            </div>
            <p className="text-lg font-bold leading-relaxed sm:text-xl">
              {MOTIVATION_QUOTES[quoteIndex]}
            </p>
            <button
              onClick={() => setQuoteIndex((i) => (i + 1) % MOTIVATION_QUOTES.length)}
              className="mt-3 text-xs font-semibold text-turquoise-light transition-colors hover:text-white"
            >
              اقتباس آخر ←
            </button>
          </div>
          <button onClick={() => onNavigate('tasks')} className="btn-primary bg-white !text-primary shadow-lg hover:bg-turquoise hover:!text-white">
            <Plus size={17} />
            أضف مهمة الآن
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard icon={CheckSquare} label="إجمالي المهام" value={stats.total} tone="bg-primary/10 text-primary" onClick={() => onNavigate('tasks')} />
        <StatCard icon={TrendingUp} label="مهام مكتملة" value={stats.completed} tone="bg-turquoise/10 text-turquoise-deep dark:text-turquoise-light" onClick={() => onNavigate('progress')} />
        <StatCard icon={Clock} label="مهام معلقة" value={stats.pending} tone="bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" onClick={() => onNavigate('tasks')} />
        <StatCard icon={BookOpenCheck} label="اختبارات قادمة" value={stats.upcomingExams.length} tone="bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-300" onClick={() => onNavigate('exams')} />
      </div>

      {/* Progress */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">تقدم اليوم</h2>
            <span className="text-xl font-extrabold text-turquoise">{stats.todayPercent}%</span>
          </div>
          <ProgressBar percent={stats.todayPercent} gradient="from-turquoise-deep to-turquoise-light" />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">نسبة إنجاز مهام اليوم من مجموع مهامك المجدولة له</p>
        </div>
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">تقدم الأسبوع</h2>
            <span className="text-xl font-extrabold text-primary-light">{stats.weekPercent}%</span>
          </div>
          <ProgressBar percent={stats.weekPercent} gradient="from-primary to-primary-light" />
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">ما أنجزته من مهام خلال الأسبوع الدراسي الحالي</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Today's schedule */}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <CalendarDays size={18} className="text-primary-light" />
              جدول اليوم
            </h2>
            <button onClick={() => onNavigate('planner')} className="flex items-center gap-1 text-xs font-semibold text-primary-light hover:text-primary">
              الجدول الكامل
              <ChevronLeft size={14} />
            </button>
          </div>
          {stats.todaySessions.length === 0 ? (
            <EmptyState icon={CalendarDays} title="لا توجد جلسات اليوم" message="استمتع براحة البال، أو أضف جلسة مذاكرة من جدول الأسبوع." />
          ) : (
            <ul className="space-y-3">
              {stats.todaySessions.map((s) => {
                const subj = subjectById(s.subjectId);
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-white/5">
                    <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: subj.color }} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{s.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{subj.name}</p>
                    </div>
                    <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200 dark:bg-white/10 dark:text-slate-200 dark:ring-white/10" dir="ltr">
                      {s.start} - {s.end}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Upcoming exams */}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-bold">
              <BookOpenCheck size={18} className="text-rose-400" />
              اختبارات قادمة
            </h2>
            <button onClick={() => onNavigate('exams')} className="flex items-center gap-1 text-xs font-semibold text-primary-light hover:text-primary">
              كل الاختبارات
              <ChevronLeft size={14} />
            </button>
          </div>
          {stats.upcomingExams.length === 0 ? (
            <EmptyState icon={BookOpenCheck} title="لا اختبارات قادمة" message="أضف اختبارك القادم لتحسب الأيام المتبقية وتنسق مذاكرتك." />
          ) : (
            <ul className="space-y-3">
              {stats.upcomingExams.slice(0, 4).map((e) => {
                const subj = subjectById(e.subjectId);
                return (
                  <li key={e.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-white/5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white" style={{ backgroundColor: subj.color }}>
                      <BookOpenCheck size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">{e.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{subj.name}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-500 dark:bg-rose-500/10 dark:text-rose-300">
                      {remainingDaysText(e.date)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Today's tasks quick view */}
      <section className="card mt-4 p-6">
        <h2 className="mb-4 font-bold">مهام اليوم</h2>
        {tasks.filter((t) => isToday(t.dueDate)).length === 0 ? (
          <EmptyState icon={CheckSquare} title="لا مهام لليوم" message="أضف مهام اليوم لتتابع إنجازك لحظة بلحظة." />
        ) : (
          <ul className="space-y-2.5">
            {tasks
              .filter((t) => isToday(t.dueDate))
              .map((t) => {
                const subj = subjectById(t.subjectId);
                return (
                  <li
                    key={t.id}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 p-3.5 transition-colors hover:bg-slate-50 dark:border-white/5 dark:hover:bg-white/5"
                    onClick={() => toggleTask(t.id)}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        t.status === 'completed' ? 'border-turquoise bg-turquoise' : 'border-slate-300 dark:border-slate-500'
                      }`}
                    >
                      {t.status === 'completed' && <CheckSquare size={11} className="text-white" />}
                    </span>
                    <span className={`flex-1 text-sm font-semibold ${t.status === 'completed' ? 'text-slate-400 line-through dark:text-slate-500' : ''}`}>
                      {t.title}
                    </span>
                    <span className="rounded-lg px-2 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: subj.color }}>
                      {subj.name}
                    </span>
                  </li>
                );
              })}
          </ul>
        )}
      </section>
    </div>
  );
}
