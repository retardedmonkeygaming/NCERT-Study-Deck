import {
  Archive,
  CheckSquare,
  Compass,
  ListChecks,
  NotebookPen,
  SlidersHorizontal,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { NavView, StudentPreferences } from '../types';

type PlaceholderModuleId = Extract<NavView, 'notes' | 'quizzes' | 'aids' | 'syllabus'>;

interface PlaceholderViewProps {
  moduleId: PlaceholderModuleId;
  preferences: StudentPreferences;
  activeClassDocCount: number;
  onNavigateToArchive: () => void;
  onNavigateToPreferences: () => void;
}

interface ModuleSpec {
  title: string;
  summary: string;
  icon: ComponentType<{ className?: string }>;
  highlights: string[];
}

const MODULE_SPECS: Record<PlaceholderModuleId, ModuleSpec> = {
  notes: {
    title: 'Study Notes',
    summary:
      'Write clean revision sheets, save key definitions, and keep chapter summaries next to your study materials.',
    icon: NotebookPen,
    highlights: [
      'Chapter-by-chapter notebooks for every subject',
      'Highlight key terms and formulas for quick revision',
      'Read your chapters and write notes side by side',
    ],
  },
  quizzes: {
    title: 'Quizzes & Review',
    summary:
      'Test yourself with flashcards and quick practice sets so important concepts stick before exams.',
    icon: CheckSquare,
    highlights: [
      'Make your own question-and-answer flashcards',
      'Smart daily review reminders for tricky topics',
      'Short timed practice drills by chapter',
    ],
  },
  aids: {
    title: 'Subject Aids',
    summary:
      'Handy reference sheets and quick study tools tailored to your CBSE subjects.',
    icon: Compass,
    highlights: [
      'Quick formula sheets for Maths, Physics, and Chemistry',
      'Unit converter, trigonometric values, and periodic table',
      'Key definitions and important diagram checklists',
    ],
  },
  syllabus: {
    title: 'Syllabus & PYQs',
    summary:
      'Keep track of finished chapters and organise past board questions by topic and marks.',
    icon: ListChecks,
    highlights: [
      'Complete CBSE chapter checklist for your class',
      'Track 1-mark, 3-mark, 5-mark, and case-study questions',
      'Jump straight from any chapter to your saved PYQs',
    ],
  },
};

export function PlaceholderView({
  moduleId,
  preferences,
  activeClassDocCount,
  onNavigateToArchive,
  onNavigateToPreferences,
}: PlaceholderViewProps) {
  const spec = MODULE_SPECS[moduleId];
  const Icon = spec.icon;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Coming soon
        </p>
        <div className="mt-2 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <Icon className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {spec.title}
          </h1>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {spec.summary}
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          What you’ll be able to do here
        </h2>
        <ul className="mt-4 divide-y divide-slate-200 text-sm text-slate-600 dark:divide-slate-800 dark:text-slate-400">
          {spec.highlights.map((item, idx) => (
            <li key={item} className="flex items-baseline gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                0{idx + 1}.
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            In the meantime, keep building your archive
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Class {preferences.classLevel} ·{' '}
            <span className="font-mono tabular-nums">{activeClassDocCount}</span>{' '}
            {activeClassDocCount === 1 ? 'material saved' : 'materials saved'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onNavigateToArchive}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap dark:hover:bg-blue-500"
          >
            <Archive className="h-4 w-4 shrink-0" />
            <span>Open Archive</span>
          </button>
          <button
            type="button"
            onClick={onNavigateToPreferences}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" />
            <span>Settings</span>
          </button>
        </div>
      </section>
    </div>
  );
}
