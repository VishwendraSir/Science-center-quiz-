import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { Language } from '../types/learning';
import { SCIENCE_EXPERIMENTS } from './ScienceLabModels';

export const ScienceLabView: React.FC<{ language: Language }> = ({ language }) => {
  const [activeId, setActiveId] = useState('force_pressure');

  // Interactive controls state across modules
  const [forceN, setForceN] = useState(120);
  const [areaM2, setAreaM2] = useState(0.5);
  const [surface, setSurface] = useState<'ice' | 'wood' | 'carpet' | 'sandpaper'>('wood');
  const [blockMass, setBlockMass] = useState(4);
  const [freqHz, setFreqHz] = useState(440);
  const [ampMm, setAmpMm] = useState(18);
  const [hasMedium, setHasMedium] = useState(true);
  const [incAngle, setIncAngle] = useState(40);
  const [opticsMode, setOpticsMode] = useState<'reflection' | 'refraction'>('reflection');
  const [circuitClosed, setCircuitClosed] = useState(true);
  const [liquid, setLiquid] = useState<'distilled' | 'tap' | 'lemon' | 'salt'>('salt');
  const [chemReaction, setChemReaction] = useState<'fe_cuso4' | 'mg_o2' | 'zn_hcl'>('fe_cuso4');
  const [chemMixed, setChemMixed] = useState(false);
  const [material, setMaterial] = useState<'copper' | 'sodium' | 'sulphur' | 'graphite'>('copper');
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [selectedOrganelle, setSelectedOrganelle] = useState('Nucleus');
  const [microbe, setMicrobe] = useState<'bacteria' | 'yeast' | 'amoeba' | 'virus'>('bacteria');
  const [reproStage, setReproStage] = useState(2);
  const [gland, setGland] = useState<'Pituitary' | 'Thyroid' | 'Pancreas' | 'Adrenal'>('Thyroid');
  const [cropSeason, setCropSeason] = useState<'Kharif' | 'Rabi'>('Kharif');
  const [irrigation, setIrrigation] = useState<'Drip' | 'Flood'>('Drip');
  const [fireFuel, setFireFuel] = useState(true);
  const [fireO2, setFireO2] = useState(true);
  const [fireHeat, setFireHeat] = useState(true);
  const [greenCover, setGreenCover] = useState(65);
  const [cleanEnergy, setCleanEnergy] = useState(60);
  const [planet, setPlanet] = useState<'Mercury' | 'Earth' | 'Mars' | 'Jupiter' | 'Saturn'>('Saturn');
  const [bodySystem, setBodySystem] = useState<'Respiratory' | 'Circulatory' | 'Digestive' | 'Nervous'>('Respiratory');
  const [quizAnswer, setQuizAnswer] = useState<Record<string, number | undefined>>({});

  const activeExp = SCIENCE_EXPERIMENTS.find((e) => e.id === activeId) || SCIENCE_EXPERIMENTS[0];
  const selectedQuizChoice = quizAnswer[activeExp.id];

  const renderStageAndControls = () => {
    switch (activeId) {
      case 'force_pressure': {
        const pressure = Number((forceN / areaM2).toFixed(1));
        const compression = Math.min(28, Math.round(pressure / 35));
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <svg viewBox="0 0 420 180" className="w-full h-44" role="img" aria-label="Force and Pressure Simulator">
                <rect x="60" y={120 + compression * 0.4} width="300" height={35 - compression * 0.4} rx="6" fill="#CBD5E1" />
                <text x="210" y="168" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-xs">
                  Foam Pad (Compression: {compression} mm)
                </text>
                <rect
                  x={210 - areaM2 * 90}
                  y={70 + compression * 0.4}
                  width={areaM2 * 180}
                  height="50"
                  rx="4"
                  fill="#2563EB"
                />
                <line x1="210" y1="15" x2="210" y2={62 + compression * 0.4} stroke="#DC2626" strokeWidth="4" />
                <polygon points={`210,${68 + compression * 0.4} 202,${56 + compression * 0.4} 218,${56 + compression * 0.4}`} fill="#DC2626" />
                <text x="225" y="40" className="fill-red-600 text-xs font-mono font-bold">F = {forceN} N</text>
              </svg>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-xs font-semibold">
                Applied Force (F): <span className="font-mono">{forceN} N</span>
                <input type="range" min={20} max={300} value={forceN} onChange={(e) => setForceN(Number(e.target.value))} className="w-full mt-1" />
              </label>
              <label className="text-xs font-semibold">
                Contact Area (A): <span className="font-mono">{areaM2} m²</span>
                <input type="range" min={0.1} max={1.0} step={0.05} value={areaM2} onChange={(e) => setAreaM2(Number(e.target.value))} className="w-full mt-1" />
              </label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 text-xs font-mono flex flex-wrap justify-between gap-2">
              <span>Observation: Force = <strong>{forceN} N</strong> · Area = <strong>{areaM2} m²</strong></span>
              <span className="text-blue-700 dark:text-blue-300 font-bold">Pressure = {pressure} Pa</span>
            </div>
          </div>
        );
      }

      case 'friction_exp': {
        const coeff = { ice: 0.05, wood: 0.3, carpet: 0.55, sandpaper: 0.8 };
        const frictionForce = Number((coeff[surface] * blockMass * 9.8).toFixed(2));
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['ice', 'wood', 'carpet', 'sandpaper'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSurface(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    surface === s ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <label className="block text-xs font-semibold">
              Block Mass: <span className="font-mono">{blockMass} kg</span>
              <input type="range" min={1} max={12} value={blockMass} onChange={(e) => setBlockMass(Number(e.target.value))} className="w-full mt-1" />
            </label>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs font-mono space-y-1">
              <div>Surface Coefficient (μ): <strong>{coeff[surface]}</strong></div>
              <div className="text-sm font-bold text-blue-700 dark:text-blue-300">Spring Balance Reading (Pull Force): {frictionForce} N</div>
            </div>
          </div>
        );
      }

      case 'sound_wave': {
        const cycles = Math.max(1, Math.round(freqHz / 120));
        const ampPx = hasMedium ? ampMm : 0;
        const pathPts = Array.from({ length: 81 }, (_, i) => {
          const x = 20 + i * 4.75;
          const y = 90 + Math.sin((i / 80) * cycles * 2 * Math.PI) * ampPx * 1.6;
          return `${i === 0 ? 'M' : 'L'}${x},${y.toFixed(1)}`;
        }).join(' ');
        return (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <svg viewBox="0 0 420 180" className="w-full h-44" role="img" aria-label="Sound Wave Oscilloscope">
                <line x1="20" y1="90" x2="400" y2="90" stroke="#94A3B8" strokeDasharray="4 4" />
                <path d={pathPts} fill="none" stroke="#2563EB" strokeWidth="3" />
                <text x="210" y="25" textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-xs font-mono">
                  {hasMedium ? `${freqHz} Hz · Amp ${ampMm} mm` : 'VACUUM — No medium, sound cannot travel!'}
                </text>
              </svg>
            </div>
            <div className="grid sm:grid-cols-3 gap-4 items-center">
              <label className="text-xs font-semibold">
                Frequency: <span className="font-mono">{freqHz} Hz</span>
                <input type="range" min={100} max={1200} step={20} value={freqHz} onChange={(e) => setFreqHz(Number(e.target.value))} className="w-full mt-1" />
              </label>
              <label className="text-xs font-semibold">
                Amplitude: <span className="font-mono">{ampMm} mm</span>
                <input type="range" min={4} max={35} value={ampMm} onChange={(e) => setAmpMm(Number(e.target.value))} className="w-full mt-1" />
              </label>
              <button
                type="button"
                onClick={() => setHasMedium((m) => !m)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                  hasMedium ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {hasMedium ? 'Air Medium: Present' : 'Vacuum: No Medium'}
              </button>
            </div>
          </div>
        );
      }

      case 'light_optics': {
        const rad = (incAngle * Math.PI) / 180;
        const ix = 210 - 110 * Math.sin(rad);
        const iy = 120 - 110 * Math.cos(rad);
        const rx = 210 + 110 * Math.sin(rad);
        const ry = 120 - 110 * Math.cos(rad);
        const refrAngle = Math.round((Math.asin(Math.sin(rad) / 1.5) * 180) / Math.PI);
        const refrRad = (refrAngle * Math.PI) / 180;
        const gx = 210 + 90 * Math.sin(refrRad);
        const gy = 120 + 90 * Math.cos(refrRad);
        return (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setOpticsMode('reflection')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${opticsMode === 'reflection' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                Plane Mirror Reflection
              </button>
              <button type="button" onClick={() => setOpticsMode('refraction')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${opticsMode === 'refraction' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                Glass Slab Refraction
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <svg viewBox="0 0 420 220" className="w-full h-52" role="img" aria-label="Light Reflection and Refraction">
                {opticsMode === 'refraction' && <rect x="70" y="120" width="280" height="80" fill="#DBEAFE" fillOpacity="0.55" stroke="#93C5FD" />}
                <line x1="60" y1="120" x2="360" y2="120" stroke="#334155" strokeWidth="3" />
                <line x1="210" y1="20" x2="210" y2="210" stroke="#94A3B8" strokeDasharray="4 4" />
                <line x1={ix} y1={iy} x2="210" y2="120" stroke="#2563EB" strokeWidth="3" />
                {opticsMode === 'reflection' ? (
                  <line x1="210" y1="120" x2={rx} y2={ry} stroke="#7C3AED" strokeWidth="3" />
                ) : (
                  <line x1="210" y1="120" x2={gx} y2={gy} stroke="#059669" strokeWidth="3" />
                )}
              </svg>
            </div>
            <label className="block text-xs font-semibold">
              Angle of Incidence (∠i): <span className="font-mono">{incAngle}°</span> ·{' '}
              {opticsMode === 'reflection' ? `Angle of Reflection (∠r): ${incAngle}°` : `Refracted Angle: ${refrAngle}°`}
              <input type="range" min={10} max={75} value={incAngle} onChange={(e) => setIncAngle(Number(e.target.value))} className="w-full mt-1" />
            </label>
          </div>
        );
      }

      case 'electric_circuit': {
        const conducts = circuitClosed && liquid !== 'distilled';
        const strength = liquid === 'salt' ? 'Bright LED + Gas Bubbles' : liquid === 'lemon' ? 'Moderate-Bright LED' : liquid === 'tap' ? 'Dim LED Glow' : 'No Glow (Insulator)';
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                onClick={() => setCircuitClosed((c) => !c)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${circuitClosed ? 'bg-emerald-600 text-white' : 'bg-slate-600 text-white'}`}
              >
                Switch: {circuitClosed ? 'CLOSED (ON)' : 'OPEN (OFF)'}
              </button>
              {(['distilled', 'tap', 'lemon', 'salt'] as const).map((liq) => (
                <button
                  key={liq}
                  type="button"
                  onClick={() => setLiquid(liq)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                    liquid === liq ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {liq} Water/Juice
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between gap-4">
              <div className="text-xs space-y-1">
                <div>Test Solution: <strong className="capitalize">{liquid}</strong></div>
                <div>Circuit Status: <strong>{conducts ? 'Conducting Current' : 'Open / Non-Conducting'}</strong></div>
                <div className="font-mono text-blue-700 dark:text-blue-300 font-bold">Observation: {circuitClosed ? strength : 'Switch is Open (0 mA)'}</div>
              </div>
              <div
                className={`w-14 h-14 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                  conducts ? 'bg-amber-300 border-amber-500 text-amber-950' : 'bg-slate-200 dark:bg-slate-800 border-slate-400 text-slate-500'
                }`}
              >
                {conducts ? 'LED ON' : 'OFF'}
              </div>
            </div>
          </div>
        );
      }

      case 'chem_reaction': {
        const rxns = {
          fe_cuso4: {
            eq: 'Fe (Iron) + CuSO₄ (Blue) → FeSO₄ (Pale Green) + Cu (Brown Deposit)',
            obs: 'Blue Copper Sulphate slowly turns pale green and reddish-brown copper deposits on the iron nail.',
          },
          mg_o2: {
            eq: '2Mg + O₂ → 2MgO (White Ash) | MgO + H₂O → Mg(OH)₂ (Basic)',
            obs: 'Burns with dazzling white flame leaving white MgO ash that turns red litmus blue.',
          },
          zn_hcl: {
            eq: 'Zn + 2HCl → ZnCl₂ + H₂↑ (Hydrogen Gas)',
            obs: 'Brisk effervescence of H₂ gas which burns with a "pop" sound near a flame.',
          },
        };
        const r = rxns[chemReaction];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setChemReaction('fe_cuso4'); setChemMixed(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${chemReaction === 'fe_cuso4' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Fe + CuSO₄</button>
              <button type="button" onClick={() => { setChemReaction('mg_o2'); setChemMixed(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${chemReaction === 'mg_o2' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Mg + O₂</button>
              <button type="button" onClick={() => { setChemReaction('zn_hcl'); setChemMixed(false); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${chemReaction === 'zn_hcl' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Zn + Acid</button>
              <button type="button" onClick={() => setChemMixed(true)} className="px-4 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold cursor-pointer ml-auto">
                Mix Reactants
              </button>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-2">
              <div className="font-mono font-bold text-sm text-blue-700 dark:text-blue-300">{r.eq}</div>
              <div>{chemMixed ? `Observed Result: ${r.obs}` : 'Click "Mix Reactants" to run the reaction and record the observation.'}</div>
            </div>
          </div>
        );
      }

      case 'metals_nonmetals': {
        const mats = {
          copper: { kind: 'Metal', malleable: 'Yes', conducts: 'High', oxide: 'Basic' },
          sodium: { kind: 'Soft Metal', malleable: 'Yes (cut with knife)', conducts: 'High', oxide: 'Strongly Basic' },
          sulphur: { kind: 'Non-Metal', malleable: 'No (Brittle)', conducts: 'Insulator', oxide: 'Acidic (SO₂)' },
          graphite: { kind: 'Non-Metal (Exception)', malleable: 'No (Brittle)', conducts: 'Good Conductor', oxide: 'Acidic (CO₂)' },
        };
        const m = mats[material];
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(['copper', 'sodium', 'sulphur', 'graphite'] as const).map((k) => (
                <button key={k} type="button" onClick={() => setMaterial(k)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${material === k ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {k}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">Class: <strong>{m.kind}</strong></div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">Malleable: <strong>{m.malleable}</strong></div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">Conductivity: <strong>{m.conducts}</strong></div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3">Oxide: <strong>{m.oxide}</strong></div>
            </div>
          </div>
        );
      }

      case 'cell_explorer': {
        const organelles: Record<string, string> = {
          Nucleus: 'Controls all cell activities and contains DNA/chromosomes.',
          Mitochondria: 'Powerhouse of the cell — generates cellular energy (ATP).',
          'Cell Membrane': 'Selectively permeable boundary controlling entry/exit of substances.',
          'Cell Wall': 'Rigid outer cellulose layer present ONLY in Plant Cells.',
          Chloroplast: 'Green plastid containing chlorophyll for photosynthesis (Plant Cells only).',
          Vacuole: 'Large central sac in plants; small or absent in animal cells.',
        };
        const visible = Object.keys(organelles).filter((o) =>
          cellType === 'animal' ? o !== 'Cell Wall' && o !== 'Chloroplast' : true
        );
        return (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button type="button" onClick={() => setCellType('plant')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${cellType === 'plant' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Plant Cell</button>
              <button type="button" onClick={() => setCellType('animal')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${cellType === 'animal' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Animal Cell</button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {visible.map((o) => (
                <button key={o} type="button" onClick={() => setSelectedOrganelle(o)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${selectedOrganelle === o ? 'bg-violet-600 text-white' : 'border border-slate-200 dark:border-slate-700'}`}>
                  {o}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm">
              <strong className="text-violet-700 dark:text-violet-400">{selectedOrganelle}:</strong>{' '}
              {organelles[selectedOrganelle] || organelles.Nucleus}
            </div>
          </div>
        );
      }

      case 'microbes_lab': {
        const info = {
          bacteria: 'Lactobacillus (makes curd) · Rhizobium (fixes N₂ in legumes) · Vibrio cholerae (pathogen).',
          yeast: 'Fungi used in baking bread and fermentation of sugar to alcohol.',
          amoeba: 'Single-celled protozoan using pseudopodia; Plasmodium causes malaria.',
          virus: 'Reproduces only inside living host cells (e.g., Influenza, Polio, Dengue).',
        };
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['bacteria', 'yeast', 'amoeba', 'virus'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setMicrobe(m)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${microbe === m ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {m}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm">{info[microbe]}</div>
          </div>
        );
      }

      case 'reproduction_lab': {
        const stages = [
          'Stage 1: Fertilised Egg (Spawn) in water',
          'Stage 2: Early Tadpole with external gills',
          'Stage 3: Late Tadpole developing hind legs',
          'Stage 4: Adult Frog (Metamorphosis complete)',
        ];
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((st) => (
                <button key={st} type="button" onClick={() => setReproStage(st)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${reproStage === st ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  Stage {st}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm font-semibold">
              Frog Life Cycle · {stages[reproStage - 1]}
            </div>
          </div>
        );
      }

      case 'adolescence_lab': {
        const gMap = {
          Pituitary: 'Growth hormone & master control over thyroid, adrenal, testes, ovaries.',
          Thyroid: 'Thyroxine — regulates metabolism (requires iodine).',
          Pancreas: 'Insulin — regulates blood glucose level.',
          Adrenal: 'Adrenaline — prepares body for emergency fight-or-flight stress.',
        };
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['Pituitary', 'Thyroid', 'Pancreas', 'Adrenal'] as const).map((g) => (
                <button key={g} type="button" onClick={() => setGland(g)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${gland === g ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {g}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm">
              <strong>{gland} Gland:</strong> {gMap[gland]}
            </div>
          </div>
        );
      }

      case 'crop_sim': {
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setCropSeason('Kharif')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${cropSeason === 'Kharif' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Kharif (June–Sep)</button>
              <button type="button" onClick={() => setCropSeason('Rabi')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${cropSeason === 'Rabi' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Rabi (Oct–Mar)</button>
              <button type="button" onClick={() => setIrrigation('Drip')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${irrigation === 'Drip' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Drip Irrigation</button>
              <button type="button" onClick={() => setIrrigation('Flood')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${irrigation === 'Flood' ? 'bg-amber-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>Flood Irrigation</button>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-xs space-y-1">
              <div>Recommended Crops: <strong>{cropSeason === 'Kharif' ? 'Paddy, Maize, Cotton, Soybean' : 'Wheat, Gram, Pea, Mustard'}</strong></div>
              <div>Water Efficiency: <strong>{irrigation === 'Drip' ? '92% (Saves water & prevents waterlogging)' : '45% (High evaporation loss)'}</strong></div>
            </div>
          </div>
        );
      }

      case 'combustion_sim': {
        const burning = fireFuel && fireO2 && fireHeat;
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setFireFuel((v) => !v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${fireFuel ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>Fuel: {fireFuel ? 'Present' : 'Removed'}</button>
              <button type="button" onClick={() => setFireO2((v) => !v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${fireO2 ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>Oxygen (Air): {fireO2 ? 'Present' : 'Cut Off'}</button>
              <button type="button" onClick={() => setFireHeat((v) => !v)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${fireHeat ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800'}`}>Ignition Temp: {fireHeat ? 'Reached' : 'Cooled'}</button>
            </div>
            <div className={`rounded-lg border p-4 text-sm font-bold ${burning ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-300 text-amber-800 dark:text-amber-200' : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-200'}`}>
              {burning ? 'Combustion Active — All 3 elements of the Fire Triangle are present.' : 'Fire Extinguished — Missing one requirement stops combustion.'}
            </div>
          </div>
        );
      }

      case 'pollution_lab': {
        const aqi = Math.max(25, Math.round(280 - greenCover * 1.4 - cleanEnergy * 1.3));
        return (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="text-xs font-semibold">Forest / Green Cover: <span className="font-mono">{greenCover}%</span><input type="range" min={10} max={90} value={greenCover} onChange={(e) => setGreenCover(Number(e.target.value))} className="w-full mt-1" /></label>
              <label className="text-xs font-semibold">Clean Energy Share: <span className="font-mono">{cleanEnergy}%</span><input type="range" min={10} max={95} value={cleanEnergy} onChange={(e) => setCleanEnergy(Number(e.target.value))} className="w-full mt-1" /></label>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm font-mono">
              Simulated Air Quality Index (AQI): <strong>{aqi}</strong> ·{' '}
              <span className={aqi < 80 ? 'text-emerald-600' : aqi < 150 ? 'text-amber-600' : 'text-red-600'}>
                {aqi < 80 ? 'Good Air Quality' : aqi < 150 ? 'Moderate Pollution' : 'Unhealthy Air'}
              </span>
            </div>
          </div>
        );
      }

      case 'solar_system': {
        const pInfo = {
          Mercury: 'Closest planet to the Sun; fastest revolution (88 days); no moons.',
          Earth: 'Third planet; liquid water & oxygen-rich atmosphere support life; 1 Moon.',
          Mars: 'Known as the Red Planet due to iron oxide dust; 2 small moons.',
          Jupiter: 'Largest planet in our Solar System; Great Red Spot storm; dozens of moons.',
          Saturn: 'Iconic bright ring system; density lower than water.',
        };
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['Mercury', 'Earth', 'Mars', 'Jupiter', 'Saturn'] as const).map((p) => (
                <button key={p} type="button" onClick={() => setPlanet(p)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${planet === p ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {p}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm">
              <strong>{planet}:</strong> {pInfo[planet]}
            </div>
          </div>
        );
      }

      default: {
        const sysInfo = {
          Respiratory: 'Nasal cavity -> Trachea -> Bronchi -> Lungs (Alveoli exchange O₂ and CO₂).',
          Circulatory: '4-chambered Heart pumps oxygenated blood via arteries and collects deoxygenated blood via veins.',
          Digestive: 'Mouth (salivary amylase) -> Esophagus -> Stomach (HCl) -> Small Intestine (absorption) -> Large Intestine.',
          Nervous: 'Brain & Spinal Cord process sensory signals and transmit rapid motor responses via neurons.',
        };
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {(['Respiratory', 'Circulatory', 'Digestive', 'Nervous'] as const).map((s) => (
                <button key={s} type="button" onClick={() => setBodySystem(s)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${bodySystem === s ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'}`}>
                  {s}
                </button>
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 text-sm">
              <strong>{bodySystem} System:</strong> {sysInfo[bodySystem]}
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 flex flex-col justify-center">
            <div className="text-xs font-semibold text-violet-600 dark:text-violet-400">
              SCIENCE CENTRE LEARNING HUB · VIRTUAL SCIENCE LAB
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
              {language === 'hi' ? 'इंटरैक्टिव विज्ञान प्रयोगशाला (16 मॉड्यूल)' : 'Interactive Science Laboratory (16 Virtual Experiments)'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {language === 'hi'
                ? 'सुरक्षित आभासी प्रयोगों द्वारा बल, घर्षण, ध्वनि, प्रकाश, विद्युत, कोशिका व रासायनिक अभिक्रियाओं का परीक्षण करें।'
                : 'Adjust variables, record live observations, review safety instructions, and test your understanding with instant knowledge checks.'}
            </p>
          </div>
          <div className="lg:col-span-5 relative min-h-[150px] bg-slate-100 dark:bg-slate-800">
            <img
              src="/src/assets/images/lab_science_banner_1797529071549.jpg"
              alt="Optical prism, microscope, circuit board, and planetary orbit illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
          <div className="text-xs font-bold text-slate-500 dark:text-slate-400 px-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
            Experiments & Models (16)
          </div>
          <div className="space-y-1 max-h-[540px] overflow-y-auto pr-1">
            {SCIENCE_EXPERIMENTS.map((exp) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => setActiveId(exp.id)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeId === exp.id
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {exp.title[language]}
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeExp.title[language]}</h3>
            <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
              Virtual Simulation · Distinct from physical lab
            </span>
          </div>

          {renderStageAndControls()}

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2">Experiment Steps</h4>
              <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {activeExp.steps.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/60 dark:bg-amber-950/20 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300 mb-1.5">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                Safety & Lab Distinction
              </div>
              <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed">{activeExp.safetyNotice}</p>
              <p className="text-xs text-slate-700 dark:text-slate-300 mt-2 pt-2 border-t border-amber-200/70 dark:border-amber-800/70">
                <strong>Concept:</strong> {activeExp.concept[language]}
              </p>
            </div>
          </div>

          {/* Knowledge Check */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h4 className="text-xs font-bold text-blue-700 dark:text-blue-400">Quick Knowledge Check</h4>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{activeExp.knowledgeCheck.question}</p>
            <div className="grid sm:grid-cols-2 gap-2">
              {activeExp.knowledgeCheck.options.map((opt, idx) => {
                const isSelected = selectedQuizChoice === idx;
                const isCorrect = idx === activeExp.knowledgeCheck.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setQuizAnswer((prev) => ({ ...prev, [activeExp.id]: idx }))}
                    className={`text-left px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                      selectedQuizChoice !== undefined
                        ? isCorrect
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                          : isSelected
                          ? 'bg-red-50 dark:bg-red-950/40 border-red-400 text-red-900 dark:text-red-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {selectedQuizChoice !== undefined && (
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{activeExp.knowledgeCheck.explanation}</span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
