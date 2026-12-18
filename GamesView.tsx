import React, { useEffect, useState } from 'react';
import { Award, Star, Trophy } from 'lucide-react';
import type { Language } from '../types/learning';

interface GamesViewProps {
  language: Language;
  gameStats: {
    points: number;
    stars: number;
    badges: string[];
    highScores: Record<string, number>;
  };
  onAwardGamePoints: (gameId: string, pointsDelta: number, badge?: string) => void;
}

const GAME_MODES = [
  { id: 'math_challenge', title: 'Mathematics Challenge' },
  { id: 'science_explorer', title: 'Science Explorer' },
  { id: 'word_builder', title: 'Word Builder' },
  { id: 'spelling_challenge', title: 'Spelling Challenge' },
  { id: 'grammar_master', title: 'Grammar Master' },
  { id: 'gk_quiz', title: 'GK Quiz' },
  { id: 'memory_match', title: 'Memory Matching' },
  { id: 'drag_drop', title: 'Drag & Drop Match' },
  { id: 'fill_blanks', title: 'Fill in the Blanks' },
  { id: 'true_false', title: 'True or False' },
  { id: 'puzzle_challenge', title: 'Puzzle Challenge' },
  { id: 'speed_calc', title: 'Speed Calculation' },
  { id: 'logical_reasoning', title: 'Logical Reasoning' },
  { id: 'brain_training', title: 'Brain Training' },
] as const;

type GameId = (typeof GAME_MODES)[number]['id'];

const QUESTION_BANK: Record<
  Exclude<GameId, 'memory_match' | 'drag_drop' | 'speed_calc' | 'puzzle_challenge'>,
  Array<{ q: string; options: string[]; ans: number; hint?: string }>
> = {
  math_challenge: [
    { q: 'What is 15² - 14²?', options: ['1', '29', '31', '19'], ans: 1 },
    { q: 'Cube root of 729 is:', options: ['7', '8', '9', '11'], ans: 2 },
    { q: 'Solve: 3x - 7 = 2x + 5', options: ['x = 12', 'x = 2', 'x = 6', 'x = 10'], ans: 0 },
  ],
  science_explorer: [
    { q: 'Which zone of candle flame is hottest?', options: ['Inner Black', 'Middle Yellow', 'Outer Blue', 'Wick'], ans: 2 },
    { q: 'SI unit of Force is:', options: ['Pascal', 'Newton', 'Joule', 'Hertz'], ans: 1 },
    { q: 'Organelle with chlorophyll in plant cells:', options: ['Nucleus', 'Chloroplast', 'Vacuole', 'Ribosome'], ans: 1 },
  ],
  word_builder: [
    { q: 'Unscramble scientific term: R I F C I T O N', options: ['FRICTION', 'FICTION', 'FRACTION', 'TRICTION'], ans: 0 },
    { q: 'Unscramble math term: R A L P A L E L', options: ['PARABOLA', 'PARALLEL', 'PARTICLE', 'PYRAMID'], ans: 1 },
  ],
  spelling_challenge: [
    { q: 'Select the correctly spelt word:', options: ['Photosynthasis', 'Photosynthesis', 'Phottosynthesis', 'Photosyntheces'], ans: 1 },
    { q: 'Select the correctly spelt word:', options: ['Quadilateral', 'Quadrilateral', 'Quadrilatral', 'Quadrelateral'], ans: 1 },
  ],
  grammar_master: [
    { q: 'Passive voice of "Rohan plays cricket":', options: ['Cricket was played by Rohan.', 'Cricket is played by Rohan.', 'Cricket plays Rohan.', 'Cricket is playing by Rohan.'], ans: 1 },
    { q: 'Choose correct modal: "You ___ wear a helmet while riding."', options: ['must', 'might', 'could', 'would'], ans: 0 },
  ],
  gk_quiz: [
    { q: 'Which ISRO mission landed near the Lunar South Pole?', options: ['Chandrayaan-1', 'Chandrayaan-3', 'Mangalyaan', 'Astrosat'], ans: 1 },
    { q: 'The Indian Constitution came into effect on:', options: ['15 Aug 1947', '26 Nov 1949', '26 Jan 1950', '2 Oct 1950'], ans: 2 },
  ],
  fill_blanks: [
    { q: 'Force per unit area is called ___.', options: ['Work', 'Pressure', 'Momentum', 'Power'], ans: 1 },
    { q: 'The sum of exterior angles of any convex polygon is ___ degrees.', options: ['180', '270', '360', '540'], ans: 2 },
  ],
  true_false: [
    { q: 'True or False: Sound can travel through vacuum.', options: ['True', 'False'], ans: 1 },
    { q: 'True or False: Every square is a rhombus.', options: ['True', 'False'], ans: 0 },
  ],
  logical_reasoning: [
    { q: 'Find missing number: 3, 9, 27, 81, ?', options: ['162', '243', '324', '108'], ans: 1 },
    { q: 'If EAST is coded FBTU, WEST is coded:', options: ['XFTU', 'VFTS', 'XGTU', 'YFTU'], ans: 0 },
  ],
  brain_training: [
    { q: 'Pattern: 1, 4, 9, 16, 25, ?', options: ['30', '34', '36', '49'], ans: 2 },
    { q: 'If 4 workers take 6 days, 8 workers take how many days?', options: ['12 days', '3 days', '4 days', '2 days'], ans: 1 },
  ],
};

