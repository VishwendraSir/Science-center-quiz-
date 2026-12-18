import {
  makeSubjectiveQuestion,
  rotateOptions,
  type ChapterEnrichmentPack,
  type McqTuple,
} from './enrichmentHelpers';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x || 1;
}

function fmtFrac(n: number, d: number): string {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  const sn = n / g;
  const sd = d / g;
  return sd === 1 ? `${sn}` : `${sn}/${sd}`;
}

// Ch 1: Rational Numbers (2 base MCQs + 30 generated/curated = 32 MCQs)
const mathCh1Mcqs: McqTuple[] = [
  ['Easy', 'What is the additive identity for rational numbers?', 'परिमेय संख्याओं का योज्य तत्समक क्या है?', ['1', '0', '-1', '1/2'], ['1', '0', '-1', '1/2'], 1, 'Adding 0 to any rational number gives the same number: a + 0 = a.', 'किसी भी परिमेय संख्या में 0 जोड़ने पर वही संख्या प्राप्त होती है।'],
  ['Easy', 'What is the multiplicative identity for rational numbers?', 'परिमेय संख्याओं का गुणनात्मक तत्समक क्या है?', ['0', '-1', '1', '2'], ['0', '-1', '1', '2'], 2, 'Multiplying any rational number by 1 gives the same number: a × 1 = a.', 'किसी परिमेय संख्या को 1 से गुणा करने पर वही संख्या मिलती है।'],
  ['Easy', 'Which property is illustrated by a + b = b + a?', 'a + b = b + a किस गुणधर्म को दर्शाता है?', ['Associativity', 'Commutativity', 'Distributivity', 'Closure'], ['साहचर्य', 'क्रमविनिमेयता', 'वितरण', 'संवृत'], 1, 'Changing the order of addition leaves the sum unchanged (Commutative property).', 'जोड़ने का क्रम बदलने पर योगफल समान रहता है (क्रमविनिमेयता)।'],
  ['Easy', 'Which property is shown by a × (b + c) = a × b + a × c?', 'a × (b + c) = a × b + a × c कौन-सा नियम है?', ['Closure', 'Commutativity', 'Distributivity', 'Identity'], ['संवृत', 'क्रमविनिमेय', 'वितरण नियम', 'तत्समक'], 2, 'Multiplication distributes over addition.', 'योग पर गुणन का वितरण नियम।'],
  ['Medium', 'How many rational numbers exist between any two distinct rational numbers?', 'किन्हीं दो भिन्न परिमेय संख्याओं के बीच कितनी परिमेय संख्याएँ होती हैं?', ['Only one', 'Ten', 'Finite', 'Infinitely many'], ['केवल एक', 'दस', 'सीमित', 'अपरिमित रूप से अनेक (अनंत)'], 3, 'There are infinitely many rational numbers between any two rational numbers.', 'दो परिमेय संख्याओं के बीच अनंत परिमेय संख्याएँ होती हैं।'],
  ['Easy', 'The reciprocal of -1 is:', '-1 का व्युत्क्रम है:', ['1', '-1', '0', 'Undefined'], ['1', '-1', '0', 'अपरिभाषित'], 1, '(-1) × (-1) = 1, so -1 is its own reciprocal.', '(-1) × (-1) = 1 होता है।'],
  ['Medium', 'Rational numbers are NOT closed under:', 'परिमेय संख्याएँ किस संक्रिया के अंतर्गत संवृत नहीं हैं?', ['Addition', 'Subtraction', 'Multiplication', 'Division'], ['योग', 'व्यवकलन', 'गुणन', 'भाग'], 3, 'Division by zero is not defined, so division is not closed.', 'शून्य से भाग अपरिभाषित है।'],
  ['Medium', 'The sum of a rational number and its additive inverse is always:', 'किसी परिमेय संख्या और उसके योज्य प्रतिलोम का योग सदैव होता है:', ['1', '-1', '0', '2'], ['1', '-1', '0', '2'], 2, 'a/b + (-a/b) = 0.', 'a/b + (-a/b) = 0।'],
  ['Medium', 'If x = -3/7, what is -(-x)?', 'यदि x = -3/7 हो, तो -(-x) का मान क्या है?', ['3/7', '-3/7', '7/3', '-7/3'], ['3/7', '-3/7', '7/3', '-7/3'], 1, '-(-x) = x = -3/7.', '-(-x) = x = -3/7 होता है।'],
  ['Hard', 'Which rational number lies halfway between 1/3 and 1/2?', '1/3 और 1/2 के ठीक बीच की परिमेय संख्या कौन-सी है?', ['5/12', '2/5', '7/12', '1/4'], ['5/12', '2/5', '7/12', '1/4'], 0, 'Mean = (1/3 + 1/2) ÷ 2 = (5/6) ÷ 2 = 5/12.', 'माध्य = (1/3 + 1/2)/2 = 5/12।'],
];

