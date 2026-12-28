import { useLiveQuery } from 'dexie-react-hooks';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { DocumentArchiveView } from './components/DocumentArchiveView';
import { PlaceholderView } from './components/PlaceholderView';
import { PreferencesView } from './components/PreferencesView';
import { SetupScreen } from './components/SetupScreen';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  createDefaultPreferences,
  db,
  ensurePreferences,
  PREFERENCES_SINGLETON_ID,
  updateThemePreference,
} from './db';
import type { NavView, ThemeMode } from './types';

function applyThemeToDocument(theme: ThemeMode) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    localStorage.setItem('ncert-desk-theme', theme);
  } catch {
    // Ignore storage restriction
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [archiveSubjectFilter, setArchiveSubjectFilter] = useState<string | undefined>(undefined);
  const [archiveOpenDocId, setArchiveOpenDocId] = useState<number | null>(null);
  const [openCreateNonce, setOpenCreateNonce] = useState(0);

  useEffect(() => {
    void ensurePreferences();
  }, []);

  const livePreferences = useLiveQuery(
    () => db.preferences.get(PREFERENCES_SINGLETON_ID),
    []
  );

  const liveDocuments = useLiveQuery(() => db.documents.toArray(), []);

  const preferences = livePreferences ?? createDefaultPreferences();
  const allDocuments = liveDocuments ?? [];

  const activeClassDocuments = useMemo(
    () => allDocuments.filter((doc) => doc.classLevel === preferences.classLevel),
    [allDocuments, preferences.classLevel]
  );

  useEffect(() => {
    if (livePreferences) {
      applyThemeToDocument(livePreferences.theme);
    }
  }, [livePreferences?.theme]);

  const handleToggleTheme = async () => {
    const nextTheme: ThemeMode = preferences.theme === 'dark' ? 'light' : 'dark';
    applyThemeToDocument(nextTheme);
    await updateThemePreference(nextTheme);
  };

  const handleThemePreview = (nextTheme: ThemeMode) => {
    applyThemeToDocument(nextTheme);
  };

  const handleNavigateToArchive = (subjectFilter?: string) => {
    setArchiveSubjectFilter(subjectFilter);
    setArchiveOpenDocId(null);
    setActiveView('archive');
  };

  const handleOpenDocument = (docId: number) => {
    setArchiveSubjectFilter(undefined);
    setArchiveOpenDocId(docId);
    setActiveView('archive');
  };

  const handleQuickAddDocument = () => {
    setArchiveOpenDocId(null);
    setActiveView('archive');
    setOpenCreateNonce((prev) => prev + 1);
  };

  const handleConsumeDeepLink = useCallback(() => {
    setArchiveSubjectFilter(undefined);
    setArchiveOpenDocId(null);
  }, []);

  const isHydrating = livePreferences === undefined || liveDocuments === undefined;

  // Show loading skeleton briefly while reading saved preferences
  if (isHydrating) {
    return (
      <div
        className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950"
        aria-busy="true"
        aria-label="Loading"
      >
        <div className="h-6 w-36 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  // First-time setup screen when hasCompletedSetup is false
  if (!preferences.hasCompletedSetup) {
    return (
      <SetupScreen
        initialPreferences={preferences}
        onToggleTheme={handleToggleTheme}
        onComplete={() => setActiveView('dashboard')}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activeView={activeView}
        onSelectView={(view) => {
          setActiveView(view);
          if (view !== 'archive') {
            setArchiveSubjectFilter(undefined);
            setArchiveOpenDocId(null);
          }
        }}
        preferences={preferences}
        activeClassDocCount={activeClassDocuments.length}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeView={activeView}
          theme={preferences.theme}
          onToggleTheme={handleToggleTheme}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onQuickAddDocument={handleQuickAddDocument}
        />

        <main className="flex-1 px-4 py-8 sm:px-8 lg:px-10">
          {activeView === 'dashboard' ? (
            <DashboardView
              preferences={preferences}
              documents={activeClassDocuments}
              onNavigateToArchive={handleNavigateToArchive}
              onOpenDocument={handleOpenDocument}
              onNavigateToPreferences={() => setActiveView('preferences')}
              onQuickAddDocument={handleQuickAddDocument}
            />
          ) : activeView === 'archive' ? (
            <DocumentArchiveView
              preferences={preferences}
              documents={allDocuments}
              initialSubjectFilter={archiveSubjectFilter}
              initialOpenDocId={archiveOpenDocId}
              openCreateNonce={openCreateNonce}
              onConsumeDeepLink={handleConsumeDeepLink}
            />
          ) : activeView === 'preferences' ? (
            <PreferencesView
              preferences={preferences}
              onThemePreview={handleThemePreview}
            />
          ) : (
            <PlaceholderView
              moduleId={activeView}
              preferences={preferences}
              activeClassDocCount={activeClassDocuments.length}
              onNavigateToArchive={() => handleNavigateToArchive()}
              onNavigateToPreferences={() => setActiveView('preferences')}
            />
          )}
        </main>
      </div>
    </div>
  );
}
