import React, { useState } from 'react';
import { HelpCircle, Lightbulb, Mic, Send, Volume2 } from 'lucide-react';
import { ALL_CHAPTERS } from '../data/curriculumIndex';
import { SUBJECTS } from '../data/subjects';
import type { Language, SubjectId, TutorLevel } from '../types/learning';
import { generateLocalTutorResponse, type TutorResponse } from '../utils/tutorEngine';
import { speechController } from '../utils/speechController';

interface TutorTurn {
  id: string;
  question: string;
  level: TutorLevel;
  response: TutorResponse;
  rawGeminiText?: string;
  enhancing?: boolean;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const cleaned = text.replace(/\$\$([^$]+)\$\$/g, '$1').replace(/\$([^$]+)\$/g, '$1');
  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

function FormattedTutorReply({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed || trimmed === '---') {
          return <div key={i} className="h-1" />;
        }
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          return (
            <h4 key={i} className="text-sm font-bold text-blue-700 dark:text-blue-400 pt-2">
              {renderInlineBold(trimmed.replace(/^#{2,3}\s+/, ''))}
            </h4>
          );
        }
        if (/^(\*|-)\s+/.test(trimmed)) {
          return (
            <div key={i} className="pl-4 flex items-start gap-2">
              <span className="text-blue-600 dark:text-blue-400 font-bold">•</span>
              <span>{renderInlineBold(trimmed.replace(/^(\*|-)\s+/, ''))}</span>
            </div>
          );
        }
        return <p key={i}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
}

export const AITutorView: React.FC<{ language: Language }> = ({ language }) => {
  const [question, setQuestion] = useState('');
  const [level, setLevel] = useState<TutorLevel>('Intermediate');
  const [subject, setSubject] = useState<SubjectId | 'all'>('all');
  const [mode, setMode] = useState<'explain' | 'hint' | 'wrong_answer' | 'practice'>('explain');
  const [turns, setTurns] = useState<TutorTurn[]>([]);
  const [loading, setLoading] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [revealedPractice, setRevealedPractice] = useState<Record<string, boolean>>({});
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');

  const handleAsk = async (customPrompt?: string) => {
    const q = (customPrompt ?? question).trim();
    if (!q || loading) return;

    setVoiceNote('');
    const localReply = generateLocalTutorResponse(q, level, language, ALL_CHAPTERS, mode);
    const turnId = `turn-${Date.now()}`;

    // Show instant NCERT step-by-step response immediately (zero blocking)
    setTurns((prev) => [
      {
        id: turnId,
        question: q,
        level,
        response: localReply,
        enhancing: navigator.onLine,
      },
      ...prev,
    ]);
    if (!customPrompt) setQuestion('');

    if (!navigator.onLine) return;

    setLoading(true);
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12000);
    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          question: q,
          level,
          language,
          subject: subject === 'all' ? 'All Class 8 Subjects' : subject,
          mode,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data.available && data.answer) {
          setTurns((prev) =>
            prev.map((t) =>
              t.id === turnId ? { ...t, rawGeminiText: data.answer, enhancing: false } : t
            )
          );
          return;
        }
      }
    } catch {
      // Offline or local-only mode gracefully uses local NCERT tutor engine
    } finally {
      window.clearTimeout(timeoutId);
      setTurns((prev) =>
        prev.map((t) => (t.id === turnId ? { ...t, enhancing: false } : t))
      );
      setLoading(false);
    }
  };

  const handleSpeechToText = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNote(
        language === 'hi'
          ? 'इस ब्राउज़र में स्पीच-टू-टेक्स्ट उपलब्ध नहीं है। कृपया अपना प्रश्न टाइप करें।'
          : 'Speech-to-Text is not supported in this browser. Please type your question below.'
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    setVoiceListening(true);
    setVoiceNote('');
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setQuestion((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setVoiceListening(false);
    };
    rec.onerror = () => {
      setVoiceListening(false);
      setVoiceNote('Microphone access was blocked or unavailable.');
    };
    rec.onend = () => setVoiceListening(false);
    rec.start();
  };

  const quickPrompts =
    language === 'hi'
      ? [
          '3x + 5 = 2x + 12 को हल करें',
          'बल तथा दाब में क्या संबंध है?',
          'कोशिका में माइटोकॉन्ड्रिया का कार्य क्या है?',
          'प्लासी का युद्ध 1757 क्यों महत्वपूर्ण था?',
        ]
      : [
          'Solve 3x + 5 = 2x + 12 step by step',
          'Explain Force and Pressure with daily life examples',
          'How do microorganisms help in curd and nitrogen fixation?',
          'Why is the Outer Blue zone of a candle flame hottest?',
        ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'व्यक्तिगत एआई शिक्षक (AI Personal Tutor)' : 'AI Personal Tutor'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {language === 'hi'
            ? 'अंग्रेजी या हिंदी में प्रश्न पूछें · बिना किसी पेड API के भी ऑफ़लाइन NCERT ट्यूटर उपलब्ध है'
            : 'Ask any Class 8 doubt in English or Hindi · Works free and offline with built-in NCERT step-by-step guidance'}
        </p>
      </div>

      {/* Tutor Controls Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label htmlFor="tutor-level" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Learning Level
            </label>
            <div id="tutor-level" className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              {(['Basic', 'Intermediate', 'Advanced'] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setLevel(lv)}
                  className={`flex-1 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    level === lv ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="tutor-subject" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Subject Focus
            </label>
            <select
              id="tutor-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectId | 'all')}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
            >
              <option value="all">All Class 8 Subjects</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tutor-mode" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Teaching Mode
            </label>
            <select
              id="tutor-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as typeof mode)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-semibold"
            >
              <option value="explain">Explain Like a Teacher</option>
              <option value="hint">Hint First Before Answer</option>
              <option value="wrong_answer">Explain Incorrect Answer</option>
              <option value="practice">Generate Practice Question</option>
            </select>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'अपना प्रश्न लिखें (जैसे: 3x + 5 = 2x + 12 या घर्षण क्या है?)...'
                : 'Type your question (e.g., "3x + 5 = 2x + 12" or "Why are tyres grooved?")...'
            }
            aria-label="Ask AI Personal Tutor"
            className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSpeechToText}
              aria-label="Voice input"
              className={`px-3 py-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                voiceListening
                  ? 'bg-red-600 text-white border-red-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Mic className="w-4 h-4" aria-hidden="true" />
              {voiceListening ? 'Listening...' : 'Voice'}
            </button>
            <button
              type="submit"
              disabled={loading || !question.trim()}
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              {loading ? 'Thinking...' : language === 'hi' ? 'पूछें' : 'Ask Tutor'}
            </button>
          </div>
        </form>

        {voiceNote && <p className="text-xs text-amber-700 dark:text-amber-300">{voiceNote}</p>}

        <div className="flex flex-wrap gap-1.5 pt-1">
          {quickPrompts.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAsk(qp)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {qp}
            </button>
          ))}
        </div>
      </div>

      {/* Responses Feed */}
      {turns.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
          {language === 'hi'
            ? 'ऊपर कोई प्रश्न लिखें या किसी त्वरित विषय पर क्लिक करके विश्वेन्द्र सर शैली में सरल व्याख्या प्राप्त करें।'
            : 'Ask a question above or click any quick prompt to get a teacher-guided explanation, daily-life example, hint, and practice question.'}
        </div>
      ) : (
        <div className="space-y-4">
          {turns.map((t) => {
            const showHint = mode === 'hint' ? Boolean(revealedHints[t.id]) : true;
            const showPracticeAns = Boolean(revealedPractice[t.id]);
            return (
              <article key={t.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="text-xs text-slate-500">
                      Asked: &ldquo;{t.question}&rdquo; · Level: {t.level} ·{' '}
                      {t.rawGeminiText ? 'AI + NCERT Tutor' : 'Free Offline NCERT Tutor'}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{t.response.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speechController.speak(
                        t.response.title,
                        t.rawGeminiText || `${t.response.explanation}. ${t.response.dailyLifeExample}`,
                        `${t.response.explanation}. ${t.response.dailyLifeExample}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-700 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Read Explanation
                  </button>
                </div>

                {mode === 'hint' && !revealedHints[t.id] && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-200">
                      <Lightbulb className="w-4 h-4" aria-hidden="true" />
                      Try with this Hint first!
                    </div>
                    <p className="text-sm text-amber-900 dark:text-amber-100">{t.response.hint}</p>
                    <button
                      type="button"
                      onClick={() => setRevealedHints((p) => ({ ...p, [t.id]: true }))}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Reveal Full Solution
                    </button>
                  </div>
                )}

                {showHint && (
                  <>
                    {t.rawGeminiText ? (
                      <FormattedTutorReply text={t.rawGeminiText} />
                    ) : (
                      <div className="space-y-3">
                        <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                          {t.response.explanation}
                        </p>
                        {t.response.steps && t.response.steps.length > 0 && (
                          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                            <div className="text-xs font-bold text-blue-700 dark:text-blue-400">Step-by-Step Breakdown</div>
                            {t.response.steps.map((st, idx) => (
                              <div key={idx} className="text-xs text-slate-700 dark:text-slate-300">
                                {st}
                              </div>
                            ))}
                          </div>
                        )}
                        <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-700 dark:text-slate-300">
                          <strong className="text-violet-700 dark:text-violet-400">Daily-Life Example:</strong>{' '}
                          {t.response.dailyLifeExample}
                        </div>
                      </div>
                    )}

                    <div className="rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50/60 dark:bg-blue-950/20 p-4 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-blue-800 dark:text-blue-300">
                        <HelpCircle className="w-4 h-4" aria-hidden="true" />
                        Practice Check
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{t.response.practiceQuestion.prompt}</p>
                      <button
                        type="button"
                        onClick={() => setRevealedPractice((p) => ({ ...p, [t.id]: !p[t.id] }))}
                        className="text-xs font-semibold text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {showPracticeAns ? 'Hide Answer' : 'Check Practice Answer'}
                      </button>
                      {showPracticeAns && (
                        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          Answer: {t.response.practiceQuestion.answer}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {t.response.followUpQuestions.map((fq, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAsk(fq)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Follow-up: {fq}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
