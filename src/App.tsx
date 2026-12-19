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
import { LogOut, Plus } from 'lucide-react';

export default function App() {
  const store = useStore();
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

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
            <button
              onClick={() => supabase.auth.signOut()}
              className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-2 font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut size={16} />
              تسجيل الخروج
            </button>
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
