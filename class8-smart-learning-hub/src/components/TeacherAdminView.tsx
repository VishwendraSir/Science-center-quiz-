import React, { useState } from 'react';
import {
  BookOpen,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileUp,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import type {
  AnnouncementItem,
  ChapterAttachment,
  ChapterContent,
  DifficultyLevel,
  HomeworkItem,
  Language,
  QuestionItem,
  QuestionType,
  StudentRecord,
  SubjectId,
  UserRole,
} from '../types/learning';

interface TeacherAdminViewProps {
  role: UserRole;
  isFirebaseAdmin: boolean;
  language: Language;
  students: StudentRecord[];
  activeStudentId: string;
  allManageableChapters: ChapterContent[];
  customQuestions: QuestionItem[];
  attachments: ChapterAttachment[];
  announcements: AnnouncementItem[];
  homeworkList: HomeworkItem[];
  onUnlockRole: (targetRole: 'teacher' | 'admin', pin: string) => boolean;
  onAddStudent: (student: StudentRecord) => void;
  onSwitchStudent: (studentId: string) => void;
  onSaveChapter: (chapter: ChapterContent) => void;
  onDeleteChapter: (chapterId: string) => void;
  onTogglePublishChapter: (chapterId: string, published: boolean) => void;
  onUploadAttachment: (att: ChapterAttachment) => void;
  onDeleteAttachment: (attId: string) => void;
  onAddQuestion: (q: QuestionItem) => void;
  onUpdateQuestion: (q: QuestionItem) => void;
  onDeleteQuestion: (qId: string) => void;
  onAddHomework: (hw: HomeworkItem) => void;
  onDeleteHomework: (hwId: string) => void;
  onAddAnnouncement: (ann: AnnouncementItem) => void;
}

type AdminTab = 'students' | 'chapters' | 'attachments' | 'questions' | 'homework';

export const TeacherAdminView: React.FC<TeacherAdminViewProps> = ({
  role,
  isFirebaseAdmin,
  language,
  students,
  activeStudentId,
  allManageableChapters,
  customQuestions,
  attachments,
  announcements,
  homeworkList,
  onUnlockRole,
  onAddStudent,
  onSwitchStudent,
  onSaveChapter,
  onDeleteChapter,
  onTogglePublishChapter,
  onUploadAttachment,
  onDeleteAttachment,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  onAddHomework,
  onDeleteHomework,
  onAddAnnouncement,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [targetRole, setTargetRole] = useState<'teacher' | 'admin'>('admin');
  const [activeTab, setActiveTab] = useState<AdminTab>('students');
  const [notice, setNotice] = useState('');

  // Student form
  const [stuName, setStuName] = useState('');
  const [stuSec, setStuSec] = useState('8-A');
  const [stuRoll, setStuRoll] = useState('');

  // Chapter Add/Edit form
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);
  const [chSubject, setChSubject] = useState<SubjectId>('science');
  const [chNumber, setChNumber] = useState<number>(14);
  const [chTitleEn, setChTitleEn] = useState('');
  const [chTitleHi, setChTitleHi] = useState('');
  const [chBookRef, setChBookRef] = useState('NCERT Class 8 · Revision Module');
  const [chIntroEn, setChIntroEn] = useState('');
  const [chNotesText, setChNotesText] = useState('');
  const [chFilterSub, setChFilterSub] = useState<SubjectId | 'all'>('all');

  // Notes & PDF Upload form
  const [attChapterId, setAttChapterId] = useState('math-ch1');
  const [attSummary, setAttSummary] = useState('');
  const [attFileName, setAttFileName] = useState('');
  const [attMime, setAttMime] = useState('application/pdf');
  const [attSize, setAttSize] = useState(0);
  const [attDataUrl, setAttDataUrl] = useState<string | undefined>(undefined);

  // Question Add / Edit Answer Key form
  const [qSubject, setQSubject] = useState<SubjectId>('science');
  const [qChapter, setQChapter] = useState('sci-ch8');
  const [qType, setQType] = useState<QuestionType>('mcq');
  const [qDiff, setQDiff] = useState<DifficultyLevel>('Medium');
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrect, setQCorrect] = useState(0);
  const [qAnswerText, setQAnswerText] = useState('');
  const [qExplain, setQExplain] = useState('');
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Homework & Announcement
  const [hwTitle, setHwTitle] = useState('');
  const [hwTask, setHwTask] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  if (role === 'student') {
    return (
      <div className="max-w-md mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
          <Lock className="w-5 h-5" aria-hidden="true" />
          <h2 className="text-lg font-bold">Teacher & Admin Protected Access</h2>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {isFirebaseAdmin
            ? 'Your authenticated Google account is verified as Admin. Click below or enter PIN (1234) to open the Admin Console.'
            : 'Student accounts cannot view or modify teacher controls. Enter the educator access PIN (default demo PIN: 1234) or sign in with an authorized Admin Google account.'}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTargetRole('teacher')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              targetRole === 'teacher' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Teacher
          </button>
          <button
            type="button"
            onClick={() => setTargetRole('admin')}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              targetRole === 'admin' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            Admin
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!onUnlockRole(targetRole, pinInput)) {
              setPinError('Incorrect PIN. Use 1234 for Teacher/Admin verification.');
            } else {
              setPinError('');
              setPinInput('');
            }
          }}
          className="space-y-3"
        >
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter Teacher/Admin PIN"
            aria-label="Teacher or Admin PIN"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono"
          />
          {pinError && <div className="text-xs text-red-600 font-semibold">{pinError}</div>}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
          >
            Unlock {targetRole === 'admin' ? 'Admin' : 'Teacher'} Dashboard
          </button>
        </form>
      </div>
    );
  }

  const weakStudents = students.filter((s) => s.averageScore > 0 && s.averageScore < 60);

  const handleExportCSV = () => {
    const header = 'RollNo,Name,Section,AverageScore,ChaptersCompleted,LearningMinutes,StreakDays\n';
    const rows = students
      .map(
        (s) =>
          `${s.rollNo},"${s.name}",${s.classSection},${s.averageScore},${s.chaptersCompleted},${s.learningMinutes ?? 0},${s.streakDays}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'class8-student-progress-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartEditChapter = (ch: ChapterContent) => {
    setEditingChapterId(ch.id);
    setChSubject(ch.subjectId);
    setChNumber(ch.chapterNumber);
    setChTitleEn(ch.title.en);
    setChTitleHi(ch.title.hi);
    setChBookRef(ch.bookRef);
    setChIntroEn(ch.introduction.en);
    setChNotesText(ch.detailedNotes.en.join('\n'));
    setActiveTab('chapters');
  };

  const handleSaveChapterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chTitleEn.trim() || !chIntroEn.trim()) return;
    const notesArr = chNotesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const existing = editingChapterId
      ? allManageableChapters.find((c) => c.id === editingChapterId)
      : undefined;

    const saved: ChapterContent = existing
      ? {
          ...existing,
          subjectId: chSubject,
          chapterNumber: chNumber,
          title: { en: chTitleEn.trim(), hi: chTitleHi.trim() || chTitleEn.trim() },
          bookRef: chBookRef.trim() || existing.bookRef,
          introduction: {
            en: chIntroEn.trim(),
            hi: existing.introduction.hi || chIntroEn.trim(),
          },
          detailedNotes: {
            en: notesArr.length > 0 ? notesArr : existing.detailedNotes.en,
            hi: existing.detailedNotes.hi.length > 0 ? existing.detailedNotes.hi : notesArr,
          },
          isCustom: existing.isCustom ?? false,
        }
      : {
          id: `custom-ch-${Date.now()}`,
          subjectId: chSubject,
          chapterNumber: chNumber,
          title: { en: chTitleEn.trim(), hi: chTitleHi.trim() || chTitleEn.trim() },
          bookRef: chBookRef.trim() || 'Custom Teacher Module',
          ncert2026Ref: 'Teacher Added · Class 8 Enrichment',
          introduction: { en: chIntroEn.trim(), hi: chIntroEn.trim() },
          objectives: {
            en: [`Understand key principles of ${chTitleEn.trim()}.`],
            hi: [`${chTitleHi.trim() || chTitleEn.trim()} की मुख्य अवधारणाएँ समझना।`],
          },
          concepts: [
            {
              title: { en: 'Core Concept', hi: 'मुख्य अवधारणा' },
              detail: { en: chIntroEn.trim(), hi: chIntroEn.trim() },
            },
          ],
          detailedNotes: {
            en: notesArr.length > 0 ? notesArr : [chIntroEn.trim()],
            hi: notesArr.length > 0 ? notesArr : [chIntroEn.trim()],
          },
          definitions: [
            {
              term: { en: chTitleEn.trim(), hi: chTitleHi.trim() || chTitleEn.trim() },
              meaning: { en: chIntroEn.trim(), hi: chIntroEn.trim() },
            },
          ],
          importantFacts: {
            en: notesArr.length > 0 ? notesArr.slice(0, 2) : [chIntroEn.trim()],
            hi: notesArr.length > 0 ? notesArr.slice(0, 2) : [chIntroEn.trim()],
          },
          diagramType: 'math_rational',
          illustrationCaption: {
            en: `Conceptual summary visual for ${chTitleEn.trim()}`,
            hi: `${chTitleHi.trim() || chTitleEn.trim()} का संक्षिप्त चित्र`,
          },
          solvedExamples: [
            {
              problem: { en: `Apply ${chTitleEn.trim()} to a basic NCERT example.`, hi: `${chTitleEn.trim()} का एक उदाहरण हल करें।` },
              solution: { en: chIntroEn.trim(), hi: chIntroEn.trim() },
            },
          ],
          realLifeApplications: {
            en: [`Practical everyday use of ${chTitleEn.trim()}.`],
            hi: [`दैनिक जीवन में ${chTitleEn.trim()} का उपयोग।`],
          },
          importantQnA: [
            {
              question: { en: `Summarise ${chTitleEn.trim()}.`, hi: `${chTitleEn.trim()} का सारांश लिखें।` },
              answer: { en: chIntroEn.trim(), hi: chIntroEn.trim() },
            },
          ],
          formulas: [{ label: { en: 'Key Rule', hi: 'मुख्य नियम' }, expression: chTitleEn.trim() }],
          revisionSummary: {
            en: notesArr.length > 0 ? notesArr : [chIntroEn.trim()],
            hi: notesArr.length > 0 ? notesArr : [chIntroEn.trim()],
          },
          questions: [],
          published: true,
          isCustom: true,
        };

    onSaveChapter(saved);
    setNotice(editingChapterId ? `Updated chapter "${saved.title.en}".` : `Created new chapter "${saved.title.en}".`);
    setEditingChapterId(null);
    setChTitleEn('');
    setChTitleHi('');
    setChIntroEn('');
    setChNotesText('');
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setNotice('File exceeds 5 MB offline limit. Choose a smaller PDF or text note.');
      return;
    }
    setAttFileName(file.name);
    setAttMime(file.type || 'application/pdf');
    setAttSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveAttachment = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = attFileName.trim() || `chapter-notes-${Date.now()}.txt`;
    const att: ChapterAttachment = {
      id: `att-${Date.now()}`,
      chapterId: attChapterId,
      fileName: cleanName,
      mimeType: attMime || 'text/plain',
      sizeBytes: Math.max(128, attSize || (attSummary.length || 64)),
      summaryNote: attSummary.trim() || undefined,
      dataUrl: attDataUrl,
      uploadedAt: Date.now(),
      uploadedBy: role === 'admin' ? 'Vishwendra Sir (Admin)' : 'Teacher',
      published: true,
    };
    onUploadAttachment(att);
    setNotice(`Attached "${cleanName}" to chapter ${attChapterId} (saved offline + cloud metadata).`);
    setAttFileName('');
    setAttSummary('');
    setAttSize(0);
    setAttDataUrl(undefined);
  };

  const handleStartEditQuestion = (q: QuestionItem) => {
    setEditingQuestionId(q.id);
    setQSubject(q.subjectId);
    setQChapter(q.chapterId);
    setQType(q.type);
    setQDiff(q.difficulty);
    setQText(q.question.en);
    setQOptA(q.options?.en[0] || '');
    setQOptB(q.options?.en[1] || '');
    setQOptC(q.options?.en[2] || '');
    setQOptD(q.options?.en[3] || '');
    setQCorrect(q.correctIndex ?? 0);
    setQAnswerText(q.answer.en);
    setQExplain(q.explanation.en);
    setActiveTab('questions');
  };

  const filteredChapters =
    chFilterSub === 'all'
      ? allManageableChapters
      : allManageableChapters.filter((c) => c.subjectId === chFilterSub);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-400">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>
              Role Active: {role.toUpperCase()} {isFirebaseAdmin ? '· Verified Firebase Admin' : ''} · Vishwendra Sir Portal
            </span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {language === 'hi' ? 'शिक्षक एवं व्यवस्थापक डैशबोर्ड' : 'Teacher & Admin Management Console'}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Export Progress CSV
        </button>
      </div>

      {/* Console Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(
          [
            { id: 'students', label: `Students (${students.length})` },
            { id: 'chapters', label: `Chapters (${allManageableChapters.length})` },
            { id: 'attachments', label: `Notes & PDFs (${attachments.length})` },
            { id: 'questions', label: `MCQs & Answer Keys (${customQuestions.length} custom)` },
            { id: 'homework', label: `Homework & Notices (${homeworkList.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-2.5 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}

      {/* TAB 1: STUDENTS & CSV */}
      {activeTab === 'students' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Class 8 Students Progress ({students.length})
              </h3>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                Needs Support (&lt; 60%): {weakStudents.length}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Roll</th>
                    <th className="py-2 pr-3">Student Name</th>
                    <th className="py-2 pr-3">Section</th>
                    <th className="py-2 pr-3 text-right">Avg %</th>
                    <th className="py-2 pr-3 text-right">Chapters</th>
                    <th className="py-2 pr-3 text-right">Time</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800/70">
                      <td className="py-2.5 pr-3 font-mono">{s.rollNo}</td>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">{s.name}</td>
                      <td className="py-2.5 pr-3">{s.classSection}</td>
                      <td className={`py-2.5 pr-3 text-right font-mono font-bold ${s.averageScore > 0 && s.averageScore < 60 ? 'text-red-600' : 'text-blue-600 dark:text-blue-400'}`}>
                        {s.averageScore}%
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono">{s.chaptersCompleted}</td>
                      <td className="py-2.5 pr-3 text-right font-mono">{s.learningMinutes ?? 0}m</td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onSwitchStudent(s.id);
                            setNotice(`Switched active workspace profile to ${s.name}.`);
                          }}
                          className={`text-xs font-semibold cursor-pointer ${
                            activeStudentId === s.id
                              ? 'text-emerald-600'
                              : 'text-blue-600 dark:text-blue-400 hover:underline'
                          }`}
                        >
                          {activeStudentId === s.id ? 'Active' : 'Open Profile'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Student Profile</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!stuName.trim() || !stuRoll.trim()) return;
                onAddStudent({
                  id: `stu-${Date.now()}`,
                  name: stuName.trim(),
                  classSection: stuSec.trim() || '8-A',
                  rollNo: stuRoll.trim(),
                  averageScore: 0,
                  chaptersCompleted: 0,
                  learningMinutes: 0,
                  streakDays: 1,
                });
                setStuName('');
                setStuRoll('');
                setNotice(`Added student ${stuName.trim()} with isolated local progress storage.`);
              }}
              className="space-y-3"
            >
              <input type="text" value={stuName} onChange={(e) => setStuName(e.target.value)} placeholder="Student Full Name" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={stuRoll} onChange={(e) => setStuRoll(e.target.value)} placeholder="Roll No (e.g. 15)" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono" />
                <input type="text" value={stuSec} onChange={(e) => setStuSec(e.target.value)} placeholder="Section (8-A)" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs" />
              </div>
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add Student Record
              </button>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: CHAPTERS MANAGER */}
      {activeTab === 'chapters' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" aria-hidden="true" />
              {editingChapterId ? 'Edit Chapter Content' : 'Add New Chapter'}
            </h3>
            <form onSubmit={handleSaveChapterSubmit} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <select value={chSubject} onChange={(e) => setChSubject(e.target.value as SubjectId)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2">
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>{s.name.en}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={chNumber}
                  onChange={(e) => setChNumber(Number(e.target.value))}
                  placeholder="Chapter #"
                  aria-label="Chapter Number"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono"
                />
              </div>
              <input type="text" value={chTitleEn} onChange={(e) => setChTitleEn(e.target.value)} placeholder="Chapter Title (English)" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <input type="text" value={chTitleHi} onChange={(e) => setChTitleHi(e.target.value)} placeholder="Chapter Title (Hindi)" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <input type="text" value={chBookRef} onChange={(e) => setChBookRef(e.target.value)} placeholder="NCERT Textbook Reference" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <textarea rows={3} value={chIntroEn} onChange={(e) => setChIntroEn(e.target.value)} placeholder="Chapter Introduction..." className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <textarea rows={4} value={chNotesText} onChange={(e) => setChNotesText(e.target.value)} placeholder="Key NCERT Notes (one point per line)..." className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer">
                  {editingChapterId ? 'Save Chapter Changes' : 'Add Chapter'}
                </button>
                {editingChapterId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingChapterId(null);
                      setChTitleEn('');
                      setChTitleHi('');
                      setChIntroEn('');
                      setChNotesText('');
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Configured Chapters ({filteredChapters.length})
              </h3>
              <select
                value={chFilterSub}
                onChange={(e) => setChFilterSub(e.target.value as SubjectId | 'all')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Subjects</option>
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name.en}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredChapters.map((ch) => {
                const isPub = ch.published !== false;
                return (
                  <div key={ch.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-500">
                        {ch.bookRef} · {ch.questions.length} Qs · {isPub ? 'Published' : 'Unpublished'}
                      </div>
                      <div className="font-bold text-slate-900 dark:text-white truncate">{ch.title.en}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEditChapter(ch)}
                        title="Edit chapter"
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onTogglePublishChapter(ch.id, !isPub);
                          setNotice(`${ch.title.en} marked as ${!isPub ? 'Published' : 'Unpublished'}.`);
                        }}
                        title={isPub ? 'Unpublish' : 'Publish'}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {isPub ? <Eye className="w-3.5 h-3.5 text-emerald-600" /> : <EyeOff className="w-3.5 h-3.5 text-amber-600" />}
                        <span>{isPub ? 'Published' : 'Hidden'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteChapter(ch.id);
                          setNotice(`Removed chapter "${ch.title.en}" from active syllabus.`);
                        }}
                        title="Delete chapter"
                        className="p-1.5 rounded border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: NOTES & PDF UPLOADER */}
      {activeTab === 'attachments' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileUp className="w-4 h-4 text-violet-600" aria-hidden="true" />
              Upload Chapter Notes & PDFs
            </h3>
            <form onSubmit={handleSaveAttachment} className="space-y-3 text-xs">
              <label className="block font-semibold">
                Target Chapter:
                <select value={attChapterId} onChange={(e) => setAttChapterId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
                  {allManageableChapters.map((c) => (
                    <option key={c.id} value={c.id}>{c.bookRef} — {c.title.en}</option>
                  ))}
                </select>
              </label>
              <label className="block font-semibold">
                Choose PDF / Text / Markdown File (Max 5 MB):
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  onChange={handleFilePick}
                  className="mt-1 block w-full text-xs text-slate-600 dark:text-slate-300"
                />
              </label>
              <input
                type="text"
                value={attFileName}
                onChange={(e) => setAttFileName(e.target.value)}
                placeholder="Or enter Note Sheet Title (e.g. Ch1-Revision.txt)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2"
              />
              <textarea
                rows={4}
                value={attSummary}
                onChange={(e) => setAttSummary(e.target.value)}
                placeholder="Summary / Written Teacher Notes (always synced across devices)..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer">
                Attach Notes / PDF to Chapter
              </button>
            </form>
          </section>

          <section className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Uploaded Notes & PDFs ({attachments.length})
            </h3>
            {attachments.length === 0 ? (
              <p className="text-xs text-slate-500">No PDFs or supplementary notes attached yet. Upload one on the left.</p>
            ) : (
              <div className="space-y-2">
                {attachments.map((att) => (
                  <div key={att.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{att.fileName}</div>
                      <div className="text-[11px] text-slate-500">
                        Chapter: {att.chapterId} · {Math.max(1, Math.round(att.sizeBytes / 1024))} KB
                      </div>
                      {att.summaryNote && <p className="text-slate-600 dark:text-slate-400 mt-1">{att.summaryNote}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteAttachment(att.id)}
                      className="p-1.5 rounded border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer shrink-0"
                      aria-label="Delete attachment"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 4: MCQs & ANSWER KEYS */}
      {activeTab === 'questions' && (
        <div className="grid lg:grid-cols-2 gap-6 items-start">
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {editingQuestionId ? 'Edit Question & Answer Key' : 'Add Custom Quiz / Exam Question'}
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!qText.trim()) return;
                const isMcq = qType === 'mcq';
                const opts = isMcq
                  ? [qOptA.trim() || 'Option A', qOptB.trim() || 'Option B', qOptC.trim() || 'Option C', qOptD.trim() || 'Option D']
                  : undefined;
                const resolvedAns = isMcq && opts ? opts[qCorrect] : qAnswerText.trim() || 'Teacher verified answer';
                const payload: QuestionItem = {
                  id: editingQuestionId || `custom-q-${Date.now()}`,
                  subjectId: qSubject,
                  chapterId: qChapter,
                  type: qType,
                  difficulty: qDiff,
                  question: { en: qText.trim(), hi: qText.trim() },
                  ...(opts ? { options: { en: opts, hi: opts }, correctIndex: qCorrect } : {}),
                  answer: { en: resolvedAns, hi: resolvedAns },
                  explanation: { en: qExplain.trim() || 'Teacher-verified NCERT solution.', hi: qExplain.trim() || 'शिक्षक द्वारा सत्यापित उत्तर।' },
                  marks: qType === 'mcq' ? 1 : 3,
                  published: true,
                };
                if (editingQuestionId) {
                  onUpdateQuestion(payload);
                  setNotice('Updated question and answer key.');
                  setEditingQuestionId(null);
                } else {
                  onAddQuestion(payload);
                  setNotice('Custom question added to Curriculum, Quiz & Paper Generator.');
                }
                setQText('');
                setQOptA('');
                setQOptB('');
                setQOptC('');
                setQOptD('');
                setQAnswerText('');
                setQExplain('');
              }}
              className="space-y-2.5 text-xs"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select value={qSubject} onChange={(e) => setQSubject(e.target.value as SubjectId)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2">
                  {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name.en}</option>)}
                </select>
                <select value={qChapter} onChange={(e) => setQChapter(e.target.value)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2">
                  {allManageableChapters.filter((c) => c.subjectId === qSubject).map((c) => <option key={c.id} value={c.id}>{c.title.en}</option>)}
                </select>
                <select value={qType} onChange={(e) => setQType(e.target.value as QuestionType)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2">
                  <option value="mcq">MCQ</option>
                  <option value="short">Short Answer</option>
                  <option value="long">Long Answer</option>
                  <option value="hots">HOTS</option>
                </select>
                <select value={qDiff} onChange={(e) => setQDiff(e.target.value as DifficultyLevel)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2">
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
              <input type="text" value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Question statement" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              {qType === 'mcq' ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <input type="text" value={qOptA} onChange={(e) => setQOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
                    <input type="text" value={qOptB} onChange={(e) => setQOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
                    <input type="text" value={qOptC} onChange={(e) => setQOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
                    <input type="text" value={qOptD} onChange={(e) => setQOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
                  </div>
                  <select value={qCorrect} onChange={(e) => setQCorrect(Number(e.target.value))} className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2">
                    <option value={0}>Answer Key: Option A</option>
                    <option value={1}>Answer Key: Option B</option>
                    <option value={2}>Answer Key: Option C</option>
                    <option value={3}>Answer Key: Option D</option>
                  </select>
                </>
              ) : (
                <textarea rows={2} value={qAnswerText} onChange={(e) => setQAnswerText(e.target.value)} placeholder="Model Answer Key" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              )}
              <input type="text" value={qExplain} onChange={(e) => setQExplain(e.target.value)} placeholder="Marking scheme / explanation" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer">
                  {editingQuestionId ? 'Update Question & Key' : 'Save Question to Bank'}
                </button>
                {editingQuestionId && (
                  <button type="button" onClick={() => setEditingQuestionId(null)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Teacher Added Questions & Answer Keys ({customQuestions.length})
            </h3>
            {customQuestions.length === 0 ? (
              <p className="text-xs text-slate-500">No custom questions created yet. Added questions immediately appear in Chapter Tests and Paper Generator.</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {customQuestions.map((cq) => (
                  <div key={cq.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-500">{cq.chapterId} · {cq.type.toUpperCase()} · {cq.difficulty}</div>
                      <div className="font-semibold text-slate-900 dark:text-white">{cq.question.en}</div>
                      <div className="text-emerald-700 dark:text-emerald-300 mt-0.5">Key: {cq.answer.en}</div>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button type="button" onClick={() => handleStartEditQuestion(cq)} className="p-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer" aria-label="Edit question">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => onDeleteQuestion(cq.id)} className="p-1.5 rounded border border-red-200 dark:border-red-800 text-red-600 cursor-pointer" aria-label="Delete question">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: HOMEWORK & ANNOUNCEMENTS */}
      {activeTab === 'homework' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Assign Homework ({homeworkList.length} active)
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!hwTitle.trim() || !hwTask.trim()) return;
                onAddHomework({
                  id: `hw-${Date.now()}`,
                  title: { en: hwTitle.trim(), hi: hwTitle.trim() },
                  subjectId: qSubject,
                  chapterId: qChapter,
                  frequency: 'Weekly',
                  dueDate: 'Next Monday',
                  tasks: [hwTask.trim()],
                  status: 'pending',
                  published: true,
                });
                setHwTitle('');
                setHwTask('');
                setNotice('New assignment published to Homework Centre.');
              }}
              className="space-y-2.5 text-xs"
            >
              <input type="text" value={hwTitle} onChange={(e) => setHwTitle(e.target.value)} placeholder="Assignment Title" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <input type="text" value={hwTask} onChange={(e) => setHwTask(e.target.value)} placeholder="Homework prompt / worksheet instruction" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer">
                Publish Assignment
              </button>
            </form>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {homeworkList.map((hw) => (
                <div key={hw.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{hw.title.en}</div>
                    <div className="text-[11px] text-slate-500">{hw.dueDate} · Status: {hw.status}</div>
                  </div>
                  <button type="button" onClick={() => onDeleteHomework(hw.id)} className="p-1 text-red-600 cursor-pointer" aria-label="Delete homework">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Post Announcement ({announcements.length})
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!annTitle.trim() || !annBody.trim()) return;
                onAddAnnouncement({
                  id: `ann-${Date.now()}`,
                  title: annTitle.trim(),
                  body: annBody.trim(),
                  author: role === 'admin' ? 'Admin · Vishwendra Sir' : 'Vishwendra Sir',
                  date: 'Today',
                  priority: 'important',
                  published: true,
                });
                setAnnTitle('');
                setAnnBody('');
                setNotice('Announcement posted to Student Dashboard.');
              }}
              className="space-y-2.5 text-xs"
            >
              <input type="text" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement Headline" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <input type="text" value={annBody} onChange={(e) => setAnnBody(e.target.value)} placeholder="Message for Class 8 students" className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2" />
              <button type="submit" className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-blue-600 text-white font-semibold cursor-pointer">
                Post Announcement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
