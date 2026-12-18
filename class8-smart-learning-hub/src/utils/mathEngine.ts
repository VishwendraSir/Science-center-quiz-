export interface FractionResult {
  numerator: number;
  denominator: number;
  simplifiedNum: number;
  simplifiedDen: number;
  decimal: number;
  percentage: number;
  mixedWhole: number;
  mixedNum: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

export function analyzeFraction(num: number, den: number): FractionResult {
  const safeDen = den === 0 ? 1 : den;
  const sign = safeDen < 0 ? -1 : 1;
  const n = num * sign;
  const d = Math.abs(safeDen);
  const divisor = gcd(n, d);
  const sn = n / divisor;
  const sd = d / divisor;
  const mixedWhole = sn < 0 ? Math.ceil(sn / sd) : Math.floor(sn / sd);
  const mixedNum = Math.abs(sn % sd);
  return {
    numerator: n,
    denominator: d,
    simplifiedNum: sn,
    simplifiedDen: sd,
    decimal: Number((n / d).toFixed(4)),
    percentage: Number(((n / d) * 100).toFixed(2)),
    mixedWhole,
    mixedNum,
  };
}

export function addFractions(n1: number, d1: number, n2: number, d2: number) {
  const sd1 = d1 === 0 ? 1 : d1;
  const sd2 = d2 === 0 ? 1 : d2;
  const common = lcm(Math.abs(sd1), Math.abs(sd2));
  const num = n1 * (common / sd1) + n2 * (common / sd2);
  return analyzeFraction(num, common);
}

export interface EquationSolution {
  valid: boolean;
  solutionX: number | null;
  status: 'unique' | 'infinite' | 'none';
  stepsEn: string[];
  stepsHi: string[];
}

/**
 * Solves ax + b = cx + d step-by-step for Class 8 NCERT Linear Equations in One Variable.
 */
export function solveLinearEquation(a: number, b: number, c: number, d: number): EquationSolution {
  const lhsCoeff = a - c;
  const rhsConst = d - b;
  const fmt = (n: number) => (Number.isInteger(n) ? `${n}` : n.toFixed(2));
  const eqStr = `${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}x ${d >= 0 ? '+' : '-'} ${Math.abs(d)}`;

  if (lhsCoeff === 0 && rhsConst === 0) {
    return {
      valid: true,
      solutionX: null,
      status: 'infinite',
      stepsEn: [
        `Given equation: ${eqStr}`,
        `Transpose variable terms to LHS and constants to RHS: (${a} - ${c})x = ${d} - ${b}`,
        `0x = 0, which is true for all real values of x (infinitely many solutions).`,
      ],
      stepsHi: [
        `दिया गया समीकरण: ${eqStr}`,
        `चर पदों को बाएँ पक्ष और अचर पदों को दाएँ पक्ष में पक्षांतरित करें: (${a} - ${c})x = ${d} - ${b}`,
        `0x = 0, जो x के सभी मानों के लिए सत्य है (अनंत हल)।`,
      ],
    };
  }

  if (lhsCoeff === 0 && rhsConst !== 0) {
    return {
      valid: false,
      solutionX: null,
      status: 'none',
      stepsEn: [
        `Given equation: ${eqStr}`,
        `Transpose terms: (${a} - ${c})x = ${d} - ${b}`,
        `0 = ${rhsConst}, which is impossible. No solution exists.`,
      ],
      stepsHi: [
        `दिया गया समीकरण: ${eqStr}`,
        `पक्षांतरण करने पर: (${a} - ${c})x = ${d} - ${b}`,
        `0 = ${rhsConst}, जो असत्य है। इसका कोई हल नहीं है।`,
      ],
    };
  }

  const x = rhsConst / lhsCoeff;
  return {
    valid: true,
    solutionX: Number(x.toFixed(4)),
    status: 'unique',
    stepsEn: [
      `Step 1: Write the given equation: ${eqStr}`,
      `Step 2: Transpose ${c}x to LHS and ${b} to RHS: (${a} - ${c})x = ${d} - (${b})`,
      `Step 3: Simplify both sides: ${lhsCoeff}x = ${rhsConst}`,
      `Step 4: Divide both sides by ${lhsCoeff}: x = ${rhsConst} / ${lhsCoeff} = ${fmt(x)}`,
      `Verification: LHS = ${fmt(a * x + b)}, RHS = ${fmt(c * x + d)} (LHS = RHS)`,
    ],
    stepsHi: [
      `चरण 1: दिया गया समीकरण लिखें: ${eqStr}`,
      `चरण 2: ${c}x को बाएँ और ${b} को दाएँ पक्ष में पक्षांतरित करें: (${a} - ${c})x = ${d} - (${b})`,
      `चरण 3: दोनों पक्षों को सरल करें: ${lhsCoeff}x = ${rhsConst}`,
      `चरण 4: दोनों पक्षों को ${lhsCoeff} से भाग दें: x = ${rhsConst} / ${lhsCoeff} = ${fmt(x)}`,
      `सत्यापन: बायाँ पक्ष = ${fmt(a * x + b)}, दायाँ पक्ष = ${fmt(c * x + d)} (दोनों बराबर हैं)`,
    ],
  };
}

export function primeFactorize(n: number): Array<{ prime: number; power: number }> {
  let val = Math.floor(Math.abs(n));
  if (val < 2) return [];
  const factors: Array<{ prime: number; power: number }> = [];
  for (let p = 2; p * p <= val; p++) {
    if (val % p === 0) {
      let count = 0;
      while (val % p === 0) {
        val /= p;
        count++;
      }
      factors.push({ prime: p, power: count });
    }
  }
  if (val > 1) factors.push({ prime: val, power: 1 });
  return factors;
}

export function computeStats(values: number[]): { mean: number; median: number; mode: number[]; range: number } {
  if (values.length === 0) return { mean: 0, median: 0, mode: [], range: 0 };
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = Number((sum / sorted.length).toFixed(2));
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0 ? Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(2)) : sorted[mid];
  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) || 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }
  const mode = [...freq.entries()].filter(([, f]) => f === maxFreq).map(([k]) => k);
  const range = Number((sorted[sorted.length - 1] - sorted[0]).toFixed(2));
  return { mean, median, mode, range };
}

