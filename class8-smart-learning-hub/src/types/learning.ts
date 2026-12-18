export type Language = 'en' | 'hi';
export type UserRole = 'student' | 'teacher' | 'admin';
export type TutorLevel = 'Basic' | 'Intermediate' | 'Advanced';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export type SubjectId =
  | 'mathematics'
  | 'science'
  | 'social_science'
  | 'english'
  | 'hindi'
  | 'sanskrit'
  | 'computer_science'
  | 'gk'
  | 'mental_ability';

export type QuestionType =
  | 'mcq'
  | 'short'
  | 'long'
  | 'competency'
  | 'assertion_reason'
  | 'case_based'
  | 'hots';

export type RevisionStatus = 'not_started' | 'needs_revision' | 'in_progress' | 'mastered';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface QuestionItem {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  question: BilingualText;
  options?: {
    en: string[];
    hi: string[];
  };
  correctIndex?: number;
  answer: BilingualText;
  explanation: BilingualText;
  marks: number;
  casePassage?: BilingualText;
  published?: boolean;
}

export interface ChapterAttachment {
  id: string;
  chapterId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  summaryNote?: string;
  dataUrl?: string;
  uploadedAt: number;
  uploadedBy: string;
  published: boolean;
}

export interface ChapterContent {
  id: string;
  subjectId: SubjectId;
  chapterNumber: number;
  subDiscipline?: 'History' | 'Geography' | 'Civics';
  title: BilingualText;
  bookRef: string;
  ncert2026Ref?: string;
  introduction: BilingualText;
  objectives: { en: string[]; hi: string[] };
  concepts: Array<{ title: BilingualText; detail: BilingualText }>;
  detailedNotes: { en: string[]; hi: string[] };
  definitions: Array<{ term: BilingualText; meaning: BilingualText }>;
  importantFacts: { en: string[]; hi: string[] };
  diagramType: string;
  illustrationCaption?: BilingualText;
  solvedExamples: Array<{ problem: BilingualText; solution: BilingualText }>;
  realLifeApplications?: { en: string[]; hi: string[] };
  importantQnA?: Array<{ question: BilingualText; answer: BilingualText }>;
  formulas: Array<{ label: BilingualText; expression: string }>;
  revisionSummary: { en: string[]; hi: string[] };
  questions: QuestionItem[];
  published?: boolean;
  isCustom?: boolean;
}

export interface ChapterProgressRecord {
  chapterId: string;
  started: boolean;
  completed: boolean;
  notesRead: boolean;
  conceptsReviewed: boolean;
  examplesReviewed: boolean;
  formulasReviewed: boolean;
  bestQuizScore: number;
  quizAttemptsCount: number;
  timeSpentSec: number;
  revisionStatus: RevisionStatus;
  lastVisitedAt: number;
  completedAt?: number;
}

export interface SubjectMeta {
  id: SubjectId;
  name: BilingualText;
  description: BilingualText;
  accentColor: string;
  ncertBooks: string;
}

export interface QuizAttempt {
  id: string;
  title: string;
  mode: string;
  subjectId: SubjectId | 'all';
  chapterId?: string;
  score: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  durationSec: number;
  timestamp: number;
  chapterBreakdown: Record<string, { correct: number; total: number }>;
}

export interface HomeworkItem {
  id: string;
  title: BilingualText;
  subjectId: SubjectId;
  chapterId: string;
  frequency: 'Daily' | 'Weekly' | 'Worksheet';
  dueDate: string;
  tasks: string[];
  status: 'pending' | 'submitted' | 'reviewed';
  studentAnswer?: string;
  teacherFeedback?: string;
  grade?: string;
  published?: boolean;
}

export interface StudentRecord {
  id: string;
  name: string;
  classSection: string;
  rollNo: string;
  averageScore: number;
  chaptersCompleted: number;
  streakDays: number;
  learningMinutes?: number;
  uid?: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  body: string;
  author: string;
  date: string;
  priority: 'normal' | 'important';
  published?: boolean;
}

export interface AppNavSection {
  id:
    | 'dashboard'
    | 'curriculum'
    | 'tutor'
    | 'math_lab'
    | 'science_lab'
    | 'quiz'
    | 'paper_gen'
    | 'voice_studio'
    | 'games'
    | 'maps'
    | 'homework'
    | 'revision'
    | 'admin';
  label: BilingualText;
}
