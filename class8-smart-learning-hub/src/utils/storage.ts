import type {
  AnnouncementItem,
  ChapterAttachment,
  ChapterContent,
  ChapterProgressRecord,
  HomeworkItem,
  QuestionItem,
  QuizAttempt,
  StudentRecord,
} from '../types/learning';

const DB_NAME = 'ScienceCentreLearningHubDB';
const DB_VERSION = 2;
const STORE_KV = 'kv_store';
const STORE_OFFLINE_CHAPTERS = 'offline_chapters';
const STORE_ATTACHMENTS = 'offline_attachments';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_KV)) {
        db.createObjectStore(STORE_KV);
      }
      if (!db.objectStoreNames.contains(STORE_OFFLINE_CHAPTERS)) {
        db.createObjectStore(STORE_OFFLINE_CHAPTERS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ATTACHMENTS)) {
        db.createObjectStore(STORE_ATTACHMENTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDB();
    return await new Promise<T>((resolve) => {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve((req.result as T) ?? fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    try {
      const raw = localStorage.getItem(`sc_hub_${key}`);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }
}

export async function idbSet<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback to localStorage if IndexedDB is restricted
  }
  try {
    localStorage.setItem(`sc_hub_${key}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export async function saveChapterOffline(chapter: ChapterContent): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OFFLINE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_OFFLINE_CHAPTERS).put({ ...chapter, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback handled
  }
}

export async function removeOfflineChapter(chapterId: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_OFFLINE_CHAPTERS, 'readwrite');
      tx.objectStore(STORE_OFFLINE_CHAPTERS).delete(chapterId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export async function getOfflineChapterIds(): Promise<string[]> {
  try {
    const db = await openDB();
    return await new Promise<string[]>((resolve) => {
      const tx = db.transaction(STORE_OFFLINE_CHAPTERS, 'readonly');
      const req = tx.objectStore(STORE_OFFLINE_CHAPTERS).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) || []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveAttachmentFileLocal(id: string, dataUrl: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ATTACHMENTS, 'readwrite');
      tx.objectStore(STORE_ATTACHMENTS).put({ id, dataUrl, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore if quota exceeded
  }
}

export async function getAttachmentFileLocal(id: string): Promise<string | null> {
  try {
    const db = await openDB();
    return await new Promise<string | null>((resolve) => {
      const tx = db.transaction(STORE_ATTACHMENTS, 'readonly');
      const req = tx.objectStore(STORE_ATTACHMENTS).get(id);
      req.onsuccess = () => resolve((req.result as { dataUrl?: string } | undefined)?.dataUrl ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteAttachmentFileLocal(id: string): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ATTACHMENTS, 'readwrite');
      tx.objectStore(STORE_ATTACHMENTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export interface StudentProgressBucket {
  studentId: string;
  studentName: string;
  classSection: string;
  learningMinutes: number;
  streakDays: number;
  lastActiveDate: string;
  completedChapterIds: string[];
  bookmarkedChapterIds: string[];
  personalNotes: Record<string, string>;
  highlightedPoints: Record<string, string[]>;
  quizAttempts: QuizAttempt[];
  chapterProgress: Record<string, ChapterProgressRecord>;
  gameStats: {
    points: number;
    stars: number;
    badges: string[];
    highScores: Record<string, number>;
  };
  revisionDaysDone: number[];
  flashcardRatings: Record<string, 'easy' | 'medium' | 'hard'>;
  recentActivities: Array<{ id: string; label: string; timestamp: number }>;
}

export interface LocalSyncPendingOp {
  id: string;
  kind: 'profile' | 'progress' | 'quiz' | 'homework_sub';
  payload: unknown;
  createdAt: number;
}

export interface PersistedLearningState {
  activeStudentId: string;
  studentName: string;
  classSection: string;
  learningMinutes: number;
  streakDays: number;
  lastActiveDate: string;
  completedChapterIds: string[];
  bookmarkedChapterIds: string[];
  personalNotes: Record<string, string>;
  highlightedPoints: Record<string, string[]>;
  quizAttempts: QuizAttempt[];
  chapterProgress: Record<string, ChapterProgressRecord>;
  gameStats: {
    points: number;
    stars: number;
    badges: string[];
    highScores: Record<string, number>;
  };
  revisionDaysDone: number[];
  flashcardRatings: Record<string, 'easy' | 'medium' | 'hard'>;
  recentActivities: Array<{ id: string; label: string; timestamp: number }>;
  studentBuckets: Record<string, StudentProgressBucket>;
  customChapters: ChapterContent[];
  deletedChapterIds: string[];
  customQuestions: QuestionItem[];
  homeworkList: HomeworkItem[];
  students: StudentRecord[];
  announcements: AnnouncementItem[];
  attachments: ChapterAttachment[];
  pendingSyncQueue: LocalSyncPendingOp[];
}

export function extractStudentBucket(state: PersistedLearningState): StudentProgressBucket {
  return {
    studentId: state.activeStudentId || 'stu-1',
    studentName: state.studentName,
    classSection: state.classSection,
    learningMinutes: state.learningMinutes,
    streakDays: state.streakDays,
    lastActiveDate: state.lastActiveDate,
    completedChapterIds: state.completedChapterIds,
    bookmarkedChapterIds: state.bookmarkedChapterIds,
    personalNotes: state.personalNotes,
    highlightedPoints: state.highlightedPoints,
    quizAttempts: state.quizAttempts,
    chapterProgress: state.chapterProgress || {},
    gameStats: state.gameStats,
    revisionDaysDone: state.revisionDaysDone,
    flashcardRatings: state.flashcardRatings,
    recentActivities: state.recentActivities,
  };
}

export function switchActiveStudentState(
  prev: PersistedLearningState,
  targetStudent: StudentRecord
): PersistedLearningState {
  const currentBucket = extractStudentBucket(prev);
  const nextBuckets: Record<string, StudentProgressBucket> = {
    ...(prev.studentBuckets || {}),
    [currentBucket.studentId]: currentBucket,
  };

  const existingTarget = nextBuckets[targetStudent.id];
  const today = new Date().toISOString().slice(0, 10);

  const loadedBucket: StudentProgressBucket = existingTarget ?? {
    studentId: targetStudent.id,
    studentName: targetStudent.name,
    classSection: targetStudent.classSection.startsWith('Class')
      ? targetStudent.classSection
      : `Class ${targetStudent.classSection}`,
    learningMinutes: targetStudent.learningMinutes ?? 0,
    streakDays: targetStudent.streakDays || 1,
    lastActiveDate: today,
    completedChapterIds: [],
    bookmarkedChapterIds: [],
    personalNotes: {},
    highlightedPoints: {},
    quizAttempts: [],
    chapterProgress: {},
    gameStats: {
      points: 0,
      stars: 0,
      badges: [],
      highScores: {},
    },
    revisionDaysDone: [],
    flashcardRatings: {},
    recentActivities: [],
  };

  return {
    ...prev,
    activeStudentId: targetStudent.id,
    studentName: loadedBucket.studentName,
    classSection: loadedBucket.classSection,
    learningMinutes: loadedBucket.learningMinutes,
    streakDays: loadedBucket.streakDays,
    lastActiveDate: loadedBucket.lastActiveDate,
    completedChapterIds: loadedBucket.completedChapterIds,
    bookmarkedChapterIds: loadedBucket.bookmarkedChapterIds,
    personalNotes: loadedBucket.personalNotes,
    highlightedPoints: loadedBucket.highlightedPoints,
    quizAttempts: loadedBucket.quizAttempts,
    chapterProgress: loadedBucket.chapterProgress,
    gameStats: loadedBucket.gameStats,
    revisionDaysDone: loadedBucket.revisionDaysDone,
    flashcardRatings: loadedBucket.flashcardRatings,
    recentActivities: loadedBucket.recentActivities,
    studentBuckets: {
      ...nextBuckets,
      [targetStudent.id]: loadedBucket,
    },
  };
}

export const DEFAULT_LEARNING_STATE: PersistedLearningState = {
  activeStudentId: 'stu-1',
  studentName: 'Aarav Sharma',
  classSection: 'Class 8 — Section A',
  learningMinutes: 0,
  streakDays: 1,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  completedChapterIds: [],
  bookmarkedChapterIds: [],
  personalNotes: {},
  highlightedPoints: {},
  quizAttempts: [],
  chapterProgress: {},
  gameStats: {
    points: 0,
    stars: 0,
    badges: [],
    highScores: {},
  },
  revisionDaysDone: [],
  flashcardRatings: {},
  recentActivities: [],
  studentBuckets: {},
  customChapters: [],
  deletedChapterIds: [],
  customQuestions: [],
  homeworkList: [
    {
      id: 'hw-math-1',
      title: {
        en: 'Rational Numbers — Properties & Number Line Worksheet',
        hi: 'परिमेय संख्याएँ — गुणधर्म एवं संख्या रेखा कार्यपत्रक',
      },
      subjectId: 'mathematics',
      chapterId: 'math-ch1',
      frequency: 'Daily',
      dueDate: 'Today · 7:00 PM',
      tasks: [
        'Represent -3/4, 0, and 5/4 on a neat number line.',
        'Verify commutativity of addition for -2/3 and 4/5.',
        'Find five rational numbers between 1/4 and 1/2.',
      ],
      status: 'pending',
    },
    {
      id: 'hw-sci-1',
      title: {
        en: 'Force and Pressure — Observation & Numericals',
        hi: 'बल तथा दाब — अवलोकन एवं आंकिक प्रश्न',
      },
      subjectId: 'science',
      chapterId: 'sci-ch8',
      frequency: 'Weekly',
      dueDate: 'Friday · 5:00 PM',
      tasks: [
        'Calculate pressure when a 120 N force acts on an area of 0.4 m².',
        'Explain why school bags are provided with wide straps.',
        'List 2 examples each of contact and non-contact forces.',
      ],
      status: 'pending',
    },
    {
      id: 'hw-sst-1',
      title: {
        en: 'Indian Constitution & Secularism — Key Features Sheet',
        hi: 'भारतीय संविधान एवं धर्मनिरपेक्षता — मुख्य विशेषताएँ',
      },
      subjectId: 'social_science',
      chapterId: 'sst-civ-1',
      frequency: 'Worksheet',
      dueDate: 'Monday · 9:00 AM',
      tasks: [
        'List the 6 Fundamental Rights guaranteed by the Indian Constitution.',
        'Explain why separation of powers between Legislature, Executive, and Judiciary is vital.',
      ],
      status: 'pending',
    },
  ],
  students: [
    {
      id: 'stu-1',
      name: 'Aarav Sharma',
      classSection: '8-A',
      rollNo: '01',
      averageScore: 0,
      chaptersCompleted: 0,
      learningMinutes: 0,
      streakDays: 1,
    },
    {
      id: 'stu-2',
      name: 'Ananya Verma',
      classSection: '8-A',
      rollNo: '02',
      averageScore: 0,
      chaptersCompleted: 0,
      learningMinutes: 0,
      streakDays: 1,
    },
    {
      id: 'stu-3',
      name: 'Rohan Patel',
      classSection: '8-B',
      rollNo: '14',
      averageScore: 0,
      chaptersCompleted: 0,
      learningMinutes: 0,
      streakDays: 1,
    },
  ],
  announcements: [
    {
      id: 'ann-1',
      title: 'Weekly Class 8 Science & Math Revision Session',
      body: 'Complete chapters 1 and 2 in Science & Mathematics and attempt the Daily 20 Challenge before Sunday.',
      author: 'Vishwendra Sir',
      date: 'This Week',
      priority: 'important',
    },
    {
      id: 'ann-2',
      title: 'Offline Study Pack Ready',
      body: 'Use the "Save Offline" button inside any chapter to download notes and practice sets for study without internet.',
      author: 'Science Centre Learning Hub',
      date: 'Academic Session',
      priority: 'normal',
    },
  ],
  attachments: [],
  pendingSyncQueue: [],
};
