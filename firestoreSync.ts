import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  clampStr,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeId,
} from './firebaseClient';
import type {
  AnnouncementItem,
  ChapterAttachment,
  ChapterContent,
  ChapterProgressRecord,
  HomeworkItem,
  QuestionItem,
  QuizAttempt,
} from '../types/learning';
import { deduplicateQuizAttempts, mergeChapterProgressMap } from '../utils/progressEngine';
import type { PersistedLearningState } from '../utils/storage';

export interface SyncPendingOp {
  id: string;
  kind: 'profile' | 'progress' | 'quiz' | 'homework_sub';
  payload: unknown;
  createdAt: number;
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  if (!db) return false;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function syncStudentProfileToFirestore(
  uid: string,
  state: PersistedLearningState,
  completedCount: number,
  startedCount: number,
  averageScore: number
): Promise<void> {
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  const userPath = `users/${uid}`;
  const privatePath = `users/${uid}/private/info`;
  try {
    const userRef = doc(db, 'users', uid);
    const existing = await getDoc(userRef);
    const basePayload = {
      ownerId: uid,
      studentName: clampStr(state.studentName || 'Class 8 Student', 100),
      classSection: clampStr(state.classSection || 'Class 8 — Section A', 50),
      rollNo: clampStr(
        state.students.find((s) => s.id === state.activeStudentId)?.rollNo || '01',
        24
      ),
      learningMinutes: Math.max(0, Math.round(state.learningMinutes)),
      streakDays: Math.max(1, Math.round(state.streakDays)),
      lastActiveDate: clampStr(state.lastActiveDate || new Date().toISOString().slice(0, 10), 20),
      completedCount: Math.max(0, completedCount),
      startedCount: Math.max(0, startedCount),
      averageScore: Math.max(0, Math.min(100, Math.round(averageScore))),
      points: Math.max(0, Math.round(state.gameStats.points)),
      stars: Math.max(0, Math.round(state.gameStats.stars)),
      updatedAt: serverTimestamp(),
    };

    if (!existing.exists()) {
      await setDoc(userRef, { ...basePayload, createdAt: serverTimestamp() });
    } else {
      await setDoc(userRef, { ...basePayload, createdAt: existing.data().createdAt ?? serverTimestamp() }, { merge: true });
    }

    const email = auth.currentUser.email;
    if (email) {
      const privRef = doc(db, 'users', uid, 'private', 'info');
      const privSnap = await getDoc(privRef);
      if (!privSnap.exists()) {
        await setDoc(privRef, {
          ownerId: uid,
          email: clampStr(email, 200),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${userPath} / ${privatePath}`);
  }
}

export async function syncChapterProgressToFirestore(
  uid: string,
  chapterId: string,
  progress: ChapterProgressRecord,
  bookmarked: boolean,
  personalNote: string,
  highlightedCount: number
): Promise<void> {
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  const cleanChapterId = sanitizeId(chapterId);
  const path = `users/${uid}/progress/${cleanChapterId}`;
  try {
    const ref = doc(db, 'users', uid, 'progress', cleanChapterId);
    const snap = await getDoc(ref);
    const payload = {
      ownerId: uid,
      chapterId: cleanChapterId,
      started: Boolean(progress.started),
      completed: Boolean(progress.completed),
      notesRead: Boolean(progress.notesRead),
      conceptsReviewed: Boolean(progress.conceptsReviewed),
      formulasReviewed: Boolean(progress.formulasReviewed || progress.examplesReviewed),
      quizBestScore: Math.max(0, Math.min(100, Math.round(progress.bestQuizScore || 0))),
      quizAttemptsCount: Math.max(0, Math.round(progress.quizAttemptsCount || 0)),
      timeSpentSec: Math.max(0, Math.round(progress.timeSpentSec || 0)),
      bookmarked: Boolean(bookmarked),
      revisionStatus: progress.revisionStatus,
      personalNote: clampStr(personalNote || '', 4000),
      highlightedCount: Math.max(0, highlightedCount),
      updatedAt: serverTimestamp(),
      createdAt: snap.exists() ? snap.data().createdAt ?? serverTimestamp() : serverTimestamp(),
    };
    await setDoc(ref, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncQuizAttemptToFirestore(uid: string, attempt: QuizAttempt): Promise<void> {
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return;
  const cleanId = sanitizeId(attempt.id);
  const path = `users/${uid}/quizAttempts/${cleanId}`;
  try {
    const ref = doc(db, 'users', uid, 'quizAttempts', cleanId);
    const existing = await getDoc(ref);
    if (existing.exists()) return; // Deduplicated: never overwrite or duplicate an existing attempt
    await setDoc(ref, {
      ownerId: uid,
      attemptId: cleanId,
      title: clampStr(attempt.title, 200),
      mode: clampStr(attempt.mode, 40),
      subjectId: clampStr(attempt.subjectId, 40),
      chapterId: attempt.chapterId ? clampStr(attempt.chapterId, 64) : '',
      score: Math.max(0, attempt.score),
      maxScore: Math.max(1, attempt.maxScore),
      percentage: Math.max(0, Math.min(100, Math.round(attempt.percentage))),
      correctCount: Math.max(0, attempt.correctCount),
      wrongCount: Math.max(0, attempt.wrongCount),
      unansweredCount: Math.max(0, attempt.unansweredCount),
      durationSec: Math.max(0, attempt.durationSec),
      timestamp: attempt.timestamp,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function pullAndMergeStudentCloudState(
  uid: string,
  localState: PersistedLearningState
): Promise<Partial<PersistedLearningState>> {
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return {};
  try {
    const [profileSnap, progSnaps, quizSnaps] = await Promise.all([
      getDoc(doc(db, 'users', uid)),
      getDocs(query(collection(db, 'users', uid, 'progress'), limit(200))),
      getDocs(query(collection(db, 'users', uid, 'quizAttempts'), orderBy('timestamp', 'desc'), limit(100))),
    ]);

    const remoteProgress: Record<string, ChapterProgressRecord> = {};
    const remoteCompletedIds = new Set<string>(localState.completedChapterIds);
    const remoteBookmarkedIds = new Set<string>(localState.bookmarkedChapterIds);
    const mergedNotes: Record<string, string> = { ...localState.personalNotes };

    for (const d of progSnaps.docs) {
      const data = d.data();
      const chId = String(data.chapterId || d.id);
      remoteProgress[chId] = {
        chapterId: chId,
        started: Boolean(data.started),
        completed: Boolean(data.completed),
        notesRead: Boolean(data.notesRead),
        conceptsReviewed: Boolean(data.conceptsReviewed),
        examplesReviewed: Boolean(data.formulasReviewed),
        formulasReviewed: Boolean(data.formulasReviewed),
        bestQuizScore: Number(data.quizBestScore || 0),
        quizAttemptsCount: Number(data.quizAttemptsCount || 0),
        timeSpentSec: Number(data.timeSpentSec || 0),
        revisionStatus: data.revisionStatus || 'not_started',
        lastVisitedAt: Date.now(),
      };
      if (data.completed) remoteCompletedIds.add(chId);
      if (data.bookmarked) remoteBookmarkedIds.add(chId);
      if (data.personalNote && !mergedNotes[chId]) {
        mergedNotes[chId] = String(data.personalNote);
      }
    }

    const remoteAttempts: QuizAttempt[] = quizSnaps.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.attemptId || d.id),
        title: String(data.title || 'Quiz Attempt'),
        mode: String(data.mode || 'chapter'),
        subjectId: (data.subjectId || 'all') as QuizAttempt['subjectId'],
        chapterId: data.chapterId ? String(data.chapterId) : undefined,
        score: Number(data.score || 0),
        maxScore: Number(data.maxScore || 1),
        percentage: Number(data.percentage || 0),
        correctCount: Number(data.correctCount || 0),
        wrongCount: Number(data.wrongCount || 0),
        unansweredCount: Number(data.unansweredCount || 0),
        durationSec: Number(data.durationSec || 0),
        timestamp: Number(data.timestamp || Date.now()),
        chapterBreakdown: {},
      };
    });

    const profileData = profileSnap.exists() ? profileSnap.data() : null;

    return {
      studentName: profileData?.studentName ? String(profileData.studentName) : localState.studentName,
      classSection: profileData?.classSection ? String(profileData.classSection) : localState.classSection,
      learningMinutes: Math.max(localState.learningMinutes, Number(profileData?.learningMinutes || 0)),
      streakDays: Math.max(localState.streakDays, Number(profileData?.streakDays || 1)),
      completedChapterIds: [...remoteCompletedIds],
      bookmarkedChapterIds: [...remoteBookmarkedIds],
      personalNotes: mergedNotes,
      chapterProgress: mergeChapterProgressMap(localState.chapterProgress, remoteProgress),
      quizAttempts: deduplicateQuizAttempts([...localState.quizAttempts, ...remoteAttempts]),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}`);
  }
}

export async function loadSharedClassroomContent(isAdmin: boolean): Promise<{
  chapters: Array<Partial<ChapterContent> & { id: string }>;
  questions: QuestionItem[];
  homework: HomeworkItem[];
  announcements: AnnouncementItem[];
  attachments: ChapterAttachment[];
}> {
  if (!db || !auth?.currentUser) {
    return { chapters: [], questions: [], homework: [], announcements: [], attachments: [] };
  }
  try {
    const filterPublished = <T extends Record<string, unknown>>(colName: string) => {
      const colRef = collection(db!, colName);
      return isAdmin
        ? getDocs(query(colRef, limit(150)))
        : getDocs(query(colRef, where('published', '==', true), limit(150)));
    };

    const [chSnap, qSnap, hwSnap, annSnap, attSnap] = await Promise.all([
      filterPublished('chapters'),
      filterPublished('questions'),
      filterPublished('homework'),
      filterPublished('announcements'),
      filterPublished('chapterAttachments'),
    ]);

    const chapters = chSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.chapterId || d.id),
        subjectId: data.subjectId as ChapterContent['subjectId'],
        chapterNumber: Number(data.chapterNumber || 1),
        title: { en: String(data.titleEn || ''), hi: String(data.titleHi || data.titleEn || '') },
        bookRef: String(data.bookRef || 'Admin Module'),
        introduction: { en: String(data.introductionEn || ''), hi: String(data.introductionHi || '') },
        published: Boolean(data.published),
        isCustom: Boolean(data.isCustom),
      };
    });

    const questions: QuestionItem[] = qSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.questionId || d.id),
        subjectId: data.subjectId as QuestionItem['subjectId'],
        chapterId: String(data.chapterId),
        type: data.type as QuestionItem['type'],
        difficulty: data.difficulty as QuestionItem['difficulty'],
        question: { en: String(data.questionEn), hi: String(data.questionHi || data.questionEn) },
        options: data.optionsEn
          ? { en: data.optionsEn as string[], hi: (data.optionsHi as string[]) || (data.optionsEn as string[]) }
          : undefined,
        correctIndex: data.correctIndex !== undefined ? Number(data.correctIndex) : undefined,
        answer: { en: String(data.answerEn), hi: String(data.answerHi || data.answerEn) },
        explanation: { en: String(data.explanationEn || ''), hi: String(data.explanationHi || data.explanationEn || '') },
        marks: Number(data.marks || 1),
        published: Boolean(data.published),
      };
    });

    const homework: HomeworkItem[] = hwSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.homeworkId || d.id),
        title: { en: String(data.titleEn), hi: String(data.titleHi || data.titleEn) },
        subjectId: data.subjectId as HomeworkItem['subjectId'],
        chapterId: String(data.chapterId),
        frequency: (data.frequency || 'Weekly') as HomeworkItem['frequency'],
        dueDate: String(data.dueDate || 'Upcoming'),
        tasks: (data.tasks as string[]) || [],
        status: 'pending',
        published: Boolean(data.published),
      };
    });

    const announcements: AnnouncementItem[] = annSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.announcementId || d.id),
        title: String(data.title),
        body: String(data.body),
        author: String(data.author || 'Vishwendra Sir'),
        date: String(data.date || 'Recent'),
        priority: (data.priority || 'normal') as AnnouncementItem['priority'],
        published: Boolean(data.published),
      };
    });

    const attachments: ChapterAttachment[] = attSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.attachmentId || d.id),
        chapterId: String(data.chapterId),
        fileName: String(data.fileName),
        mimeType: String(data.mimeType),
        sizeBytes: Number(data.sizeBytes || 0),
        summaryNote: data.summaryNote ? String(data.summaryNote) : undefined,
        uploadedAt: Date.now(),
        uploadedBy: String(data.uploadedBy || 'Admin'),
        published: Boolean(data.published),
      };
    });

    return { chapters, questions, homework, announcements, attachments };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'classroom_shared_collections');
  }
}

