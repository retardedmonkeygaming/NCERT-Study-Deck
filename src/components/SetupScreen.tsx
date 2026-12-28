import { ArrowRight, BookMarked, Check, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import {
  CBSE_SUBJECTS_BY_CLASS,
  CLASS_LEVELS,
  EXAM_TIERS,
  SENIOR_STREAM_PRESETS,
} from '../data/cbseSubjects';
import { saveStudentPreferences } from '../db';
import type { ClassLevel, ExamTier, StudentPreferences, ThemeMode } from '../types';

interface SetupScreenProps {
  initialPreferences: StudentPreferences;
  onToggleTheme: () => void;
  onComplete: () => void;
}

const SETUP_GOAL_OPTIONS = [30, 60, 90, 120];

export function SetupScreen({
  initialPreferences,
  onToggleTheme,
  onComplete,
}: SetupScreenProps) {
  const [firstName, setFirstName] = useState(initialPreferences.studentName);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialPreferences.classLevel);
  const [examTier, setExamTier] = useState<ExamTier>(initialPreferences.examTier);
  const [activeSubjects, setActiveSubjects] = useState<string[]>(() => {
    const validForClass = CBSE_SUBJECTS_BY_CLASS[initialPreferences.classLevel].all;
    const filtered = initialPreferences.activeSubjects.filter((s) =>
      validForClass.includes(s)
    );
    return filtered.length > 0
      ? filtered
      : [...CBSE_SUBJECTS_BY_CLASS[initialPreferences.classLevel].defaults];
  });
  const [dailyGoal, setDailyGoal] = useState<number>(
    initialPreferences.dailyStudyGoalMinutes || 60
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const catalog = CBSE_SUBJECTS_BY_CLASS[classLevel];
  const theme: ThemeMode = initialPreferences.theme;

  const handleSelectClass = (nextClass: ClassLevel) => {
    setClassLevel(nextClass);
    setActiveSubjects([...CBSE_SUBJECTS_BY_CLASS[nextClass].defaults]);
    setError(null);
  };

  const handleToggleSubject = (subject: string) => {
    setError(null);
    setActiveSubjects((prev) =>
      prev.includes(subject) ? prev.filter((item) => item !== subject) : [...prev, subject]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (activeSubjects.length === 0) {
      setError('Pick at least one subject to get started.');
      return;
    }

    const sanitizedGoal = Math.max(15, Math.min(480, Math.round(Number(dailyGoal) || 60)));

    setSaving(true);
    try {
      await saveStudentPreferences({
        studentName: firstName.trim(),
        classLevel,
        examTier,
        activeSubjects,
        dailyStudyGoalMinutes: sanitizedGoal,
        theme,
        hasCompletedSetup: true,
      });
      onComplete();
    } catch (err) {
      console.error('Setup save error:', err);
      setError('Could not save your choices. Please try again.');
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Minimal top header */}
      <header className="flex h-16 items-center justify-between px-6 sm:px-10">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white dark:bg-blue-500">
            <BookMarked className="h-4 w-4" />
          </span>
          <span className="font-[var(--font-display)] text-base font-bold tracking-tight text-slate-900 whitespace-nowrap dark:text-slate-50">
            NCERT Desk
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-50"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </header>

      {/* Centered onboarding form */}
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-12">
        <div className="w-full max-w-xl">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              Set up your study space
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Pick your class and subjects so everything is tailored for you. You can change these anytime.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
          >
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {/* 1. First Name */}
            <div>
              <label
                htmlFor="setup-first-name"
                className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                First Name
              </label>
              <input
                id="setup-first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="e.g., Aarav"
                maxLength={50}
                className="mt-2 h-11 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {/* 2. Class */}
            <div>
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Your Class
              </span>
              <div
                className="mt-2.5 grid grid-cols-5 gap-2"
                role="radiogroup"
                aria-label="Choose your class"
              >
                {CLASS_LEVELS.map((level) => {
                  const selected = classLevel === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectClass(level)}
                      className={`flex h-11 items-center justify-center rounded-lg border text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className="tabular-nums">Class {level}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Exam Level */}
            <div>
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Exam Level
              </span>
              <div
                className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                role="radiogroup"
                aria-label="Choose your exam level"
              >
                {EXAM_TIERS.map((tier) => {
                  const selected = examTier === tier.value;
                  return (
                    <button
                      key={tier.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setExamTier(tier.value)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selected
                          ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/35'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {tier.label}
                        </span>
                        {selected && (
                          <Check className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                        {tier.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Subjects */}
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Subjects
                </span>
                <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                  {activeSubjects.length} selected
                </span>
              </div>

              {classLevel >= 11 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {SENIOR_STREAM_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setActiveSubjects([...preset.subjects])}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 flex flex-wrap gap-2">
                {catalog.all.map((subject) => {
                  const selected = activeSubjects.includes(subject);
                  return (
                    <button
                      key={subject}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleToggleSubject(subject)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selected
                          ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-600'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      <span>{subject}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Daily Study Goal */}
            <div>
              <span className="block text-sm font-semibold text-slate-900 dark:text-slate-100">
                Daily Study Goal
              </span>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                {SETUP_GOAL_OPTIONS.map((mins) => {
                  const selected = dailyGoal === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDailyGoal(mins)}
                      className={`h-10 rounded-lg border px-3.5 font-mono text-sm font-medium tabular-nums transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        selected
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-slate-100 dark:bg-slate-100 dark:text-slate-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {mins} min
                    </button>
                  );
                })}

                <div className="flex items-center gap-1.5 pl-1">
                  <label htmlFor="setup-custom-goal" className="sr-only">
                    Custom study goal in minutes
                  </label>
                  <input
                    id="setup-custom-goal"
                    type="number"
                    min={15}
                    max={480}
                    step={5}
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                    className="h-10 w-20 rounded-lg border border-slate-200 bg-white px-2.5 text-center font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <span className="text-xs text-slate-500 dark:text-slate-400">min</span>
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-blue-500"
              >
                <span>{saving ? 'Getting things ready...' : 'Start Studying'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
