import { Check, Moon, RotateCcw, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CBSE_SUBJECTS_BY_CLASS,
  CLASS_LEVELS,
  EXAM_TIERS,
  SENIOR_STREAM_PRESETS,
} from '../data/cbseSubjects';
import { resetSetupFlag, saveStudentPreferences } from '../db';
import type { ClassLevel, ExamTier, StudentPreferences, ThemeMode } from '../types';

interface PreferencesViewProps {
  preferences: StudentPreferences;
  onThemePreview: (theme: ThemeMode) => void;
}

const GOAL_PRESETS = [30, 60, 90, 120, 180];

export function PreferencesView({ preferences, onThemePreview }: PreferencesViewProps) {
  const [studentName, setStudentName] = useState(preferences.studentName);
  const [classLevel, setClassLevel] = useState<ClassLevel>(preferences.classLevel);
  const [examTier, setExamTier] = useState<ExamTier>(preferences.examTier);
  const [activeSubjects, setActiveSubjects] = useState<string[]>(preferences.activeSubjects);
  const [dailyGoal, setDailyGoal] = useState<number>(preferences.dailyStudyGoalMinutes);
  const [theme, setTheme] = useState<ThemeMode>(preferences.theme);

  const [classChangeNotice, setClassChangeNotice] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resettingSetup, setResettingSetup] = useState(false);

  // Sync theme if toggled from TopBar while on Settings
  useEffect(() => {
    setTheme(preferences.theme);
  }, [preferences.theme]);

  const catalog = CBSE_SUBJECTS_BY_CLASS[classLevel];

  const hasUnsavedChanges =
    studentName !== preferences.studentName ||
    classLevel !== preferences.classLevel ||
    examTier !== preferences.examTier ||
    dailyGoal !== preferences.dailyStudyGoalMinutes ||
    theme !== preferences.theme ||
    JSON.stringify([...activeSubjects].sort()) !==
      JSON.stringify([...preferences.activeSubjects].sort());

  const handleClassSelect = (nextClass: ClassLevel) => {
    setClassLevel(nextClass);
    const nextDefaults = [...CBSE_SUBJECTS_BY_CLASS[nextClass].defaults];
    setActiveSubjects(nextDefaults);
    setClassChangeNotice(`Default subjects for Class ${nextClass} selected below.`);
    setSaveState('idle');
  };

  const handleToggleSubject = (subject: string) => {
    setClassChangeNotice(null);
    setSaveState('idle');
    setActiveSubjects((prev) =>
      prev.includes(subject) ? prev.filter((item) => item !== subject) : [...prev, subject]
    );
  };

  const handleApplyStreamPreset = (subjects: string[]) => {
    setActiveSubjects([...subjects]);
    setClassChangeNotice(null);
    setSaveState('idle');
  };

  const handleResetSubjectsToDefault = () => {
    setActiveSubjects([...catalog.defaults]);
    setClassChangeNotice(null);
    setSaveState('idle');
  };

  const handleThemeSelect = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    onThemePreview(nextTheme);
    setSaveState('idle');
  };

  const handleDiscard = () => {
    setStudentName(preferences.studentName);
    setClassLevel(preferences.classLevel);
    setExamTier(preferences.examTier);
    setActiveSubjects([...preferences.activeSubjects]);
    setDailyGoal(preferences.dailyStudyGoalMinutes);
    setTheme(preferences.theme);
    onThemePreview(preferences.theme);
    setClassChangeNotice(null);
    setErrorMessage(null);
    setSaveState('idle');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const sanitizedGoal = Math.max(15, Math.min(720, Math.round(Number(dailyGoal) || 60)));
    if (activeSubjects.length === 0) {
      setErrorMessage('Pick at least one subject before saving.');
      setSaveState('error');
      return;
    }

    setSaveState('saving');
    try {
      await saveStudentPreferences({
        studentName: studentName.trim(),
        classLevel,
        examTier,
        activeSubjects,
        dailyStudyGoalMinutes: sanitizedGoal,
        theme,
        hasCompletedSetup: true,
      });
      setDailyGoal(sanitizedGoal);
      setClassChangeNotice(null);
      setSaveState('saved');
    } catch (err) {
      console.error('Failed to save settings:', err);
      setErrorMessage('Could not save your changes. Please try again.');
      setSaveState('error');
    }
  };

  const handleResetSetup = async () => {
    setResettingSetup(true);
    try {
      await resetSetupFlag();
    } finally {
      setResettingSetup(false);
    }
  };

  const formattedGoalSummary = (() => {
    const valid = Math.max(0, Number(dailyGoal) || 0);
    const h = Math.floor(valid / 60);
    const m = valid % 60;
    if (h === 0) return `${m} min a day`;
    if (m === 0) return `${h} ${h === 1 ? 'hr' : 'hrs'} a day`;
    return `${h}h ${m}m a day`;
  })();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Update your class, subjects, and study goal anytime.
        </p>
      </header>

      <form onSubmit={handleSave} className="divide-y divide-slate-200 dark:divide-slate-800">
        {/* 1. First Name */}
        <section className="py-7">
          <label
            htmlFor="student-name"
            className="block text-sm font-semibold text-slate-900 dark:text-slate-50"
          >
            First Name
          </label>
          <input
            id="student-name"
            type="text"
            value={studentName}
            onChange={(e) => {
              setStudentName(e.target.value);
              setSaveState('idle');
            }}
            placeholder="e.g., Ananya"
            maxLength={60}
            className="mt-2.5 h-11 w-full max-w-md rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </section>

        {/* 2. Class & Exam Level */}
        <section className="space-y-7 py-7">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Class
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Your Dashboard and Document Archive focus on the class you pick here.
            </p>

            <div className="mt-3 grid grid-cols-5 gap-2.5" role="radiogroup" aria-label="Class">
              {CLASS_LEVELS.map((level) => {
                const selected = classLevel === level;
                return (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleClassSelect(level)}
                    className={`flex h-11 items-center justify-center rounded-lg border text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      selected
                        ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="tabular-nums">Class {level}</span>
                  </button>
                );
              })}
            </div>

            {classChangeNotice && (
              <p className="mt-2.5 text-xs text-blue-700 dark:text-blue-400">
                {classChangeNotice}
              </p>
            )}
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Exam Level
            </h2>

            <div
              className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3"
              role="radiogroup"
              aria-label="Exam Level"
            >
              {EXAM_TIERS.map((tier) => {
                const selected = examTier === tier.value;
                return (
                  <button
                    key={tier.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setExamTier(tier.value);
                      setSaveState('idle');
                    }}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                      selected
                        ? 'border-blue-600 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tier.label}
                      </span>
                      {selected && (
                        <Check className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      )}
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tier.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Subjects */}
        <section className="py-7">
          <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Subjects
              </h2>
              <p className="mt-0.5 text-sm text-slate-500 tabular-nums dark:text-slate-400">
                {activeSubjects.length} of {catalog.all.length} selected for Class {classLevel}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetSubjectsToDefault}
              className="inline-flex h-9 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Use Default Subjects</span>
            </button>
          </div>

          {classLevel >= 11 && (
            <div className="mb-3.5 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Streams:</span>
              {SENIOR_STREAM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyStreamPreset(preset.subjects)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {catalog.all.map((subject) => {
              const isSelected = activeSubjects.includes(subject);
              return (
                <button
                  key={subject}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleToggleSubject(subject)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span>{subject}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Daily Study Goal */}
        <section className="py-7">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Daily Study Goal
          </h2>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {GOAL_PRESETS.map((preset) => {
              const active = dailyGoal === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setDailyGoal(preset);
                    setSaveState('idle');
                  }}
                  className={`h-10 rounded-lg border px-3.5 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {preset} min
                </button>
              );
            })}

            <div className="flex items-center gap-2 pl-1">
              <label htmlFor="daily-study-goal" className="sr-only">
                Custom daily study goal in minutes
              </label>
              <input
                id="daily-study-goal"
                type="number"
                min={15}
                max={720}
                step={5}
                value={dailyGoal}
                onChange={(e) => {
                  setDailyGoal(Number(e.target.value));
                  setSaveState('idle');
                }}
                className="h-10 w-24 rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {formattedGoalSummary}
              </span>
            </div>
          </div>
        </section>

        {/* 5. Theme */}
        <section className="py-7">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Theme
          </h2>

          <div className="mt-3 inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => handleThemeSelect('light')}
              className={`inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Sun className="h-4 w-4" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => handleThemeSelect('dark')}
              className={`inline-flex h-9 items-center gap-2 rounded-md px-4 text-sm font-medium transition-colors whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Moon className="h-4 w-4" />
              <span>Dark</span>
            </button>
          </div>
        </section>

        {/* Save Bar */}
        <section className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-h-[20px] text-sm">
            {saveState === 'saved' && !hasUnsavedChanges && (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                Changes saved
              </span>
            )}
            {saveState === 'error' && errorMessage && (
              <span className="font-medium text-red-600 dark:text-red-400">
                {errorMessage}
              </span>
            )}
            {hasUnsavedChanges && saveState !== 'error' && (
              <span className="text-slate-500 dark:text-slate-400">
                You have unsaved changes.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saveState === 'saving'}
              className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap dark:hover:bg-blue-500"
            >
              {saveState === 'saving' ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </section>

        {/* Reset Setup */}
        <section className="flex flex-col gap-3 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              First-Time Setup
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Reopen the welcome setup screen to pick your class and subjects from scratch.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetSetup}
            disabled={resettingSetup}
            className="inline-flex h-10 items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 sm:self-auto whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>{resettingSetup ? 'Opening...' : 'Reset Setup'}</span>
          </button>
        </section>
      </form>
    </div>
  );
}
