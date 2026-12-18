import React, { useState } from 'react';
import { FileDown, Key, Printer } from 'lucide-react';
import { getChaptersBySubject } from '../data/curriculumIndex';
import { SUBJECTS } from '../data/subjects';
import type {
  ChapterContent,
  DifficultyLevel,
  Language,
  QuestionItem,
  QuestionType,
  SubjectId,
} from '../types/learning';
import { generateQuestionPaper, type GeneratedPaper, type PaperConfig } from '../utils/quizEngine';

interface PaperGeneratorViewProps {
  language: Language;
  effectiveChapters: ChapterContent[];
  effectiveQuestions: QuestionItem[];
}

export const PaperGeneratorView: React.FC<PaperGeneratorViewProps> = ({
  language,
  effectiveChapters,
  effectiveQuestions,
}) => {
  const [paperType, setPaperType] = useState<PaperConfig['paperType']>('Weekly Test');
  const [subjectId, setSubjectId] = useState<SubjectId>('mathematics');
  const [selectedChapters, setSelectedChapters] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'Mixed'>('Mixed');
  const [questionCount, setQuestionCount] = useState(6);
  const [totalMarks, setTotalMarks] = useState(15);
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [languageMode, setLanguageMode] = useState<'en' | 'hi' | 'bilingual'>('bilingual');
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>([
    'mcq',
    'short',
    'competency',
    'assertion_reason',
    'case_based',
    'hots',
  ]);
  const [paper, setPaper] = useState<GeneratedPaper | null>(null);
  const [showAnswerKey, setShowAnswerKey] = useState(true);

  const subjectChapters = getChaptersBySubject(subjectId, effectiveChapters);

  const handleGenerate = () => {
    const subName = SUBJECTS.find((s) => s.id === subjectId)?.name.en || subjectId;
    const generated = generateQuestionPaper(
      effectiveQuestions,
      {
        paperType,
        subjectId,
        chapterIds: selectedChapters,
        difficulty,
        questionCount,
        totalMarks,
        durationMinutes,
        questionTypes,
        languageMode,
      },
      subName
    );
    setPaper(generated);
  };

  const toggleChapter = (id: string) => {
    setSelectedChapters((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]));
  };

  const toggleType = (t: QuestionType) => {
    setQuestionTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const handleDownloadPaper = () => {
    if (!paper) return;
    let qCounter = 1;
    const lines = [
      paper.title,
      paper.subtitle,
      `Max Marks: ${paper.totalMarks} | Duration: ${paper.durationMinutes} mins`,
      '',
      'GENERAL INSTRUCTIONS:',
      ...paper.instructions.map((i, idx) => `${idx + 1}. ${i}`),
      '',
    ];
    for (const sec of paper.sections) {
      lines.push(`--- ${sec.sectionName} ---`);
      for (const q of sec.questions) {
        const text =
          paper.languageMode === 'bilingual'
            ? `${q.question.en} / ${q.question.hi}`
            : q.question[paper.languageMode];
        lines.push(`Q${qCounter++}. (${q.marks}m) ${text}`);
        if (q.options) {
          q.options.en.forEach((o, oi) => {
            const label =
              paper.languageMode === 'bilingual'
                ? `${o} / ${q.options!.hi[oi]}`
                : q.options![paper.languageMode][oi];
            lines.push(`   (${String.fromCharCode(65 + oi)}) ${label}`);
          });
        }
      }
      lines.push('');
    }
    lines.push('=== ANSWER KEY & MARKING SCHEME ===');
    for (const ak of paper.answerKey) {
      lines.push(`Q${ak.qNumber}: ${ak.correctAnswer} — ${ak.markingScheme}`);
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${subjectId}-${paperType.toLowerCase().replace(/\s+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'प्रश्न-पत्र जनरेटर एवं उत्तर कुंजी' : 'AI Question Paper Generator'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {language === 'hi'
            ? 'क्लास टेस्ट, साप्ताहिक, अर्धवार्षिक, वार्षिक एवं दक्षता-आधारित प्रश्न-पत्र स्वतः उत्तर कुंजी सहित बनाएँ।'
            : 'Generate Class Tests, Weekly, Monthly, Half-Yearly, Annual Papers & Worksheets with exact Answer Keys & Marking Schemes.'}
        </p>
      </div>

      {/* Config Panel */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 no-print">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="text-xs font-semibold">
            Paper Type:
            <select value={paperType} onChange={(e) => setPaperType(e.target.value as PaperConfig['paperType'])} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              {(['Class Test', 'Weekly Test', 'Monthly Test', 'Half-Yearly Paper', 'Annual Examination', 'Practice Worksheet', 'Competency-Based Assessment'] as const).map((pt) => (
                <option key={pt} value={pt}>{pt}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Subject:
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value as SubjectId);
                setSelectedChapters([]);
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.name[language]}</option>
              ))}
            </select>
          </label>
          <label className="text-xs font-semibold">
            Difficulty:
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as DifficultyLevel | 'Mixed')} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="Mixed">Mixed (Balanced)</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard / HOTS</option>
            </select>
          </label>
          <label className="text-xs font-semibold">
            Paper Language:
            <select value={languageMode} onChange={(e) => setLanguageMode(e.target.value as 'en' | 'hi' | 'bilingual')} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2">
              <option value="en">English Only</option>
              <option value="hi">Hindi Only</option>
              <option value="bilingual">Bilingual (EN + HI)</option>
            </select>
          </label>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <label className="text-xs font-semibold">
            Number of Questions:
            <input type="number" min={1} max={30} value={questionCount} onChange={(e) => setQuestionCount(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
          </label>
          <label className="text-xs font-semibold">
            Total Marks:
            <input type="number" min={5} max={100} value={totalMarks} onChange={(e) => setTotalMarks(Math.max(5, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
          </label>
          <label className="text-xs font-semibold">
            Exam Duration (min):
            <input type="number" min={10} max={180} value={durationMinutes} onChange={(e) => setDurationMinutes(Math.max(10, Number(e.target.value)))} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono" />
          </label>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold">Chapters (Leave unselected for full subject):</div>
          <div className="flex flex-wrap gap-1.5">
            {subjectChapters.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleChapter(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  selectedChapters.includes(c.id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Ch {c.chapterNumber}: {c.title[language]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold">Question Types:</div>
          <div className="flex flex-wrap gap-1.5">
            {(['mcq', 'short', 'long', 'competency', 'assertion_reason', 'case_based', 'hots'] as const).map((qt) => (
              <button
                key={qt}
                type="button"
                onClick={() => toggleType(qt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase cursor-pointer ${
                  questionTypes.includes(qt)
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {qt.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleGenerate}
            className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 cursor-pointer"
          >
            Generate Question Paper
          </button>
          {paper && (
            <>
              <button
                type="button"
                onClick={() => setShowAnswerKey((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Key className="w-3.5 h-3.5" aria-hidden="true" />
                {showAnswerKey ? 'Hide Answer Key' : 'Show Answer Key'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                Print Paper
              </button>
              <button
                type="button"
                onClick={handleDownloadPaper}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                Download Text
              </button>
            </>
          )}
        </div>
      </div>

      {/* Rendered Question Paper */}
      {paper && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-6 print-sheet">
          <div className="text-center pb-4 border-b-2 border-slate-900 dark:border-slate-700">
            <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">{paper.title}</h3>
            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400 mt-1">{paper.subtitle}</p>
            <div className="flex justify-between text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 mt-3">
              <span>Time Allowed: {paper.durationMinutes} Minutes</span>
              <span>Maximum Marks: {paper.totalMarks}</span>
            </div>
          </div>

          <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <div className="font-bold text-slate-800 dark:text-slate-200">General Instructions:</div>
            {paper.instructions.map((inst, i) => (
              <div key={i}>{i + 1}. {inst}</div>
            ))}
          </div>

          {(() => {
            let num = 1;
            return paper.sections.map((sec, sIdx) => (
              <div key={sIdx} className="space-y-4 pt-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  {sec.sectionName}
                </h4>
                {sec.questions.map((q) => {
                  const qNum = num++;
                  return (
                    <div key={q.id} className="space-y-1.5 text-sm">
                      {q.casePassage && (
                        <p className="text-xs italic text-slate-600 dark:text-slate-400">
                          {paper.languageMode === 'hi' ? q.casePassage.hi : q.casePassage.en}
                        </p>
                      )}
                      <div className="flex justify-between gap-4 font-medium text-slate-900 dark:text-white">
                        <div>
                          <span className="font-mono font-bold mr-2">Q{qNum}.</span>
                          {paper.languageMode === 'bilingual'
                            ? `${q.question.en} / ${q.question.hi}`
                            : q.question[paper.languageMode]}
                        </div>
                        <span className="font-mono text-xs text-slate-500 shrink-0">[{q.marks}m]</span>
                      </div>
                      {q.options && (
                        <div className="grid sm:grid-cols-2 gap-1 pl-6 text-xs text-slate-700 dark:text-slate-300">
                          {q.options.en.map((o, oi) => (
                            <div key={oi}>
                              ({String.fromCharCode(65 + oi)}){' '}
                              {paper.languageMode === 'bilingual'
                                ? `${o} / ${q.options!.hi[oi]}`
                                : q.options![paper.languageMode][oi]}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ));
          })()}

          {showAnswerKey && (
            <div className="pt-6 border-t-2 border-dashed border-slate-300 dark:border-slate-700 space-y-3">
              <h4 className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                Automatic Answer Key & Marking Scheme
              </h4>
              <div className="space-y-2 text-xs">
                {paper.answerKey.map((ak) => (
                  <div key={ak.qNumber} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                    <div>
                      <strong className="font-mono">Q{ak.qNumber}:</strong> {ak.correctAnswer}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5">{ak.markingScheme}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
