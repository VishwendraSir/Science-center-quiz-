import React, { useState } from 'react';
import type { Language } from '../types/learning';
import { addFractions, analyzeFraction, primeFactorize, solveLinearEquation } from '../utils/mathEngine';
import { MathLabToolsPart2 } from './MathLabToolsPart2';

const MATH_TOOLS = [
  { id: 'number_line', label: '1. Interactive Number Line' },
  { id: 'fraction_exp', label: '2. Fraction Explorer' },
  { id: 'decimal_vis', label: '3. Decimal Visualizer' },
  { id: 'percent_calc', label: '4. Percentage Calculator' },
  { id: 'ratio_lab', label: '5. Ratio & Proportion Lab' },
  { id: 'algebra_builder', label: '6. Algebra Expression Builder' },
  { id: 'linear_solver', label: '7. Linear Equation Solver' },
  { id: 'square_root', label: '8. Square & Square Root' },
  { id: 'cube_root', label: '9. Cube & Cube Root' },
  { id: 'exponents_exp', label: '10. Exponents Explorer' },
  { id: 'geometry_const', label: '11. Geometry Construction' },
  { id: 'triangle_exp', label: '12. Triangle Explorer' },
  { id: 'quad_exp', label: '13. Quadrilateral Explorer' },
  { id: 'angle_tool', label: '14. Angle Measurement Tool' },
  { id: 'area_perimeter', label: '15. Area & Perimeter' },
  { id: 'mensuration_vis', label: '16. Mensuration Visualizer' },
  { id: 'shapes_3d', label: '17. 3D Shapes Explorer' },
  { id: 'data_plotter', label: '18. Data Handling & Graphs' },
  { id: 'prob_sim', label: '19. Probability Simulator' },
  { id: 'formula_lib', label: '20. Math Formula Library' },
  { id: 'solution_checker', label: '21. Step Solution Checker' },
];

