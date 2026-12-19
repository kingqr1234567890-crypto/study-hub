import { useState } from 'react';
import { Sidebar, type PageId } from '@/components/layout/Sidebar';
import { Dashboard } from '@/pages/Dashboard';
import { Planner } from '@/pages/Planner';
import { Tasks } from '@/pages/Tasks';
import { Exams } from '@/pages/Exams';
import { Progress } from '@/pages/Progress';
import { SettingsPage } from '@/pages/Settings';
import { useStore } from '@/lib/store';
import { Plus } from 'lucide-react';

export default function App() {
  const store = useStore();
  const [page, setPage] = useState<PageId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const quickAdd = () => {
    setPage('tasks');
    setMobileOpen(false);
  };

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
