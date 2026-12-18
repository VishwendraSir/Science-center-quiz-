import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import type { Language } from '../types/learning';

type MapLayer =
  | 'india_political'
  | 'india_physical'
  | 'india_climate'
  | 'india_resources'
  | 'india_agriculture'
  | 'india_history'
  | 'world_continents';

interface MapPinItem {
  id: string;
  layer: MapLayer;
  x: number;
  y: number;
  name: string;
  subtitle: string;
  facts: string[];
  quiz: { question: string; options: string[]; ans: number };
}

const MAP_PINS: MapPinItem[] = [
  {
    id: 'delhi',
    layer: 'india_political',
    x: 195,
    y: 120,
    name: 'New Delhi (NCT)',
    subtitle: 'Capital of India · Parliament & Supreme Court',
    facts: ['Seat of the Indian Legislature, Executive, and Supreme Court.', 'Key centre of the 1857 Uprising under Bahadur Shah Zafar.'],
    quiz: { question: 'Which house of the Indian Parliament is known as the House of the People?', options: ['Rajya Sabha', 'Lok Sabha', 'Vidhan Sabha'], ans: 1 },
  },
  {
    id: 'lucknow',
    layer: 'india_political',
    x: 238,
    y: 138,
    name: 'Lucknow (Uttar Pradesh)',
    subtitle: 'State Capital · Awadh Region',
    facts: ['Capital of Uttar Pradesh on the Gomti River.', 'Annexed in 1856; Begum Hazrat Mahal led the 1857 revolt here.'],
    quiz: { question: 'Who led the 1857 uprising in Lucknow?', options: ['Rani Lakshmibai', 'Begum Hazrat Mahal', 'Kunwar Singh'], ans: 1 },
  },
  {
    id: 'mumbai',
    layer: 'india_political',
    x: 145,
    y: 235,
    name: 'Mumbai (Maharashtra)',
    subtitle: 'Financial Capital & Cotton Textile Hub',
    facts: ['First cotton mill in India established here in 1854.', 'Major natural harbour on the Arabian Sea coast.'],
    quiz: { question: 'In which year was the first successful cotton textile mill established in Mumbai?', options: ['1854', '1907', '1757'], ans: 0 },
  },
  {
    id: 'himalayas',
    layer: 'india_physical',
    x: 235,
    y: 72,
    name: 'The Himalayas',
    subtitle: 'Young Fold Mountains · Northern Barrier',
    facts: ['Source of perennial rivers Ganga, Indus, and Brahmaputra.', 'Protects India from bitter cold Central Asian winds.'],
    quiz: { question: 'Which type of mountains are the Himalayas?', options: ['Block Mountains', 'Young Fold Mountains', 'Volcanic Mountains'], ans: 1 },
  },
  {
    id: 'ganga',
    layer: 'india_physical',
    x: 265,
    y: 145,
    name: 'Ganga–Brahmaputra Plains',
    subtitle: 'Fertile Alluvial River Basin',
    facts: ['Densely populated agricultural belt growing rice, wheat, and jute.', 'Forms the Sundarbans Delta at the Bay of Bengal.'],
    quiz: { question: 'Which soil makes the Northern Plains highly fertile?', options: ['Alluvial Soil', 'Laterite Soil', 'Desert Soil'], ans: 0 },
  },
  {
    id: 'thar',
    layer: 'india_climate',
    x: 135,
    y: 142,
    name: 'Thar Desert (Arid Climate)',
    subtitle: 'Western Rajasthan · < 25 cm Annual Rainfall',
    facts: ['High daytime temperatures and sparse thorny vegetation.', 'Drip irrigation and Indira Gandhi Canal support farming.'],
    quiz: { question: 'Which irrigation system saves maximum water in arid zones?', options: ['Flood irrigation', 'Drip irrigation', 'Canal overflow'], ans: 1 },
  },
  {
    id: 'chotanagpur',
    layer: 'india_resources',
    x: 288,
    y: 185,
    name: 'Chota Nagpur Plateau (Jharkhand)',
    subtitle: 'Mineral Heartland of India',
    facts: ['Rich in iron ore, coal, mica, and bauxite.', 'Home to TISCO (Jamshedpur), founded in 1907 near Subarnarekha river.'],
    quiz: { question: 'Where did Jamsetji Tata establish TISCO in 1907?', options: ['Bhilai', 'Sakchi (Jamshedpur)', 'Rourkela'], ans: 1 },
  },
  {
    id: 'punjab',
    layer: 'india_agriculture',
    x: 175,
    y: 95,
    name: 'Punjab & Haryana Wheat Belt',
    subtitle: 'Green Revolution Intensive Farming',
    facts: ['Leading producers of Rabi Wheat and Kharif Paddy.', 'Uses loamy soil, canal networks, and high-yielding seeds.'],
    quiz: { question: 'Wheat is primarily a ___ crop.', options: ['Kharif', 'Rabi', 'Zaid'], ans: 1 },
  },
  {
    id: 'jhansi',
    layer: 'india_history',
    x: 205,
    y: 162,
    name: 'Jhansi & Meerut (1857 Revolt)',
    subtitle: 'Historic Sites of First War of Independence',
    facts: ['Meerut sepoys rose on 10 May 1857.', 'Rani Lakshmibai bravely defended Jhansi against British forces.'],
    quiz: { question: 'When did the 1857 Revolt begin in Meerut?', options: ['10 May 1857', '15 Aug 1857', '2 Oct 1857'], ans: 0 },
  },
  {
    id: 'asia',
    layer: 'world_continents',
    x: 310,
    y: 120,
    name: 'Asia & Indian Ocean',
    subtitle: 'Largest Continent (~30% of Earth’s Land)',
    facts: ['Separated from Europe by the Ural Mountains.', 'Bordered by Pacific Ocean (East) and Indian Ocean (South).'],
    quiz: { question: 'Which is the largest continent by both area and population?', options: ['Africa', 'Asia', 'North America'], ans: 1 },
  },
  {
    id: 'africa',
    layer: 'world_continents',
    x: 215,
    y: 180,
    name: 'Africa & Atlantic Ocean',
    subtitle: 'Second Largest Continent · Equator Passes Through',
    facts: ['Home to the Sahara Desert and River Nile.', 'Only continent crossed by Equator, Tropic of Cancer, and Tropic of Capricorn.'],
    quiz: { question: 'Which is the longest river in the world located in Africa?', options: ['Amazon', 'Nile', 'Congo'], ans: 1 },
  },
];

