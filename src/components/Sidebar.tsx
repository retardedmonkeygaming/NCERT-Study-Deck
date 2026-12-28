import {
  Archive,
  BookMarked,
  CheckSquare,
  Compass,
  LayoutDashboard,
  ListChecks,
  NotebookPen,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { NavView, StudentPreferences } from '../types';

interface SidebarProps {
  activeView: NavView;
  onSelectView: (view: NavView) => void;
  preferences: StudentPreferences;
  activeClassDocCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItemConfig {
  id: NavView;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const CORE_NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'archive', label: 'Document Archive', icon: Archive },
];

const UPCOMING_NAV_ITEMS: NavItemConfig[] = [
  { id: 'notes', label: 'Study Notes', icon: NotebookPen },
  { id: 'quizzes', label: 'Quizzes & Review', icon: CheckSquare },
  { id: 'aids', label: 'Subject Aids', icon: Compass },
  { id: 'syllabus', label: 'Syllabus & PYQs', icon: ListChecks },
];

export function Sidebar({
  activeView,
  onSelectView,
  preferences,
  activeClassDocCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleNavClick = (view: NavView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const renderNavItem = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = activeView === item.id;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        aria-current={isActive ? 'page' : undefined}
        className={`group flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isActive
            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
        }`}
      >
        <span className="flex items-center gap-3 truncate">
          <Icon
            className={`h-4 w-4 shrink-0 ${
              isActive
                ? 'text-white dark:text-slate-950'
                : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
            }`}
          />
          <span className="truncate whitespace-nowrap">{item.label}</span>
        </span>
        {item.id === 'archive' && (
          <span
            className={`ml-2 font-mono text-xs tabular-nums ${
              isActive
                ? 'text-slate-300 dark:text-slate-600'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {activeClassDocCount}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900">
      {/* Brand header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="flex items-center gap-2.5 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white dark:bg-blue-500">
            <BookMarked className="h-4 w-4" />
          </span>
          <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
            NCERT Desk
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <div className="space-y-1">{CORE_NAV_ITEMS.map(renderNavItem)}</div>

        <div className="mt-7">
          <p className="mb-2 px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
            Coming Soon
          </p>
          <div className="space-y-1">{UPCOMING_NAV_ITEMS.map(renderNavItem)}</div>
        </div>

        <div className="mt-7 border-t border-slate-200 pt-5 dark:border-slate-800">
          {renderNavItem({
            id: 'preferences',
            label: 'Settings',
            icon: SlidersHorizontal,
          })}
        </div>
      </nav>

      {/* Student summary footer */}
      <div className="shrink-0 border-t border-slate-200 p-4 dark:border-slate-800">
        <button
          type="button"
          onClick={() => handleNavClick('preferences')}
          className="w-full rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800/70"
        >
          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
            {preferences.studentName.trim() || 'Student'}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">Class {preferences.classLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{preferences.examTier}</span>
          </p>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 lg:block dark:border-slate-800">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 shadow-xl dark:border-slate-800">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