const fracPairs: Array<[number, number, number, number]> = [
  [1, 3, 1, 4], [2, 5, 1, 5], [3, 4, 1, 8], [-2, 3, 5, 6], [3, 7, 2, 7],
  [5, 6, 1, 3], [4, 9, 2, 9], [1, 2, 3, 5], [-3, 5, 4, 5], [7, 8, -3, 8],
  [2, 3, 3, 4], [5, 12, 1, 4], [3, 10, 2, 5], [-1, 4, 3, 4], [5, 9, 1, 3],
  [7, 10, 1, 5], [1, 6, 5, 6], [4, 7, -2, 7], [3, 5, 2, 15], [1, 2, 1, 6],
];
fracPairs.forEach(([n1, d1, n2, d2], i) => {
  const sumN = n1 * d2 + n2 * d1;
  const sumD = d1 * d2;
  const ans = fmtFrac(sumN, sumD);
  const tIdx = (i % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(ans, fmtFrac(sumN + 1, sumD), fmtFrac(n1 + n2, d1 + d2), fmtFrac(-sumN, sumD), tIdx);
  mathCh1Mcqs.push([
    i % 3 === 0 ? 'Easy' : i % 3 === 1 ? 'Medium' : 'Hard',
    `Evaluate in lowest form: (${n1}/${d1}) + (${n2}/${d2})`,
    `सरलतम रूप में मान ज्ञात करें: (${n1}/${d1}) + (${n2}/${d2})`,
    opts,
    opts,
    tIdx,
    `Using common denominator ${sumD}: (${n1 * d2} + ${n2 * d1})/${sumD} = ${ans}.`,
    `समान हर ${sumD} लेने पर: (${n1 * d2} + ${n2 * d1})/${sumD} = ${ans}।`,
  ]);
});

// Ch 2: Linear Equations in One Variable (1 base MCQ + 30 = 31 MCQs)
const mathCh2Mcqs: McqTuple[] = [
  ['Easy', 'What is the highest power of the variable in a linear equation?', 'रैखिक समीकरण में चर की अधिकतम घात कितनी होती है?', ['0', '1', '2', '3'], ['0', '1', '2', '3'], 1, 'A linear equation has degree 1.', 'रैखिक समीकरण की घात 1 होती है।'],
  ['Easy', 'When +7 is transposed from LHS to RHS, it becomes:', '+7 को बाएँ पक्ष से दाएँ पक्ष में ले जाने पर वह क्या बन जाता है?', ['+7', '×7', '-7', '÷7'], ['+7', '×7', '-7', '÷7'], 2, 'Addition changes to subtraction upon transposition.', 'पक्षांतरण में + चिह्न - में बदल जाता है।'],
  ['Medium', 'The sum of three consecutive integers is 51. What is the smallest integer?', 'तीन क्रमागत पूर्णांकों का योग 51 है। सबसे छोटा पूर्णांक क्या है?', ['15', '16', '17', '18'], ['15', '16', '17', '18'], 1, 'x + (x+1) + (x+2) = 51 ⇒ 3x + 3 = 51 ⇒ 3x = 48 ⇒ x = 16.', '3x + 3 = 51 ⇒ x = 16।'],
  ['Medium', 'Two numbers are in the ratio 5:3 and differ by 18. What is the larger number?', 'दो संख्याओं का अनुपात 5:3 है और अंतर 18 है। बड़ी संख्या क्या है?', ['27', '36', '45', '54'], ['27', '36', '45', '54'], 2, '5x - 3x = 18 ⇒ 2x = 18 ⇒ x = 9 ⇒ Larger = 5×9 = 45.', '5x - 3x = 18 ⇒ x = 9 ⇒ बड़ी संख्या = 45।'],
  ['Medium', 'If 2x/3 = 18, then x equals:', 'यदि 2x/3 = 18, तो x का मान है:', ['12', '27', '36', '9'], ['12', '27', '36', '9'], 1, 'x = (18 × 3) / 2 = 27.', 'x = (18 × 3) / 2 = 27।'],
  ['Hard', 'Sum of digits of a 2-digit number is 9. Reversing digits increases it by 27. Find the number.', 'दो अंकों की संख्या के अंकों का योग 9 है। अंक पलटने पर संख्या 27 बढ़ जाती है। संख्या ज्ञात करें:', ['36', '63', '45', '27'], ['36', '63', '45', '27'], 0, '36 reversed is 63, and 63 - 36 = 27 while 3 + 6 = 9.', '36 को पलटने पर 63 बनता है और 63 - 36 = 27।'],
  ['Medium', 'Perimeter of a rectangle is 52 cm and width is 11 cm. Find its length.', 'आयत का परिमाप 52 सेमी और चौड़ाई 11 सेमी है। लंबाई ज्ञात करें:', ['13 cm', '15 cm', '16 cm', '14 cm'], ['13 सेमी', '15 सेमी', '16 सेमी', '14 सेमी'], 1, '2(l + 11) = 52 ⇒ l + 11 = 26 ⇒ l = 15 cm.', '2(l + 11) = 52 ⇒ l = 15 सेमी।'],
  ['Hard', 'A mother is 3 times as old as her daughter. After 6 years she will be 48. Daughter’s present age?', 'माँ की आयु पुत्री से 3 गुनी है। 6 वर्ष बाद माँ 48 वर्ष की होंगी। पुत्री की वर्तमान आयु क्या है?', ['12 years', '14 years', '16 years', '18 years'], ['12 वर्ष', '14 वर्ष', '16 वर्ष', '18 वर्ष'], 1, '3x + 6 = 48 ⇒ 3x = 42 ⇒ x = 14 years.', '3x + 6 = 48 ⇒ x = 14 वर्ष।'],
];

for (let k = 1; k <= 22; k++) {
  const xAns = k + 2;
  const a = (k % 5) + 2;
  const c = 1;
  const b = k;
  const d = (a - c) * xAns + b;
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${xAns}`, `${xAns + 2}`, `${xAns - 1}`, `${xAns + 4}`, tIdx);
  mathCh2Mcqs.push([
    k % 3 === 0 ? 'Hard' : k % 2 === 0 ? 'Medium' : 'Easy',
    `Solve for x: ${a}x + ${b} = ${c === 1 ? 'x' : `${c}x`} + ${d}`,
    `x के लिए हल करें: ${a}x + ${b} = ${c === 1 ? 'x' : `${c}x`} + ${d}`,
    opts,
    opts,
    tIdx,
    `Transposing terms: (${a} - ${c})x = ${d} - ${b} ⇒ ${a - c}x = ${d - b} ⇒ x = ${xAns}.`,
    `पक्षांतरण से: ${a - c}x = ${d - b} ⇒ x = ${xAns}।`,
  ]);
}

// Ch 3: Understanding Quadrilaterals
const mathCh3Mcqs: McqTuple[] = [
  ['Easy', 'What is the sum of interior angles of any quadrilateral?', 'किसी चतुर्भुज के सभी अंतः कोणों का योग कितना होता है?', ['180°', '270°', '360°', '540°'], ['180°', '270°', '360°', '540°'], 2, '(n - 2)×180° = (4 - 2)×180° = 360°.', '(4 - 2)×180° = 360°।'],
  ['Easy', 'Sum of all exterior angles of any convex polygon is always:', 'किसी भी उत्तल बहुभुज के बाह्य कोणों का योग सदैव होता है:', ['180°', '360°', '540°', '720°'], ['180°', '360°', '540°', '720°'], 1, 'The sum of exterior angles of any polygon is always 360°.', 'किसी भी बहुभुज के बाह्य कोणों का योग सदैव 360° होता है।'],
  ['Medium', 'A regular polygon has each exterior angle equal to 40°. How many sides does it have?', 'एक समबहुभुज का प्रत्येक बाह्य कोण 40° है। इसकी भुजाओं की संख्या क्या है?', ['7', '8', '9', '10'], ['7', '8', '9', '10'], 2, 'n = 360° / 40° = 9 sides (Nonagon).', 'n = 360° / 40° = 9 भुजाएँ।'],
  ['Medium', 'Which quadrilateral has diagonals that bisect each other at 90° and are unequal?', 'किस चतुर्भुज के विकर्ण परस्पर लंबवत (90°) समद्विभाजित करते हैं पर असमान होते हैं?', ['Rectangle', 'Rhombus', 'Trapezium', 'Parallelogram'], ['आयत', 'समचतुर्भुज', 'समलंब', 'समांतर चतुर्भुज'], 1, 'Diagonals of a rhombus bisect perpendicularly (90°).', 'समचतुर्भुज के विकर्ण 90° पर समद्विभाजित करते हैं।'],
  ['Easy', 'Adjacent angles of a parallelogram are:', 'समांतर चतुर्भुज के आसन्न कोण होते हैं:', ['Complementary', 'Supplementary (180°)', 'Equal always', '90° always'], ['पूरक', 'संपूरक (180°)', 'सदैव बराबर', 'सदैव 90°'], 1, 'Adjacent angles in a parallelogram sum to 180°.', 'समांतर चतुर्भुज के आसन्न कोणों का योग 180° होता है।'],
  ['Medium', 'How many diagonals does a regular hexagon have?', 'एक समषड्भुज में कितने विकर्ण होते हैं?', ['6', '9', '12', '8'], ['6', '9', '12', '8'], 1, 'n(n-3)/2 = 6(3)/2 = 9 diagonals.', 'n(n-3)/2 = 6×3/2 = 9 विकर्ण।'],
  ['Easy', 'Opposite angles of a parallelogram are:', 'समांतर चतुर्भुज के सम्मुख कोण होते हैं:', ['Unequal', 'Equal', '90°', '60°'], ['असमान', 'बराबर', '90°', '60°'], 1, 'Opposite angles of a parallelogram are always equal.', 'समांतर चतुर्भुज के सम्मुख कोण बराबर होते हैं।'],
  ['Medium', 'A quadrilateral with exactly one pair of parallel sides is a:', 'जिस चतुर्भुज की केवल एक जोड़ी भुजाएँ समांतर हों, वह कहलाता है:', ['Kite', 'Trapezium', 'Rhombus', 'Square'], ['पतंग', 'समलंब (Trapezium)', 'समचतुर्भुज', 'वर्ग'], 1, 'By definition, a trapezium has one pair of parallel opposite sides.', 'समलंब में सम्मुख भुजाओं का केवल एक युग्म समांतर होता है।'],
];

const polySides = [5, 6, 7, 8, 9, 10, 12];
polySides.forEach((n, idx) => {
  const sum = (n - 2) * 180;
  const tIdx = (idx % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${sum}°`, `${sum - 180}°`, `${sum + 180}°`, `${n * 180}°`, tIdx);
  mathCh3Mcqs.push([
    'Medium',
    `Find the sum of all interior angles of a polygon with ${n} sides.`,
    `${n} भुजाओं वाले बहुभुज के सभी अंतः कोणों का योग ज्ञात करें।`,
    opts,
    opts,
    tIdx,
    `Formula: (n - 2) × 180° = (${n} - 2) × 180° = ${sum}°.`,
    `सूत्र: (n - 2) × 180° = (${n} - 2) × 180° = ${sum}°।`,
  ]);
});