const LAYER_META: Array<{ id: MapLayer; label: string }> = [
  { id: 'india_political', label: 'India Political & Capitals' },
  { id: 'india_physical', label: 'India Physical (Rivers & Mountains)' },
  { id: 'india_climate', label: 'Indian Climate' },
  { id: 'india_resources', label: 'Natural Resources' },
  { id: 'india_agriculture', label: 'Agriculture' },
  { id: 'india_history', label: 'Historical Places (1857)' },
  { id: 'world_continents', label: 'World Continents & Oceans' },
];

export const SocialMapsView: React.FC<{ language: Language }> = ({ language }) => {
  const [layer, setLayer] = useState<MapLayer>('india_political');
  const pins = MAP_PINS.filter((p) => p.layer === layer);
  const [selectedPin, setSelectedPin] = useState<MapPinItem>(pins[0] || MAP_PINS[0]);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const handleLayerChange = (nextLayer: MapLayer) => {
    setLayer(nextLayer);
    setQuizChoice(null);
    const first = MAP_PINS.find((p) => p.layer === nextLayer);
    if (first) setSelectedPin(first);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {language === 'hi' ? 'सामाजिक विज्ञान इंटरैक्टिव मानचित्र' : 'Social Science Interactive Learning Maps'}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Click any location pin across Political, Physical, Climate, Resources, Agriculture, Historical & World layers to explore facts and quizzes.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {LAYER_META.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => handleLayerChange(m.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              layer === m.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-900 p-4">
          <svg viewBox="0 0 440 340" className="w-full h-80" role="img" aria-label={LAYER_META.find((l) => l.id === layer)?.label}>
            {layer === 'world_continents' ? (
              <g fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5">
                <rect x="30" y="65" width="95" height="90" rx="18" />
                <text x="77" y="114" textAnchor="middle" className="fill-slate-600 text-[10px]">N. America</text>
                <rect x="75" y="170" width="60" height="100" rx="16" />
                <text x="105" y="222" textAnchor="middle" className="fill-slate-600 text-[10px]">S. America</text>
                <rect x="175" y="140" width="80" height="120" rx="18" />
                <rect x="180" y="60" width="65" height="60" rx="12" />
                <text x="212" y="95" textAnchor="middle" className="fill-slate-600 text-[10px]">Europe</text>
                <rect x="255" y="55" width="130" height="125" rx="22" />
                <rect x="330" y="210" width="68" height="55" rx="14" />
                <text x="364" y="242" textAnchor="middle" className="fill-slate-600 text-[10px]">Australia</text>
                <text x="145" y="295" className="fill-sky-700 text-[10px] font-semibold">Atlantic Ocean · Pacific Ocean · Indian Ocean</text>
              </g>
            ) : (
              <g>
                {/* Stylized educational outline of India */}
                <path
                  d="M175,35 L235,42 L262,88 L345,105 L355,148 L315,172 L292,205 L240,260 L215,320 L185,295 L155,240 L125,185 L108,145 L145,105 Z"
                  fill="#EFF6FF"
                  stroke="#2563EB"
                  strokeWidth="2.5"
                />
                <text x="88" y="265" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-semibold">Arabian Sea</text>
                <text x="295" y="265" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-semibold">Bay of Bengal</text>
                <text x="200" y="335" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-semibold">Indian Ocean</text>
              </g>
            )}

            {pins.map((pin) => {
              const active = selectedPin.id === pin.id;
              return (
                <g
                  key={pin.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${pin.name}`}
                  onClick={() => {
                    setSelectedPin(pin);
                    setQuizChoice(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPin(pin);
                      setQuizChoice(null);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle cx={pin.x} cy={pin.y} r={active ? 11 : 8} fill={active ? '#7C3AED' : '#2563EB'} stroke="#FFFFFF" strokeWidth="2" />
                  <text x={pin.x} y={pin.y - 14} textAnchor="middle" className="fill-slate-900 dark:fill-white text-[10px] font-bold">
                    {pin.name.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-start gap-2">
            <MapPin className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedPin.name}</h3>
              <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{selectedPin.subtitle}</p>
            </div>
          </div>

          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {selectedPin.facts.map((f, idx) => (
              <li key={idx}>{f}</li>
            ))}
          </ul>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-violet-700 dark:text-violet-400">Location Quiz</div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{selectedPin.quiz.question}</p>
            <div className="space-y-1.5">
              {selectedPin.quiz.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuizChoice(idx)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                    quizChoice !== null
                      ? idx === selectedPin.quiz.ans
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-800 dark:text-emerald-200'
                        : quizChoice === idx
                        ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-800 dark:text-red-200'
                        : 'border-slate-200 dark:border-slate-800'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
