import React, { useEffect, useState } from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { ALL_CHAPTERS } from '../data/curriculumIndex';
import type { Language } from '../types/learning';
import { speechController, type SpeechMode, type SpeechState } from '../utils/speechController';

export const VoiceStudioView: React.FC<{ language: Language }> = ({ language }) => {
  const [speechState, setSpeechState] = useState<SpeechState>(() => speechController.getState());
  const [selectedChapterId, setSelectedChapterId] = useState(ALL_CHAPTERS[0].id);
  const [sectionChoice, setSectionChoice] = useState<'intro' | 'notes' | 'examples' | 'questions'>('notes');

  useEffect(() => {
    return speechController.subscribe(setSpeechState);
  }, []);

  const activeChapter = ALL_CHAPTERS.find((c) => c.id === selectedChapterId) || ALL_CHAPTERS[0];

  const handlePlaySelected = () => {
    let enText = '';
    let hiText = '';
    if (sectionChoice === 'intro') {
      enText = `${activeChapter.title.en}. ${activeChapter.introduction.en}`;
      hiText = `${activeChapter.title.hi}. ${activeChapter.introduction.hi}`;
    } else if (sectionChoice === 'notes') {
      enText = activeChapter.detailedNotes.en.join(' ');
      hiText = activeChapter.detailedNotes.hi.join(' ');
    } else if (sectionChoice === 'examples') {
      enText = activeChapter.solvedExamples.map((e) => `${e.problem.en}. ${e.solution.en}`).join(' ');
      hiText = activeChapter.solvedExamples.map((e) => `${e.problem.hi}. ${e.solution.hi}`).join(' ');
    } else {
      enText = activeChapter.questions.map((q, i) => `Question ${i + 1}: ${q.question.en}. Answer: ${q.answer.en}`).join(' ');
      hiText = activeChapter.questions.map((q, i) => `प्रश्न ${i + 1}: ${q.question.hi}. उत्तर: ${q.answer.hi}`).join(' ');
    }
    speechController.speak(`${activeChapter.title[language]} · ${sectionChoice}`, enText, hiText);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'केंद्रीकृत वॉइस स्टूडियो (Voice Studio)' : 'Centralized Voice Studio'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {language === 'hi'
            ? 'एकल नियंत्रित वाचक प्रणाली — अंग्रेजी, हिंदी एवं द्विभाषी पाठ वाचन (ऑटोप्ले रहित)'
            : 'Single shared SpeechSynthesis controller — never plays two voices simultaneously, zero autoplay.'}
        </p>
      </div>

      {!speechState.supported ? (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-5 text-sm text-amber-800 dark:text-amber-200">
          Web SpeechSynthesis API is unavailable in this browser environment. Written notes and study sheets remain fully accessible.
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Reader Source & Playback</h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-xs font-semibold">
                Select Chapter:
                <select
                  value={selectedChapterId}
                  onChange={(e) => setSelectedChapterId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                >
                  {ALL_CHAPTERS.map((c) => (
                    <option key={c.id} value={c.id}>{c.bookRef} — {c.title[language]}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Content Section:
                <select
                  value={sectionChoice}
                  onChange={(e) => setSectionChoice(e.target.value as typeof sectionChoice)}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
                >
                  <option value="intro">Read Chapter Intro</option>
                  <option value="notes">Read Detailed Notes</option>
                  <option value="examples">Read Solved Examples</option>
                  <option value="questions">Read Questions & Answers</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePlaySelected}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                Start Reading
              </button>
              {speechState.isSpeaking && !speechState.isPaused && (
                <button
                  type="button"
                  onClick={() => speechController.pause()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Pause className="w-4 h-4" aria-hidden="true" />
                  Pause
                </button>
              )}
              {speechState.isPaused && (
                <button
                  type="button"
                  onClick={() => speechController.resume()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  Resume
                </button>
              )}
              <button
                type="button"
                onClick={() => speechController.stop()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                Stop
              </button>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs space-y-1">
              <div className="font-semibold text-slate-500">
                Status: {speechState.isSpeaking ? (speechState.isPaused ? 'Paused' : 'Speaking') : 'Idle'}
              </div>
              {speechState.currentTitle && (
                <div className="font-bold text-slate-900 dark:text-white">{speechState.currentTitle}</div>
              )}
              {speechState.currentText && (
                <p className="text-slate-600 dark:text-slate-400 line-clamp-3">{speechState.currentText}</p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Voice & Speed Controls</h3>
            <div>
              <div className="text-xs font-semibold mb-1.5">Language Mode:</div>
              <div className="flex gap-1.5">
                {(
                  [
                    { id: 'en', label: 'English Voice' },
                    { id: 'hi', label: 'Hindi Voice' },
                    { id: 'bilingual', label: 'Bilingual Mode' },
                  ] as Array<{ id: SpeechMode; label: string }>
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => speechController.setMode(m.id)}
                    className={`flex-1 py-2 px-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      speechState.mode === m.id
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block text-xs font-semibold">
              Speech Speed: <span className="font-mono">{speechState.rate.toFixed(1)}×</span>
              <input
                type="range"
                min={0.6}
                max={1.5}
                step={0.1}
                value={speechState.rate}
                onChange={(e) => speechController.setRate(Number(e.target.value))}
                className="w-full mt-1"
              />
            </label>

            <label className="block text-xs font-semibold">
              Device Voice Selection:
              <select
                value={speechState.selectedVoiceURI}
                onChange={(e) => speechController.setVoiceURI(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2"
              >
                {speechState.voices.length === 0 ? (
                  <option value="">Default System Voice</option>
                ) : (
                  speechState.voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