export const MathLabView: React.FC<{ language: Language }> = ({ language }) => {
  const [activeTool, setActiveTool] = useState('number_line');

  // 1. Number Line
  const [nlA, setNlA] = useState(2);
  const [nlB, setNlB] = useState(-5);
  // 2. Fraction Explorer
  const [fNum1, setFNum1] = useState(2);
  const [fDen1, setFDen1] = useState(5);
  const [fNum2, setFNum2] = useState(1);
  const [fDen2, setFDen2] = useState(4);
  // 3. Decimal Visualizer
  const [decVal, setDecVal] = useState(0.42);
  // 4. Percentage Calculator
  const [pctPart, setPctPart] = useState(15);
  const [pctBase, setPctBase] = useState(800);
  // 5. Ratio & Proportion
  const [ratioA, setRatioA] = useState(3);
  const [ratioB, setRatioB] = useState(5);
  const [ratioScale, setRatioScale] = useState(4);
  // 6. Algebra Expression Builder
  const [algX1, setAlgX1] = useState(3);
  const [algC1, setAlgC1] = useState(5);
  const [algX2, setAlgX2] = useState(2);
  const [algC2, setAlgC2] = useState(-1);
  // 7. Linear Equation Solver
  const [eqA, setEqA] = useState(5);
  const [eqB, setEqB] = useState(-3);
  const [eqC, setEqC] = useState(3);
  const [eqD, setEqD] = useState(7);
  // 8. Square & Square Root
  const [sqInput, setSqInput] = useState(144);
  // 9. Cube & Cube Root
  const [cubeInput, setCubeInput] = useState(512);
  // 10. Exponents
  const [expBase, setExpBase] = useState(2);
  const [expM, setExpM] = useState(3);
  const [expN, setExpN] = useState(4);

  const renderTool = () => {
    switch (activeTool) {
      case 'number_line': {
        const sum = Math.max(-10, Math.min(10, nlA + nlB));
        const posX = (val: number) => 280 + val * 22;
        return (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <svg viewBox="0 0 560 130" className="w-full h-36" role="img" aria-label="Interactive Number Line">
                <line x1="30" y1="70" x2="530" y2="70" stroke="#2563EB" strokeWidth="3" />
                {Array.from({ length: 21 }, (_, idx) => idx - 10).map((n) => (
                  <g key={n}>
                    <line x1={posX(n)} y1="62" x2={posX(n)} y2="78" stroke={n === 0 ? '#0F172A' : '#64748B'} strokeWidth={n === 0 ? 2.5 : 1.5} />
                    <text x={posX(n)} y="96" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10px] font-mono">
                      {n}
                    </text>
                  </g>
                ))}
                <circle cx={posX(nlA)} cy="70" r="6" fill="#2563EB" />
                <path
                  d={`M${posX(nlA)},64 Q${(posX(nlA) + posX(sum)) / 2},20 ${posX(sum)},64`}
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="2.5"
                  strokeDasharray="4 3"
                />
                <circle cx={posX(sum)} cy="70" r="7" fill="#059669" />
              </svg>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 items-center">
              <label className="text-xs font-semibold">
                Start Point: <span className="font-mono">{nlA}</span>
                <input type="range" min={-8} max={8} value={nlA} onChange={(e) => setNlA(Number(e.target.value))} className="w-full mt-1" />
              </label>
              <label className="text-xs font-semibold">
                Jump Step: <span className="font-mono">{nlB >= 0 ? `+${nlB}` : nlB}</span>
                <input type="range" min={-8} max={8} value={nlB} onChange={(e) => setNlB(Number(e.target.value))} className="w-full mt-1" />
              </label>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-sm font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {nlA} + ({nlB}) = {nlA + nlB}
              </div>
            </div>
          </div>
        );
      }

      case 'fraction_exp': {
        const f1 = analyzeFraction(fNum1, fDen1);
        const fSum = addFractions(fNum1, fDen1, fNum2, fDen2);
        return (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold">Numerator 1: <input type="number" value={fNum1} onChange={(e) => setFNum1(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">Denominator 1: <input type="number" min={1} max={24} value={fDen1} onChange={(e) => setFDen1(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">Numerator 2: <input type="number" value={fNum2} onChange={(e) => setFNum2(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">Denominator 2: <input type="number" min={1} max={24} value={fDen2} onChange={(e) => setFDen2(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              </div>
              <div className="flex gap-1 h-8 rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
                {Array.from({ length: Math.min(16, fDen1) }, (_, i) => (
                  <div
                    key={i}
                    className={`flex-1 border-r last:border-r-0 border-white dark:border-slate-900 ${
                      i < fNum1 ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm font-mono">
              <div>Simplified Fraction 1: <strong>{f1.simplifiedNum}/{f1.simplifiedDen}</strong> ({f1.percentage}%)</div>
              <div>Decimal Value: <strong>{f1.decimal}</strong></div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-blue-700 dark:text-blue-300">
                Sum ({fNum1}/{fDen1} + {fNum2}/{fDen2}) = <strong>{fSum.simplifiedNum}/{fSum.simplifiedDen}</strong>
              </div>
            </div>
          </div>
        );
      }

      case 'decimal_vis': {
        const shaded = Math.round(decVal * 100);
        return (
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6">
              <div className="grid grid-cols-10 gap-0.5 max-w-xs mx-auto p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {Array.from({ length: 100 }, (_, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-[2px] ${i < shaded ? 'bg-violet-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                  />
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <label className="block text-xs font-semibold">
                Decimal Value (0.00 – 1.00): <span className="font-mono">{decVal.toFixed(2)}</span>
                <input type="range" min={0} max={100} value={shaded} onChange={(e) => setDecVal(Number(e.target.value) / 100)} className="w-full mt-1" />
              </label>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono space-y-1">
                <div>Tenths place: <strong>{Math.floor(shaded / 10)}</strong> · Hundredths place: <strong>{shaded % 10}</strong></div>
                <div>Fraction: <strong>{shaded}/100</strong> · Percentage: <strong>{shaded}%</strong></div>
              </div>
            </div>
          </div>
        );
      }

      case 'percent_calc': {
        const amount = Number(((pctPart / 100) * pctBase).toFixed(2));
        return (
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Percentage (%): <input type="number" value={pctPart} onChange={(e) => setPctPart(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono" />
              </label>
              <label className="block text-xs font-semibold">
                Base / Marked Price (₹): <input type="number" value={pctBase} onChange={(e) => setPctBase(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono" />
              </label>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-sm font-mono">
              <div>{pctPart}% of ₹{pctBase} = <strong>₹{amount}</strong></div>
              <div>After {pctPart}% Discount: <strong>₹{(pctBase - amount).toFixed(2)}</strong></div>
              <div>After {pctPart}% GST / Markup: <strong>₹{(pctBase + amount).toFixed(2)}</strong></div>
            </div>
          </div>
        );
      }

      case 'ratio_lab': {
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-3 gap-4">
              <label className="text-xs font-semibold">Part A: <input type="number" min={1} max={20} value={ratioA} onChange={(e) => setRatioA(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Part B: <input type="number" min={1} max={20} value={ratioB} onChange={(e) => setRatioB(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Scale Multiplier (k): <input type="range" min={1} max={10} value={ratioScale} onChange={(e) => setRatioScale(Number(e.target.value))} className="mt-2 w-full" /></label>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-mono">Base Ratio: {ratioA} : {ratioB} → Scaled Equivalent: <strong>{ratioA * ratioScale} : {ratioB * ratioScale}</strong></div>
              <div className="h-6 rounded-lg overflow-hidden flex border border-slate-200 dark:border-slate-800">
                <div style={{ width: `${(ratioA / (ratioA + ratioB)) * 100}%` }} className="bg-blue-600 text-white text-xs flex items-center justify-center font-mono">
                  {ratioA * ratioScale}
                </div>
                <div style={{ width: `${(ratioB / (ratioA + ratioB)) * 100}%` }} className="bg-violet-600 text-white text-xs flex items-center justify-center font-mono">
                  {ratioB * ratioScale}
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'algebra_builder': {
        const sumX = algX1 + algX2;
        const sumC = algC1 + algC2;
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <label className="text-xs font-semibold">Expr 1 (x coeff): <input type="number" value={algX1} onChange={(e) => setAlgX1(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Expr 1 (const): <input type="number" value={algC1} onChange={(e) => setAlgC1(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Expr 2 (x coeff): <input type="number" value={algX2} onChange={(e) => setAlgX2(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Expr 2 (const): <input type="number" value={algC2} onChange={(e) => setAlgC2(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 font-mono text-sm space-y-2">
              <div>Sum: ({algX1}x + {algC1}) + ({algX2}x + {algC2}) = <strong className="text-blue-600 dark:text-blue-400">{sumX}x {sumC >= 0 ? '+' : '-'} {Math.abs(sumC)}</strong></div>
              <div>Product: ({algX1}x + {algC1})({algX2}x + {algC2}) = <strong className="text-violet-600 dark:text-violet-400">{algX1 * algX2}x² + {algX1 * algC2 + algC1 * algX2}x + {algC1 * algC2}</strong></div>
            </div>
          </div>
        );
      }

      case 'linear_solver': {
        const sol = solveLinearEquation(eqA, eqB, eqC, eqD);
        const steps = language === 'hi' ? sol.stepsHi : sol.stepsEn;
        return (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-semibold text-slate-500">ax + b = cx + d</div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-xs font-semibold">a: <input type="number" value={eqA} onChange={(e) => setEqA(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">b: <input type="number" value={eqB} onChange={(e) => setEqB(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">c: <input type="number" value={eqC} onChange={(e) => setEqC(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
                <label className="text-xs font-semibold">d: <input type="number" value={eqD} onChange={(e) => setEqD(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              </div>
              <div className="rounded-lg bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-3 font-mono text-sm font-bold text-blue-700 dark:text-blue-300">
                {sol.solutionX !== null ? `x = ${sol.solutionX}` : sol.status === 'infinite' ? 'Infinite Solutions' : 'No Solution'}
              </div>
            </div>
            <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">Step-by-Step Solution</h4>
              {steps.map((st, idx) => (
                <div key={idx} className="text-xs text-slate-700 dark:text-slate-300 py-1 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                  {st}
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'square_root': {
        const factors = primeFactorize(sqInput);
        const root = Math.sqrt(Math.max(0, sqInput));
        const isPerfect = Number.isInteger(root);
        return (
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Enter Positive Number:
                <input type="number" min={1} max={10000} value={sqInput} onChange={(e) => setSqInput(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono" />
              </label>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Prime Factorisation:{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {factors.map((f) => `${f.prime}^${f.power}`).join(' × ') || sqInput}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1 font-mono text-sm">
              <div>√{sqInput} = <strong>{root.toFixed(isPerfect ? 0 : 3)}</strong></div>
              <div>{sqInput}² = <strong>{sqInput * sqInput}</strong></div>
              <div className={isPerfect ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}>
                {isPerfect ? 'Perfect Square' : 'Not a Perfect Square'}
              </div>
            </div>
          </div>
        );
      }

      case 'cube_root': {
        const factors = primeFactorize(cubeInput);
        const cbrt = Math.cbrt(cubeInput);
        const isPerfect = Math.abs(Math.round(cbrt) ** 3 - cubeInput) === 0;
        return (
          <div className="grid sm:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                Enter Number:
                <input type="number" min={1} max={100000} value={cubeInput} onChange={(e) => setCubeInput(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono" />
              </label>
              <div className="text-xs text-slate-600 dark:text-slate-400">
                Prime Factorisation:{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {factors.map((f) => `${f.prime}^${f.power}`).join(' × ') || cubeInput}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1 font-mono text-sm">
              <div>∛{cubeInput} = <strong>{cbrt.toFixed(isPerfect ? 0 : 3)}</strong></div>
              <div>{cubeInput}³ = <strong>{cubeInput ** 3}</strong></div>
              <div className={isPerfect ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600'}>
                {isPerfect ? 'Perfect Cube (Triplets Complete)' : 'Not a Perfect Cube'}
              </div>
            </div>
          </div>
        );
      }

      case 'exponents_exp': {
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <label className="text-xs font-semibold">Base (a): <input type="number" min={1} max={12} value={expBase} onChange={(e) => setExpBase(Math.max(1, Number(e.target.value)))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Power m: <input type="number" min={-5} max={8} value={expM} onChange={(e) => setExpM(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
              <label className="text-xs font-semibold">Power n: <input type="number" min={-5} max={8} value={expN} onChange={(e) => setExpN(Number(e.target.value))} className="mt-1 w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 font-mono" /></label>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <div>aᵐ × aⁿ = aᵐ⁺ⁿ</div>
                <strong className="text-blue-600 dark:text-blue-400 text-sm">{expBase}^{expM + expN} = {Math.pow(expBase, expM + expN).toFixed(4)}</strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <div>aᵐ ÷ aⁿ = aᵐ⁻ⁿ</div>
                <strong className="text-violet-600 dark:text-violet-400 text-sm">{expBase}^{expM - expN} = {Math.pow(expBase, expM - expN).toFixed(4)}</strong>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">
                <div>(aᵐ)ⁿ = aᵐⁿ</div>
                <strong className="text-emerald-600 dark:text-emerald-400 text-sm">{expBase}^{expM * expN}</strong>
              </div>
            </div>
          </div>
        );
      }

      default:
        return <MathLabToolsPart2 toolId={activeTool} language={language} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 flex flex-col justify-center">
            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              SCIENCE CENTRE LEARNING HUB · INTERACTIVE MATH LAB
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {language === 'hi' ? 'आधुनिक गणित प्रयोगशाला (21 उपकरण)' : 'Modern Mathematics Laboratory (21 Interactive Tools)'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {language === 'hi'
                ? 'संख्या रेखा, भिन्न, समीकरण हल, ज्यामिति रचना, क्षेत्रमिति एवं 3D ठोस आकृतियों का प्रत्यक्ष अभ्यास करें।'
                : 'Explore Class 8 NCERT concepts visually — adjust parameters, inspect live geometric models, and verify step-by-step solutions.'}
            </p>
          </div>
          <div className="lg:col-span-5 relative min-h-[150px] bg-slate-100 dark:bg-slate-800">
            <img
              src="/src/assets/images/lab_math_banner_1797529071660.jpg"
              alt="Geometric solids, parabola, and protractor illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 px-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
            Select Math Tool (21)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1 max-h-[520px] overflow-y-auto pr-1">
            {MATH_TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTool === t.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            {MATH_TOOLS.find((t) => t.id === activeTool)?.label}
          </h3>
          {renderTool()}
        </section>
      </div>
    </div>
  );
};
