export type ClassLevel = 8 | 9 | 10 | 11 | 12;

export type ExamTier = 'Standard' | 'Basic' | 'Advanced';

export type DocType = 'Textbook' | 'Class Notes' | 'PYQ' | 'Worksheet';

export type ThemeMode = 'light' | 'dark';

export type NavView =
  | 'dashboard'
  | 'archive'
  | 'notes'
  | 'quizzes'
  | 'aids'
  | 'syllabus'
  | 'preferences';

export interface StudentPreferences {
  id: number;
  studentName: string;
  classLevel: ClassLevel;
  examTier: ExamTier;
  activeSubjects: string[];
  dailyStudyGoalMinutes: number;
  theme: ThemeMode;
  hasCompletedSetup: boolean;
  updatedAt: number;
}

export interface ArchiveDocument {
  id?: number;
  title: string;
  classLevel: ClassLevel;
  subject: string;
  chapter: string;
  docType: DocType;
  content: string;
  tags: string[];
  createdAt: number;
  updatedAt?: number;
}

export type NewArchiveDocument = Omit<ArchiveDocument, 'id' | 'createdAt' | 'updatedAt'>;
