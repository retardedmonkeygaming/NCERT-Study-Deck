import {
  FileText,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CLASS_LEVELS, DOC_TYPES } from '../data/cbseSubjects';
import {
  createArchiveDocument,
  deleteArchiveDocument,
  updateArchiveDocument,
} from '../db';
import type {
  ArchiveDocument,
  ClassLevel,
  DocType,
  NewArchiveDocument,
  StudentPreferences,
} from '../types';
import { DocumentFormModal } from './DocumentFormModal';
import { DocumentReader } from './DocumentReader';

interface DocumentArchiveViewProps {
  preferences: StudentPreferences;
  documents: ArchiveDocument[];
  initialSubjectFilter?: string;
  initialOpenDocId?: number | null;
  openCreateNonce?: number;
  onConsumeDeepLink: () => void;
}

type ClassFilterValue = ClassLevel | 'All';

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(timestamp));
}

function excerptText(text: string, maxLength = 155): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, maxLength).trimEnd()}...`;
}

export function DocumentArchiveView({
  preferences,
  documents,
  initialSubjectFilter,
  initialOpenDocId,
  openCreateNonce = 0,
  onConsumeDeepLink,
}: DocumentArchiveViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<ClassFilterValue>(preferences.classLevel);
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubjectFilter || 'All');
  const [selectedDocType, setSelectedDocType] = useState<DocType | 'All'>('All');
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  const [activeDocId, setActiveDocId] = useState<number | null>(initialOpenDocId ?? null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<ArchiveDocument | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  // Keep default class filter synced whenever user switches their active class in Settings/Setup
  useEffect(() => {
    setSelectedClass(preferences.classLevel);
    setSelectedSubject('All');
  }, [preferences.classLevel]);

  // Sync deep-link subject filter or document selection from Dashboard
  useEffect(() => {
    if (initialSubjectFilter) {
      setSelectedClass(preferences.classLevel);
      setSelectedSubject(initialSubjectFilter);
      setActiveDocId(null);
      onConsumeDeepLink();
    }
  }, [initialSubjectFilter, preferences.classLevel, onConsumeDeepLink]);

  useEffect(() => {
    if (initialOpenDocId !== null && initialOpenDocId !== undefined) {
      setActiveDocId(initialOpenDocId);
      onConsumeDeepLink();
    }
  }, [initialOpenDocId, onConsumeDeepLink]);

  // Open create modal whenever TopBar "Add Material" button is clicked
  useEffect(() => {
    if (openCreateNonce > 0) {
      setEditingDoc(null);
      setIsModalOpen(true);
    }
  }, [openCreateNonce]);

  const classScopedDocuments = useMemo(() => {
    if (selectedClass === 'All') return documents;
    return documents.filter((doc) => doc.classLevel === selectedClass);
  }, [documents, selectedClass]);

  const subjectFilterOptions = useMemo(() => {
    const subjects = new Set<string>(
      selectedClass === preferences.classLevel || selectedClass === 'All'
        ? preferences.activeSubjects
        : []
    );
    for (const doc of classScopedDocuments) {
      subjects.add(doc.subject);
    }
    return ['All', ...Array.from(subjects).sort((a, b) => a.localeCompare(b))];
  }, [preferences.activeSubjects, preferences.classLevel, selectedClass, classScopedDocuments]);

  const filteredDocuments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...classScopedDocuments]
      .filter((doc) => {
        if (selectedSubject !== 'All' && doc.subject !== selectedSubject) {
          return false;
        }
        if (selectedDocType !== 'All' && doc.docType !== selectedDocType) {
          return false;
        }
        if (!query) return true;

        return (
          doc.title.toLowerCase().includes(query) ||
          doc.content.toLowerCase().includes(query) ||
          doc.chapter.toLowerCase().includes(query) ||
          doc.subject.toLowerCase().includes(query) ||
          doc.tags.some((t) => t.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [classScopedDocuments, selectedSubject, selectedDocType, searchQuery]);

  const activeDocument = useMemo(
    () => (activeDocId !== null ? documents.find((d) => d.id === activeDocId) ?? null : null),
    [documents, activeDocId]
  );

  const handleSaveDocument = async (payload: NewArchiveDocument, existingId?: number) => {
    if (existingId !== undefined) {
      await updateArchiveDocument(existingId, payload);
    } else {
      const createdId = await createArchiveDocument(payload);
      if (selectedClass !== 'All' && payload.classLevel !== selectedClass) {
        setSelectedClass(payload.classLevel);
      }
      setActiveDocId(createdId);
    }
  };

  const handleDeleteDocument = async (id: number) => {
    await deleteArchiveDocument(id);
    if (activeDocId === id) {
      setActiveDocId(null);
    }
    if (pendingDeleteId === id) {
      setPendingDeleteId(null);
    }
  };

  const hasSubFilters =
    selectedSubject !== 'All' || selectedDocType !== 'All' || searchQuery.trim().length > 0;

  const clearSubFilters = () => {
    setSelectedSubject('All');
    setSelectedDocType('All');
    setSearchQuery('');
  };

  const otherClassesHaveDocs =
    selectedClass !== 'All' && classScopedDocuments.length === 0 && documents.length > 0;

  // Reader mode when a document is open
  if (activeDocument) {
    return (
      <>
        <DocumentReader
          document={activeDocument}
          onBack={() => setActiveDocId(null)}
          onEdit={(doc) => {
            setEditingDoc(doc);
            setIsModalOpen(true);
          }}
          onDelete={handleDeleteDocument}
        />

        <DocumentFormModal
          isOpen={isModalOpen}
          initialDocument={editingDoc}
          preferences={preferences}
          defaultSubject={selectedSubject}
          onClose={() => {
            setIsModalOpen(false);
            setEditingDoc(null);
          }}
          onSave={handleSaveDocument}
        />
      </>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header */}
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Document Archive
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Keep all your chapters, class notes, PYQs, and worksheets organised in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingDoc(null);
            setIsModalOpen(true);
          }}
          className="inline-flex h-10 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 sm:self-auto whitespace-nowrap shrink-0 dark:hover:bg-blue-500"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>Add Material</span>
        </button>
      </header>

      {/* Search & Filter Toolbar */}
      <section aria-label="Filter study materials" className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <label htmlFor="archive-search" className="sr-only">
              Search study materials
            </label>
            <input
              id="archive-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notes, chapters, or topics..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Class filter + Subject filter + Layout toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="filter-class" className="sr-only">
              Filter by Class
            </label>
            <select
              id="filter-class"
              value={selectedClass}
              onChange={(e) => {
                const raw = e.target.value;
                setSelectedClass(raw === 'All' ? 'All' : (Number(raw) as ClassLevel));
                setSelectedSubject('All');
              }}
              className="h-10 min-w-[145px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value={preferences.classLevel}>
                Class {preferences.classLevel} (My Class)
              </option>
              <option value="All">All Classes</option>
              {CLASS_LEVELS.filter((lvl) => lvl !== preferences.classLevel).map((lvl) => (
                <option key={lvl} value={lvl}>
                  Class {lvl}
                </option>
              ))}
            </select>

            <label htmlFor="filter-subject" className="sr-only">
              Filter by Subject
            </label>
            <select
              id="filter-subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="h-10 min-w-[165px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {subjectFilterOptions.map((subject) => (
                <option key={subject} value={subject}>
                  {subject === 'All' ? 'All Subjects' : subject}
                </option>
              ))}
            </select>

            <div
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900"
              role="group"
              aria-label="Layout view"
            >
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Type filter tabs + count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-900">
            {(['All', ...DOC_TYPES] as const).map((type) => {
              const active = selectedDocType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedDocType(type)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {type === 'All' ? 'All Types' : type}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">
              {filteredDocuments.length}{' '}
              {filteredDocuments.length === 1 ? 'item' : 'items'}
            </span>
            {hasSubFilters && (
              <button
                type="button"
                onClick={clearSubFilters}
                className="font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap dark:text-blue-400 dark:hover:text-blue-300"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Content states */}
      {classScopedDocuments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            No study materials yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Add your first note or chapter to get started.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingDoc(null);
                setIsModalOpen(true);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap dark:hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              <span>Add Material</span>
            </button>
            {otherClassesHaveDocs && (
              <button
                type="button"
                onClick={() => setSelectedClass('All')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
              >
                Show materials from all classes
              </button>
            )}
          </div>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No matches found
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try a different search word or reset your filters.
          </p>
          <button
            type="button"
            onClick={clearSubFilters}
            className="mt-4 inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {filteredDocuments.map((doc) => {
              const isConfirming = pendingDeleteId === doc.id;
              return (
                <div
                  key={doc.id}
                  className="group flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/45"
                >
                  <button
                    type="button"
                    onClick={() => doc.id !== undefined && setActiveDocId(doc.id)}
                    className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
                  >
                    <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
                      {doc.title}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {doc.subject}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.chapter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.docType}</span>
                      {selectedClass === 'All' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Class {doc.classLevel}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatDate(doc.createdAt)}</span>
                    </p>
                    <p className="mt-1.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {excerptText(doc.content, 140)}
                    </p>
                  </button>

                  <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => doc.id !== undefined && handleDeleteDocument(doc.id)}
                          className="h-8 rounded-md bg-red-600 px-2.5 text-xs font-medium text-white hover:bg-red-700 whitespace-nowrap"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => doc.id !== undefined && setPendingDeleteId(doc.id)}
                        aria-label={`Delete ${doc.title}`}
                        title="Delete"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc) => {
            const isConfirming = pendingDeleteId === doc.id;
            return (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700"
              >
                <button
                  type="button"
                  onClick={() => doc.id !== undefined && setActiveDocId(doc.id)}
                  className="block text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
                >
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-blue-600 dark:text-blue-400">
                      {doc.subject}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.docType}</span>
                  </p>
                  <h3 className="mt-2 line-clamp-2 text-base font-semibold text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400">
                    {doc.title}
                  </h3>
                  <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {doc.chapter}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {excerptText(doc.content, 160)}
                  </p>
                </button>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200 pt-3.5 dark:border-slate-800">
                  <span className="font-mono text-xs text-slate-400 tabular-nums dark:text-slate-500">
                    Class {doc.classLevel} · {formatDate(doc.createdAt)}
                  </span>

                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => doc.id !== undefined && handleDeleteDocument(doc.id)}
                        className="rounded bg-red-600 px-2 py-1 text-xs font-medium text-white hover:bg-red-700 whitespace-nowrap"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="rounded px-2 py-1 text-xs font-medium text-slate-500 hover:text-slate-900 whitespace-nowrap dark:text-slate-400 dark:hover:text-slate-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => doc.id !== undefined && setPendingDeleteId(doc.id)}
                      aria-label={`Delete ${doc.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Material Modal */}
      <DocumentFormModal
        isOpen={isModalOpen}
        initialDocument={editingDoc}
        preferences={preferences}
        defaultSubject={selectedSubject}
        onClose={() => {
          setIsModalOpen(false);
          setEditingDoc(null);
        }}
        onSave={handleSaveDocument}
      />
    </div>
  );
}
