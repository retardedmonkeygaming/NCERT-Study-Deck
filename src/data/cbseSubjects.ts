import type { ClassLevel, DocType, ExamTier } from '../types';

export const CLASS_LEVELS: ClassLevel[] = [8, 9, 10, 11, 12];

export const EXAM_TIERS: { value: ExamTier; label: string; summary: string }[] = [
  {
    value: 'Basic',
    label: 'Basic',
    summary: 'Core NCERT chapters and everyday essentials.',
  },
  {
    value: 'Standard',
    label: 'Standard',
    summary: 'Full CBSE board prep with practice questions.',
  },
  {
    value: 'Advanced',
    label: 'Advanced',
    summary: 'Deeper practice for top scores and entrance exams.',
  },
];

export const DOC_TYPES: DocType[] = ['Textbook', 'Class Notes', 'PYQ', 'Worksheet'];

export interface ClassSubjectCatalog {
  all: string[];
  defaults: string[];
}

export const CBSE_SUBJECTS_BY_CLASS: Record<ClassLevel, ClassSubjectCatalog> = {
  8: {
    all: [
      'Mathematics',
      'Science',
      'Social Science',
      'English',
      'Hindi',
      'Sanskrit',
      'Computer Science',
    ],
    defaults: ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi'],
  },
  9: {
    all: [
      'Mathematics',
      'Science',
      'Social Science',
      'English',
      'Hindi',
      'Sanskrit',
      'Computer Applications',
      'Information Technology',
    ],
    defaults: ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi'],
  },
  10: {
    all: [
      'Mathematics',
      'Science',
      'Social Science',
      'English',
      'Hindi',
      'Sanskrit',
      'Computer Applications',
      'Information Technology',
    ],
    defaults: ['Mathematics', 'Science', 'Social Science', 'English', 'Hindi'],
  },
  11: {
    all: [
      'Physics',
      'Chemistry',
      'Mathematics',
      'Biology',
      'English Core',
      'Computer Science',
      'Economics',
      'Accountancy',
      'Business Studies',
      'History',
      'Political Science',
      'Geography',
      'Hindi Core',
    ],
    defaults: ['Physics', 'Chemistry', 'Mathematics', 'English Core', 'Computer Science'],
  },
  12: {
    all: [
      'Physics',
      'Chemistry',
      'Mathematics',
      'Biology',
      'English Core',
      'Computer Science',
      'Economics',
      'Accountancy',
      'Business Studies',
      'History',
      'Political Science',
      'Geography',
      'Hindi Core',
    ],
    defaults: ['Physics', 'Chemistry', 'Mathematics', 'English Core', 'Computer Science'],
  },
};

export interface StreamPreset {
  id: string;
  label: string;
  subjects: string[];
}

export const SENIOR_STREAM_PRESETS: StreamPreset[] = [
  {
    id: 'pcm',
    label: 'Science (PCM)',
    subjects: ['Physics', 'Chemistry', 'Mathematics', 'English Core', 'Computer Science'],
  },
  {
    id: 'pcb',
    label: 'Science (PCB)',
    subjects: ['Physics', 'Chemistry', 'Biology', 'English Core', 'Mathematics'],
  },
  {
    id: 'commerce',
    label: 'Commerce',
    subjects: ['Accountancy', 'Business Studies', 'Economics', 'English Core', 'Mathematics'],
  },
  {
    id: 'humanities',
    label: 'Humanities',
    subjects: ['History', 'Political Science', 'Geography', 'Economics', 'English Core'],
  },
];
