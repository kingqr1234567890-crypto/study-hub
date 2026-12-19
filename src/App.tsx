import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Sidebar, type PageId } from '@/components/layout/Sidebar';
import { Dashboard } from '@/pages/Dashboard';
import { Planner } from '@/pages/Planner';
import { Tasks } from '@/pages/Tasks';
import { Exams } from '@/pages/Exams';
import { Progress } from '@/pages/Progress';
import { SettingsPage } from '@/pages/Settings';
import { Auth } from '@/pages/Auth';
import { supabase } from '@/lib/supabase';
import { useStore } from '@/lib/store';
import { Bell, BellRing, LogOut, Plus } from 'lucide-react';

export default function App() {
  const store = useStore();
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [notifyOn, setNotifyOn] = useState(
    () => 'Notification' in window && Notification.permission === 'granted',
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setAuthLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      alert('المتصفح ده مش بيدعم الإشعارات');
      return;
    }
    const permission = await Notification.requestPermission();
    setNotifyOn(permission === 'granted');
    if (permission === 'granted') {
      new Notification('StudyHub', { body: 'التذكيرات اشتغلت ✅ هنفكرك بالمهام والاختبارات القريبة' });
    } else {
      alert('الإشعارات مقفولة من إعدادات المتصفح، فعّلها للموقع ده');
    }
  };

  useEffect(() => {
    if (!session || !notifyOn) return;

    const check = () => {
      const today = new Date().toISOString().slice(0, 10);
      const tomorrowDate = new Date();
      tomorrowDate.setDate(tomorrowDate.getDate() + 1);
      const tomorrow = tomorrowDate.toISOString().slice(0, 10);

      const sentKey = 'studyhub.notified.' + today;
      let sent: string[] = [];
      try { sent = JSON.parse(localStorage.getItem(sentKey) || '[]'); } catch { sent = []; }

      const notify = (id: string, title: string, body: string) => {
        if (sent.includes(id)) return;
        sent.push(id);
        new Notification(title, { body });
      };

      store.tasks
        .filter((t) => t.status !== 'completed' && (t.dueDate === today || t.dueDate === tomorrow))
        .forEach((t) => notify('task-' + t.id, 'StudyHub: مهمة ' + (t.dueDate === today ? 'اليوم' : 'بكرة'), t.title));

      store.exams
        .filter((e) => e.date === today || e.date === tomorrow)
        .forEach((e) => notify('exam-' + e.id, 'StudyHub: اختبار ' + (e.date === today ? 'اليوم' : 'بكرة'), e.title));

      try { localStorage.setItem(sentKey, JSON.stringify(sent)); } catch { /* ignore */ }
    };

    const first = setTimeout(check, 3000);
    const timer = setInterval(check, 15 * 60 * 1000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [session, notifyOn, store.tasks, store.exams]);

  const quickAdd = () => {
    setPage('tasks');
    setMobileOpen(false);
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-semibold text-slate-500">جاري التحميل...</p>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  const userName =
    (session.user.user_metadata?.full_name as string) || session.user.email;

  return (
    <div className="min-h-screen">
      <Sidebar
        active={page}
        onNavigate={setPage}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen((o) => !o)}
      />

      <main className="px-4 pb-24 pt-20 sm:px-6 lg:mr-64 lg:px-10 lg:pt-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="font-bold">أهلًا، {userName} 👋</p>
            <div className="flex items-center gap-2">
              <button
                onClick={enableNotifications}
                className="flex items-center gap-2 rounded-2xl bg-primary/10 px-4 py-2 font-semibold text-primary transition hover:bg-primary/20"
              >
                {notifyOn ? <BellRing size={16} /> : <Bell size={16} />}
                {notifyOn ? 'التذكيرات شغالة' : 'فعّل التذكيرات'}
              </button>
              <button
                onClick={() => supabase.auth.signOut()}
                className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-100"
              >
                <LogOut size={16} />
                تسجيل الخروج
              </button>
            </div>
          </div>

          {page === 'dashboard' && <Dashboard store={store} onNavigate={setPage} />}
          {page === 'planner' && <Planner store={store} />}
          {page === 'tasks' && <Tasks store={store} />}
          {page === 'exams' && <Exams store={store} />}
          {page === 'progress' && <Progress store={store} />}
          {page === 'settings' && <SettingsPage store={store} />}
        </div>
      </main>

      {/* Floating quick-add button (mobile) */}
      <button
        onClick={quickAdd}
        className="fixed bottom-6 left-6 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-xl shadow-primary/35 transition-transform hover:scale-105 active:scale-95 lg:hidden"
        aria-label="إضافة مهمة سريعة"
      >
        <Plus size={26} />
      </button>
    </div>
  );
}
