import { Menu, Moon, Plus, Sun } from 'lucide-react';
import type { NavView, ThemeMode } from '../types';

interface TopBarProps {
  activeView: NavView;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenMobileNav: () => void;
  onQuickAddDocument: () => void;
}

const VIEW_LABELS: Record<NavView, string> = {
  dashboard: 'Dashboard',
  archive: 'Document Archive',
  notes: 'Study Notes',
  quizzes: 'Quizzes & Review',
  aids: 'Subject Aids',
  syllabus: 'Syllabus & PYQs',
  preferences: 'Settings',
};

export function TopBar({
  activeView,
  theme,
  onToggleTheme,
  onOpenMobileNav,
  onQuickAddDocument,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-8 dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left: mobile menu button + breadcrumb */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-400 sm:inline dark:text-slate-500">
            NCERT Desk
          </span>
          <span
            aria-hidden="true"
            className="hidden text-slate-300 sm:inline dark:text-slate-700"
          >
            /
          </span>
          <span className="truncate font-medium text-slate-900 dark:text-slate-100">
            {VIEW_LABELS[activeView]}
          </span>
        </nav>
      </div>

      {/* Right: theme toggle + Add Material */}
      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onQuickAddDocument}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add Material</span>
        </button>
      </div>
    </header>
  );
}
