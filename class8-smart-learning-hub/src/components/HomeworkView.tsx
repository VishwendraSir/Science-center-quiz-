import React, { useState } from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import type { HomeworkItem, Language } from '../types/learning';

interface HomeworkViewProps {
  language: Language;
  homeworkList: HomeworkItem[];
  onSubmitHomework: (id: string, answer: string) => void;
}

export const HomeworkView: React.FC<HomeworkViewProps> = ({ language, homeworkList, onSubmitHomework }) => {
  const [filter, setFilter] = useState<'All' | 'Daily' | 'Weekly' | 'Worksheet'>('All');
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const visible = homeworkList.filter((h) => (filter === 'All' ? true : h.frequency === filter));
  const completedCount = homeworkList.filter((h) => h.status !== 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'गृहकार्य एवं कार्यपत्रक केंद्र' : 'Homework & Worksheet Centre'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Completed: <strong className="font-mono">{completedCount}/{homeworkList.length}</strong> · Submit answers or print worksheets for offline practice.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Daily', 'Weekly', 'Worksheet'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                filter === f ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print Worksheets
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {visible.map((hw) => {
          const val = drafts[hw.id] ?? hw.studentAnswer ?? '';
          return (
            <article key={hw.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 print-sheet">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500">
                    {hw.frequency} · {hw.subjectId.replace('_', ' ')} · Due: {hw.dueDate}
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{hw.title[language]}</h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-bold ${
                    hw.status === 'reviewed'
                      ? 'text-emerald-600'
                      : hw.status === 'submitted'
                      ? 'text-blue-600'
                      : 'text-amber-600'
                  }`}
                >
                  {hw.status !== 'pending' && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  {hw.status === 'reviewed' ? 'Reviewed' : hw.status === 'submitted' ? 'Submitted' : 'Pending'}
                </span>
              </div>

              <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {hw.tasks.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ol>

              <div className="space-y-2 no-print">
                <label htmlFor={`hw-ans-${hw.id}`} className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Your Answer / Working:
                </label>
                <textarea
                  id={`hw-ans-${hw.id}`}
                  rows={3}
                  value={val}
                  onChange={(e) => setDrafts((p) => ({ ...p, [hw.id]: e.target.value }))}
                  placeholder="Write your solutions step-by-step here..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-sm"
                />
                <button
                  type="button"
                  disabled={!val.trim()}
                  onClick={() => onSubmitHomework(hw.id, val.trim())}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                >
                  {hw.status === 'pending' ? 'Submit Homework' : 'Update Submission'}
                </button>
              </div>

              {hw.teacherFeedback && (
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                  <strong>Teacher Feedback ({hw.grade || 'Checked'}):</strong> {hw.teacherFeedback}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
