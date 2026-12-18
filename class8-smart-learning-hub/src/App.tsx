/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import crestImage from './assets/images/crest_learning_hub_1797529072743.jpg';
import {
  Atom,
  BookOpen,
  Brain,
  Calculator,
  ClipboardCheck,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  Gamepad2,
  GraduationCap,
  Home,
  LogIn,
  LogOut,
  Map as MapIcon,
  Menu,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Square,
  Sun,
  Volume2,
  X,
} from 'lucide-react';
import type {
  AppNavSection,
  ChapterAttachment,
  ChapterContent,
  ChapterProgressRecord,
  Language,
  QuestionItem,
  QuizAttempt,
  UserRole,
} from './types/learning';
import {
  DEFAULT_LEARNING_STATE,
  deleteAttachmentFileLocal,
  getOfflineChapterIds,
  idbGet,
  idbSet,
  removeOfflineChapter,
  saveAttachmentFileLocal,
  saveChapterOffline,
  switchActiveStudentState,
  type PersistedLearningState,
} from './utils/storage';
import { ALL_CHAPTERS, buildEffectiveChapters, getEffectiveQuestions } from './data/curriculumIndex';
import { SUBJECTS } from './data/subjects';
import {
  computeDashboardMetrics,
  createDefaultChapterProgress,
  deduplicateQuizAttempts,
  deriveRevisionStatus,
  evaluateChapterCompletion,
  mergeChapterProgressMap,
} from './utils/progressEngine';
import { computeChapterAnalytics } from './utils/quizEngine';
import { speechController, type SpeechState } from './utils/speechController';
import { useFirebase } from './firebase/FirebaseProvider';
import {
  adminDeleteChapterFromFirestore,
  adminSaveAttachmentMetadataToFirestore,
  adminSaveChapterToFirestore,
  adminSaveQuestionToFirestore,
  loadSharedClassroomContent,
  pullAndMergeStudentCloudState,
  syncChapterProgressToFirestore,
  syncQuizAttemptToFirestore,
  syncStudentProfileToFirestore,
} from './firebase/firestoreSync';
import { OfflineIndicator, PWAInstallButton } from './components/PWAControls';
import { StudentDashboard } from './components/StudentDashboard';
import { CurriculumView } from './components/CurriculumView';
import { AITutorView } from './components/AITutorView';
import { MathLabView } from './components/MathLabView';
import { ScienceLabView } from './components/ScienceLabView';
import { QuizExamView } from './components/QuizExamView';
import { PaperGeneratorView } from './components/PaperGeneratorView';
import { VoiceStudioView } from './components/VoiceStudioView';
import { GamesView } from './components/GamesView';
import { SocialMapsView } from './components/SocialMapsView';
import { HomeworkView } from './components/HomeworkView';
import { RevisionView } from './components/RevisionView';
import { TeacherAdminView } from './components/TeacherAdminView';

const NAV_ITEMS: Array<{ id: AppNavSection['id']; labelEn: string; labelHi: string; icon: React.ReactNode }> = [
  { id: 'dashboard', labelEn: 'Dashboard', labelHi: 'डैशबोर्ड', icon: <Home className="w-4 h-4" aria-hidden="true" /> },
  { id: 'curriculum', labelEn: 'NCERT Notes', labelHi: 'NCERT नोट्स', icon: <BookOpen className="w-4 h-4" aria-hidden="true" /> },
  { id: 'tutor', labelEn: 'AI Tutor', labelHi: 'एआई शिक्षक', icon: <Brain className="w-4 h-4" aria-hidden="true" /> },
  { id: 'math_lab', labelEn: 'Math Lab', labelHi: 'गणित लैब', icon: <Calculator className="w-4 h-4" aria-hidden="true" /> },
  { id: 'science_lab', labelEn: 'Science Lab', labelHi: 'विज्ञान लैब', icon: <Atom className="w-4 h-4" aria-hidden="true" /> },
  { id: 'quiz', labelEn: 'Quiz & Exams', labelHi: 'क्विज़ एवं परीक्षा', icon: <ClipboardCheck className="w-4 h-4" aria-hidden="true" /> },
  { id: 'paper_gen', labelEn: 'Paper Generator', labelHi: 'प्रश्न-पत्र', icon: <FileSpreadsheet className="w-4 h-4" aria-hidden="true" /> },
  { id: 'voice_studio', labelEn: 'Voice Studio', labelHi: 'वॉइस स्टूडियो', icon: <Volume2 className="w-4 h-4" aria-hidden="true" /> },
  { id: 'games', labelEn: 'Learning Games', labelHi: 'खेल द्वारा सीखें', icon: <Gamepad2 className="w-4 h-4" aria-hidden="true" /> },
  { id: 'maps', labelEn: 'Social Maps', labelHi: 'मानचित्र', icon: <MapIcon className="w-4 h-4" aria-hidden="true" /> },
  { id: 'homework', labelEn: 'Homework', labelHi: 'गृहकार्य', icon: <GraduationCap className="w-4 h-4" aria-hidden="true" /> },
  { id: 'revision', labelEn: 'Revision Centre', labelHi: 'पुनरीक्षण', icon: <RotateCcw className="w-4 h-4" aria-hidden="true" /> },
  { id: 'admin', labelEn: 'Teacher / Admin', labelHi: 'शिक्षक पोर्टल', icon: <Shield className="w-4 h-4" aria-hidden="true" /> },
];

