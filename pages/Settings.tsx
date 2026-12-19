import { useState } from 'react';
import type { Store } from '@/lib/store';
import { PageHeader } from '@/components/ui/PageHeader';
import { ConfirmDialog } from '@/components/ui/Modal';
import { Settings as SettingsIcon, Sun, Moon, User, Trash2, Info, ShieldCheck } from 'lucide-react';

export function SettingsPage({ store }: { store: Store }) {
  const { settings, setSettings, clearAllData, tasks, sessions, exams } = store;
  const [name, setName] = useState(settings.displayName);
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const saveName = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setSettings((s) => ({ ...s, displayName: trimmed }));
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const dataCount = tasks.length + sessions.length + exams.length;

  return (
    <div className="animate-fade-up">
      <PageHeader title="الإعدادات" subtitle="خصّص تجربتك وتحكم في بياناتك" icon={SettingsIcon} />

      <div className="mx-auto max-w-2xl space-y-4">
        {/* Personalization */}
        <section className="card p-6">
          <h2 className="mb-1 flex items-center gap-2 font-bold">
            <User size={18} className="text-primary-light" />
            التخصيص الشخصي
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">سيظهر اسمك في رسالة الترحيب بالصفحة الرئيسية.</p>
          <label className="label" htmlFor="display-name">الاسم المعروض</label>
          <div className="flex gap-2">
            <input
              id="display-name"
              className="input flex-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اكتب اسمك هنا"
              maxLength={30}
            />
            <button onClick={saveName} className="btn-primary shrink-0">
              {nameSaved ? 'تم الحفظ' : 'حفظ'}
            </button>
          </div>
        </section>

        {/* Theme */}
        <section className="card p-6">
          <h2 className="mb-1 flex items-center gap-2 font-bold">
            <Sun size={18} className="text-amber-400" />
            المظهر
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">اختر بين الوضع الفاتح والوضع الداكن، وواجهة الموقع باللغة العربية بالكامل.</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSettings((s) => ({ ...s, theme: 'light' }))}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-5 transition-all ${
                settings.theme === 'light'
                  ? 'border-primary bg-primary/5'
                  : 'border-slate-200 hover:border-slate-300 dark:border-white/10'
              }`}
            >
              <Sun size={24} className={settings.theme === 'light' ? 'text-primary' : 'text-slate-400'} />
              <span className="text-sm font-bold">فاتح</span>
            </button>
            <button
              onClick={() => setSettings((s) => ({ ...s, theme: 'dark' }))}
              className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-5 transition-all ${
                settings.theme === 'dark'
                  ? 'border-primary bg-primary/5'
                  : 'border-slate-200 hover:border-slate-300 dark:border-white/10'
              }`}
            >
              <Moon size={24} className={settings.theme === 'dark' ? 'text-primary-light' : 'text-slate-400'} />
              <span className="text-sm font-bold">داكن</span>
            </button>
          </div>
        </section>

        {/* Data */}
        <section className="card p-6">
          <h2 className="mb-1 flex items-center gap-2 font-bold">
            <Trash2 size={18} className="text-rose-400" />
            إدارة البيانات
          </h2>
          <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
            بياناتك ({dataCount} عنصراً بين مهام وجلسات واختبارات) محفوظة تلقائياً في متصفحك وتبقى موجودة بعد إغلاق الموقع.
          </p>
          <button onClick={() => setConfirmClear(true)} className="btn-danger w-full sm:w-auto">
            <Trash2 size={16} />
            مسح جميع البيانات
          </button>
        </section>

        {/* About */}
        <section className="card p-6">
          <h2 className="mb-3 flex items-center gap-2 font-bold">
            <Info size={18} className="text-turquoise" />
            حول StudyHub
          </h2>
          <div className="space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <p className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-turquoise" />
              جميع بياناتك تبقى على جهازك ولا تُرسل إلى أي خادم خارجي.
            </p>
            <p>StudyHub — منصة إنتاجية دراسية تجمع جدول مذاكرتك ومهامك واختباراتك في مكان واحد.</p>
            <p className="text-xs text-slate-400">الإصدار 1.0</p>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="مسح جميع البيانات"
        message="سيتم حذف جميع المهام وجلسات المذاكرة والاختبارات نهائياً. هل أنت متأكد؟"
        confirmLabel="نعم، امسح الكل"
        onConfirm={() => {
          clearAllData();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
