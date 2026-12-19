import { useMemo } from 'react';
import type { Store } from '@/lib/store';
import { toISODate, startOfWeekSaturday } from '@/lib/store';
import { subjectById, DAYS_AR } from '@/lib/subjects';
import { PageHeader, EmptyState } from '@/components/ui/PageHeader';
import { TrendingUp, CheckCircle2, CircleDashed, CalendarRange, Clock } from 'lucide-react';

export function Progress({ store }: { store: Store }) {
  const { tasks, sessions } = store;

  const data = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const remaining = total - completed;
    const percent = total ? Math.round((completed / total) * 100) : 0;

    // Last 7 days (including today) daily completion
    const daily = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const iso = toISODate(d);
      const dayTasks = tasks.filter((t) => t.dueDate === iso);
      const done = dayTasks.filter((t) => t.status === 'completed').length;
      return { iso, label: DAYS_AR[(d.getDay() + 1) % 7], total: dayTasks.length, done };
    });

    // Current week stats
    const weekStart = startOfWeekSaturday();
    const weekEndISO = toISODate(new Date(weekStart.getTime() + 6 * 86400000));
    const weekStartISO = toISODate(weekStart);
    const weekTasks = tasks.filter((t) => t.dueDate >= weekStartISO && t.dueDate <= weekEndISO);
    const weekDone = weekTasks.filter((t) => t.status === 'completed').length;
    const weekPercent = weekTasks.length ? Math.round((weekDone / weekTasks.length) * 100) : 0;

    // Current month stats
    const now = new Date();
    const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const monthTasks = tasks.filter((t) => t.dueDate.startsWith(monthPrefix));
    const monthDone = monthTasks.filter((t) => t.status === 'completed').length;
    const monthPercent = monthTasks.length ? Math.round((monthDone / monthTasks.length) * 100) : 0;

    // Per-subject breakdown
    const subjectMap: Record<string, { total: number; done: number }> = {};
    tasks.forEach((t) => {
      if (!subjectMap[t.subjectId]) subjectMap[t.subjectId] = { total: 0, done: 0 };
      subjectMap[t.subjectId].total += 1;
      if (t.status === 'completed') subjectMap[t.subjectId].done += 1;
    });

    // Weekly study hours from sessions
    const studyHours = sessions.reduce((acc, s) => {
      const [sh, sm] = s.start.split(':').map(Number);
      const [eh, em] = s.end.split(':').map(Number);
      return acc + Math.max((eh * 60 + em - (sh * 60 + sm)) / 60, 0);
    }, 0);

    return { total, completed, remaining, percent, daily, weekPercent, monthPercent, subjectMap, studyHours };
  }, [tasks, sessions]);

  const maxDaily = Math.max(...data.daily.map((d) => Math.max(d.total, 1)), 1);
  const maxDailyDone = Math.max(...data.daily.map((d) => Math.max(d.done, 1)), 1);
  const barMax = Math.max(maxDaily, maxDailyDone);

  if (tasks.length === 0 && sessions.length === 0) {
    return (
      <div className="animate-fade-up">
        <PageHeader title="الإنجازات" subtitle="إحصائياتك محسوبة من مهامك وجلساتك الفعلية" icon={TrendingUp} />
        <EmptyState icon={TrendingUp} title="لا بيانات بعد" message="أضف مهامك وجلسات المذاكرة وستظهر هنا إحصائيات إنجازك ورسوماك البيانية." />
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <PageHeader title="الإنجازات" subtitle="إحصائياتك محسوبة من مهامك وجلساتك الفعلية" icon={TrendingUp} />

      {/* Summary cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <div className="card p-5">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-turquoise/10 text-turquoise-deep dark:text-turquoise-light">
            <CheckCircle2 size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">مهام مكتملة</p>
          <p className="text-2xl font-extrabold">{data.completed}</p>
        </div>
        <div className="card p-5">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
            <CircleDashed size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">مهام متبقية</p>
          <p className="text-2xl font-extrabold">{data.remaining}</p>
        </div>
        <div className="card p-5">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <CalendarRange size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">إنجاز الأسبوع</p>
          <p className="text-2xl font-extrabold">{data.weekPercent}%</p>
        </div>
        <div className="card p-5">
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-300">
            <Clock size={20} />
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">ساعات المذاكرة</p>
          <p className="text-2xl font-extrabold">{data.studyHours.toFixed(1)}</p>
        </div>
      </div>

      {/* Overall + monthly ring */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div className="card flex items-center gap-6 p-6">
          <RingChart percent={data.percent} label="الإنجاز الكلي" />
          <div>
            <h2 className="mb-1.5 font-bold">نسبة الإنجاز الإجمالية</h2>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              أنجزت {data.completed} من أصل {data.total} مهمة. استمر — كل خطوة تقربك من هدفك.
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-6 p-6">
          <RingChart percent={data.monthPercent} label="هذا الشهر" color="#35B9A5" />
          <div>
            <h2 className="mb-1.5 font-bold">تقدم الشهر</h2>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              نسبة إنجاز المهام المستحقة خلال الشهر الحالي.
            </p>
          </div>
        </div>
      </div>

      {/* Weekly bars */}
      <div className="card mb-6 p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">النشاط خلال 7 أيام</h2>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-primary" /> مهام مستحقة</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-turquoise" /> مكتملة</span>
          </div>
        </div>
        <div className="flex h-48 items-end justify-between gap-2 sm:gap-4" dir="ltr">
          {data.daily.map((d) => (
            <div key={d.iso} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div className="flex h-full w-full items-end justify-center gap-1">
                <div
                  className="w-1/2 max-w-6 rounded-t-lg bg-primary/85 transition-all duration-500 hover:bg-primary"
                  style={{ height: `${(d.total / barMax) * 100}%`, minHeight: d.total ? '6px' : '3px' }}
                  title={`${d.total} مهام`}
                />
                <div
                  className="w-1/2 max-w-6 rounded-t-lg bg-turquoise/85 transition-all duration-500 hover:bg-turquoise"
                  style={{ height: `${(d.done / barMax) * 100}%`, minHeight: d.done ? '6px' : '3px' }}
                  title={`${d.done} مكتملة`}
                />
              </div>
              <span className="text-[11px] font-semibold text-slate-400">{d.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-subject */}
      {Object.keys(data.subjectMap).length > 0 && (
        <div className="card p-6">
          <h2 className="mb-5 font-bold">الإنجاز حسب المادة</h2>
          <div className="space-y-4">
            {Object.entries(data.subjectMap).map(([id, v]) => {
              const subj = subjectById(id);
              const pct = Math.round((v.done / v.total) * 100);
              return (
                <div key={id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 font-semibold">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: subj.color }} />
                      {subj.name}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {v.done}/{v.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: subj.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function RingChart({ percent, label, color = '#5145CD' }: { percent: number; label: string; color?: string }) {
  const size = 96;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(percent, 100) / 100) * circ;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100 dark:stroke-white/10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold">{percent}%</span>
        <span className="text-[10px] font-semibold text-slate-400">{label}</span>
      </div>
    </div>
  );
}