export function checkStudentEquationAnswer(
  a: number,
  b: number,
  c: number,
  d: number,
  studentX: number
): { isCorrect: boolean; expectedX: number | null; feedbackEn: string; feedbackHi: string } {
  const sol = solveLinearEquation(a, b, c, d);
  if (sol.solutionX === null) {
    return {
      isCorrect: false,
      expectedX: null,
      feedbackEn: 'This equation does not have a single unique numeric solution.',
      feedbackHi: 'इस समीकरण का कोई एक अद्वितीय संख्यात्मक हल नहीं है।',
    };
  }
  const isCorrect = Math.abs(studentX - sol.solutionX) < 0.01;
  return {
    isCorrect,
    expectedX: sol.solutionX,
    feedbackEn: isCorrect
      ? `Correct! Substituting x = ${studentX} gives LHS = ${(a * studentX + b).toFixed(2)} and RHS = ${(c * studentX + d).toFixed(2)}.`
      : `Not quite. With x = ${studentX}, LHS = ${(a * studentX + b).toFixed(2)} while RHS = ${(c * studentX + d).toFixed(2)}. The correct value is x = ${sol.solutionX}.`,
    feedbackHi: isCorrect
      ? `बिल्कुल सही! x = ${studentX} रखने पर दोनों पक्ष बराबर (${(a * studentX + b).toFixed(2)}) आते हैं।`
      : `पुनः प्रयास करें। x = ${studentX} पर बायाँ पक्ष = ${(a * studentX + b).toFixed(2)} और दायाँ पक्ष = ${(c * studentX + d).toFixed(2)} है। सही उत्तर x = ${sol.solutionX} है।`,
  };
}