export async function adminSaveChapterToFirestore(ch: ChapterContent): Promise<void> {
  if (!db || !auth?.currentUser) return;
  const cleanId = sanitizeId(ch.id);
  const path = `chapters/${cleanId}`;
  try {
    const ref = doc(db, 'chapters', cleanId);
    const snap = await getDoc(ref);
    await setDoc(ref, {
      chapterId: cleanId,
      subjectId: ch.subjectId,
      chapterNumber: ch.chapterNumber,
      titleEn: clampStr(ch.title.en, 200),
      titleHi: clampStr(ch.title.hi || ch.title.en, 200),
      bookRef: clampStr(ch.bookRef, 160),
      introductionEn: clampStr(ch.introduction.en, 4000),
      introductionHi: clampStr(ch.introduction.hi, 4000),
      published: ch.published !== false,
      isCustom: Boolean(ch.isCustom),
      updatedBy: auth.currentUser.uid,
      createdAt: snap.exists() ? snap.data().createdAt ?? serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminDeleteChapterFromFirestore(chapterId: string): Promise<void> {
  if (!db || !auth?.currentUser) return;
  const cleanId = sanitizeId(chapterId);
  try {
    await deleteDoc(doc(db, 'chapters', cleanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `chapters/${cleanId}`);
  }
}

export async function adminSaveQuestionToFirestore(q: QuestionItem): Promise<void> {
  if (!db || !auth?.currentUser) return;
  const cleanId = sanitizeId(q.id);
  const path = `questions/${cleanId}`;
  try {
    const ref = doc(db, 'questions', cleanId);
    const snap = await getDoc(ref);
    await setDoc(ref, {
      questionId: cleanId,
      subjectId: q.subjectId,
      chapterId: sanitizeId(q.chapterId),
      type: q.type,
      difficulty: q.difficulty,
      questionEn: clampStr(q.question.en, 1500),
      questionHi: clampStr(q.question.hi || q.question.en, 1500),
      ...(q.options ? { optionsEn: q.options.en.slice(0, 6), optionsHi: q.options.hi.slice(0, 6) } : {}),
      ...(q.correctIndex !== undefined ? { correctIndex: q.correctIndex } : {}),
      answerEn: clampStr(q.answer.en, 2000),
      answerHi: clampStr(q.answer.hi || q.answer.en, 2000),
      explanationEn: clampStr(q.explanation.en, 2000),
      explanationHi: clampStr(q.explanation.hi || q.explanation.en, 2000),
      marks: Math.max(1, Math.min(20, q.marks || 1)),
      published: q.published !== false,
      updatedBy: auth.currentUser.uid,
      createdAt: snap.exists() ? snap.data().createdAt ?? serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function adminSaveAttachmentMetadataToFirestore(att: ChapterAttachment): Promise<void> {
  if (!db || !auth?.currentUser) return;
  const cleanId = sanitizeId(att.id);
  try {
    await setDoc(doc(db, 'chapterAttachments', cleanId), {
      attachmentId: cleanId,
      chapterId: sanitizeId(att.chapterId),
      fileName: clampStr(att.fileName, 200),
      mimeType: clampStr(att.mimeType, 100),
      sizeBytes: Math.max(1, Math.min(10485760, att.sizeBytes)),
      summaryNote: clampStr(att.summaryNote || '', 4000),
      published: Boolean(att.published),
      uploadedBy: auth.currentUser.uid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `chapterAttachments/${cleanId}`);
  }
}
