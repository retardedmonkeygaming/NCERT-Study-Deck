import Dexie, { type Table } from 'dexie';
import { CBSE_SUBJECTS_BY_CLASS } from './data/cbseSubjects';
import type {
  ArchiveDocument,
  ClassLevel,
  NewArchiveDocument,
  StudentPreferences,
  ThemeMode,
} from './types';

export const PREFERENCES_SINGLETON_ID = 1;

export function createDefaultPreferences(): StudentPreferences {
  const defaultClass: ClassLevel = 10;
  let initialTheme: ThemeMode = 'light';
  try {
    if (typeof window !== 'undefined' && localStorage.getItem('ncert-desk-theme') === 'dark') {
      initialTheme = 'dark';
    }
  } catch {
    initialTheme = 'light';
  }

  return {
    id: PREFERENCES_SINGLETON_ID,
    studentName: '',
    classLevel: defaultClass,
    examTier: 'Standard',
    activeSubjects: [...CBSE_SUBJECTS_BY_CLASS[defaultClass].defaults],
    dailyStudyGoalMinutes: 60,
    theme: initialTheme,
    hasCompletedSetup: false,
    updatedAt: Date.now(),
  };
}

class NCERTDeskDatabase extends Dexie {
  documents!: Table<ArchiveDocument, number>;
  preferences!: Table<StudentPreferences, number>;

  constructor() {
    super('NCERTDeskLocalDB');
    this.version(1).stores({
      documents: '++id, title, classLevel, subject, chapter, docType, *tags, createdAt',
      preferences: 'id',
    });
  }
}

export const db = new NCERTDeskDatabase();

export async function ensurePreferences(): Promise<StudentPreferences> {
  const existing = await db.preferences.get(PREFERENCES_SINGLETON_ID);
  if (existing) {
    if (typeof existing.hasCompletedSetup !== 'boolean') {
      const upgraded: StudentPreferences = {
        ...existing,
        hasCompletedSetup: false,
        updatedAt: Date.now(),
      };
      await db.preferences.put(upgraded);
      return upgraded;
    }
    return existing;
  }
  const defaults = createDefaultPreferences();
  await db.preferences.put(defaults);
  return defaults;
}

export async function saveStudentPreferences(
  updates: Omit<StudentPreferences, 'id' | 'updatedAt'>
): Promise<StudentPreferences> {
  const record: StudentPreferences = {
    ...updates,
    id: PREFERENCES_SINGLETON_ID,
    updatedAt: Date.now(),
  };
  await db.preferences.put(record);
  try {
    localStorage.setItem('ncert-desk-theme', record.theme);
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return record;
}

export async function resetSetupFlag(): Promise<void> {
  const current = await ensurePreferences();
  await db.preferences.put({
    ...current,
    hasCompletedSetup: false,
    updatedAt: Date.now(),
  });
}

export async function updateThemePreference(theme: ThemeMode): Promise<void> {
  const current = await ensurePreferences();
  await db.preferences.put({
    ...current,
    theme,
    updatedAt: Date.now(),
  });
  try {
    localStorage.setItem('ncert-desk-theme', theme);
  } catch {
    // Ignore storage access errors in restricted iframes
  }
}

export async function createArchiveDocument(doc: NewArchiveDocument): Promise<number> {
  const now = Date.now();
  return db.documents.add({
    ...doc,
    title: doc.title.trim(),
    chapter: doc.chapter.trim(),
    content: doc.content.trim(),
    tags: doc.tags.map((t) => t.trim()).filter(Boolean),
    createdAt: now,
    updatedAt: now,
  });
}

export async function updateArchiveDocument(
  id: number,
  updates: Partial<NewArchiveDocument>
): Promise<void> {
  const payload: Partial<ArchiveDocument> = {
    ...updates,
    updatedAt: Date.now(),
  };
  if (typeof payload.title === 'string') payload.title = payload.title.trim();
  if (typeof payload.chapter === 'string') payload.chapter = payload.chapter.trim();
  if (typeof payload.content === 'string') payload.content = payload.content.trim();
  if (Array.isArray(payload.tags)) {
    payload.tags = payload.tags.map((t) => t.trim()).filter(Boolean);
  }
  await db.documents.update(id, payload);
}

export async function deleteArchiveDocument(id: number): Promise<void> {
  await db.documents.delete(id);
}
