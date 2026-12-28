import { ArrowLeft, Check, Copy, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ArchiveDocument } from '../types';

interface DocumentReaderProps {
  document: ArchiveDocument;
  onBack: () => void;
  onEdit: (doc: ArchiveDocument) => void;
  onDelete: (id: number) => Promise<void>;
}

function formatDateTime(timestamp: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}

export function DocumentReader({
  document,
  onBack,
  onEdit,
  onDelete,
}: DocumentReaderProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  const words = document.content.trim() ? document.content.trim().split(/\s+/).length : 0;
  const readMinutes = Math.max(1, Math.ceil(words / 200));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(document.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard is blocked
    }
  };

  const handleConfirmDelete = async () => {
    if (document.id === undefined) return;
    setDeleting(true);
    try {
      await onDelete(document.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Top reader bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-10 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" />
          <span>Back to Archive</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onEdit(document)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Pencil className="h-4 w-4" />
            <span>Edit</span>
          </button>

          {!confirmingDelete ? (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-medium text-red-600 transition-colors hover:border-red-200 hover:bg-red-50 whitespace-nowrap dark:border-slate-800 dark:bg-slate-900 dark:text-red-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/40"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1 dark:border-red-900/60 dark:bg-red-950/40">
              <span className="text-xs font-medium text-red-700 dark:text-red-300">
                Delete this note?
              </span>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="rounded-md bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-60 whitespace-nowrap"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                disabled={deleting}
                className="rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap dark:text-slate-300 dark:hover:text-slate-100"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Reading surface */}
      <article className="rounded-xl border border-slate-200 bg-white px-6 py-8 sm:px-10 sm:py-10 dark:border-slate-800 dark:bg-slate-900">
        <header className="border-b border-slate-200 pb-6 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="text-blue-600 dark:text-blue-400">{document.subject}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Class {document.classLevel}</span>
            <span aria-hidden="true">·</span>
            <span>{document.docType}</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
            {document.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400">
            <span>{document.chapter}</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums">
              {readMinutes} min read
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-xs tabular-nums">
              {formatDateTime(document.createdAt)}
            </span>
          </div>

          {document.tags.length > 0 && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {document.tags.map((t) => `#${t}`).join('  ')}
            </p>
          )}
        </header>

        <div className="mt-8 max-w-[70ch] whitespace-pre-wrap text-[15px] leading-[1.8] text-slate-800 dark:text-slate-200">
          {document.content}
        </div>
      </article>
    </div>
  );
}