const extAngles = [20, 24, 30, 36, 45, 60, 72, 90, 120, 18, 15, 12, 10, 8, 5];
extAngles.forEach((ang, idx) => {
  const sides = 360 / ang;
  const tIdx = ((idx + 1) % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${sides}`, `${sides + 2}`, `${Math.max(3, sides - 2)}`, `${sides * 2}`, tIdx);
  mathCh3Mcqs.push([
    ang < 20 ? 'Hard' : 'Easy',
    `Each exterior angle of a regular polygon is ${ang}°. Find its number of sides.`,
    `एक समबहुभुज का प्रत्येक बाह्य कोण ${ang}° है। भुजाओं की संख्या बताइए।`,
    opts,
    opts,
    tIdx,
    `Number of sides = 360° / ${ang}° = ${sides}.`,
    `भुजाओं की संख्या = 360° / ${ang}° = ${sides}।`,
  ]);
});

// Ch 4: Data Handling
const mathCh4Mcqs: McqTuple[] = [
  ['Easy', 'When a fair six-sided die is thrown, what is the probability of getting an even number?', 'एक निष्पक्ष पासे को फेंकने पर सम संख्या आने की प्रायिकता क्या है?', ['1/6', '1/3', '1/2', '2/3'], ['1/6', '1/3', '1/2', '2/3'], 2, 'Even numbers are {2, 4, 6} out of 6 outcomes ⇒ 3/6 = 1/2.', 'सम संख्याएँ 3 हैं (2,4,6), अतः प्रायिकता = 3/6 = 1/2।'],
  ['Easy', 'What is the total central angle of a pie chart (circle graph)?', 'पाई चार्ट (वृत्त आलेख) का कुल केंद्रीय कोण कितना होता है?', ['90°', '180°', '270°', '360°'], ['90°', '180°', '270°', '360°'], 3, 'A full circle measures 360°.', 'पूर्ण वृत्त का कोण 360° होता है।'],
  ['Easy', 'Which graph displays grouped continuous data with adjacent bars of no gaps?', 'सतत वर्गीकृत आँकड़ों को बिना अंतराल के किस आलेख द्वारा दर्शाते हैं?', ['Bar graph', 'Histogram', 'Pie chart', 'Line graph'], ['दंड आलेख', 'आयतचित्र (Histogram)', 'पाई चार्ट', 'रेखा आलेख'], 1, 'Histograms use continuous class intervals without gaps between bars.', 'आयतचित्र में दंडों के बीच कोई अंतराल नहीं होता।'],
  ['Medium', 'In the class interval 20–30, the lower class limit is:', 'वर्ग अंतराल 20–30 में निम्न वर्ग सीमा क्या है?', ['10', '20', '25', '30'], ['10', '20', '25', '30'], 1, '20 is the lower limit and 30 is the upper limit.', '20 निम्न वर्ग सीमा है।'],
  ['Medium', 'The class width (size) of the interval 45–60 is:', 'वर्ग अंतराल 45–60 की वर्ग माप (चौड़ाई) क्या है?', ['10', '15', '20', '5'], ['10', '15', '20', '5'], 1, 'Class size = Upper limit - Lower limit = 60 - 45 = 15.', 'वर्ग माप = 60 - 45 = 15।'],
  ['Medium', 'Probability of an impossible event is always:', 'किसी असंभव घटना की प्रायिकता सदैव होती है:', ['1', '0.5', '0', '-1'], ['1', '0.5', '0', '-1'], 2, 'An impossible event has 0 favourable outcomes, so P = 0.', 'असंभव घटना की प्रायिकता 0 होती है।'],
  ['Easy', 'Probability of a sure (certain) event is:', 'निश्चित घटना की प्रायिकता होती है:', ['0', '1/2', '1', '100'], ['0', '1/2', '1', '100'], 2, 'A certain event always occurs, so P = 1.', 'निश्चित घटना की प्रायिकता 1 होती है।'],
  ['Hard', 'A bag has 4 red, 5 blue, and 3 green balls. Probability of drawing a blue ball?', 'एक थैले में 4 लाल, 5 नीली और 3 हरी गेंदें हैं। नीली गेंद निकलने की प्रायिकता?', ['5/12', '1/3', '1/4', '7/12'], ['5/12', '1/3', '1/4', '7/12'], 0, 'Total = 4 + 5 + 3 = 12; P(Blue) = 5/12.', 'कुल = 12; P(नीली) = 5/12।'],
  ['Medium', 'When two coins are tossed simultaneously, total possible outcomes are:', 'दो सिक्कों को एक साथ उछालने पर कुल संभावित परिणाम कितने होते हैं?', ['2', '3', '4', '6'], ['2', '3', '4', '6'], 2, 'Outcomes: HH, HT, TH, TT (4 outcomes).', 'परिणाम: HH, HT, TH, TT (कुल 4)।'],
  ['Medium', 'If a die is thrown once, probability of getting a prime number is:', 'एक पासे को फेंकने पर अभाज्य संख्या आने की प्रायिकता है:', ['1/6', '1/3', '1/2', '2/3'], ['1/6', '1/3', '1/2', '2/3'], 2, 'Primes on a die are {2, 3, 5} ⇒ 3/6 = 1/2.', 'पासे पर अभाज्य संख्याएँ 2, 3, 5 हैं ⇒ 3/6 = 1/2।'],
];

const pieFractions: Array<[number, number]> = [
  [1, 4], [1, 3], [1, 2], [1, 5], [1, 6], [1, 8], [1, 10], [1, 12], [2, 5], [3, 10],
  [3, 8], [5, 12], [2, 9], [5, 18], [7, 36], [1, 9], [1, 15], [1, 18], [1, 20], [3, 4],
];
pieFractions.forEach(([num, den], i) => {
  const angle = Math.round((num / den) * 360);
  const tIdx = (i % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${angle}°`, `${angle + 15}°`, `${Math.max(10, angle - 20)}°`, `${angle + 30}°`, tIdx);
  mathCh4Mcqs.push([
    i % 2 === 0 ? 'Easy' : 'Medium',
    `In a pie chart, a sector represents ${num}/${den} of the total data. Find its central angle.`,
    `एक पाई चार्ट में कोई त्रिज्यखंड कुल आँकड़ों का ${num}/${den} भाग दर्शाता है। इसका केंद्रीय कोण ज्ञात करें।`,
    opts,
    opts,
    tIdx,
    `Central angle = (${num}/${den}) × 360° = ${angle}°.`,
    `केंद्रीय कोण = (${num}/${den}) × 360° = ${angle}°।`,
  ]);
});

