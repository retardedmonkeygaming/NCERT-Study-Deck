import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CBSE_SUBJECTS_BY_CLASS, CLASS_LEVELS, DOC_TYPES } from '../data/cbseSubjects';
import type {
  ArchiveDocument,
  ClassLevel,
  DocType,
  NewArchiveDocument,
  StudentPreferences,
} from '../types';

interface DocumentFormModalProps {
  isOpen: boolean;
  initialDocument?: ArchiveDocument | null;
  preferences: StudentPreferences;
  defaultSubject?: string;
  onClose: () => void;
  onSave: (doc: NewArchiveDocument, existingId?: number) => Promise<void>;
}

export function DocumentFormModal({
  isOpen,
  initialDocument,
  preferences,
  defaultSubject,
  onClose,
  onSave,
}: DocumentFormModalProps) {
  const isEditing = Boolean(initialDocument?.id);

  const [title, setTitle] = useState('');
  const [classLevel, setClassLevel] = useState<ClassLevel>(preferences.classLevel);
  const [subject, setSubject] = useState('');
  const [chapter, setChapter] = useState('');
  const [docType, setDocType] = useState<DocType>('Class Notes');
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialDocument) {
      setTitle(initialDocument.title);
      setClassLevel(initialDocument.classLevel);
      setSubject(initialDocument.subject);
      setChapter(initialDocument.chapter);
      setDocType(initialDocument.docType);
      setTagsInput(initialDocument.tags.join(', '));
      setContent(initialDocument.content);
    } else {
      const targetClass = preferences.classLevel;
      const availableSubjects =
        preferences.activeSubjects.length > 0
          ? preferences.activeSubjects
          : CBSE_SUBJECTS_BY_CLASS[targetClass].all;
      const initialSubj =
        defaultSubject && defaultSubject !== 'All'
          ? defaultSubject
          : availableSubjects[0] ?? 'Mathematics';

      setTitle('');
      setClassLevel(targetClass);
      setSubject(initialSubj);
      setChapter('');
      setDocType('Class Notes');
      setTagsInput('');
      setContent('');
    }
    setError(null);
    setSubmitting(false);
  }, [isOpen, initialDocument, preferences, defaultSubject]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const classCatalogSubjects = CBSE_SUBJECTS_BY_CLASS[classLevel].all;
  const subjectOptions = Array.from(
    new Set([
      ...(classLevel === preferences.classLevel ? preferences.activeSubjects : []),
      ...classCatalogSubjects,
      ...(subject ? [subject] : []),
    ])
  );

  const handleClassChange = (nextClass: ClassLevel) => {
    setClassLevel(nextClass);
    const nextCatalog = CBSE_SUBJECTS_BY_CLASS[nextClass].all;
    if (!nextCatalog.includes(subject)) {
      setSubject(nextCatalog[0] ?? 'Mathematics');
    }
  };

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }
    if (!subject.trim()) {
      setError('Please choose a subject.');
      return;
    }
    if (!content.trim()) {
      setError('Please write or paste your notes.');
      return;
    }

    const parsedTags = Array.from(
      new Set(
        tagsInput
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      )
    );

    setSubmitting(true);
    try {
      await onSave(
        {
          title: title.trim(),
          classLevel,
          subject: subject.trim(),
          chapter: chapter.trim() || 'General',
          docType,
          tags: parsedTags,
          content: content.trim(),
        },
        initialDocument?.id
      );
      onClose();
    } catch (err) {
      console.error('Failed to save material:', err);
      setError('Could not save this material. Please try again.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-[1px]"
        onClick={() => !submitting && onClose()}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2
            id="doc-modal-title"
            className="text-lg font-semibold text-slate-900 dark:text-slate-50"
          >
            {isEditing ? 'Edit Study Material' : 'Add Study Material'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {/* Title */}
            <div>
              <label
                htmlFor="doc-title"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Title
              </label>
              <input
                id="doc-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Motion — Important Formulas"
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            {/* Class, Subject, Type row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="doc-class"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Class
                </label>
                <select
                  id="doc-class"
                  value={classLevel}
                  onChange={(e) => handleClassChange(Number(e.target.value) as ClassLevel)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {CLASS_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      Class {level}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="doc-subject"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Subject
                </label>
                <select
                  id="doc-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {subjectOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="doc-type"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Type
                </label>
                <select
                  id="doc-type"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocType)}
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  {DOC_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Chapter & Tags */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="doc-chapter"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Chapter
                </label>
                <input
                  id="doc-chapter"
                  type="text"
                  value={chapter}
                  onChange={(e) => setChapter(e.target.value)}
                  placeholder="e.g., Chapter 7: Motion"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="doc-tags"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Tags <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="doc-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g., formulas, revision, exam"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Content */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="doc-content"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Notes
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>
              <textarea
                id="doc-content"
                required
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type or paste your chapter notes, definitions, formulas, or practice questions here..."
                className="mt-1.5 w-full resize-y rounded-lg border border-slate-300 bg-white p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-60 whitespace-nowrap dark:hover:bg-blue-500"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Save Material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
