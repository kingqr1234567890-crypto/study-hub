import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  BookOpenCheck,
  TrendingUp,
  Settings as SettingsIcon,
  GraduationCap,
  Menu,
  X,
} from 'lucide-react';

export type PageId = 'dashboard' | 'planner' | 'tasks' | 'exams' | 'progress' | 'settings';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'planner', label: 'جدول المذاكرة', icon: CalendarDays },
  { id: 'tasks', label: 'المهام', icon: CheckSquare },
  { id: 'exams', label: 'الاختبارات', icon: BookOpenCheck },
  { id: 'progress', label: 'الإنجازات', icon: TrendingUp },
  { id: 'settings', label: 'الإعدادات', icon: SettingsIcon },
];

interface SidebarProps {
  active: PageId;
  onNavigate: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-turquoise text-white shadow-lg shadow-primary/30">
        <GraduationCap size={22} />
      </div>
      <div>
        <span className="block text-lg font-extrabold leading-tight">StudyHub</span>
        <span className="block text-[11px] text-slate-400">نظّم دراستك، واصنع نجاحك</span>
      </div>
    </div>
  );
}

export function Sidebar({ active, onNavigate, mobileOpen, onCloseMobile }: SidebarProps) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen && isMobile ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen, isMobile]);

  const navList = (
    <nav className="flex-1 space-y-1.5 overflow-y-auto px-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button
            key={item.id}
            onClick={() => {
              onNavigate(item.id);
              onCloseMobile();
            }}
            className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-all ${
              isActive
                ? 'bg-primary text-white shadow-lg shadow-primary/25'
                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white'
            }`}
          >
            <Icon size={19} className={isActive ? '' : 'transition-transform group-hover:scale-110'} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-slate-100 p-4 dark:border-white/5">
      <div className="rounded-xl bg-gradient-to-l from-turquoise/10 to-primary/10 p-3.5 text-center">
        <p className="text-xs font-semibold leading-relaxed text-slate-600 dark:text-slate-300">
          «الانتظام أهم من الحماس المؤقت»
        </p>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {/* Top bar */}
        <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md dark:bg-[#0B1122]/90 lg:hidden">
          <button onClick={onCloseMobile} className="icon-btn" aria-label="فتح القائمة">
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Brand />
          <div className="w-10" />
        </header>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onCloseMobile} aria-hidden="true" />
            <aside className="absolute inset-y-0 right-0 z-10 flex w-72 flex-col bg-white pt-20 shadow-2xl dark:bg-[#10182E] animate-fade-up">
              {navList}
              {footer}
            </aside>
          </div>
        )}
      </>
    );
  }

  return (
    <aside className="fixed inset-y-0 right-0 z-30 flex w-64 flex-col border-l border-slate-100 bg-white py-6 dark:border-white/5 dark:bg-[#10182E]">
      <div className="px-5 pb-6">
        <Brand />
      </div>
      {navList}
      {footer}
    </aside>
  );
}