// Ch 5: Squares and Square Roots
const mathCh5Mcqs: McqTuple[] = [
  ['Easy', 'A perfect square number can NEVER end with which digit?', 'कोई भी पूर्ण वर्ग संख्या किस अंक पर समाप्त नहीं हो सकती?', ['1', '4', '5', '7'], ['1', '4', '5', '7'], 3, 'Perfect squares never end in 2, 3, 7, or 8.', 'पूर्ण वर्ग संख्या के इकाई अंक में कभी 2, 3, 7 या 8 नहीं आता।'],
  ['Easy', 'What is the sum of the first n odd natural numbers?', 'प्रथम n विषम प्राकृत संख्याओं का योग क्या होता है?', ['n', '2n', 'n²', 'n(n+1)'], ['n', '2n', 'n²', 'n(n+1)'], 2, '1 + 3 + 5 + ... (n terms) = n².', 'प्रथम n विषम संख्याओं का योग n² होता है।'],
  ['Medium', 'How many natural numbers lie strictly between 9² and 10²?', '9² और 10² के बीच कुल कितनी प्राकृत संख्याएँ हैं?', ['16', '18', '19', '20'], ['16', '18', '19', '20'], 1, 'Between n² and (n+1)², there are 2n numbers = 2 × 9 = 18.', 'n² और (n+1)² के बीच 2n = 2 × 9 = 18 संख्याएँ हैं।'],
  ['Medium', 'Which of the following is a Pythagorean triplet?', 'निम्न में से कौन-सा पाइथागोरस त्रिक है?', ['(2, 3, 4)', '(6, 8, 10)', '(4, 5, 6)', '(5, 10, 12)'], ['(2, 3, 4)', '(6, 8, 10)', '(4, 5, 6)', '(5, 10, 12)'], 1, '6² + 8² = 36 + 64 = 100 = 10².', '6² + 8² = 10² (पाइथागोरस त्रिक)।'],
  ['Easy', 'If a number ends in 9, its square ends in:', 'यदि किसी संख्या का इकाई अंक 9 है, तो उसके वर्ग का इकाई अंक होगा:', ['9', '1', '3', '7'], ['9', '1', '3', '7'], 1, '9 × 9 = 81, which ends in 1.', '9 × 9 = 81, अतः इकाई अंक 1 होगा।'],
  ['Hard', 'Find the smallest square number divisible by 4, 9, and 10.', '4, 9 और 10 से विभाज्य सबसे छोटी पूर्ण वर्ग संख्या है:', ['180', '360', '900', '1600'], ['180', '360', '900', '1600'], 2, 'LCM(4,9,10) = 180 = 2² × 3² × 5. Multiply by 5 ⇒ 900.', 'ल.स. 180 को 5 से गुणा करने पर पूर्ण वर्ग 900 मिलता है।'],
  ['Medium', 'How many digits are in the square root of 27225?', '27225 के वर्गमूल में कितने अंक होंगे?', ['2', '3', '4', '5'], ['2', '3', '4', '5'], 1, '5 digits ⇒ (5+1)/2 = 3 digits in its square root.', '5 अंक की संख्या के वर्गमूल में 3 अंक होते हैं।'],
];

const sqNums = [11, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 35, 36, 40, 45];
sqNums.forEach((n, i) => {
  const sq = n * n;
  const tIdx = (i % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${n}`, `${n + 2}`, `${n - 1}`, `${n + 4}`, tIdx);
  mathCh5Mcqs.push([
    i % 2 === 0 ? 'Easy' : 'Medium',
    `Find the square root of ${sq} (√${sq}).`,
    `${sq} का वर्गमूल (√${sq}) ज्ञात करें।`,
    opts,
    opts,
    tIdx,
    `${n} × ${n} = ${sq}, so √${sq} = ${n}.`,
    `${n} × ${n} = ${sq}, अतः √${sq} = ${n}।`,
  ]);
});

// Ch 6: Cubes and Cube Roots
const mathCh6Mcqs: McqTuple[] = [
  ['Easy', 'Which is the smallest Hardy–Ramanujan number (sum of two cubes in two ways)?', 'सबसे छोटी हार्डी-रामानुजन संख्या कौन-सी है?', ['1250', '1729', '1331', '1000'], ['1250', '1729', '1331', '1000'], 1, '1729 = 12³ + 1³ = 10³ + 9³.', '1729 = 12³ + 1³ = 10³ + 9³।'],
  ['Easy', 'The cube of an even natural number is always:', 'किसी सम प्राकृत संख्या का घन सदैव होता है:', ['Odd', 'Even', 'Prime', 'Zero'], ['विषम', 'सम', 'अभाज्य', 'शून्य'], 1, 'Cube of an even number is always even.', 'सम संख्या का घन सदैव सम होता है।'],
  ['Medium', 'What is the unit digit of the cube of 27?', '27 के घन का इकाई अंक क्या होगा?', ['9', '7', '3', '1'], ['9', '7', '3', '1'], 2, '7³ = 343, so the unit digit is 3.', '7³ = 343, अतः इकाई अंक 3 होगा।'],
  ['Medium', 'If the volume of a cube is 343 cm³, find its side length.', 'एक घन का आयतन 343 सेमी³ है। इसकी भुजा की लंबाई क्या है?', ['6 cm', '7 cm', '8 cm', '9 cm'], ['6 सेमी', '7 सेमी', '8 सेमी', '9 सेमी'], 1, 'Side = ∛343 = 7 cm.', 'भुजा = ∛343 = 7 सेमी।'],
  ['Medium', 'By what smallest number should 108 be multiplied to get a perfect cube?', '108 को किस सबसे छोटी संख्या से गुणा करें कि वह पूर्ण घन बन जाए?', ['2', '3', '4', '6'], ['2', '3', '4', '6'], 0, '108 = 2² × 3³. Multiply by 2 to get 2³ × 3³ = 216.', '108 = 2² × 3³, अतः 2 से गुणा करने पर 216 (पूर्ण घन) बनता है।'],
  ['Medium', 'By what smallest number should 128 be divided to get a perfect cube?', '128 को किस सबसे छोटी संख्या से भाग दें कि वह पूर्ण घन बन जाए?', ['2', '4', '8', '16'], ['2', '4', '8', '16'], 0, '128 = 2⁷; dividing by 2 gives 64 = 4³.', '128 ÷ 2 = 64 = 4³।'],
  ['Easy', 'Find the cube of (-5):', '(-5) का घन ज्ञात करें:', ['125', '-125', '-25', '25'], ['125', '-125', '-25', '25'], 1, '(-5) × (-5) × (-5) = -125.', '(-5)³ = -125।'],
  ['Hard', 'Sum of 7³ expressed as consecutive odd numbers starts with:', '7³ को क्रमागत विषम संख्याओं के योग के रूप में लिखने पर पहली संख्या होगी:', ['41', '43', '45', '49'], ['41', '43', '45', '49'], 1, 'First odd = n(n-1)+1 = 7(6)+1 = 43.', 'पहली विषम संख्या = n(n-1)+1 = 43।'],
];

const cubeBases = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 30];
cubeBases.forEach((n, i) => {
  const cb = n * n * n;
  const tIdx = ((i + 2) % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${n}`, `${n + 1}`, `${Math.max(1, n - 1)}`, `${n + 3}`, tIdx);
  mathCh6Mcqs.push([
    n > 15 ? 'Hard' : n > 9 ? 'Medium' : 'Easy',
    `Evaluate the cube root: ∛${cb}`,
    `घनमूल ज्ञात करें: ∛${cb}`,
    opts,
    opts,
    tIdx,
    `${n}³ = ${n} × ${n} × ${n} = ${cb}, hence ∛${cb} = ${n}.`,
    `${n}³ = ${cb}, अतः ∛${cb} = ${n}।`,
  ]);
});

