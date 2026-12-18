import React from 'react';

interface ChapterDiagramProps {
  type: string;
  title: string;
}

export const ChapterDiagram: React.FC<ChapterDiagramProps> = ({ type, title }) => {
  const renderGraphic = () => {
    switch (type) {
      case 'number_line':
        return (
          <svg viewBox="0 0 560 140" className="w-full h-36" role="img" aria-label={title}>
            <line x1="30" y1="75" x2="530" y2="75" stroke="#2563EB" strokeWidth="3" />
            <polygon points="30,75 42,68 42,82" fill="#2563EB" />
            <polygon points="530,75 518,68 518,82" fill="#2563EB" />
            {[-2, -1, 0, 1, 2].map((val, idx) => {
              const x = 80 + idx * 100;
              return (
                <g key={val}>
                  <line x1={x} y1="63" x2={x} y2="87" stroke="#475569" strokeWidth="2" />
                  <text x={x} y="110" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs font-mono">
                    {val}
                  </text>
                </g>
              );
            })}
            <circle cx="205" cy="75" r="7" fill="#7C3AED" />
            <text x="205" y="45" textAnchor="middle" className="fill-violet-700 dark:fill-violet-300 text-xs font-semibold">
              -3/4
            </text>
            <circle cx="405" cy="75" r="7" fill="#059669" />
            <text x="405" y="45" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-xs font-semibold">
              5/4 (1¼)
            </text>
          </svg>
        );

      case 'balance_scale':
        return (
          <svg viewBox="0 0 560 160" className="w-full h-40" role="img" aria-label={title}>
            <polygon points="280,145 250,145 280,95 310,145" fill="#475569" />
            <line x1="120" y1="55" x2="440" y2="55" stroke="#2563EB" strokeWidth="4" />
            <circle cx="280" cy="55" r="7" fill="#1D4ED8" />
            <line x1="280" y1="55" x2="280" y2="95" stroke="#475569" strokeWidth="4" />
            <rect x="85" y="75" width="70" height="32" rx="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
            <text x="120" y="96" textAnchor="middle" className="fill-blue-900 text-xs font-mono font-bold">
              5x - 3
            </text>
            <rect x="405" y="75" width="70" height="32" rx="6" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" />
            <text x="440" y="96" textAnchor="middle" className="fill-violet-900 text-xs font-mono font-bold">
              3x + 7
            </text>
            <text x="280" y="28" textAnchor="middle" className="fill-slate-600 dark:fill-slate-300 text-xs font-semibold">
              LHS = RHS (Balanced Scale ⇒ x = 5)
            </text>
          </svg>
        );

      case 'quadrilaterals':
        return (
          <svg viewBox="0 0 560 150" className="w-full h-36" role="img" aria-label={title}>
            <polygon points="50,110 85,35 190,35 155,110" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
            <text x="120" y="135" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs">Parallelogram</text>
            <polygon points="280,25 335,72 280,118 225,72" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
            <line x1="280" y1="25" x2="280" y2="118" stroke="#7C3AED" strokeDasharray="4 3" />
            <line x1="225" y1="72" x2="335" y2="72" stroke="#7C3AED" strokeDasharray="4 3" />
            <text x="280" y="138" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs">Rhombus (90° diag)</text>
            <polygon points="395,110 420,40 495,40 520,110" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
            <text x="458" y="135" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs">Trapezium</text>
          </svg>
        );

      case 'force_pressure':
        return (
          <svg viewBox="0 0 560 160" className="w-full h-40" role="img" aria-label={title}>
            <rect x="60" y="110" width="180" height="24" rx="4" fill="#CBD5E1" />
            <rect x="95" y="65" width="110" height="45" rx="4" fill="#2563EB" />
            <text x="150" y="92" textAnchor="middle" fill="#FFFFFF" className="text-xs font-semibold">Wide Base (Low P)</text>
            <line x1="150" y1="25" x2="150" y2="58" stroke="#DC2626" strokeWidth="3" />
            <polygon points="150,63 144,52 156,52" fill="#DC2626" />
            <rect x="330" y="110" width="180" height="24" rx="4" fill="#CBD5E1" />
            <rect x="405" y="45" width="30" height="65" rx="4" fill="#7C3AED" />
            <text x="420" y="148" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs font-semibold">Small Area = High Pressure</text>
            <line x1="420" y1="15" x2="420" y2="40" stroke="#DC2626" strokeWidth="3" />
            <polygon points="420,45 414,34 426,34" fill="#DC2626" />
          </svg>
        );

      case 'candle_flame':
        return (
          <svg viewBox="0 0 560 170" className="w-full h-44" role="img" aria-label={title}>
            <rect x="195" y="125" width="34" height="35" rx="3" fill="#E2E8F0" stroke="#94A3B8" />
            <line x1="212" y1="112" x2="212" y2="125" stroke="#1E293B" strokeWidth="3" />
            <path d="M212,20 C248,60 250,108 212,115 C174,108 176,60 212,20 Z" fill="#60A5FA" opacity="0.5" stroke="#2563EB" strokeWidth="2" />
            <path d="M212,38 C236,68 238,104 212,112 C186,104 188,68 212,38 Z" fill="#FACC15" opacity="0.85" />
            <path d="M212,68 C222,86 222,106 212,112 C202,106 202,86 212,68 Z" fill="#1E293B" />
            <line x1="238" y1="36" x2="310" y2="36" stroke="#2563EB" strokeWidth="1.5" />
            <text x="316" y="40" className="fill-slate-800 dark:fill-slate-200 text-xs font-semibold">Outer Blue Zone (Hottest — Complete Combustion)</text>
            <line x1="232" y1="74" x2="310" y2="74" stroke="#D97706" strokeWidth="1.5" />
            <text x="316" y="78" className="fill-slate-800 dark:fill-slate-200 text-xs font-semibold">Middle Yellow Zone (Moderately Hot)</text>
            <line x1="220" y1="100" x2="310" y2="100" stroke="#475569" strokeWidth="1.5" />
            <text x="316" y="104" className="fill-slate-800 dark:fill-slate-200 text-xs font-semibold">Innermost Black Zone (Unburnt Wax)</text>
          </svg>
        );

      case 'light_reflection':
        return (
          <svg viewBox="0 0 560 160" className="w-full h-40" role="img" aria-label={title}>
            <line x1="80" y1="130" x2="480" y2="130" stroke="#334155" strokeWidth="4" />
            <line x1="280" y1="25" x2="280" y2="130" stroke="#94A3B8" strokeWidth="2" strokeDasharray="5 4" />
            <line x1="150" y1="35" x2="280" y2="130" stroke="#2563EB" strokeWidth="3" />
            <line x1="280" y1="130" x2="410" y2="35" stroke="#7C3AED" strokeWidth="3" />
            <text x="175" y="48" className="fill-blue-600 text-xs font-semibold">Incident Ray</text>
            <text x="345" y="48" className="fill-violet-600 text-xs font-semibold">Reflected Ray</text>
            <text x="288" y="34" className="fill-slate-500 text-xs">Normal (90°)</text>
            <text x="255" y="108" className="fill-blue-700 text-xs font-mono">∠i</text>
            <text x="292" y="108" className="fill-violet-700 text-xs font-mono">∠r</text>
            <text x="280" y="150" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs font-semibold">Plane Mirror (∠i = ∠r)</text>
          </svg>
        );

      case 'sound_wave':
        return (
          <svg viewBox="0 0 560 150" className="w-full h-36" role="img" aria-label={title}>
            <line x1="30" y1="75" x2="530" y2="75" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M40,75 Q85,15 130,75 T220,75 T310,75 T400,75 T490,75" fill="none" stroke="#2563EB" strokeWidth="3" />
            <line x1="85" y1="45" x2="85" y2="75" stroke="#7C3AED" strokeWidth="2" />
            <text x="95" y="42" className="fill-violet-700 dark:fill-violet-300 text-xs font-semibold">Amplitude (Loudness)</text>
            <line x1="130" y1="115" x2="310" y2="115" stroke="#059669" strokeWidth="2" />
            <text x="220" y="135" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-xs font-semibold">1 Full Wavelength (Oscillation)</text>
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 560 140" className="w-full h-36" role="img" aria-label={title}>
            <rect x="40" y="25" width="135" height="90" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
            <text x="107" y="66" textAnchor="middle" className="fill-blue-900 text-xs font-bold">Core Concept</text>
            <text x="107" y="84" textAnchor="middle" className="fill-blue-700 text-[11px]">NCERT Principle</text>
            <line x1="175" y1="70" x2="210" y2="70" stroke="#64748B" strokeWidth="2" />
            <polygon points="215,70 205,65 205,75" fill="#64748B" />
            <rect x="218" y="25" width="135" height="90" rx="10" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2" />
            <text x="285" y="66" textAnchor="middle" className="fill-violet-900 text-xs font-bold">Mechanism</text>
            <text x="285" y="84" textAnchor="middle" className="fill-violet-700 text-[11px]">Step-by-Step</text>
            <line x1="353" y1="70" x2="388" y2="70" stroke="#64748B" strokeWidth="2" />
            <polygon points="393,70 383,65 383,75" fill="#64748B" />
            <rect x="396" y="25" width="135" height="90" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
            <text x="463" y="66" textAnchor="middle" className="fill-emerald-900 text-xs font-bold">Application</text>
            <text x="463" y="84" textAnchor="middle" className="fill-emerald-700 text-[11px]">Real-World Use</text>
          </svg>
        );
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4">
      <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
        Concept Visual Diagram · {title}
      </div>
      {renderGraphic()}
    </div>
  );
};
