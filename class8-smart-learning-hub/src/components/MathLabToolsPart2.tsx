import React, { useState } from 'react';
import type { Language } from '../types/learning';
import { ALL_CHAPTERS } from '../data/curriculumIndex';
import { checkStudentEquationAnswer, computeStats } from '../utils/mathEngine';

interface Part2Props {
  toolId: string;
  language: Language;
}

export const MathLabToolsPart2: React.FC<Part2Props> = ({ toolId, language }) => {
  // 11. Geometry Construction Lab
  const [constStep, setConstStep] = useState(1);
  // 12. Triangle Explorer
  const [triA, setTriA] = useState(60);
  const [triB, setTriB] = useState(60);
  const triC = Math.max(10, 180 - triA - triB);
  // 13. Quadrilateral Explorer
  const [quadType, setQuadType] = useState<'parallelogram' | 'rhombus' | 'rectangle' | 'square' | 'trapezium' | 'kite'>('rhombus');
  // 14. Angle Measurement Tool
  const [angleDeg, setAngleDeg] = useState(65);
  // 15. Area & Perimeter Calculator
  const [shape2D, setShape2D] = useState<'rectangle' | 'triangle' | 'trapezium' | 'rhombus' | 'circle'>('trapezium');
  const [dim1, setDim1] = useState(12);
  const [dim2, setDim2] = useState(8);
  const [dim3, setDim3] = useState(6);
  // 16. Mensuration Visualizer (Cuboid/Cylinder)
  const [mensRadius, setMensRadius] = useState(7);
  const [mensHeight, setMensHeight] = useState(10);
  // 17. 3D Shapes Explorer
  const [solid3D, setSolid3D] = useState<'cube' | 'cuboid' | 'prism' | 'pyramid'>('cube');
  const [rotAngle, setRotAngle] = useState(25);
  // 18. Data Handling & Graph Plotter
  const [dataInput, setDataInput] = useState('12, 18, 15, 24, 18, 30');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>('bar');
  // 19. Probability Simulator
  const [probTrials, setProbTrials] = useState<number[]>([]);
  // 20. Formula Search
  const [formulaQuery, setFormulaQuery] = useState('');
  // 21. Step-by-Step Solution Checker
  const [chkA, setChkA] = useState(3);
  const [chkB, setChkB] = useState(4);
  const [chkC, setChkC] = useState(1);
  const [chkD, setChkD] = useState(14);
  const [studentX, setStudentX] = useState('5');
  const [checkResult, setCheckResult] = useState<ReturnType<typeof checkStudentEquationAnswer> | null>(null);

  if (toolId === 'geometry_const') {
    const steps = [
      'Step 1: Draw base line segment AB = 6 cm using a ruler.',
      'Step 2: With A as centre and radius 4.5 cm, draw a compass arc above AB.',
      'Step 3: With B as centre and radius 5 cm, draw an arc intersecting the first arc at C.',
      'Step 4: Join AC and BC to complete △ABC (SSS Construction).',
    ];
    return (
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 420 240" className="w-full h-56" role="img" aria-label="SSS Triangle Construction">
            <line x1="70" y1="190" x2="350" y2="190" stroke="#2563EB" strokeWidth="3" />
            <circle cx="70" cy="190" r="4" fill="#1D4ED8" />
            <circle cx="350" cy="190" r="4" fill="#1D4ED8" />
            <text x="64" y="212" className="fill-slate-700 dark:fill-slate-300 text-xs font-bold">A</text>
            <text x="346" y="212" className="fill-slate-700 dark:fill-slate-300 text-xs font-bold">B</text>
            {constStep >= 2 && (
              <path d="M120,75 A160,160 0 0,1 245,85" fill="none" stroke="#7C3AED" strokeWidth="2" strokeDasharray="5 4" />
            )}
            {constStep >= 3 && (
              <path d="M165,85 A175,175 0 0,1 285,72" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5 4" />
            )}
            {constStep >= 3 && (
              <>
                <circle cx="206" cy="70" r="5" fill="#DC2626" />
                <text x="206" y="54" textAnchor="middle" className="fill-red-600 text-xs font-bold">C</text>
              </>
            )}
            {constStep >= 4 && (
              <>
                <line x1="70" y1="190" x2="206" y2="70" stroke="#2563EB" strokeWidth="2.5" />
                <line x1="350" y1="190" x2="206" y2="70" stroke="#2563EB" strokeWidth="2.5" />
              </>
            )}
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            {language === 'hi' ? 'रचना के चरण (SSS विधि)' : 'Compass & Ruler Construction Steps'}
          </h4>
          <div className="space-y-2">
            {steps.map((st, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setConstStep(idx + 1)}
                className={`w-full text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                  constStep >= idx + 1
                    ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 text-slate-500'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setConstStep((s) => Math.max(1, s - 1))}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
            >
              Prev Step
            </button>
            <button
              type="button"
              onClick={() => setConstStep((s) => Math.min(4, s + 1))}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer"
            >
              Next Step
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'triangle_exp') {
    const triType =
      triA === 90 || triB === 90 || triC === 90
        ? 'Right-Angled Triangle'
        : triA > 90 || triB > 90 || triC > 90
        ? 'Obtuse-Angled Triangle'
        : 'Acute-Angled Triangle';
    const sideType = triA === triB && triB === triC ? 'Equilateral' : triA === triB || triB === triC || triA === triC ? 'Isosceles' : 'Scalene';
    const topX = 210 + (triB - triA) * 1.4;
    const topY = Math.max(30, 180 - triC * 1.3);
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 420 220" className="w-full h-56" role="img" aria-label="Interactive Triangle">
            <polygon points={`70,185 350,185 ${topX},${topY}`} fill="#DBEAFE" fillOpacity="0.6" stroke="#2563EB" strokeWidth="3" />
            <text x="78" y="175" className="fill-blue-900 text-xs font-mono font-bold">{triA}°</text>
            <text x="315" y="175" className="fill-blue-900 text-xs font-mono font-bold">{triB}°</text>
            <text x={topX} y={topY - 8} textAnchor="middle" className="fill-violet-700 text-xs font-mono font-bold">{triC}°</text>
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="flex justify-between text-xs font-semibold mb-1">
              <span>Angle A</span>
              <span className="font-mono">{triA}°</span>
            </label>
            <input
              type="range"
              min={15}
              max={130}
              value={triA}
              onChange={(e) => {
                const v = Number(e.target.value);
                setTriA(v);
                if (v + triB >= 170) setTriB(Math.max(15, 165 - v));
              }}
              className="w-full"
            />
          </div>
          <div>
            <label className="flex justify-between text-xs font-semibold mb-1">
              <span>Angle B</span>
              <span className="font-mono">{triB}°</span>
            </label>
            <input
              type="range"
              min={15}
              max={Math.max(20, 165 - triA)}
              value={triB}
              onChange={(e) => setTriB(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
            <div>Angle Sum: <strong className="font-mono">{triA} + {triB} + {triC} = 180°</strong></div>
            <div>Classification: <strong>{sideType} · {triType}</strong></div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'quad_exp') {
    const info: Record<typeof quadType, { name: string; props: string[]; points: string }> = {
      parallelogram: {
        name: 'Parallelogram',
        props: ['Opposite sides are parallel and equal.', 'Opposite angles are equal.', 'Diagonals bisect each other.'],
        points: '70,175 115,50 325,50 280,175',
      },
      rhombus: {
        name: 'Rhombus',
        props: ['All 4 sides are equal.', 'Opposite angles are equal.', 'Diagonals bisect each other at 90°.'],
        points: '200,30 320,110 200,190 80,110',
      },
      rectangle: {
        name: 'Rectangle',
        props: ['Opposite sides are equal and parallel.', 'All 4 interior angles are 90°.', 'Diagonals are equal in length.'],
        points: '80,55 320,55 320,175 80,175',
      },
      square: {
        name: 'Square',
        props: ['All 4 sides are equal.', 'All 4 angles are 90°.', 'Diagonals are equal & perpendicular bisectors.'],
        points: '130,45 270,45 270,185 130,185',
      },
      trapezium: {
        name: 'Trapezium',
        props: ['Exactly one pair of opposite sides is parallel.', 'Sum of interior angles = 360°.'],
        points: '75,175 125,55 275,55 325,175',
      },
      kite: {
        name: 'Kite',
        props: ['Two pairs of adjacent sides are equal.', 'Diagonals are perpendicular to each other.'],
        points: '200,28 290,95 200,195 110,95',
      },
    };
    const active = info[quadType];
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 400 220" className="w-full h-56" role="img" aria-label={active.name}>
            <polygon points={active.points} fill="#EDE9FE" stroke="#7C3AED" strokeWidth="3" />
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(info) as Array<keyof typeof info>).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setQuadType(k)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  quadType === k ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">{active.name} Properties</h4>
          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700 dark:text-slate-300">
            {active.props.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  if (toolId === 'angle_tool') {
    const rad = (angleDeg * Math.PI) / 180;
    const x2 = 210 + 130 * Math.cos(rad);
    const y2 = 180 - 130 * Math.sin(rad);
    const kind =
      angleDeg < 90 ? 'Acute Angle' : angleDeg === 90 ? 'Right Angle' : angleDeg < 180 ? 'Obtuse Angle' : 'Straight Angle';
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 420 220" className="w-full h-56" role="img" aria-label="Protractor Angle Tool">
            <path d="M70,180 A140,140 0 0,1 350,180 Z" fill="#EFF6FF" stroke="#93C5FD" strokeWidth="2" />
            <line x1="210" y1="180" x2="355" y2="180" stroke="#1E293B" strokeWidth="3" />
            <line x1="210" y1="180" x2={x2} y2={y2} stroke="#7C3AED" strokeWidth="3" />
            <circle cx="210" cy="180" r="5" fill="#2563EB" />
            <text x="210" y="30" textAnchor="middle" className="fill-blue-700 dark:fill-blue-300 text-sm font-mono font-bold">
              {angleDeg}° · {kind}
            </text>
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <label className="flex justify-between text-xs font-semibold">
            <span>Measure Angle (0° – 180°)</span>
            <span className="font-mono">{angleDeg}°</span>
          </label>
          <input type="range" min={5} max={180} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="w-full" />
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
            <div>Angle Type: <strong>{kind}</strong></div>
            <div>Complementary (if &lt; 90°): <strong className="font-mono">{angleDeg < 90 ? `${90 - angleDeg}°` : 'N/A'}</strong></div>
            <div>Supplementary: <strong className="font-mono">{180 - angleDeg}°</strong></div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'area_perimeter') {
    let area = 0;
    let perim = 0;
    let formula = '';
    if (shape2D === 'rectangle') {
      area = dim1 * dim2;
      perim = 2 * (dim1 + dim2);
      formula = 'Area = l × b | Perimeter = 2(l + b)';
    } else if (shape2D === 'triangle') {
      area = 0.5 * dim1 * dim2;
      perim = dim1 + dim2 + Math.round(Math.hypot(dim1 / 2, dim2) * 2);
      formula = 'Area = ½ × base × height';
    } else if (shape2D === 'trapezium') {
      area = 0.5 * (dim1 + dim2) * dim3;
      perim = dim1 + dim2 + 2 * dim3;
      formula = 'Area = ½ × (a + b) × h';
    } else if (shape2D === 'rhombus') {
      area = 0.5 * dim1 * dim2;
      perim = 4 * Math.round(Math.hypot(dim1 / 2, dim2 / 2) * 10) / 10;
      formula = 'Area = ½ × d₁ × d₂';
    } else {
      area = Number((Math.PI * dim1 * dim1).toFixed(2));
      perim = Number((2 * Math.PI * dim1).toFixed(2));
      formula = 'Area = πr² | Circumference = 2πr';
    }
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['rectangle', 'triangle', 'trapezium', 'rhombus', 'circle'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShape2D(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  shape2D === s ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="text-xs">
              <span className="block font-semibold mb-1">{shape2D === 'circle' ? 'Radius r' : 'Dim 1 (a/b/d₁)'}</span>
              <input type="number" min={1} max={100} value={dim1} onChange={(e) => setDim1(Math.max(1, Number(e.target.value)))} className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
            </label>
            {shape2D !== 'circle' && (
              <label className="text-xs">
                <span className="block font-semibold mb-1">Dim 2 (h/b/d₂)</span>
                <input type="number" min={1} max={100} value={dim2} onChange={(e) => setDim2(Math.max(1, Number(e.target.value)))} className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
              </label>
            )}
            {shape2D === 'trapezium' && (
              <label className="text-xs">
                <span className="block font-semibold mb-1">Height h</span>
                <input type="number" min={1} max={100} value={dim3} onChange={(e) => setDim3(Math.max(1, Number(e.target.value)))} className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" />
              </label>
            )}
          </div>
        </div>
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="text-xs font-mono text-violet-700 dark:text-violet-300">{formula}</div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 p-3">
              <div className="text-xs text-slate-500">Area</div>
              <div className="text-xl font-bold font-mono text-blue-700 dark:text-blue-300">{area} sq units</div>
            </div>
            <div className="rounded-lg bg-violet-50 dark:bg-violet-950/30 p-3">
              <div className="text-xs text-slate-500">Perimeter</div>
              <div className="text-xl font-bold font-mono text-violet-700 dark:text-violet-300">{perim} units</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'mensuration_vis') {
    const lsa = (2 * Math.PI * mensRadius * mensHeight).toFixed(2);
    const tsa = (2 * Math.PI * mensRadius * (mensRadius + mensHeight)).toFixed(2);
    const vol = (Math.PI * mensRadius * mensRadius * mensHeight).toFixed(2);
    return (
      <div className="grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 360 220" className="w-full h-52" role="img" aria-label="Cylinder Net and Mensuration">
            <ellipse cx="110" cy="55" rx={Math.min(65, mensRadius * 4.5)} ry="16" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
            <rect x={110 - Math.min(65, mensRadius * 4.5)} y="55" width={Math.min(130, mensRadius * 9)} height={Math.min(120, mensHeight * 6)} fill="#DBEAFE" fillOpacity="0.45" stroke="#2563EB" strokeWidth="2" />
            <ellipse cx="110" cy={55 + Math.min(120, mensHeight * 6)} rx={Math.min(65, mensRadius * 4.5)} ry="16" fill="#BFDBFE" stroke="#2563EB" strokeWidth="2.5" />
            <rect x="215" y="65" width="120" height="80" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" />
            <text x="275" y="102" textAnchor="middle" className="fill-violet-900 text-xs font-mono">2πr × h</text>
            <text x="275" y="118" textAnchor="middle" className="fill-violet-700 text-[11px]">Curved Surface</text>
          </svg>
        </div>
        <div className="lg:col-span-6 space-y-4">
          <label className="block text-xs font-semibold">
            Radius (r): <span className="font-mono">{mensRadius} cm</span>
            <input type="range" min={2} max={15} value={mensRadius} onChange={(e) => setMensRadius(Number(e.target.value))} className="w-full mt-1" />
          </label>
          <label className="block text-xs font-semibold">
            Height (h): <span className="font-mono">{mensHeight} cm</span>
            <input type="range" min={3} max={20} value={mensHeight} onChange={(e) => setMensHeight(Number(e.target.value))} className="w-full mt-1" />
          </label>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-slate-500">CSA (2πrh)</div>
              <div className="font-mono font-bold text-sm">{lsa} cm²</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-slate-500">TSA</div>
              <div className="font-mono font-bold text-sm">{tsa} cm²</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="text-slate-500">Volume (πr²h)</div>
              <div className="font-mono font-bold text-sm">{vol} cm³</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'shapes_3d') {
    const eulerData: Record<typeof solid3D, { name: string; F: number; V: number; E: number }> = {
      cube: { name: 'Cube', F: 6, V: 8, E: 12 },
      cuboid: { name: 'Cuboid', F: 6, V: 8, E: 12 },
      prism: { name: 'Triangular Prism', F: 5, V: 6, E: 9 },
      pyramid: { name: 'Square Pyramid', F: 5, V: 5, E: 8 },
    };
    const e = eulerData[solid3D];
    const shift = (rotAngle - 25) * 0.6;
    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          <svg viewBox="0 0 380 220" className="w-full h-52" role="img" aria-label={e.name}>
            {solid3D === 'pyramid' ? (
              <g stroke="#2563EB" strokeWidth="2.5" fill="#DBEAFE" fillOpacity="0.4">
                <polygon points={`110,165 ${250 + shift},165 ${280 + shift},125 140,125`} />
                <line x1="110" y1="165" x2={195 + shift / 2} y2="45" />
                <line x1={250 + shift} y1="165" x2={195 + shift / 2} y2="45" />
                <line x1={280 + shift} y1="125" x2={195 + shift / 2} y2="45" />
                <line x1="140" y1="125" x2={195 + shift / 2} y2="45" strokeDasharray="4 3" />
              </g>
            ) : (
              <g stroke="#2563EB" strokeWidth="2.5" fill="#DBEAFE" fillOpacity="0.4">
                <rect x="120" y="75" width={solid3D === 'cuboid' ? 130 : 95} height="95" />
                <rect x={155 + shift} y="45" width={solid3D === 'cuboid' ? 130 : 95} height="95" />
                <line x1="120" y1="75" x2={155 + shift} y2="45" />
                <line x1={120 + (solid3D === 'cuboid' ? 130 : 95)} y1="75" x2={155 + shift + (solid3D === 'cuboid' ? 130 : 95)} y2="45" />
                <line x1="120" y1="170" x2={155 + shift} y2="140" />
                <line x1={120 + (solid3D === 'cuboid' ? 130 : 95)} y1="170" x2={155 + shift + (solid3D === 'cuboid' ? 130 : 95)} y2="140" />
              </g>
            )}
          </svg>
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {(['cube', 'cuboid', 'prism', 'pyramid'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSolid3D(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  solid3D === s ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <label className="block text-xs font-semibold">
            Perspective Shift: <span className="font-mono">{rotAngle}°</span>
            <input type="range" min={0} max={60} value={rotAngle} onChange={(e) => setRotAngle(Number(e.target.value))} className="w-full mt-1" />
          </label>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1 font-mono">
            <div>Faces (F): <strong>{e.F}</strong> · Vertices (V): <strong>{e.V}</strong> · Edges (E): <strong>{e.E}</strong></div>
            <div className="text-emerald-700 dark:text-emerald-400 font-bold">
              Euler’s Formula: F + V - E = {e.F} + {e.V} - {e.E} = {e.F + e.V - e.E}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'data_plotter') {
    const nums = dataInput
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n >= 0);
    const stats = computeStats(nums);
    const maxVal = Math.max(1, ...nums);
    const total = nums.reduce((a, b) => a + b, 0) || 1;
    const colors = ['#2563EB', '#7C3AED', '#0284C7', '#059669', '#D97706', '#DC2626'];
    let cumAngle = 0;

    return (
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
          {chartType === 'pie' ? (
            <svg viewBox="0 0 300 200" className="w-full h-52" role="img" aria-label="Pie Chart">
              {nums.map((v, i) => {
                const slice = (v / total) * 2 * Math.PI;
                const x1 = 150 + 75 * Math.cos(cumAngle);
                const y1 = 100 + 75 * Math.sin(cumAngle);
                cumAngle += slice;
                const x2 = 150 + 75 * Math.cos(cumAngle);
                const y2 = 100 + 75 * Math.sin(cumAngle);
                const large = slice > Math.PI ? 1 : 0;
                return (
                  <path
                    key={i}
                    d={`M150,100 L${x1},${y1} A75,75 0 ${large},1 ${x2},${y2} Z`}
                    fill={colors[i % colors.length]}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          ) : (
            <svg viewBox="0 0 400 200" className="w-full h-52" role="img" aria-label="Data Graph">
              <line x1="35" y1="170" x2="380" y2="170" stroke="#64748B" strokeWidth="2" />
              <line x1="35" y1="20" x2="35" y2="170" stroke="#64748B" strokeWidth="2" />
              {chartType === 'bar' ? (
                nums.map((v, i) => {
                  const h = (v / maxVal) * 130;
                  const x = 55 + i * 48;
                  return (
                    <g key={i}>
                      <rect x={x} y={170 - h} width="30" height={h} rx="4" fill={colors[i % colors.length]} />
                      <text x={x + 15} y={164 - h} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-mono">
                        {v}
                      </text>
                    </g>
                  );
                })
              ) : (
                <>
                  <polyline
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="3"
                    points={nums.map((v, i) => `${60 + i * 50},${170 - (v / maxVal) * 130}`).join(' ')}
                  />
                  {nums.map((v, i) => (
                    <circle key={i} cx={60 + i * 50} cy={170 - (v / maxVal) * 130} r="4.5" fill="#7C3AED" />
                  ))}
                </>
              )}
            </svg>
          )}
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="flex gap-2">
            {(['bar', 'line', 'pie'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setChartType(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  chartType === t ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {t} Chart
              </button>
            ))}
          </div>
          <label className="block text-xs font-semibold">
            Comma-separated values:
            <input
              type="text"
              value={dataInput}
              onChange={(e) => setDataInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-xs"
            />
          </label>
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="rounded border border-slate-200 dark:border-slate-800 p-2">Mean: <strong>{stats.mean}</strong></div>
            <div className="rounded border border-slate-200 dark:border-slate-800 p-2">Median: <strong>{stats.median}</strong></div>
            <div className="rounded border border-slate-200 dark:border-slate-800 p-2">Mode: <strong>{stats.mode.join(', ') || 'None'}</strong></div>
            <div className="rounded border border-slate-200 dark:border-slate-800 p-2">Range: <strong>{stats.range}</strong></div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'prob_sim') {
    const rollDie = (count: number) => {
      const next = [...probTrials];
      for (let i = 0; i < count; i++) next.push(Math.floor(Math.random() * 6) + 1);
      setProbTrials(next);
    };
    const counts = [1, 2, 3, 4, 5, 6].map((face) => probTrials.filter((t) => t === face).length);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => rollDie(1)} className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">
            Roll Die ×1
          </button>
          <button type="button" onClick={() => rollDie(20)} className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer">
            Roll Die ×20
          </button>
          <button type="button" onClick={() => setProbTrials([])} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer">
            Reset
          </button>
          <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
            Total Trials: {probTrials.length} · Theoretical P(face) = 1/6 (16.7%)
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {counts.map((c, idx) => {
            const pct = probTrials.length ? ((c / probTrials.length) * 100).toFixed(1) : '0.0';
            return (
              <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-center">
                <div className="text-xs font-bold text-slate-500">Face {idx + 1}</div>
                <div className="text-lg font-bold font-mono text-blue-600 dark:text-blue-400 mt-1">{c}</div>
                <div className="text-[11px] font-mono text-slate-500">{pct}%</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (toolId === 'formula_lib') {
    const mathFormulas = ALL_CHAPTERS.filter((c) => c.subjectId === 'mathematics').flatMap((c) =>
      c.formulas.map((f) => ({ chapter: c.title[language], label: f.label[language], expr: f.expression }))
    );
    const filtered = mathFormulas.filter(
      (f) => f.label.toLowerCase().includes(formulaQuery.toLowerCase()) || f.chapter.toLowerCase().includes(formulaQuery.toLowerCase())
    );
    return (
      <div className="space-y-4">
        <input
          type="search"
          value={formulaQuery}
          onChange={(e) => setFormulaQuery(e.target.value)}
          placeholder="Filter Class 8 math formulas..."
          aria-label="Filter Class 8 math formulas"
          className="w-full sm:w-80 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-[11px] text-slate-500">{item.chapter}</div>
              <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{item.label}</div>
              <div className="text-sm font-mono font-semibold text-blue-700 dark:text-blue-400 mt-1">{item.expr}</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 21. Step-by-Step Solution Checker
  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        {language === 'hi'
          ? 'समीकरण ax + b = cx + d के लिए अपना उत्तर x दर्ज करें और चरणबद्ध जाँच करें:'
          : 'Enter coefficients for ax + b = cx + d and test your solution x:'}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <label className="text-xs font-semibold">a: <input type="number" value={chkA} onChange={(e) => setChkA(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
        <label className="text-xs font-semibold">b: <input type="number" value={chkB} onChange={(e) => setChkB(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
        <label className="text-xs font-semibold">c: <input type="number" value={chkC} onChange={(e) => setChkC(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
        <label className="text-xs font-semibold">d: <input type="number" value={chkD} onChange={(e) => setChkD(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
        <label className="text-xs font-semibold">Your x: <input type="number" step="0.1" value={studentX} onChange={(e) => setStudentX(e.target.value)} className="mt-1 w-full rounded border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-mono font-semibold text-slate-800 dark:text-slate-200">
          Equation: {chkA}x {chkB >= 0 ? '+' : '-'} {Math.abs(chkB)} = {chkC}x {chkD >= 0 ? '+' : '-'} {Math.abs(chkD)}
        </span>
        <button
          type="button"
          onClick={() => setCheckResult(checkStudentEquationAnswer(chkA, chkB, chkC, chkD, Number(studentX)))}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
        >
          Check My Answer
        </button>
      </div>
      {checkResult && (
        <div
          className={`rounded-lg border p-3.5 text-sm ${
            checkResult.isCorrect
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
              : 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
          }`}
        >
          {language === 'hi' ? checkResult.feedbackHi : checkResult.feedbackEn}
        </div>
      )}
    </div>
  );
};