// Ch 7: Comparing Quantities
const mathCh7Mcqs: McqTuple[] = [
  ['Easy', 'Find the ratio of ₹5 to 50 paise:', '₹5 का 50 पैसे से अनुपात ज्ञात करें:', ['1:10', '10:1', '5:1', '1:5'], ['1:10', '10:1', '5:1', '1:5'], 1, '₹5 = 500 paise. Ratio = 500 : 50 = 10 : 1.', '₹5 = 500 पैसे, अतः 500 : 50 = 10 : 1।'],
  ['Easy', 'Convert the ratio 3:4 into a percentage:', 'अनुपात 3:4 को प्रतिशत में बदलें:', ['34%', '60%', '75%', '80%'], ['34%', '60%', '75%', '80%'], 2, '(3/4) × 100% = 75%.', '(3/4) × 100% = 75%।'],
  ['Medium', 'A bicycle marked at ₹2,000 is sold at 15% discount. Find the selling price.', '₹2,000 अंकित मूल्य की साइकिल 15% छूट पर बेची गई। विक्रय मूल्य क्या है?', ['₹1,600', '₹1,700', '₹1,850', '₹1,750'], ['₹1,600', '₹1,700', '₹1,850', '₹1,750'], 1, 'Discount = 15% of 2000 = ₹300 ⇒ SP = 2000 - 300 = ₹1,700.', 'छूट = ₹300 ⇒ विक्रय मूल्य = ₹1,700।'],
  ['Medium', 'An item costing ₹500 is sold for ₹600. What is the profit percentage?', '₹500 में खरीदी वस्तु ₹600 में बेची गई। लाभ प्रतिशत कितना है?', ['10%', '15%', '20%', '25%'], ['10%', '15%', '20%', '25%'], 2, 'Profit% = (100/500) × 100 = 20%.', 'लाभ% = (100/500) × 100 = 20%।'],
  ['Medium', 'A jacket costs ₹1,000 before 18% GST. What is the final bill amount?', '₹1,000 की जैकेट पर 18% GST जोड़ने पर कुल बिल कितना होगा?', ['₹1,018', '₹1,180', '₹1,200', '₹1,080'], ['₹1,018', '₹1,180', '₹1,200', '₹1,080'], 1, 'Bill = 1000 + 18% of 1000 = ₹1,180.', 'कुल बिल = 1000 + 180 = ₹1,180।'],
  ['Hard', 'Find Compound Interest on ₹10,000 for 2 years at 10% p.a. compounded annually.', '₹10,000 पर 10% वार्षिक दर से 2 वर्ष का चक्रवृद्धि ब्याज ज्ञात करें।', ['₹2,000', '₹2,100', '₹2,200', '₹1,900'], ['₹2,000', '₹2,100', '₹2,200', '₹1,900'], 1, 'A = 10000(1.1)² = 12,100 ⇒ CI = 12100 - 10000 = ₹2,100.', 'मिश्रधन = ₹12,100 ⇒ चक्रवृद्धि ब्याज = ₹2,100।'],
  ['Medium', 'When interest is compounded half-yearly, how does the annual rate R change?', 'छमाही संयोजन में वार्षिक ब्याज दर R कैसे बदलती है?', ['Doubles', 'Becomes half (R/2)', 'Remains R', 'Quadruples'], ['दोगुनी', 'आधी (R/2)', 'समान', 'चार गुनी'], 1, 'Rate becomes R/2 per half-year and time periods become 2n.', 'छमाही में दर R/2 और समय 2n हो जाता है।'],
  ['Hard', 'If 20% of a number is 48, find the number.', 'यदि किसी संख्या का 20% मान 48 है, तो संख्या क्या है?', ['180', '200', '240', '260'], ['180', '200', '240', '260'], 2, '0.20 × x = 48 ⇒ x = 48 / 0.2 = 240.', 'x = 48 × 100 / 20 = 240।'],
];

