import React, { useState } from 'react';
import { CheckSquare, Printer, RotateCw } from 'lucide-react';
import { ALL_CHAPTERS } from '../data/curriculumIndex';
import type { Language } from '../types/learning';

interface RevisionViewProps {
  language: Language;
  weakChapters: string[];
  revisionDaysDone: number[];
  flashcardRatings: Record<string, 'easy' | 'medium' | 'hard'>;
  onToggleRevisionDay: (day: number) => void;
  onRateFlashcard: (id: string, rating: 'easy' | 'medium' | 'hard') => void;
}

export const RevisionView: React.FC<RevisionViewProps> = ({
  language,
  weakChapters,
  revisionDaysDone,
  flashcardRatings,
  onToggleRevisionDay,
  onRateFlashcard,
}) => {
  const [tab, setTab] = useState<'quick' | 'flashcards' | 'spaced' | 'planner7' | 'planner30'>('quick');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const flashcards = ALL_CHAPTERS.flatMap((ch) =>
    ch.definitions.map((d, i) => ({
      id: `${ch.id}-fc-${i}`,
      chapter: ch.title[language],
      front: d.term[language],
      back: d.meaning[language],
    }))
  );

  const activeCard = flashcards[cardIdx % flashcards.length];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'स्मार्ट पुनरीक्षण केंद्र (Smart Revision)' : 'Smart Revision Centre'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            One-page chapter sheets, interactive flashcards, spaced repetition, weak-topic focus & 7/30-day planners.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer self-start"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          Print One-Page Notes
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5 no-print">
        {(
          [
            { id: 'quick', label: 'Quick One-Page Notes & Weak Topics' },
            { id: 'flashcards', label: 'Flashcards & Memory Cards' },
            { id: 'spaced', label: 'Spaced Revision Queue' },
            { id: 'planner7', label: '7-Day Revision Challenge' },
            { id: 'planner30', label: '30-Day Study Planner' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-violet-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'quick' && (
        <div className="space-y-4 print-sheet">
          {weakChapters.length > 0 && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-5 space-y-2">
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                Weak Topic Revision Focus (Detected from your quiz attempts)
              </h3>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
                {weakChapters.map((id) => ALL_CHAPTERS.find((c) => c.id === id)?.title[language] || id).join(' · ')}
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {ALL_CHAPTERS.slice(0, 8).map((ch) => (
              <div key={ch.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
                <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">{ch.bookRef}</div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{ch.title[language]}</h4>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {ch.revisionSummary[language].map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
                {ch.formulas[0] && (
                  <div className="text-xs font-mono text-violet-700 dark:text-violet-300 pt-1">
                    Key Rule: {ch.formulas[0].expression}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'flashcards' && activeCard && (
        <div className="max-w-xl mx-auto space-y-4">
          <div className="text-xs font-mono text-slate-500 text-center">
            Card {(cardIdx % flashcards.length) + 1} of {flashcards.length} · {activeCard.chapter}
          </div>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[210px] rounded-2xl border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 p-8 flex flex-col items-center justify-center text-center space-y-3 cursor-pointer hover:border-blue-400 transition-colors"
          >
            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              {flipped ? 'DEFINITION / ANSWER (Tap to flip)' : 'TERM / CONCEPT (Tap to reveal)'}
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {flipped ? activeCard.back : activeCard.front}
            </div>
            <RotateCw className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {(['hard', 'medium', 'easy'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  onRateFlashcard(activeCard.id, r);
                  setFlipped(false);
                  setCardIdx((i) => i + 1);
                }}
                className={`px-4 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  r === 'hard'
                    ? 'bg-red-600 text-white'
                    : r === 'medium'
                    ? 'bg-amber-600 text-white'
                    : 'bg-emerald-600 text-white'
                }`}
              >
                Rate: {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === 'spaced' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Spaced Repetition Queue</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {flashcards.slice(0, 12).map((fc) => {
              const rating = flashcardRatings[fc.id] || 'unreviewed';
              return (
                <div key={fc.id} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white">{fc.front}</div>
                  <div className="text-slate-600 dark:text-slate-400">{fc.back}</div>
                  <div className="font-mono text-[11px] text-blue-600 dark:text-blue-400 pt-1">
                    Priority: {rating === 'hard' ? 'Review Today' : rating === 'medium' ? 'Review in 2 Days' : rating === 'easy' ? 'Mastered (7 Days)' : 'New Card'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(tab === 'planner7' || tab === 'planner30') && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {tab === 'planner7' ? '7-Day Rapid Exam Revision Challenge' : '30-Day Complete Class 8 Study Planner'}
            </h3>
            <span className="text-xs font-mono font-bold text-emerald-600">
              {revisionDaysDone.length} days checked
            </span>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: tab === 'planner7' ? 7 : 30 }, (_, i) => i + 1).map((day) => {
              const ch = ALL_CHAPTERS[(day - 1) % ALL_CHAPTERS.length];
              const done = revisionDaysDone.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => onToggleRevisionDay(day)}
                  className={`flex items-start gap-3 text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                    done
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <CheckSquare className={`w-4 h-4 mt-0.5 shrink-0 ${done ? 'text-emerald-600' : 'text-slate-400'}`} aria-hidden="true" />
                  <div className="text-xs">
                    <div className="font-mono font-bold text-slate-900 dark:text-white">Day {day}</div>
                    <div className="text-slate-600 dark:text-slate-400 mt-0.5">{ch.title[language]}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