export const GamesView: React.FC<GamesViewProps> = ({ language, gameStats, onAwardGamePoints }) => {
  const [activeGame, setActiveGame] = useState<GameId>('math_challenge');
  const [qIdx, setQIdx] = useState(0);
  const [feedback, setFeedback] = useState<string>('');

  // Memory Matching state
  const pairs = [
    { id: '1', text: 'Force' },
    { id: '1m', text: 'Newton (N)' },
    { id: '2', text: 'Pressure' },
    { id: '2m', text: 'Pascal (Pa)' },
    { id: '3', text: 'Frequency' },
    { id: '3m', text: 'Hertz (Hz)' },
    { id: '4', text: 'Energy' },
    { id: '4m', text: 'Joule (J)' },
  ];
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);

  // Drag & Drop / Tap-to-Match state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [pairedItems, setPairedItems] = useState<Record<string, boolean>>({});
  const matchPairs = [
    { left: 'Kharif Crop', right: 'Paddy' },
    { left: 'Rabi Crop', right: 'Wheat' },
    { left: 'Budding', right: 'Hydra' },
    { left: 'Binary Fission', right: 'Amoeba' },
  ];

  // Speed Calculation state
  const [speedRunning, setSpeedRunning] = useState(false);
  const [speedTime, setSpeedTime] = useState(30);
  const [speedScore, setSpeedScore] = useState(0);
  const [speedPair, setSpeedPair] = useState({ a: 12, b: 8, op: '+' as '+' | '×' });
  const [speedAns, setSpeedAns] = useState('');

  // Puzzle Challenge state
  const [puzzleAns, setPuzzleAns] = useState('');

  useEffect(() => {
    if (!speedRunning) return;
    if (speedTime <= 0) {
      setSpeedRunning(false);
      if (speedScore > 0) {
        onAwardGamePoints('speed_calc', speedScore * 10, speedScore >= 5 ? 'Speed Math Sprinter' : undefined);
      }
      return;
    }
    const id = window.setInterval(() => setSpeedTime((t) => t - 1), 1000);
    return () => window.clearInterval(id);
  }, [speedRunning, speedTime, speedScore, onAwardGamePoints]);

  const level = Math.floor(gameStats.points / 100) + 1;

  const handleSelectGame = (g: GameId) => {
    setActiveGame(g);
    setQIdx(0);
    setFeedback('');
  };

  const renderGameplay = () => {
    if (activeGame === 'memory_match') {
      const handleCard = (idx: number) => {
        if (flipped.includes(idx) || matched.includes(idx) || flipped.length >= 2) return;
        const next = [...flipped, idx];
        setFlipped(next);
        if (next.length === 2) {
          const [i1, i2] = next;
          const k1 = pairs[i1].id.replace('m', '');
          const k2 = pairs[i2].id.replace('m', '');
          if (k1 === k2) {
            const newMatched = [...matched, i1, i2];
            setMatched(newMatched);
            setFlipped([]);
            onAwardGamePoints('memory_match', 15, newMatched.length === pairs.length ? 'Memory Champion' : undefined);
            setFeedback('Matched pair! +15 points');
          } else {
            window.setTimeout(() => setFlipped([]), 600);
            setFeedback('Try again!');
          }
        }
      };
      return (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs text-slate-600 dark:text-slate-400">
            <span>Match each Physics Quantity with its SI Unit:</span>
            <button
              type="button"
              onClick={() => {
                setMatched([]);
                setFlipped([]);
                setFeedback('');
              }}
              className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold cursor-pointer"
            >
              Reset Board
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {pairs.map((card, idx) => {
              const isOpen = flipped.includes(idx) || matched.includes(idx);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleCard(idx)}
                  className={`h-20 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                    matched.includes(idx)
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                      : isOpen
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-400 text-blue-900 dark:text-blue-200'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {isOpen ? card.text : '?'}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (activeGame === 'drag_drop') {
      return (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tap a concept on the left, then tap its matching NCERT example on the right:
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              {matchPairs.map((p) => (
                <button
                  key={p.left}
                  type="button"
                  disabled={pairedItems[p.left]}
                  onClick={() => setSelectedLeft(p.left)}
                  className={`w-full px-4 py-3 rounded-lg border text-xs font-bold text-left cursor-pointer ${
                    pairedItems[p.left]
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700'
                      : selectedLeft === p.left
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {p.left}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {[...matchPairs].reverse().map((p) => (
                <button
                  key={p.right}
                  type="button"
                  disabled={pairedItems[p.left]}
                  onClick={() => {
                    if (!selectedLeft) return;
                    const expected = matchPairs.find((x) => x.left === selectedLeft);
                    if (expected?.right === p.right) {
                      setPairedItems((prev) => ({ ...prev, [selectedLeft]: true }));
                      setSelectedLeft(null);
                      onAwardGamePoints('drag_drop', 20, 'Concept Matcher');
                      setFeedback(`Matched ${selectedLeft} -> ${p.right}! +20 points`);
                    } else {
                      setFeedback('Not a match — check the NCERT concept and try again!');
                    }
                  }}
                  className={`w-full px-4 py-3 rounded-lg border text-xs font-bold text-left cursor-pointer ${
                    pairedItems[p.left]
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-700'
                      : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.right}
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (activeGame === 'speed_calc') {
      const nextProblem = () => {
        const a = Math.floor(Math.random() * 15) + 4;
        const b = Math.floor(Math.random() * 12) + 3;
        const op = Math.random() > 0.5 ? '+' : '×';
        setSpeedPair({ a, b, op });
        setSpeedAns('');
      };
      const expected = speedPair.op === '+' ? speedPair.a + speedPair.b : speedPair.a * speedPair.b;
      return (
        <div className="space-y-4">
          {!speedRunning ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                Solve as many mental math problems as possible in 30 seconds!
              </p>
              <button
                type="button"
                onClick={() => {
                  setSpeedScore(0);
                  setSpeedTime(30);
                  setSpeedRunning(true);
                  nextProblem();
                }}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                Start 30s Sprint
              </button>
              {speedScore > 0 && (
                <div className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  Last Sprint Score: {speedScore} solved (+{speedScore * 10} points earned!)
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(speedAns) === expected) {
                  setSpeedScore((s) => s + 1);
                  setFeedback('Correct!');
                  nextProblem();
                } else {
                  setFeedback(`Try again (${speedPair.a} ${speedPair.op} ${speedPair.b})`);
                }
              }}
              className="space-y-3"
            >
              <div className="flex justify-between font-mono text-sm font-bold">
                <span className="text-blue-600">Time: {speedTime}s</span>
                <span className="text-emerald-600">Solved: {speedScore}</span>
              </div>
              <div className="text-2xl font-mono font-bold text-slate-900 dark:text-white">
                {speedPair.a} {speedPair.op} {speedPair.b} = ?
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={speedAns}
                  onChange={(e) => setSpeedAns(e.target.value)}
                  className="w-36 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono"
                  autoFocus
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                  Submit
                </button>
              </div>
            </form>
          )}
        </div>
      );
    }

    if (activeGame === 'puzzle_challenge') {
      return (
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm space-y-2">
            <div className="font-bold">Magic Square Puzzle (Row, Column & Diagonal sums = 15):</div>
            <div className="grid grid-cols-3 gap-2 max-w-[180px] font-mono text-center font-bold">
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">8</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">1</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">6</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">3</div>
              <div className="p-2 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">?</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">7</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">4</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">9</div>
              <div className="p-2 rounded bg-slate-100 dark:bg-slate-800">2</div>
            </div>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={puzzleAns}
              onChange={(e) => setPuzzleAns(e.target.value)}
              placeholder="Missing centre value"
              className="w-44 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (Number(puzzleAns) === 5) {
                  onAwardGamePoints('puzzle_challenge', 25, 'Puzzle Master');
                  setFeedback('Correct! The centre number is 5. +25 points!');
                } else {
                  setFeedback('Hint: 3 + ? + 7 = 15.');
                }
              }}
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer"
            >
              Verify Puzzle
            </button>
          </div>
        </div>
      );
    }

    const list = QUESTION_BANK[activeGame];
    const item = list[qIdx % list.length];
    return (
      <div className="space-y-4">
        <div className="text-xs font-mono text-slate-500">
          Round {(qIdx % list.length) + 1} of {list.length}
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white">{item.q}</h4>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {item.options.map((opt, oi) => (
            <button
              key={oi}
              type="button"
              onClick={() => {
                if (oi === item.ans) {
                  onAwardGamePoints(activeGame, 20, gameStats.points >= 80 ? 'Class 8 Scholar' : undefined);
                  setFeedback('Spot on! +20 Points & +1 Star!');
                  setQIdx((i) => i + 1);
                } else {
                  setFeedback('Not quite — try the next option!');
                }
              }}
              className="text-left px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-blue-950/30 text-sm font-semibold cursor-pointer"
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'इंटरैक्टिव लर्निंग गेम्स (14 खेल)' : 'Interactive Learning Games (14 Activities)'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Earn points, stars, levels, and achievement badges while mastering Class 8 NCERT concepts.
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-mono">
          <span className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            {gameStats.points} pts
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-amber-600">
            <Star className="w-4 h-4" aria-hidden="true" />
            {gameStats.stars} stars
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-violet-600 dark:text-violet-400">
            <Award className="w-4 h-4" aria-hidden="true" />
            Lv {level}
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
          <div className="text-xs font-bold text-slate-500 px-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
            Select Game (14)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 max-h-[480px] overflow-y-auto pr-1">
            {GAME_MODES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => handleSelectGame(g.id)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  activeGame === g.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {g.title}
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            {GAME_MODES.find((g) => g.id === activeGame)?.title}
          </h3>
          {renderGameplay()}
          {feedback && (
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 px-4 py-2.5 text-xs font-semibold text-blue-800 dark:text-blue-200">
              {feedback}
            </div>
          )}
          {gameStats.badges.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <strong>Unlocked Badges:</strong> {gameStats.badges.join(' · ')}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