const pctCases: Array<[number, number]> = [
  [10, 400], [15, 600], [20, 500], [25, 800], [12, 500], [30, 700], [5, 1200], [40, 250],
  [18, 500], [8, 1000], [35, 200], [45, 400], [60, 150], [75, 200], [50, 900],
  [15, 1000], [20, 1500], [25, 1200], [10, 2500], [12, 1000], [30, 900], [5, 800],
];
pctCases.forEach(([pct, base], i) => {
  const val = (pct * base) / 100;
  const tIdx = (i % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${val}`, `${val + 20}`, `${Math.max(5, val - 15)}`, `${val + 50}`, tIdx);
  mathCh7Mcqs.push([
    i % 3 === 0 ? 'Easy' : 'Medium',
    `Calculate ${pct}% of ${base}.`,
    `${base} का ${pct}% ज्ञात कीजिए।`,
    opts,
    opts,
    tIdx,
    `(${pct}/100) × ${base} = ${val}.`,
    `(${pct}/100) × ${base} = ${val}।`,
  ]);
});

export const MATH_BANK_PART1: ChapterEnrichmentPack[] = [
  {
    chapterId: 'math-ch1',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 & 2 · Fractions & Number Play',
    illustrationCaption: {
      en: 'Rational numbers placed symmetrically between negative and positive integers on a number line.',
      hi: 'संख्या रेखा पर ऋणात्मक और धनात्मक पूर्णांकों के बीच परिमेय संख्याओं का स्थान।',
    },
    realLifeApplications: {
      en: [
        'Cooking recipes and medicine dosages use rational fractions like 3/4 tsp or 1/2 cup.',
        'Financial budgets, profit/loss shares, and bank interest calculations rely on rational arithmetic.',
      ],
      hi: [
        'रसोई के माप (3/4 चम्मच, 1/2 कप) और दवाओं की खुराक परिमेय भिन्नों पर आधारित हैं।',
        'बैंकिंग लेनदेन, शेयर हिस्सेदारी और घरेलू बजट में परिमेय संख्याओं का उपयोग होता है।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'Why does zero have no multiplicative inverse (reciprocal)?', hi: 'शून्य का गुणनात्मक प्रतिलोम क्यों नहीं होता?' },
        answer: { en: 'There is no rational number which when multiplied by 0 gives 1, since 0 × anything = 0.', hi: 'ऐसी कोई संख्या नहीं है जिसे 0 से गुणा करने पर 1 आए, क्योंकि 0 से किसी भी संख्या का गुणनफल 0 होता है।' },
      },
      {
        question: { en: 'How do you find rational numbers between a/b and c/d?', hi: 'दो परिमेय संख्याओं के बीच अन्य परिमेय संख्याएँ कैसे निकालते हैं?' },
        answer: { en: 'Either make denominators equal using a large enough LCM or compute the mean (x + y)/2 repeatedly.', hi: 'हरों को बराबर करके अथवा माध्य विधि (x + y)/2 द्वारा।' },
      },
    ],
    mcqs: mathCh1Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch1', 'up-short-1', 'short', 'Easy', 'Write the additive inverse of -7/19 and 21/112.', '-7/19 और 21/112 का योज्य प्रतिलोम लिखिए।', '7/19 and -21/112', '7/19 और -21/112', 'Flip the sign so the sum with original equals 0.', 'चिह्न बदलने पर दोनों का योग 0 होता है।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch1', 'up-short-2', 'short', 'Medium', 'Find five rational numbers between -2/5 and 1/2.', '-2/5 और 1/2 के बीच पाँच परिमेय संख्याएँ ज्ञात करें।', '-3/10, -2/10, -1/10, 0, 1/10', '-3/10, -2/10, -1/10, 0, 1/10', 'Convert to denominator 10: -4/10 and 5/10.', 'हर 10 बनाने पर -4/10 और 5/10 के बीच की संख्याएँ।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch1', 'up-long-1', 'long', 'Medium', 'Verify a × (b + c) = a × b + a × c for a = -3/4, b = 2/3, c = -5/6.', 'a = -3/4, b = 2/3, c = -5/6 के लिए वितरण नियम सत्यापित करें।', 'LHS = (-3/4) × (-1/6) = 1/8; RHS = (-1/2) + (5/8) = 1/8. Verified.', 'बायाँ पक्ष = 1/8 और दायाँ पक्ष = 1/8, अतः सत्यापित।', 'Compute bracket sum first on LHS, then each product on RHS.', 'दोनों पक्षों को क्रमशः हल करें।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch1', 'up-long-2', 'long', 'Hard', 'A train travels 125/2 km in 5/4 hours at uniform speed. How far will it go in 11/2 hours?', 'एक रेलगाड़ी 5/4 घंटे में 125/2 किमी जाती है। वह 11/2 घंटे में कितनी दूरी तय करेगी?', 'Speed = (125/2)÷(5/4) = 50 km/h; Distance = 50 × (11/2) = 275 km.', 'चाल = 50 किमी/घंटा; दूरी = 275 किमी।', 'Find speed = Distance/Time, then multiply by new time.', 'चाल ज्ञात कर समय से गुणा करें।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch1', 'up-hots-1', 'hots', 'Hard', 'Is the product of a non-zero rational number and its additive inverse always negative? Justify.', 'क्या किसी शून्येतर परिमेय संख्या और उसके योज्य प्रतिलोम का गुणनफल सदैव ऋणात्मक होता है? कारण दें।', 'Yes. For any x ≠ 0, x × (-x) = -x², and since x² > 0, -x² is strictly negative.', 'हाँ, x × (-x) = -x² सदैव ऋणात्मक होगा क्योंकि x² > 0 है।', 'Sign of product of x and -x is negative regardless of whether x is positive or negative.', 'दोनों के चिह्न विपरीत होने से गुणनफल ऋणात्मक आता है।', 3),
    ],
  },
  {
    chapterId: 'math-ch2',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 2 · Ch 13 Algebra Play',
    illustrationCaption: {
      en: 'Balanced scale analogy representing equality of LHS and RHS in a linear equation.',
      hi: 'रैखिक समीकरण में बाएँ और दाएँ पक्ष के संतुलन को दर्शाती तुला।',
    },
    realLifeApplications: {
      en: [
        'Calculating unknown travel time or speed from distance equations.',
        'Splitting monthly bills, age puzzles, and shopping budgets with unknown unit prices.',
      ],
      hi: [
        'दूरी व चाल से अज्ञात समय निकालने में।',
        'आयु संबंधी गणना, बजट विभाजन और वस्तु का एकक मूल्य ज्ञात करने में।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What is meant by "solution" (root) of a linear equation?', hi: 'रैखिक समीकरण के हल (मूल) का क्या अर्थ है?' },
        answer: { en: 'The value of the variable that makes LHS equal to RHS.', hi: 'चर का वह मान जो समीकरण के दोनों पक्षों को बराबर कर दे।' },
      },
      {
        question: { en: 'Why is transposition preferred over trial-and-error?', hi: 'पक्षांतरण विधि को अनुमान विधि से बेहतर क्यों माना जाता है?' },
        answer: { en: 'It is systematic and guarantees the exact solution even for fractions and negative decimals.', hi: 'यह क्रमबद्ध विधि भिन्न और दशमलव में भी सटीक हल देती है।' },
      },
    ],
    mcqs: mathCh2Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch2', 'up-short-1', 'short', 'Easy', 'Solve: 3(t - 3) = 5(2t + 1).', 'हल करें: 3(t - 3) = 5(2t + 1)।', 't = -2', 't = -2', '3t - 9 = 10t + 5 ⇒ -7t = 14 ⇒ t = -2.', '3t - 9 = 10t + 5 ⇒ -7t = 14 ⇒ t = -2।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch2', 'up-short-2', 'short', 'Medium', 'Solve: (x - 5)/3 = (x - 3)/5.', 'हल करें: (x - 5)/3 = (x - 3)/5।', 'x = 8', 'x = 8', '5(x - 5) = 3(x - 3) ⇒ 5x - 25 = 3x - 9 ⇒ 2x = 16 ⇒ x = 8.', 'वज्र गुणन से 2x = 16 ⇒ x = 8।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch2', 'up-long-1', 'long', 'Medium', 'Fifteen years from now Ravi’s age will be four times his present age. Find his present age.', 'पंद्रह वर्ष बाद रवि की आयु उसकी वर्तमान आयु की चार गुनी हो जाएगी। वर्तमान आयु ज्ञात करें।', '5 years', '5 वर्ष', 'Let present age = x. x + 15 = 4x ⇒ 3x = 15 ⇒ x = 5.', 'x + 15 = 4x ⇒ 3x = 15 ⇒ x = 5 वर्ष।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch2', 'up-long-2', 'long', 'Hard', 'Sum of three consecutive multiples of 8 is 888. Find the three multiples.', '8 के तीन क्रमागत गुणजों का योग 888 है। गुणज ज्ञात कीजिए।', '288, 296, 304', '288, 296, 304', '8x + 8(x+1) + 8(x+2) = 888 ⇒ 24x + 24 = 888 ⇒ x = 36 ⇒ 288, 296, 304.', '8x + 8x+8 + 8x+16 = 888 ⇒ x = 36।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch2', 'up-hots-1', 'hots', 'Hard', 'When does an equation of the form ax + b = cx + d have NO solution?', 'ax + b = cx + d रूप के समीकरण का कोई हल कब नहीं होता?', 'When a = c and b ≠ d (e.g., 2x + 3 = 2x + 7 simplifies to 3 = 7, which is impossible).', 'जब a = c और b ≠ d हो (जैसे 2x + 3 = 2x + 7)।', 'Variables cancel out leaving a false numerical statement.', 'चर कट जाते हैं और असत्य कथन बचता है।', 3),
    ],
  },
  {
    chapterId: 'math-ch3',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 · Ch 4 Quadrilaterals',
    illustrationCaption: {
      en: 'Comparison of parallelogram, rhombus with perpendicular diagonals, and trapezium.',
      hi: 'समांतर चतुर्भुज, लंबवत विकर्ण वाला समचतुर्भुज और समलंब की आकृति।',
    },
    realLifeApplications: {
      en: [
        'Designing tiled floors (tessellations), bridge trusses, and kite frames.',
        'Architecture and civil engineering roof structures using stable quadrilateral angles.',
      ],
      hi: [
        'फर्श की टाइल बिछाने (टेसेलेशन), पुलों और पतंग के निर्माण में।',
        'भवन निर्माण और छत की संरचना में कोणों के संतुलन हेतु।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'Why is every square a rectangle and a rhombus, but not vice versa?', hi: 'प्रत्येक वर्ग आयत व समचतुर्भुज क्यों होता है, पर उल्टा सत्य क्यों नहीं?' },
        answer: { en: 'A square satisfies all properties of a rectangle (all 90° angles) and a rhombus (all 4 equal sides), whereas rectangles need not have equal sides and rhombuses need not have 90° angles.', hi: 'वर्ग में आयत (90° कोण) और समचतुर्भुज (समान भुजाएँ) दोनों के गुण होते हैं।' },
      },
    ],
    mcqs: mathCh3Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch3', 'up-short-1', 'short', 'Easy', 'Three angles of a quadrilateral are 75°, 95°, and 80°. Find the fourth angle.', 'चतुर्भुज के तीन कोण 75°, 95° और 80° हैं। चौथा कोण ज्ञात करें।', '110°', '110°', '360° - (75 + 95 + 80)° = 110°.', '360° - 250° = 110°।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch3', 'up-short-2', 'short', 'Medium', 'Two adjacent angles of a parallelogram are in ratio 2:3. Find all four angles.', 'समांतर चतुर्भुज के दो आसन्न कोण 2:3 अनुपात में हैं। सभी कोण ज्ञात करें।', '72°, 108°, 72°, 108°', '72°, 108°, 72°, 108°', '2x + 3x = 180° ⇒ x = 36° ⇒ 72° and 108°.', '5x = 180° ⇒ x = 36° ⇒ 72° व 108°।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch3', 'up-long-1', 'long', 'Medium', 'Is it possible to have a regular polygon with each exterior angle 22°? Explain.', 'क्या ऐसा समबहुभुज संभव है जिसका प्रत्येक बाह्य कोण 22° हो? स्पष्ट करें।', 'No, because 360 / 22 is not a whole number (16.36...).', 'नहीं, क्योंकि 360, 22 से पूर्णतः विभाजित नहीं होता।', 'Number of sides n = 360/exterior angle must be an integer >= 3.', 'भुजाओं की संख्या पूर्णांक होनी चाहिए।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch3', 'up-hots-1', 'hots', 'Hard', 'What is the maximum number of obtuse angles a convex quadrilateral can have?', 'एक उत्तल चतुर्भुज में अधिकतम कितने अधिक कोण (obtuse angles) हो सकते हैं?', '3 (e.g., 100°, 100°, 100°, 60° sums to 360°; four obtuse angles would exceed 360°).', '3 अधिक कोण (चार अधिक कोणों का योग 360° से अधिक हो जाएगा)।', 'Four angles > 90° cannot sum to 360°.', 'चार >90° कोणों का योग 360° से बड़ा होगा।', 3),
    ],
  },
  {
    chapterId: 'math-ch4',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash · Data & Chance Foundations',
    illustrationCaption: {
      en: 'Grouped frequency histograms and circular pie-chart sectors totaling 360°.',
      hi: 'वर्गीकृत आवृत्ति आयतचित्र और 360° के पाई चार्ट त्रिज्यखंड।',
    },
    realLifeApplications: {
      en: [
        'Cricket run-rate graphs, election vote-share pie charts, and weather rainfall probabilities.',
        'School marks distributions grouped into class intervals for report cards.',
      ],
      hi: [
        'क्रिकेट रन-रेट ग्राफ, चुनाव परिणाम के पाई चार्ट और मौसम पूर्वानुमान प्रायिकता।',
        'विद्यालय परीक्षा परिणामों का वर्ग अंतराल द्वारा विश्लेषण।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'How is a Histogram different from a Bar Graph?', hi: 'आयतचित्र और दंड आलेख में क्या अंतर है?' },
        answer: { en: 'A Bar Graph shows discrete categories with gaps, whereas a Histogram displays continuous class intervals without gaps.', hi: 'दंड आलेख में अंतराल होता है, जबकि आयतचित्र सतत वर्गों के लिए बिना अंतराल के बनता है।' },
      },
    ],
    mcqs: mathCh4Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch4', 'up-short-1', 'short', 'Easy', 'In a class of 36 students, 9 chose Science Club. What is its pie chart central angle?', '36 छात्रों में से 9 ने विज्ञान क्लब चुना। पाई चार्ट में इसका केंद्रीय कोण कितना होगा?', '90°', '90°', '(9/36) × 360° = 90°.', '(9/36) × 360° = 90°।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch4', 'up-short-2', 'short', 'Medium', 'Slips numbered 1 to 10 are kept in a box. Find probability of getting a multiple of 3.', '1 से 10 तक संख्या लिखी पर्चियों में से 3 का गुणज निकलने की प्रायिकता ज्ञात करें।', '3/10', '3/10', 'Multiples of 3 are {3, 6, 9} ⇒ 3/10.', '3 के गुणज {3, 6, 9} ⇒ 3/10।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch4', 'up-long-1', 'long', 'Medium', 'A survey of 720 students gave choices: Math 300, Science 240, English 180. Find all three central angles.', '720 छात्रों में गणित 300, विज्ञान 240, अंग्रेजी 180 हैं। तीनों के केंद्रीय कोण ज्ञात करें।', 'Math: 150°, Science: 120°, English: 90° (Total = 360°).', 'गणित: 150°, विज्ञान: 120°, अंग्रेजी: 90°।', 'Multiply each fraction by 360°.', 'प्रत्येक भाग को 360° से गुणा करें।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch4', 'up-hots-1', 'hots', 'Hard', 'Can the probability of an event ever be 1.2 or -0.3? Explain.', 'क्या किसी घटना की प्रायिकता 1.2 या -0.3 हो सकती है? कारण बताएँ।', 'No, probability always lies between 0 and 1 inclusive (0 ≤ P(E) ≤ 1).', 'नहीं, प्रायिकता सदैव 0 और 1 के बीच होती है।', 'Favourable outcomes cannot be negative or exceed total outcomes.', 'अनुकूल परिणाम न तो ऋण हो सकते हैं न कुल से अधिक।', 3),
    ],
  },
  {
    chapterId: 'math-ch5',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 · Ch 1 A Square and A Cube',
    illustrationCaption: {
      en: 'Geometric grid showing n² unit squares and prime factor pairing.',
      hi: 'n² वर्ग इकाई और अभाज्य गुणनखंड युग्म दर्शाती आकृति।',
    },
    realLifeApplications: {
      en: [
        'Finding side length of square garden plots or rooms given total tile area.',
        'Using Pythagoras theorem (a² + b² = c²) in carpentry, ladders, and navigation.',
      ],
      hi: [
        'क्षेत्रफल से वर्गाकार खेत या कमरे की भुजा ज्ञात करना।',
        'बढ़ईगीरी और निर्माण में पाइथागोरस प्रमेय (a² + b² = c²) का उपयोग।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What is the rule for finding a Pythagorean triplet for any natural number m > 1?', hi: 'किसी प्राकृत संख्या m > 1 के लिए पाइथागोरस त्रिक कैसे बनाते हैं?' },
        answer: { en: 'The triplet is (2m, m² - 1, m² + 1).', hi: 'त्रिक का रूप (2m, m² - 1, m² + 1) होता है।' },
      },
    ],
    mcqs: mathCh5Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch5', 'up-short-1', 'short', 'Easy', 'Find the Pythagorean triplet whose smallest member is 8.', 'वह पाइथागोरस त्रिक ज्ञात करें जिसकी सबसे छोटी संख्या 8 हो।', '8, 15, 17', '8, 15, 17', '2m = 8 ⇒ m = 4; m² - 1 = 15, m² + 1 = 17.', '2m = 8 ⇒ m = 4 ⇒ (8, 15, 17)।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch5', 'up-short-2', 'short', 'Medium', 'Find the smallest number by which 180 must be multiplied to get a perfect square.', '180 को किस छोटी से छोटी संख्या से गुणा करें कि पूर्ण वर्ग बने?', '5 (square = 900, root = 30)', '5 (पूर्ण वर्ग = 900, वर्गमूल = 30)', '180 = 2² × 3² × 5; multiply by 5.', '180 के गुणनखंड में 5 अकेला है।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch5', 'up-long-1', 'long', 'Medium', 'A gardener has 1000 plants and wants to plant them so that rows equal columns. How many more plants does he need?', 'माली के पास 1000 पौधे हैं जिन्हें वह समान पंक्तियों व स्तंभों में लगाना चाहता है। उसे और कितने पौधे चाहिए?', '24 more plants (32² = 1024).', '24 पौधे (32² = 1024)।', '31² = 961 < 1000 < 32² = 1024; 1024 - 1000 = 24.', '32² - 1000 = 1024 - 1000 = 24।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch5', 'up-hots-1', 'hots', 'Hard', 'Without adding, find 1 + 3 + 5 + 7 + 9 + 11 + 13 + 15 + 17.', 'बिना जोड़े योग ज्ञात करें: 1 + 3 + 5 + ... + 17।', '81 (sum of first 9 odd numbers = 9² = 81).', '81 (प्रथम 9 विषम संख्याओं का योग = 9²)।', 'Count n = 9 consecutive odd numbers ⇒ n² = 81.', 'यहाँ 9 क्रमागत विषम संख्याएँ हैं ⇒ 9² = 81।', 3),
    ],
  },
  {
    chapterId: 'math-ch6',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 · Ch 1 A Square and A Cube',
    illustrationCaption: {
      en: 'Unit cubes stacked into a 3D cube demonstrating n × n × n volume.',
      hi: 'n × n × n आयतन को दर्शाती इकाइयों की घनाकार संरचना।',
    },
    realLifeApplications: {
      en: [
        'Calculating capacities of cubical water tanks and shipping boxes.',
        'Finding container side dimensions from volume in litres/cm³.',
      ],
      hi: [
        'घनाकार पानी की टंकी व पैकिंग बक्सों की क्षमता निकालना।',
        'आयतन से किसी घन की भुजा ज्ञात करना।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'Why do we group prime factors in triplets (3s) when finding cube roots?', hi: 'घनमूल निकालते समय अभाज्य गुणनखंडों के त्रिक (3 के समूह) क्यों बनाते हैं?' },
        answer: { en: 'Because cubing multiplies a number by itself 3 times, so every prime factor appears in multiples of 3.', hi: 'क्योंकि घन में किसी संख्या को तीन बार गुणा किया जाता है।' },
      },
    ],
    mcqs: mathCh6Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch6', 'up-short-1', 'short', 'Easy', 'Find the cube root of 13824 by prime factorisation.', 'अभाज्य गुणनखंड विधि से 13824 का घनमूल ज्ञात करें।', '24', '24', '13824 = 2⁹ × 3³ ⇒ 2³ × 3 = 24.', '13824 = 2⁹ × 3³ ⇒ 8 × 3 = 24।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch6', 'up-short-2', 'short', 'Medium', 'Parikshit makes a cuboid of plasticine of sides 5 cm, 2 cm, 5 cm. How many such cuboids make a cube?', 'परीक्षित 5 सेमी, 2 सेमी, 5 सेमी का घनाभ बनाता है। एक घन बनाने के लिए कितने घनाभ चाहिए?', '20 cuboids', '20 घनाभ', '5 × 2 × 5 = 50; need 2² × 5 = 20 to complete triplets.', 'पूर्ण घन के लिए 2 × 2 × 5 = 20 घनाभ आवश्यक हैं।', 3),
      makeSubjectiveQuestion('mathematics', 'math-ch6', 'up-long-1', 'long', 'Medium', 'Estimate the cube root of 17576 without prime factorisation.', 'अभाज्य गुणनखंड किए बिना 17576 का घनमूल अनुमानित करें।', '26', '26', 'Group: 17 | 576. Last digit 6 ⇒ unit digit 6. 2³ = 8 < 17 < 27 = 3³ ⇒ tens digit 2 ⇒ 26.', 'अंतिम अंक 6 से इकाई 6 और 17 से दहाई 2 ⇒ 26।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch6', 'up-hots-1', 'hots', 'Hard', 'Find the difference between the squares of the cube roots of 729 and 64.', '729 और 64 के घनमूलों के वर्गों का अंतर ज्ञात करें।', '65 (∛729 = 9, ∛64 = 4 ⇒ 9² - 4² = 81 - 16 = 65).', '65 (9² - 4² = 81 - 16 = 65)।', 'Compute ∛729 = 9 and ∛64 = 4 first.', 'पहले घनमूल निकालें फिर वर्ग घटाएँ।', 3),
    ],
  },
  {
    chapterId: 'math-ch7',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash · Ch 7 & 10 Proportional Reasoning',
    illustrationCaption: {
      en: 'Compound growth curve comparing Simple Interest vs Compound Interest over time.',
      hi: 'साधारण ब्याज और चक्रवृद्धि ब्याज की तुलना दर्शाता आलेख।',
    },
    realLifeApplications: {
      en: [
        'Shopping festival discounts, GST invoice billing, and savings bank compound interest.',
        'Tracking city population growth and vehicle depreciation.',
      ],
      hi: [
        'बाज़ार में छूट (Discount), GST बिल और बैंक चक्रवृद्धि ब्याज की गणना।',
        'जनसंख्या वृद्धि और वाहन के मूल्य में कमी (Depreciation) की गणना।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What is the fundamental difference between Simple Interest and Compound Interest?', hi: 'साधारण ब्याज और चक्रवृद्धि ब्याज में मूल अंतर क्या है?' },
        answer: { en: 'Simple interest is calculated only on the original principal, whereas compound interest adds previous interest to the principal.', hi: 'साधारण ब्याज केवल मूलधन पर लगता है, जबकि चक्रवृद्धि ब्याज मिश्रधन (मूलधन + पिछले ब्याज) पर लगता है।' },
      },
    ],
    mcqs: mathCh7Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch7', 'up-short-1', 'short', 'Easy', 'An item marked at ₹840 is sold for ₹714. Find the discount percentage.', '₹840 अंकित मूल्य की वस्तु ₹714 में बेची गई। बट्टा प्रतिशत ज्ञात करें।', '15%', '15%', 'Discount = 840 - 714 = 126 ⇒ (126/840) × 100 = 15%.', 'बट्टा = 126 ⇒ (126/840) × 100 = 15%।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch7', 'up-long-1', 'long', 'Medium', 'Find the amount and compound interest on ₹8,000 for 1 year at 9% per annum compounded half-yearly.', '₹8,000 पर 9% वार्षिक दर से 1 वर्ष का छमाही संयोजित चक्रवृद्धि ब्याज ज्ञात करें।', 'Amount = ₹8,736.20; CI = ₹736.20.', 'मिश्रधन = ₹8,736.20; ब्याज = ₹736.20।', 'Use R = 4.5% and n = 2 half-years: 8000 × (1.045)².', 'छमाही दर = 4.5% और समय = 2 छमाही।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch7', 'up-hots-1', 'hots', 'Hard', 'A shopkeeper increases the price of a toy by 20% and then offers a 20% discount. Is there a net profit, loss, or break-even?', 'एक दुकानदार खिलौने का मूल्य 20% बढ़ाकर फिर 20% छूट देता है। कुल लाभ होगा या हानि?', 'Net loss of 4% (e.g., 100 -> 120 -> 96).', '4% की शुद्ध हानि होगी (100 -> 120 -> 96)।', 'Successive change: +20 - 20 - (20×20)/100 = -4%.', '100 का 120%, फिर 120 का 80% = 96 (4% हानि)।', 3),
    ],
  },
];