export default function App() {
  const { user, isAdmin, cloudOnline, signIn, signOutUser } = useFirebase();

  const [section, setSection] = useState<AppNavSection['id']>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('sc_hub_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem('sc_hub_theme') === 'dark');
  const [role, setRole] = useState<UserRole>('student');
  const [state, setState] = useState<PersistedLearningState>(DEFAULT_LEARNING_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [offlineIds, setOfflineIds] = useState<string[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [preselectedQuizChapter, setPreselectedQuizChapter] = useState<string | null>(null);
  const [preselectedCurriculumChapter, setPreselectedCurriculumChapter] = useState<string | null>(null);
  const [activeCurriculumChapterId, setActiveCurriculumChapterId] = useState<string>('math-ch1');
  const [speechState, setSpeechState] = useState<SpeechState>(() => speechController.getState());
  const syncedUidRef = useRef<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('sc_hub_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('sc_hub_lang', language);
  }, [language]);

  // Network online/offline listeners
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Auto-elevate verified Firebase admin on login (still allows returning to student preview)
  useEffect(() => {
    if (isAdmin) {
      setRole('admin');
    }
  }, [isAdmin]);

  // Hydrate persisted student progress non-destructively from IndexedDB
  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await idbGet<PersistedLearningState>('learning_state_v1', DEFAULT_LEARNING_STATE);
      const offIds = await getOfflineChapterIds();
      if (!active) return;
      const today = new Date().toISOString().slice(0, 10);
      const updatedStreak =
        saved.lastActiveDate === today ? (saved.streakDays || 1) : (saved.streakDays || 0) + 1;

      const mergedStudents =
        saved.students && saved.students.length > 0 ? saved.students : DEFAULT_LEARNING_STATE.students;
      const resolvedActiveId = saved.activeStudentId || mergedStudents[0]?.id || 'stu-1';

      setState({
        ...DEFAULT_LEARNING_STATE,
        ...saved,
        activeStudentId: resolvedActiveId,
        students: mergedStudents,
        chapterProgress: saved.chapterProgress || {},
        studentBuckets: saved.studentBuckets || {},
        customChapters: saved.customChapters || [],
        deletedChapterIds: saved.deletedChapterIds || [],
        attachments: saved.attachments || [],
        pendingSyncQueue: saved.pendingSyncQueue || [],
        quizAttempts: deduplicateQuizAttempts(saved.quizAttempts || []),
        lastActiveDate: today,
        streakDays: updatedStreak,
      });
      setOfflineIds(offIds);
      setHydrated(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persist changes to IndexedDB whenever state updates after hydration
  useEffect(() => {
    if (!hydrated) return;
    idbSet('learning_state_v1', state);
  }, [state, hydrated]);

  // Effective curriculum chapters & questions (students see published only; teacher/admin see all manageable)
  const effectiveChaptersForStudent = useMemo(
    () => buildEffectiveChapters(state.customChapters, state.deletedChapterIds, false),
    [state.customChapters, state.deletedChapterIds]
  );

  const allManageableChapters = useMemo(
    () => buildEffectiveChapters(state.customChapters, state.deletedChapterIds, true),
    [state.customChapters, state.deletedChapterIds]
  );

  const activeRoleChapters = role === 'student' ? effectiveChaptersForStudent : allManageableChapters;

  const effectiveQuestions = useMemo(
    () => getEffectiveQuestions(activeRoleChapters, state.customQuestions, role !== 'student'),
    [activeRoleChapters, state.customQuestions, role]
  );

  const liveMetrics = useMemo(
    () =>
      computeDashboardMetrics(
        effectiveChaptersForStudent,
        SUBJECTS,
        state.completedChapterIds,
        state.chapterProgress || {},
        state.quizAttempts
      ),
    [effectiveChaptersForStudent, state.completedChapterIds, state.chapterProgress, state.quizAttempts]
  );

  // Sync live student record metrics in state.students for the currently active student
  useEffect(() => {
    if (!hydrated) return;
    setState((prev) => {
      const idx = prev.students.findIndex((s) => s.id === prev.activeStudentId);
      if (idx === -1) return prev;
      const target = prev.students[idx];
      if (
        target.name === prev.studentName &&
        target.chaptersCompleted === liveMetrics.completedCount &&
        target.averageScore === liveMetrics.averageTestScore &&
        (target.learningMinutes ?? 0) === prev.learningMinutes &&
        target.streakDays === prev.streakDays
      ) {
        return prev;
      }
      const nextStudents = [...prev.students];
      nextStudents[idx] = {
        ...target,
        name: prev.studentName,
        chaptersCompleted: liveMetrics.completedCount,
        averageScore: liveMetrics.averageTestScore,
        learningMinutes: prev.learningMinutes,
        streakDays: prev.streakDays,
      };
      return { ...prev, students: nextStudents };
    });
  }, [
    hydrated,
    liveMetrics.completedCount,
    liveMetrics.averageTestScore,
    state.learningMinutes,
    state.streakDays,
    state.studentName,
  ]);

  // Hydrate & merge cloud Firestore state when authenticated user logs in
  useEffect(() => {
    if (!hydrated || !user || !isOnline || !cloudOnline) return;
    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    let cancelled = false;
    (async () => {
      try {
        const [cloudStudentPatch, shared] = await Promise.all([
          pullAndMergeStudentCloudState(user.uid, state),
          loadSharedClassroomContent(isAdmin),
        ]);
        if (cancelled) return;

        setState((prev) => {
          const nextCustomChapters = [...prev.customChapters];
          for (const remoteCh of shared.chapters) {
            const baseMatch =
              nextCustomChapters.find((c) => c.id === remoteCh.id) ||
              ALL_CHAPTERS.find((c) => c.id === remoteCh.id);
            if (baseMatch) {
              const mergedCh: ChapterContent = {
                ...baseMatch,
                ...remoteCh,
                title: remoteCh.title?.en ? remoteCh.title : baseMatch.title,
                introduction: remoteCh.introduction?.en ? remoteCh.introduction : baseMatch.introduction,
              };
              const idx = nextCustomChapters.findIndex((c) => c.id === mergedCh.id);
              if (idx >= 0) nextCustomChapters[idx] = mergedCh;
              else nextCustomChapters.push(mergedCh);
            }
          }

          const seenQIds = new Set(prev.customQuestions.map((q) => q.id));
          const mergedQuestions = [
            ...prev.customQuestions,
            ...shared.questions.filter((q) => !seenQIds.has(q.id)),
          ];

          const seenAttIds = new Set(prev.attachments.map((a) => a.id));
          const mergedAttachments = [
            ...prev.attachments,
            ...shared.attachments.filter((a) => !seenAttIds.has(a.id)),
          ];

          return {
            ...prev,
            ...cloudStudentPatch,
            chapterProgress: mergeChapterProgressMap(
              prev.chapterProgress,
              cloudStudentPatch.chapterProgress || {}
            ),
            quizAttempts: deduplicateQuizAttempts([
              ...prev.quizAttempts,
              ...(cloudStudentPatch.quizAttempts || []),
            ]),
            completedChapterIds: Array.from(
              new Set([...prev.completedChapterIds, ...(cloudStudentPatch.completedChapterIds || [])])
            ),
            bookmarkedChapterIds: Array.from(
              new Set([...prev.bookmarkedChapterIds, ...(cloudStudentPatch.bookmarkedChapterIds || [])])
            ),
            customChapters: nextCustomChapters,
            customQuestions: mergedQuestions,
            attachments: mergedAttachments,
          };
        });
      } catch {
        // Remain silently functional offline
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrated, user, isOnline, cloudOnline, isAdmin]);

  // Flush queued offline sync operations whenever internet & auth return
  useEffect(() => {
    if (!hydrated || !user || !isOnline || state.pendingSyncQueue.length === 0) return;
    let cancelled = false;
    (async () => {
      const queue = [...state.pendingSyncQueue];
      const remaining: typeof queue = [];
      for (const op of queue) {
        if (cancelled) break;
        try {
          if (op.kind === 'quiz') {
            await syncQuizAttemptToFirestore(user.uid, op.payload as QuizAttempt);
          } else if (op.kind === 'progress') {
            const p = op.payload as {
              chapterId: string;
              progress: ChapterProgressRecord;
              bookmarked: boolean;
              personalNote: string;
              highlightedCount: number;
            };
            await syncChapterProgressToFirestore(
              user.uid,
              p.chapterId,
              p.progress,
              p.bookmarked,
              p.personalNote,
              p.highlightedCount
            );
          } else if (op.kind === 'profile') {
            await syncStudentProfileToFirestore(
              user.uid,
              state,
              liveMetrics.completedCount,
              liveMetrics.startedCount,
              liveMetrics.averageTestScore
            );
          }
        } catch {
          remaining.push(op);
        }
      }
      if (!cancelled) {
        setState((prev) => ({ ...prev, pendingSyncQueue: remaining }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrated, user, isOnline, state.pendingSyncQueue.length]);

  // Track active learning time (1 minute global + 30s per active chapter when reading curriculum)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setState((prev) => ({ ...prev, learningMinutes: prev.learningMinutes + 1 }));
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (section !== 'curriculum' || !activeCurriculumChapterId) return;
    const chTimer = window.setInterval(() => {
      setState((prev) => {
        const curr = prev.chapterProgress[activeCurriculumChapterId] || createDefaultChapterProgress(activeCurriculumChapterId);
        return {
          ...prev,
          chapterProgress: {
            ...prev.chapterProgress,
            [activeCurriculumChapterId]: {
              ...curr,
              started: true,
              timeSpentSec: (curr.timeSpentSec || 0) + 30,
              lastVisitedAt: Date.now(),
            },
          },
        };
      });
    }, 30000);
    return () => window.clearInterval(chTimer);
  }, [section, activeCurriculumChapterId]);

  // Subscribe to single shared SpeechSynthesis controller
  useEffect(() => {
    return speechController.subscribe(setSpeechState);
  }, []);

  const analytics = computeChapterAnalytics(state.quizAttempts);

  const navigateTo = (id: AppNavSection['id']) => {
    setSection(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pushChapterProgressCloudOrQueue = useCallback(
    (
      chId: string,
      progress: ChapterProgressRecord,
      bookmarked: boolean,
      personalNote: string,
      highlightedCount: number
    ) => {
      if (!user) return;
      if (isOnline && cloudOnline) {
        syncChapterProgressToFirestore(user.uid, chId, progress, bookmarked, personalNote, highlightedCount).catch(
          () => {
            setState((p) => ({
              ...p,
              pendingSyncQueue: [
                ...p.pendingSyncQueue,
                {
                  id: `op-${Date.now()}-${chId}`,
                  kind: 'progress',
                  payload: { chapterId: chId, progress, bookmarked, personalNote, highlightedCount },
                  createdAt: Date.now(),
                },
              ],
            }));
          }
        );
      } else {
        setState((p) => ({
          ...p,
          pendingSyncQueue: [
            ...p.pendingSyncQueue,
            {
              id: `op-${Date.now()}-${chId}`,
              kind: 'progress',
              payload: { chapterId: chId, progress, bookmarked, personalNote, highlightedCount },
              createdAt: Date.now(),
            },
          ],
        }));
      }
    },
    [user, isOnline, cloudOnline]
  );

  const handleVisitChapter = useCallback((chapterId: string) => {
    setActiveCurriculumChapterId(chapterId);
    setState((prev) => {
      const existing = prev.chapterProgress[chapterId] || createDefaultChapterProgress(chapterId);
      if (existing.started && Date.now() - existing.lastVisitedAt < 10000) return prev;
      const updated: ChapterProgressRecord = {
        ...existing,
        chapterId,
        started: true,
        revisionStatus: deriveRevisionStatus(
          existing.completed,
          existing.bestQuizScore,
          existing.quizAttemptsCount,
          existing.notesRead
        ),
        lastVisitedAt: Date.now(),
      };
      return {
        ...prev,
        chapterProgress: { ...prev.chapterProgress, [chapterId]: updated },
      };
    });
  }, []);

  const handleMarkSectionRead = useCallback(
    (chapterId: string, field: 'notesRead' | 'conceptsReviewed' | 'examplesReviewed' | 'formulasReviewed') => {
      let nextRecord: ChapterProgressRecord | null = null;
      let isBookmarked = false;
      let note = '';
      let hlCount = 0;

      setState((prev) => {
        const existing = prev.chapterProgress[chapterId] || createDefaultChapterProgress(chapterId);
        const updatedDraft: ChapterProgressRecord = {
          ...existing,
          chapterId,
          started: true,
          [field]: true,
          lastVisitedAt: Date.now(),
        };
        const chAttempts = prev.quizAttempts.filter((a) => a.chapterId === chapterId);
        const evalRes = evaluateChapterCompletion(
          updatedDraft,
          chAttempts,
          prev.completedChapterIds.includes(chapterId)
        );
        const finalized: ChapterProgressRecord = {
          ...updatedDraft,
          completed: evalRes.completed,
          completedAt: evalRes.completed ? (existing.completedAt ?? Date.now()) : undefined,
          revisionStatus: deriveRevisionStatus(
            evalRes.completed,
            evalRes.bestQuizScore,
            updatedDraft.quizAttemptsCount,
            updatedDraft.notesRead
          ),
        };
        nextRecord = finalized;
        isBookmarked = prev.bookmarkedChapterIds.includes(chapterId);
        note = prev.personalNotes[chapterId] || '';
        hlCount = (prev.highlightedPoints[chapterId] || []).length;

        const nextCompletedIds =
          evalRes.completed && !prev.completedChapterIds.includes(chapterId)
            ? [...prev.completedChapterIds, chapterId]
            : prev.completedChapterIds;

        return {
          ...prev,
          completedChapterIds: nextCompletedIds,
          chapterProgress: { ...prev.chapterProgress, [chapterId]: finalized },
        };
      });

      if (nextRecord) {
        pushChapterProgressCloudOrQueue(chapterId, nextRecord, isBookmarked, note, hlCount);
      }
    },
    [pushChapterProgressCloudOrQueue]
  );

  const handleToggleComplete = (chapterId: string): boolean => {
    const existing = state.chapterProgress[chapterId] || createDefaultChapterProgress(chapterId);
    const chAttempts = state.quizAttempts.filter((a) => a.chapterId === chapterId);
    const evalRes = evaluateChapterCompletion(
      existing,
      chAttempts,
      state.completedChapterIds.includes(chapterId)
    );

    if (role === 'student' && !evalRes.eligibleForCompletion && !state.completedChapterIds.includes(chapterId)) {
      return false;
    }

    const willComplete = !state.completedChapterIds.includes(chapterId);
    const updated: ChapterProgressRecord = {
      ...existing,
      chapterId,
      started: true,
      completed: willComplete,
      completedAt: willComplete ? Date.now() : undefined,
      revisionStatus: deriveRevisionStatus(
        willComplete,
        evalRes.bestQuizScore,
        existing.quizAttemptsCount,
        existing.notesRead
      ),
      lastVisitedAt: Date.now(),
    };

    setState((p) => ({
      ...p,
      completedChapterIds: willComplete
        ? [...p.completedChapterIds, chapterId]
        : p.completedChapterIds.filter((c) => c !== chapterId),
      chapterProgress: { ...p.chapterProgress, [chapterId]: updated },
    }));

    pushChapterProgressCloudOrQueue(
      chapterId,
      updated,
      state.bookmarkedChapterIds.includes(chapterId),
      state.personalNotes[chapterId] || '',
      (state.highlightedPoints[chapterId] || []).length
    );
    return true;
  };

  const handleSaveQuizAttempt = (attempt: QuizAttempt) => {
    let targetChapterId = attempt.chapterId;
    let updatedProg: ChapterProgressRecord | null = null;

    setState((prev) => {
      const nextAttempts = deduplicateQuizAttempts([attempt, ...prev.quizAttempts]);
      const nextProgressMap = { ...prev.chapterProgress };
      let nextCompletedIds = [...prev.completedChapterIds];

      const impactedChapterIds = new Set<string>();
      if (attempt.chapterId) impactedChapterIds.add(attempt.chapterId);
      Object.keys(attempt.chapterBreakdown || {}).forEach((k) => impactedChapterIds.add(k));

      for (const chId of impactedChapterIds) {
        const curr = nextProgressMap[chId] || createDefaultChapterProgress(chId);
        const chAttempts = nextAttempts.filter(
          (a) => a.chapterId === chId || (a.chapterBreakdown && a.chapterBreakdown[chId])
        );
        const draft: ChapterProgressRecord = {
          ...curr,
          chapterId: chId,
          started: true,
          bestQuizScore: Math.max(curr.bestQuizScore || 0, attempt.percentage),
          quizAttemptsCount: (curr.quizAttemptsCount || 0) + 1,
          lastVisitedAt: Date.now(),
        };
        const evalRes = evaluateChapterCompletion(draft, chAttempts, nextCompletedIds.includes(chId));
        const finalized: ChapterProgressRecord = {
          ...draft,
          completed: evalRes.completed,
          completedAt: evalRes.completed ? (curr.completedAt ?? Date.now()) : undefined,
          revisionStatus: deriveRevisionStatus(
            evalRes.completed,
            evalRes.bestQuizScore,
            draft.quizAttemptsCount,
            draft.notesRead
          ),
        };
        nextProgressMap[chId] = finalized;
        if (evalRes.completed && !nextCompletedIds.includes(chId)) {
          nextCompletedIds.push(chId);
        }
        if (chId === targetChapterId) {
          updatedProg = finalized;
        }
      }

      const nextPoints = prev.gameStats.points + Math.round(attempt.percentage / 10);
      return {
        ...prev,
        quizAttempts: nextAttempts,
        chapterProgress: nextProgressMap,
        completedChapterIds: nextCompletedIds,
        gameStats: {
          ...prev.gameStats,
          points: nextPoints,
        },
      };
    });

    if (user) {
      if (isOnline && cloudOnline) {
        syncQuizAttemptToFirestore(user.uid, attempt).catch(() => {
          setState((p) => ({
            ...p,
            pendingSyncQueue: [
              ...p.pendingSyncQueue,
              { id: `op-q-${attempt.id}`, kind: 'quiz', payload: attempt, createdAt: Date.now() },
            ],
          }));
        });
        if (targetChapterId && updatedProg) {
          syncChapterProgressToFirestore(
            user.uid,
            targetChapterId,
            updatedProg,
            state.bookmarkedChapterIds.includes(targetChapterId),
            state.personalNotes[targetChapterId] || '',
            (state.highlightedPoints[targetChapterId] || []).length
          ).catch(() => {});
        }
      } else {
        setState((p) => ({
          ...p,
          pendingSyncQueue: [
            ...p.pendingSyncQueue,
            { id: `op-q-${attempt.id}`, kind: 'quiz', payload: attempt, createdAt: Date.now() },
          ],
        }));
      }
    }
  };

  const handleSwitchStudent = (studentId: string) => {
    setState((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      if (!target || prev.activeStudentId === studentId) return prev;
      return switchActiveStudentState(prev, target);
    });
  };

  const handleSaveChapterAdmin = (ch: ChapterContent) => {
    setState((prev) => {
      const idx = prev.customChapters.findIndex((c) => c.id === ch.id);
      const nextCustom =
        idx >= 0
          ? prev.customChapters.map((c) => (c.id === ch.id ? ch : c))
          : [ch, ...prev.customChapters];
      return {
        ...prev,
        customChapters: nextCustom,
        deletedChapterIds: prev.deletedChapterIds.filter((id) => id !== ch.id),
      };
    });
    if (user && isAdmin) {
      adminSaveChapterToFirestore(ch).catch(() => {});
    }
  };

  const handleDeleteChapterAdmin = (chapterId: string) => {
    setState((prev) => ({
      ...prev,
      customChapters: prev.customChapters.filter((c) => c.id !== chapterId),
      deletedChapterIds: prev.deletedChapterIds.includes(chapterId)
        ? prev.deletedChapterIds
        : [...prev.deletedChapterIds, chapterId],
    }));
    if (user && isAdmin) {
      adminDeleteChapterFromFirestore(chapterId).catch(() => {});
    }
  };

  const handleTogglePublishChapter = (chapterId: string, published: boolean) => {
    const target = allManageableChapters.find((c) => c.id === chapterId);
    if (!target) return;
    handleSaveChapterAdmin({ ...target, published });
  };

  const handleUploadAttachment = async (att: ChapterAttachment) => {
    if (att.dataUrl) {
      await saveAttachmentFileLocal(att.id, att.dataUrl);
    }
    const metadataOnly: ChapterAttachment = { ...att, dataUrl: undefined };
    setState((prev) => ({
      ...prev,
      attachments: [metadataOnly, ...prev.attachments],
    }));
    if (user && isAdmin) {
      adminSaveAttachmentMetadataToFirestore(metadataOnly).catch(() => {});
    }
  };

  const handleDeleteAttachment = async (attId: string) => {
    await deleteAttachmentFileLocal(attId);
    setState((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((a) => a.id !== attId),
    }));
  };

  const handleSaveOrUpdateQuestion = (q: QuestionItem, isUpdate: boolean) => {
    setState((prev) => ({
      ...prev,
      customQuestions: isUpdate
        ? prev.customQuestions.map((item) => (item.id === q.id ? q : item))
        : [q, ...prev.customQuestions],
    }));
    if (user && isAdmin) {
      adminSaveQuestionToFirestore(q).catch(() => {});
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Clean Single-Row Top Bar */}
      <header className="sticky top-0 z-40 h-14 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-3 sm:px-4 lg:px-6 flex items-center justify-between gap-2 sm:gap-6 no-print">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('dashboard');
            }}
            className="font-display text-xs sm:text-base font-extrabold tracking-normal text-slate-900 dark:text-white truncate"
          >
            SCIENCE CENTRE LEARNING HUB
          </a>
        </div>

        <nav className="hidden xl:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300" aria-label="Primary quick navigation">
          <button type="button" onClick={() => navigateTo('curriculum')} className="hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer">
            Curriculum
          </button>
          <button type="button" onClick={() => navigateTo('math_lab')} className="hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer">
            Math Lab
          </button>
          <button type="button" onClick={() => navigateTo('science_lab')} className="hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer">
            Science Lab
          </button>
          <button type="button" onClick={() => navigateTo('quiz')} className="hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap shrink-0 cursor-pointer">
            Exams
          </button>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => navigateTo('tutor')}
            className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {language === 'hi' ? 'AI ट्यूटर' : 'Ask AI Tutor'}
          </button>
        </div>
      </header>

      <div className="flex-1 flex relative">
        {/* Responsive Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? 'fixed inset-y-14 left-0 z-30 block' : 'hidden'
          } lg:block lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] w-64 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto p-4 space-y-5 no-print`}
        >
          {/* Branding Mentor Crest */}
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <img
              src={crestImage}
              alt="Science Centre Learning Hub Crest"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-blue-700 dark:text-blue-400 truncate">
                GUIDED BY VISHWENDRA SIR
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Class 8 CBSE / NCERT · {role.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Workspace Preferences */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
              className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {language === 'en' ? 'EN · हिन्दी' : 'हिन्दी · EN'}
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          {/* Main Navigation Links */}
          <nav className="space-y-1" aria-label="Classroom Modules">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{language === 'hi' ? item.labelHi : item.labelEn}</span>
                </button>
              );
            })}
          </nav>

          {/* Cloud Sync & Google Account Card */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                {isOnline && cloudOnline ? (
                  <Cloud className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <CloudOff className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                )}
                {isOnline ? 'Online · Local + Cloud' : 'Offline Mode Ready'}
              </span>
              {state.pendingSyncQueue.length > 0 && (
                <span className="font-mono text-amber-600">{state.pendingSyncQueue.length} queued</span>
              )}
            </div>

            {user ? (
              <div className="space-y-1.5">
                <div className="text-[11px] text-slate-700 dark:text-slate-300 truncate">
                  {user.email}
                </div>
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-[11px] font-semibold hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
                >
                  <LogOut className="w-3 h-3" aria-hidden="true" />
                  Sign Out Cloud
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => signIn()}
                className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded bg-slate-900 dark:bg-blue-600 text-white text-[11px] font-semibold hover:opacity-90 cursor-pointer"
              >
                <LogIn className="w-3 h-3" aria-hidden="true" />
                Sync with Google
              </button>
            )}
          </div>

          {role !== 'student' && (
            <button
              type="button"
              onClick={() => setRole('student')}
              className="w-full py-2 rounded-lg border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
            >
              Return to Student View
            </button>
          )}
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {section === 'dashboard' && (
            <StudentDashboard
              language={language}
              state={state}
              effectiveChapters={effectiveChaptersForStudent}
              onNavigate={navigateTo}
              onOpenChapter={(chId) => {
                setPreselectedCurriculumChapter(chId);
                navigateTo('curriculum');
              }}
              onUpdateProfile={(name, classSection) =>
                setState((p) => ({ ...p, studentName: name, classSection }))
              }
              onSwitchStudent={handleSwitchStudent}
            />
          )}

          {section === 'curriculum' && (
            <CurriculumView
              language={language}
              effectiveChapters={activeRoleChapters}
              customQuestions={state.customQuestions}
              chapterProgress={state.chapterProgress}
              quizAttempts={state.quizAttempts}
              attachments={state.attachments}
              initialChapterId={preselectedCurriculumChapter}
              onClearInitialChapter={() => setPreselectedCurriculumChapter(null)}
              onToggleLanguage={() => setLanguage((l) => (l === 'en' ? 'hi' : 'en'))}
              completedIds={state.completedChapterIds}
              bookmarkedIds={state.bookmarkedChapterIds}
              offlineIds={offlineIds}
              personalNotes={state.personalNotes}
              highlightedPoints={state.highlightedPoints}
              onVisitChapter={handleVisitChapter}
              onMarkSectionRead={handleMarkSectionRead}
              onToggleComplete={handleToggleComplete}
              onToggleBookmark={(id) =>
                setState((p) => ({
                  ...p,
                  bookmarkedChapterIds: p.bookmarkedChapterIds.includes(id)
                    ? p.bookmarkedChapterIds.filter((c) => c !== id)
                    : [...p.bookmarkedChapterIds, id],
                }))
              }
              onToggleOffline={async (chapter: ChapterContent) => {
                if (offlineIds.includes(chapter.id)) {
                  await removeOfflineChapter(chapter.id);
                  setOfflineIds((ids) => ids.filter((i) => i !== chapter.id));
                } else {
                  await saveChapterOffline(chapter);
                  setOfflineIds((ids) => [...ids, chapter.id]);
                }
              }}
              onSavePersonalNote={(id, note) =>
                setState((p) => ({ ...p, personalNotes: { ...p.personalNotes, [id]: note } }))
              }
              onToggleHighlight={(id, point) =>
                setState((p) => {
                  const curr = p.highlightedPoints[id] || [];
                  const next = curr.includes(point) ? curr.filter((x) => x !== point) : [...curr, point];
                  return { ...p, highlightedPoints: { ...p.highlightedPoints, [id]: next } };
                })
              }
              onStartChapterQuiz={(chapterId) => {
                setPreselectedQuizChapter(chapterId);
                navigateTo('quiz');
              }}
            />
          )}

          {section === 'tutor' && <AITutorView language={language} />}
          {section === 'math_lab' && <MathLabView language={language} />}
          {section === 'science_lab' && <ScienceLabView language={language} />}

          {section === 'quiz' && (
            <QuizExamView
              language={language}
              effectiveChapters={activeRoleChapters}
              effectiveQuestions={effectiveQuestions}
              quizAttempts={state.quizAttempts}
              preselectedChapterId={preselectedQuizChapter}
              onClearPreselect={() => setPreselectedQuizChapter(null)}
              onSaveAttempt={handleSaveQuizAttempt}
            />
          )}

          {section === 'paper_gen' && (
            <PaperGeneratorView
              language={language}
              effectiveChapters={activeRoleChapters}
              effectiveQuestions={effectiveQuestions}
            />
          )}

          {section === 'voice_studio' && <VoiceStudioView language={language} />}

          {section === 'games' && (
            <GamesView
              language={language}
              gameStats={state.gameStats}
              onAwardGamePoints={(gameId, delta, badge) =>
                setState((p) => {
                  const nextPoints = p.gameStats.points + delta;
                  const nextBadges =
                    badge && !p.gameStats.badges.includes(badge)
                      ? [...p.gameStats.badges, badge]
                      : p.gameStats.badges;
                  return {
                    ...p,
                    gameStats: {
                      ...p.gameStats,
                      points: nextPoints,
                      stars: p.gameStats.stars + 1,
                      badges: nextBadges,
                      highScores: {
                        ...p.gameStats.highScores,
                        [gameId]: (p.gameStats.highScores[gameId] || 0) + delta,
                      },
                    },
                  };
                })
              }
            />
          )}

          {section === 'maps' && <SocialMapsView language={language} />}

          {section === 'homework' && (
            <HomeworkView
              language={language}
              homeworkList={state.homeworkList.filter((hw) => hw.published !== false)}
              onSubmitHomework={(id, answer) =>
                setState((p) => ({
                  ...p,
                  homeworkList: p.homeworkList.map((hw) =>
                    hw.id === id ? { ...hw, status: 'submitted', studentAnswer: answer } : hw
                  ),
                }))
              }
            />
          )}

          {section === 'revision' && (
            <RevisionView
              language={language}
              weakChapters={analytics.weakChapters}
              revisionDaysDone={state.revisionDaysDone}
              flashcardRatings={state.flashcardRatings}
              onToggleRevisionDay={(day) =>
                setState((p) => ({
                  ...p,
                  revisionDaysDone: p.revisionDaysDone.includes(day)
                    ? p.revisionDaysDone.filter((d) => d !== day)
                    : [...p.revisionDaysDone, day],
                }))
              }
              onRateFlashcard={(id, rating) =>
                setState((p) => ({
                  ...p,
                  flashcardRatings: { ...p.flashcardRatings, [id]: rating },
                }))
              }
            />
          )}

          {section === 'admin' && (
            <TeacherAdminView
              role={role}
              isFirebaseAdmin={isAdmin}
              language={language}
              students={state.students}
              activeStudentId={state.activeStudentId}
              allManageableChapters={allManageableChapters}
              customQuestions={state.customQuestions}
              attachments={state.attachments}
              announcements={state.announcements}
              homeworkList={state.homeworkList}
              onUnlockRole={(target, _pin) => {
                // Client-side demo PINs are not authentication.
                // Only a Firebase-authenticated account with the Admin claim may unlock privileged views.
                if (isAdmin && target === 'admin') {
                  setRole('admin');
                  return true;
                }
                return false;
              }}
              onAddStudent={(stu) => setState((p) => ({ ...p, students: [...p.students, stu] }))}
              onSwitchStudent={handleSwitchStudent}
              onSaveChapter={handleSaveChapterAdmin}
              onDeleteChapter={handleDeleteChapterAdmin}
              onTogglePublishChapter={handleTogglePublishChapter}
              onUploadAttachment={handleUploadAttachment}
              onDeleteAttachment={handleDeleteAttachment}
              onAddQuestion={(q) => handleSaveOrUpdateQuestion(q, false)}
              onUpdateQuestion={(q) => handleSaveOrUpdateQuestion(q, true)}
              onDeleteQuestion={(qId) =>
                setState((p) => ({
                  ...p,
                  customQuestions: p.customQuestions.filter((item) => item.id !== qId),
                }))
              }
              onAddHomework={(hw) => setState((p) => ({ ...p, homeworkList: [hw, ...p.homeworkList] }))}
              onDeleteHomework={(hwId) =>
                setState((p) => ({ ...p, homeworkList: p.homeworkList.filter((h) => h.id !== hwId) }))
              }
              onAddAnnouncement={(ann) => setState((p) => ({ ...p, announcements: [ann, ...p.announcements] }))}
            />
          )}

          {/* Clean Quiet Branded Footer */}
          <footer className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 no-print">
            <div>SCIENCE CENTRE LEARNING HUB · GUIDED BY VISHWENDRA SIR</div>
            <div>Class 8 CBSE / NCERT Smart Learning Ecosystem · Offline-Ready PWA</div>
          </footer>
        </main>
      </div>

      {/* Shared Floating Voice Playback Controller */}
      {speechState.isSpeaking && (
        <div className="fixed bottom-4 right-4 z-50 rounded-xl border border-violet-300 dark:border-violet-700 bg-white dark:bg-slate-900 shadow-lg px-4 py-2.5 flex items-center gap-3 no-print">
          <Volume2 className="w-4 h-4 text-violet-600 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 max-w-[180px] truncate">
            {speechState.currentTitle || 'Voice Studio'}
          </span>
          {speechState.isPaused ? (
            <button type="button" onClick={() => speechController.resume()} aria-label="Resume voice" className="p-1.5 rounded bg-emerald-600 text-white cursor-pointer">
              <Play className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button type="button" onClick={() => speechController.pause()} aria-label="Pause voice" className="p-1.5 rounded bg-slate-200 dark:bg-slate-800 cursor-pointer">
              <Pause className="w-3.5 h-3.5" />
            </button>
          )}
          <button type="button" onClick={() => speechController.stop()} aria-label="Stop voice" className="p-1.5 rounded bg-red-600 text-white cursor-pointer">
            <Square className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
