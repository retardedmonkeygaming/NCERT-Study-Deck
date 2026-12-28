import { ArrowRight, BookOpen, Plus, SlidersHorizontal } from 'lucide-react';
import { DOC_TYPES } from '../data/cbseSubjects';
import type { ArchiveDocument, DocType, StudentPreferences } from '../types';

interface DashboardViewProps {
  preferences: StudentPreferences;
  documents: ArchiveDocument[];
  onNavigateToArchive: (subjectFilter?: string) => void;
  onOpenDocument: (docId: number) => void;
  onNavigateToPreferences: () => void;
  onQuickAddDocument: () => void;
}

function formatShortDate(timestamp: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function DashboardView({
  preferences,
  documents,
  onNavigateToArchive,
  onOpenDocument,
  onNavigateToPreferences,
  onQuickAddDocument,
}: DashboardViewProps) {
  const totalDocs = documents.length;

  // Build counts per subject for the student's active Class
  const subjectCountMap = new Map<string, number>();
  for (const subject of preferences.activeSubjects) {
    subjectCountMap.set(subject, 0);
  }
  for (const doc of documents) {
    subjectCountMap.set(doc.subject, (subjectCountMap.get(doc.subject) ?? 0) + 1);
  }

  const subjectRows = Array.from(subjectCountMap.entries()).map(([subject, count]) => ({
    subject,
    count,
    isActive: preferences.activeSubjects.includes(subject),
  }));

  subjectRows.sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
    if (b.count !== a.count) return b.count - a.count;
    return a.subject.localeCompare(b.subject);
  });

  const maxSubjectCount = Math.max(1, ...subjectRows.map((r) => r.count));
  const coveredActiveSubjects = preferences.activeSubjects.filter(
    (subj) => (subjectCountMap.get(subj) ?? 0) > 0
  ).length;

  const docTypeCounts: Record<DocType, number> = {
    Textbook: 0,
    'Class Notes': 0,
    PYQ: 0,
    Worksheet: 0,
  };
  for (const doc of documents) {
    if (doc.docType in docTypeCounts) {
      docTypeCounts[doc.docType] += 1;
    }
  }

  const recentDocuments = [...documents]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  const displayName = preferences.studentName.trim();

  return (
    <div className="mx-auto max-w-6xl space-y-9">
      {/* Greeting header */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {displayName ? `Hi, ${displayName}` : 'Welcome back'}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-medium text-slate-900 tabular-nums dark:text-slate-200">
              Class {preferences.classLevel}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>{preferences.examTier}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="tabular-nums">
              {preferences.activeSubjects.length}{' '}
              {preferences.activeSubjects.length === 1 ? 'Subject' : 'Subjects'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToPreferences}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:self-auto whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4 shrink-0" />
          <span>Settings</span>
        </button>
      </section>

      {/* Clean KPI strip */}
      <section aria-label="Study summary">
        <div className="grid grid-cols-1 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          <div className="p-6">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Class {preferences.classLevel} Materials
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {totalDocs}
            </p>
          </div>

          <div className="border-t border-slate-200 p-6 sm:border-t-0 sm:border-l lg:border-l-0 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Daily Study Goal
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {preferences.dailyStudyGoalMinutes}
              <span className="ml-1.5 font-sans text-base font-normal text-slate-500 dark:text-slate-400">
                min
              </span>
            </p>
          </div>

          <div className="border-t border-slate-200 p-6 lg:border-t-0 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Subjects Started
            </p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
              {coveredActiveSubjects}
              <span className="font-sans text-lg font-normal text-slate-400 dark:text-slate-500">
                {' '}
                / {preferences.activeSubjects.length}
              </span>
            </p>
          </div>

          <div className="border-t border-slate-200 p-6 sm:border-l lg:border-t-0 lg:border-l-0 dark:border-slate-800">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              By Type
            </p>
            <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {DOC_TYPES.map((type) => (
                <div key={type} className="flex items-center justify-between gap-2">
                  <dt className="truncate text-slate-600 dark:text-slate-400">{type}</dt>
                  <dd className="font-mono font-medium text-slate-900 tabular-nums dark:text-slate-100">
                    {docTypeCounts[type]}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Main 2-column split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Materials by Subject */}
        <section className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              By Subject
            </h2>
            <button
              type="button"
              onClick={() => onNavigateToArchive()}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 whitespace-nowrap shrink-0 dark:text-blue-400 dark:hover:text-blue-300"
            >
              <span>Open archive</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {subjectRows.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No subjects selected yet.
                </p>
                <button
                  type="button"
                  onClick={onNavigateToPreferences}
                  className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 dark:hover:bg-blue-500"
                >
                  Choose Subjects
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {subjectRows.map((row) => {
                  const widthPct =
                    row.count === 0 ? 0 : Math.max(8, Math.round((row.count / maxSubjectCount) * 100));
                  return (
                    <button
                      key={row.subject}
                      type="button"
                      onClick={() => onNavigateToArchive(row.subject)}
                      className="group flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 dark:hover:bg-slate-800/50"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                            {row.subject}
                          </span>
                          {!row.isActive && (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              Other
                            </span>
                          )}
                        </div>
                        <div className="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-200 dark:bg-blue-500"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="font-mono text-sm font-medium text-slate-900 tabular-nums dark:text-slate-100">
                          {row.count}
                        </span>
                        <span className="w-10 text-xs text-slate-400 dark:text-slate-500">
                          {row.count === 1 ? 'note' : 'notes'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Recent Materials */}
        <section className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              Recent Materials
            </h2>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            {recentDocuments.length === 0 ? (
              <div className="px-6 py-11 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <p className="mx-auto mt-4 max-w-xs text-sm text-slate-600 dark:text-slate-400">
                  No study materials yet. Add your first note or chapter to get started.
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={onQuickAddDocument}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap dark:hover:bg-blue-500"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Material</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {recentDocuments.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => doc.id !== undefined && onOpenDocument(doc.id)}
                    className="group block w-full px-5 py-4 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600 dark:hover:bg-slate-800/50"
                  >
                    <p className="truncate text-sm font-medium text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {doc.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span>{doc.subject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.docType}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatShortDate(doc.createdAt)}</span>
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
