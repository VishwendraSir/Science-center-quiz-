import {
  makeSubjectiveQuestion,
  rotateOptions,
  type ChapterEnrichmentPack,
  type McqTuple,
} from './enrichmentHelpers';

// Ch 8: Algebraic Expressions and Identities
const mathCh8Mcqs: McqTuple[] = [
  ['Easy', 'What is the numerical coefficient of x in -7xy²?', '-7xy² में x का संख्यात्मक गुणांक क्या है?', ['7', '-7', '-7y²', 'y²'], ['7', '-7', '-7y²', 'y²'], 1, 'The numerical factor multiplying the variables is -7.', 'चर पद के साथ गुणित संख्यात्मक भाग -7 है।'],
  ['Easy', 'An algebraic expression containing exactly two unlike terms is called a:', 'ठीक दो असमान पदों वाले बीजीय व्यंजक को कहते हैं:', ['Monomial', 'Binomial', 'Trinomial', 'Constant'], ['एकपदी', 'द्विपदी', 'त्रिपदी', 'अचर'], 1, 'Bi means two — a binomial has two unlike terms.', 'दो असमान पदों वाले व्यंजक को द्विपदी कहते हैं।'],
  ['Easy', 'Which identity equals (a + b)²?', '(a + b)² किस सर्वसमिका के बराबर है?', ['a² + b²', 'a² + 2ab + b²', 'a² - 2ab + b²', 'a² - b²'], ['a² + b²', 'a² + 2ab + b²', 'a² - 2ab + b²', 'a² - b²'], 1, '(a + b)² = a² + 2ab + b².', '(a + b)² = a² + 2ab + b² होता है।'],
  ['Easy', 'Which identity equals (a - b)(a + b)?', '(a - b)(a + b) किसके बराबर है?', ['a² + b²', 'a² - b²', '(a - b)²', 'a² - 2ab + b²'], ['a² + b²', 'a² - b²', '(a - b)²', 'a² - 2ab + b²'], 1, 'Product of sum and difference equals difference of squares: a² - b².', '(a - b)(a + b) = a² - b²।'],
  ['Medium', 'What is the product of 4p and -3p²q?', '4p और -3p²q का गुणनफल क्या है?', ['-12pq', '-12p³q', '12p²q', '-7p³q'], ['-12pq', '-12p³q', '12p²q', '-7p³q'], 1, '4 × (-3) = -12 and p¹ × p² = p³, giving -12p³q.', '4 × (-3) = -12 तथा p¹ × p² = p³।'],
  ['Medium', 'Subtract 2a - 3b from 5a + 4b:', '5a + 4b में से 2a - 3b घटाने पर प्राप्त होता है:', ['3a + b', '3a + 7b', '7a + b', '3a - 7b'], ['3a + b', '3a + 7b', '7a + b', '3a - 7b'], 1, '(5a + 4b) - (2a - 3b) = 3a + 7b.', '5a - 2a = 3a और 4b - (-3b) = 7b।'],
  ['Medium', 'Evaluate 103² using (a + b)²:', 'सर्वसमिका से 103² का मान ज्ञात करें:', ['10609', '10309', '10600', '10009'], ['10609', '10309', '10600', '10009'], 0, '(100 + 3)² = 10000 + 600 + 9 = 10609.', '10000 + 600 + 9 = 10609।'],
  ['Hard', 'Evaluate 98² - 2² using identity:', 'सर्वसमिका से 98² - 2² का मान निकालें:', ['9600', '9604', '9596', '9216'], ['9600', '9604', '9596', '9216'], 0, '(98 - 2)(98 + 2) = 96 × 100 = 9600.', '(98 - 2)(98 + 2) = 96 × 100 = 9600।'],
  ['Medium', 'If x + 1/x = 5, find x² + 1/x²:', 'यदि x + 1/x = 5, तो x² + 1/x² का मान है:', ['25', '23', '27', '21'], ['25', '23', '27', '21'], 1, '(x + 1/x)² = x² + 2 + 1/x² = 25 ⇒ x² + 1/x² = 23.', '25 - 2 = 23।'],
  ['Hard', 'Volume of a cuboid with dimensions 2x, 3y, 4z is:', '2x, 3y और 4z भुजाओं वाले घनाभ का आयतन है:', ['9xyz', '24xyz', '14xyz', '24x³y³z³'], ['9xyz', '24xyz', '14xyz', '24x³y³z³'], 1, 'Volume = 2x × 3y × 4z = 24xyz.', 'आयतन = 2 × 3 × 4 × xyz = 24xyz।'],
];

for (let k = 1; k <= 20; k++) {
  const a = k + 1;
  const b = (k % 5) + 1;
  const val = (a + b) * (a + b);
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  if (k % 2 === 0) {
    const c = Math.floor(k / 2) + 2;
    const opts = rotateOptions(`x² + ${2 * c}x + ${c * c}`, `x² + ${c}x + ${c * c}`, `x² - ${2 * c}x + ${c * c}`, `x² + ${c * c}`, tIdx);
    mathCh8Mcqs.push([
      'Easy',
      `Expand (x + ${c})² using a standard algebraic identity.`,
      `सर्वसमिका का प्रयोग कर (x + ${c})² का प्रसार कीजिए।`,
      opts,
      opts,
      tIdx,
      `(x + ${c})² = x² + 2(x)(${c}) + ${c}² = x² + ${2 * c}x + ${c * c}.`,
      `(x + ${c})² = x² + ${2 * c}x + ${c * c}।`,
    ]);
  } else {
    const opts = rotateOptions(`${val}`, `${a * a + b * b}`, `${val - 2 * b}`, `${val + 4}`, tIdx);
    mathCh8Mcqs.push([
      'Medium',
      `Using (a + b)², compute the value of (${a} + ${b})².`,
      `(${a} + ${b})² का मान ज्ञात कीजिए।`,
      opts,
      opts,
      tIdx,
      `${a}² + 2(${a})(${b}) + ${b}² = ${a * a} + ${2 * a * b} + ${b * b} = ${val}.`,
      `${a * a} + ${2 * a * b} + ${b * b} = ${val}।`,
    ]);
  }
}

// Ch 9: Mensuration
const mathCh9Mcqs: McqTuple[] = [
  ['Easy', 'Area of a trapezium with parallel sides a, b and height h is:', 'समांतर भुजाओं a, b और ऊँचाई h वाले समलंब का क्षेत्रफल है:', ['(a + b)h', '½(a + b)h', 'ab × h', '2(a + b)h'], ['(a + b)h', '½(a + b)h', 'ab × h', '2(a + b)h'], 1, 'Area = ½ × (sum of parallel sides) × height.', 'क्षेत्रफल = ½ × (समांतर भुजाओं का योग) × ऊँचाई।'],
  ['Easy', 'Area of a rhombus with diagonals d₁ and d₂ is:', 'विकर्ण d₁ तथा d₂ वाले समचतुर्भुज का क्षेत्रफल है:', ['d₁ × d₂', '½ d₁d₂', '2 d₁d₂', 'd₁ + d₂'], ['d₁ × d₂', '½ d₁d₂', '2 d₁d₂', 'd₁ + d₂'], 1, 'Area of rhombus = ½ × d₁ × d₂.', 'समचतुर्भुज का क्षेत्रफल = ½ × d₁ × d₂।'],
  ['Easy', 'Total Surface Area (TSA) of a cube of edge "a" is:', '"a" भुजा वाले घन का कुल पृष्ठीय क्षेत्रफल है:', ['4a²', '6a²', 'a³', '12a'], ['4a²', '6a²', 'a³', '12a'], 1, 'A cube has 6 square faces, each of area a² ⇒ TSA = 6a².', 'घन के 6 वर्गाकार पृष्ठ होते हैं ⇒ 6a²।'],
  ['Medium', 'Curved Surface Area (CSA) of a right circular cylinder is:', 'बेलन का वक्र पृष्ठीय क्षेत्रफल होता है:', ['πr²h', '2πrh', '2πr(r + h)', 'πr²'], ['πr²h', '2πrh', '2πr(r + h)', 'πr²'], 1, 'CSA of cylinder = circumference × height = 2πrh.', 'बेलन का वक्र पृष्ठीय क्षेत्रफल = 2πrh।'],
  ['Easy', '1 cubic metre (1 m³) equals how many litres?', '1 घन मीटर (1 m³) कितने लीटर के बराबर होता है?', ['10 L', '100 L', '1000 L', '10000 L'], ['10 L', '100 L', '1000 L', '10000 L'], 2, '1 m³ = 1000 litres (and 1000 cm³ = 1 litre).', '1 m³ = 1000 लीटर।'],
  ['Medium', 'If each side of a cube is doubled, its volume increases by how many times?', 'यदि घन की प्रत्येक भुजा को दोगुना कर दें, तो आयतन कितने गुना हो जाएगा?', ['2 times', '4 times', '6 times', '8 times'], ['2 गुना', '4 गुना', '6 गुना', '8 गुना'], 3, '(2a)³ = 8a³, so volume becomes 8 times.', '(2a)³ = 8a³, अतः 8 गुना।'],
  ['Medium', 'Volume of a cylinder of radius 7 cm and height 10 cm (π = 22/7):', 'त्रिज्या 7 सेमी और ऊँचाई 10 सेमी वाले बेलन का आयतन है:', ['770 cm³', '1540 cm³', '440 cm³', '3080 cm³'], ['770 सेमी³', '1540 सेमी³', '440 सेमी³', '3080 सेमी³'], 1, 'V = πr²h = (22/7) × 7 × 7 × 10 = 1540 cm³.', 'आयतन = (22/7) × 49 × 10 = 1540 सेमी³।'],
  ['Hard', 'Lateral Surface Area of a cuboid of length l, breadth b, height h is:', 'घनाभ का पार्श्व पृष्ठीय क्षेत्रफल (चार दीवारों का क्षेत्रफल) है:', ['2(lb + bh + hl)', '2h(l + b)', 'lbh', 'l + b + h'], ['2(lb + bh + hl)', '2h(l + b)', 'lbh', 'l + b + h'], 1, 'Area of 4 walls = Perimeter of base × height = 2(l + b)h.', 'चार दीवारों का क्षेत्रफल = 2h(l + b)।'],
  ['Hard', 'A water tank holds 60,000 litres. Its volume in m³ is:', 'एक पानी की टंकी में 60,000 लीटर जल आता है। इसका आयतन m³ में है:', ['6 m³', '60 m³', '600 m³', '0.6 m³'], ['6 m³', '60 m³', '600 m³', '0.6 m³'], 1, '60000 ÷ 1000 = 60 m³.', '60000 ÷ 1000 = 60 m³।'],
  ['Medium', 'Find area of a rhombus whose diagonals are 12 cm and 16 cm.', '12 सेमी व 16 सेमी विकर्ण वाले समचतुर्भुज का क्षेत्रफल ज्ञात करें।', ['96 cm²', '192 cm²', '48 cm²', '64 cm²'], ['96 सेमी²', '192 सेमी²', '48 सेमी²', '64 सेमी²'], 0, 'Area = ½ × 12 × 16 = 96 cm².', 'क्षेत्रफल = ½ × 12 × 16 = 96 सेमी²।'],
];

for (let k = 1; k <= 20; k++) {
  if (k <= 10) {
    const side = k + 2;
    const tsa = 6 * side * side;
    const tIdx = (k % 4) as 0 | 1 | 2 | 3;
    const opts = rotateOptions(`${tsa} cm²`, `${4 * side * side} cm²`, `${side * side * side} cm²`, `${tsa + 12} cm²`, tIdx);
    mathCh9Mcqs.push([
      'Easy',
      `Find the Total Surface Area of a cube with edge ${side} cm.`,
      `${side} सेमी भुजा वाले घन का कुल पृष्ठीय क्षेत्रफल ज्ञात करें।`,
      opts,
      opts,
      tIdx,
      `TSA = 6a² = 6 × ${side}² = 6 × ${side * side} = ${tsa} cm².`,
      `कुल पृष्ठीय क्षेत्रफल = 6 × ${side}² = ${tsa} सेमी²।`,
    ]);
  } else {
    const a = k - 4;
    const b = a + 4;
    const h = 6;
    const area = 0.5 * (a + b) * h;
    const tIdx = (k % 4) as 0 | 1 | 2 | 3;
    const opts = rotateOptions(`${area} cm²`, `${(a + b) * h} cm²`, `${area + 6} cm²`, `${a * b} cm²`, tIdx);
    mathCh9Mcqs.push([
      'Medium',
      `Find the area of a trapezium with parallel sides ${a} cm, ${b} cm and height ${h} cm.`,
      `${a} सेमी व ${b} सेमी समांतर भुजाओं और ${h} सेमी ऊँचाई वाले समलंब का क्षेत्रफल ज्ञात करें।`,
      opts,
      opts,
      tIdx,
      `Area = ½(${a} + ${b}) × ${h} = ${area} cm².`,
      `क्षेत्रफल = ½(${a} + ${b}) × ${h} = ${area} सेमी²।`,
    ]);
  }
}

// Ch 10: Exponents and Powers
const mathCh10Mcqs: McqTuple[] = [
  ['Easy', 'For any non-zero integer a, what is the value of a⁰?', 'किसी शून्येतर पूर्णांक a के लिए a⁰ का मान क्या होता है?', ['0', '1', 'a', '-1'], ['0', '1', 'a', '-1'], 1, 'By the law of exponents, a⁰ = 1 (a ≠ 0).', 'घातांक नियम से a⁰ = 1 (a ≠ 0)।'],
  ['Easy', 'What is the multiplicative inverse of 2⁻⁵?', '2⁻⁵ का गुणनात्मक प्रतिलोम क्या है?', ['-2⁵', '2⁵', '1/2⁵', '5²'], ['-2⁵', '2⁵', '1/2⁵', '5²'], 1, '2⁻⁵ × 2⁵ = 2⁰ = 1.', '2⁻⁵ × 2⁵ = 1।'],
  ['Medium', 'Simplify: (3⁰ + 4⁻¹) × 2²', 'सरल करें: (3⁰ + 4⁻¹) × 2²', ['5', '4', '3', '8'], ['5', '4', '3', '8'], 0, '(1 + 1/4) × 4 = (5/4) × 4 = 5.', '(1 + 1/4) × 4 = 5।'],
  ['Medium', 'Write 0.000035 in standard scientific notation:', '0.000035 को मानक रूप में लिखें:', ['3.5 × 10⁻⁵', '3.5 × 10⁵', '35 × 10⁻⁶', '3.5 × 10⁻⁴'], ['3.5 × 10⁻⁵', '3.5 × 10⁵', '35 × 10⁻⁶', '3.5 × 10⁻⁴'], 0, 'Move decimal 5 places right ⇒ 3.5 × 10⁻⁵.', 'दशमलव 5 स्थान दाएँ ले जाने पर 3.5 × 10⁻⁵।'],
  ['Medium', 'Simplify: (-2)⁻³', 'सरल करें: (-2)⁻³', ['1/8', '-1/8', '-8', '8'], ['1/8', '-1/8', '-8', '8'], 1, '(-2)⁻³ = 1/(-2)³ = -1/8.', '1/(-2)³ = -1/8।'],
  ['Hard', 'If 5^(2x+1) ÷ 25 = 125, find x:', 'यदि 5^(2x+1) ÷ 25 = 125, तो x का मान है:', ['1', '2', '3', '4'], ['1', '2', '3', '4'], 1, '5^(2x+1-2) = 5³ ⇒ 2x - 1 = 3 ⇒ 2x = 4 ⇒ x = 2.', '2x - 1 = 3 ⇒ x = 2।'],
  ['Medium', 'Find the value of (1/2)⁻² + (1/3)⁻² + (1/4)⁻²:', '(1/2)⁻² + (1/3)⁻² + (1/4)⁻² का मान है:', ['29', '14', '9', '26'], ['29', '14', '9', '26'], 0, '2² + 3² + 4² = 4 + 9 + 16 = 29.', '4 + 9 + 16 = 29।'],
  ['Easy', 'Which law is aᵐ × aⁿ = aᵐ⁺ⁿ?', 'aᵐ × aⁿ = aᵐ⁺ⁿ कौन-सा नियम है?', ['Product law', 'Quotient law', 'Power of power', 'Zero exponent'], ['गुणन नियम', 'भाग नियम', 'घात की घात', 'शून्य घातांक'], 0, 'Multiplying same bases adds their exponents.', 'समान आधार पर गुणा करने में घातांक जुड़ते हैं।'],
  ['Medium', 'Express 4⁻³ as a power with base 2:', '4⁻³ को आधार 2 की घात के रूप में लिखें:', ['2⁻⁵', '2⁻⁶', '2⁶', '2⁻³'], ['2⁻⁵', '2⁻⁶', '2⁶', '2⁻³'], 1, '(2²)⁻³ = 2⁻⁶.', '(2²)⁻³ = 2⁻⁶।'],
  ['Hard', 'Size of a red blood cell is 0.000007 m. Express in standard form.', 'लाल रक्त कणिका का आकार 0.000007 मी है। मानक रूप में लिखें।', ['7 × 10⁻⁶ m', '7 × 10⁻⁵ m', '7 × 10⁻⁷ m', '0.7 × 10⁻⁵ m'], ['7 × 10⁻⁶ m', '7 × 10⁻⁵ m', '7 × 10⁻⁷ m', '0.7 × 10⁻⁵ m'], 0, 'Decimal moves 6 places right ⇒ 7 × 10⁻⁶ m.', '7 × 10⁻⁶ मीटर।'],
];

for (let k = 1; k <= 20; k++) {
  const base = (k % 4) + 2;
  const p1 = (k % 5) + 2;
  const p2 = ((k + 1) % 4) + 1;
  const sumP = p1 + p2;
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  const opts = rotateOptions(`${base}^${sumP}`, `${base}^${p1 * p2}`, `${base}^${Math.abs(p1 - p2)}`, `${base}^${sumP + 1}`, tIdx);
  mathCh10Mcqs.push([
    'Easy',
    `Simplify in exponential form: ${base}^${p1} × ${base}^${p2}`,
    `घातांक रूप में सरल करें: ${base}^${p1} × ${base}^${p2}`,
    opts,
    opts,
    tIdx,
    `Using aᵐ × aⁿ = aᵐ⁺ⁿ: ${base}^(${p1}+${p2}) = ${base}^${sumP}.`,
    `घातांक नियम से ${base}^(${p1}+${p2}) = ${base}^${sumP}।`,
  ]);
}

// Ch 11: Direct and Inverse Proportions
const mathCh11Mcqs: McqTuple[] = [
  ['Easy', 'When two quantities x and y vary directly, which ratio remains constant?', 'जब दो राशियाँ x और y प्रत्यक्ष समानुपात में हों, तो क्या स्थिर रहता है?', ['x × y', 'x / y', 'x + y', 'x - y'], ['x × y', 'x / y', 'x + y', 'x - y'], 1, 'In direct proportion, x/y = k (constant).', 'प्रत्यक्ष समानुपात में x/y = k अचर रहता है।'],
  ['Easy', 'In inverse proportion between x and y, what remains constant?', 'व्युत्क्रमानुपात में x और y का क्या स्थिर रहता है?', ['x / y', 'x × y', 'x - y', 'x + y'], ['x / y', 'x × y', 'x - y', 'x + y'], 1, 'In inverse proportion, x₁y₁ = x₂y₂ = k.', 'व्युत्क्रमानुपात में x × y = k अचर रहता है।'],
  ['Easy', 'Which pair shows inverse proportion?', 'निम्न में कौन-सा युग्म व्युत्क्रमानुपात दर्शाता है?', ['Books bought & cost', 'Speed & time for fixed distance', 'Petrol & distance travelled', 'Hours worked & wages'], ['पुस्तकें व मूल्य', 'निश्चित दूरी हेतु चाल व समय', 'पेट्रोल व दूरी', 'कार्य के घंटे व वेतन'], 1, 'Higher speed reduces travel time for the same distance.', 'चाल बढ़ने पर समान दूरी में समय कम लगता है।'],
  ['Medium', 'A car travels 180 km in 3 hours. At same speed, how far in 5 hours?', 'एक कार 3 घंटे में 180 किमी जाती है। उसी चाल से 5 घंटे में कितनी दूर जाएगी?', ['240 km', '300 km', '360 km', '270 km'], ['240 किमी', '300 किमी', '360 किमी', '270 किमी'], 1, 'Direct proportion: (180/3) × 5 = 300 km.', '(180/3) × 5 = 300 किमी।'],
  ['Medium', '6 pipes fill a tank in 80 minutes. How long will 5 pipes take?', '6 पाइप एक टंकी को 80 मिनट में भरते हैं। 5 पाइप कितने समय में भरेंगे?', ['72 min', '96 min', '100 min', '64 min'], ['72 मिनट', '96 मिनट', '100 मिनट', '64 मिनट'], 1, 'Inverse: 6 × 80 = 5 × t ⇒ t = 480/5 = 96 min.', '6 × 80 = 5 × t ⇒ t = 96 मिनट।'],
  ['Medium', 'A map scale is 1 cm = 18 km. Distance on map is 4 cm. Actual distance?', 'मानचित्र का पैमाना 1 सेमी = 18 किमी है। 4 सेमी की वास्तविक दूरी क्या है?', ['54 km', '72 km', '64 km', '80 km'], ['54 किमी', '72 किमी', '64 किमी', '80 किमी'], 1, '4 × 18 = 72 km.', '4 × 18 = 72 किमी।'],
  ['Hard', 'A hostel has food for 100 students for 20 days. If 25 more join, how many days will food last?', '100 छात्रों के लिए 20 दिन का राशन है। 25 छात्र और आ जाएँ, तो राशन कितने दिन चलेगा?', ['15 days', '16 days', '18 days', '14 days'], ['15 दिन', '16 दिन', '18 दिन', '14 दिन'], 1, '100 × 20 = 125 × d ⇒ d = 2000/125 = 16 days.', '100 × 20 = 125 × d ⇒ d = 16 दिन।'],
  ['Medium', 'If 12 workers build a wall in 15 hours, how many workers finish it in 9 hours?', '12 मजदूर एक दीवार 15 घंटे में बनाते हैं। 9 घंटे में बनाने हेतु कितने मजदूर चाहिए?', ['18', '20', '16', '24'], ['18', '20', '16', '24'], 1, '12 × 15 = w × 9 ⇒ w = 180/9 = 20 workers.', '12 × 15 ÷ 9 = 20 मजदूर।'],
  ['Easy', 'Cost of 5 kg apples is ₹450. Cost of 8 kg apples is:', '5 किग्रा सेब का मूल्य ₹450 है। 8 किग्रा सेब का मूल्य क्या होगा?', ['₹640', '₹720', '₹750', '₹680'], ['₹640', '₹720', '₹750', '₹680'], 1, 'Unit cost = ₹90/kg ⇒ 8 × 90 = ₹720.', '1 किग्रा = ₹90 ⇒ 8 किग्रा = ₹720।'],
  ['Hard', 'A machine prints 840 bottles in 6 hours. How many bottles in 5 hours?', 'एक मशीन 6 घंटे में 840 बोतलें भरती है। 5 घंटे में कितनी भरेंगी?', ['680', '700', '720', '650'], ['680', '700', '720', '650'], 1, 'Rate = 840/6 = 140/hr ⇒ 140 × 5 = 700.', '140 × 5 = 700 बोतलें।'],
];

for (let k = 1; k <= 20; k++) {
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  if (k <= 10) {
    const unit = k + 4;
    const q1 = 3;
    const q2 = k + 5;
    const ans = unit * q2;
    const opts = rotateOptions(`${ans}`, `${ans + unit}`, `${ans - unit}`, `${ans + 10}`, tIdx);
    mathCh11Mcqs.push([
      'Easy',
      `If ${q1} notebooks cost ₹${unit * q1}, what is the cost of ${q2} notebooks?`,
      `यदि ${q1} कॉपियों का मूल्य ₹${unit * q1} है, तो ${q2} कॉपियों का मूल्य कितना होगा?`,
      opts,
      opts,
      tIdx,
      `Cost of 1 notebook = ₹${unit}, so ${q2} cost ${q2} × ${unit} = ₹${ans}.`,
      `1 कॉपी = ₹${unit}, अतः ${q2} कॉपियाँ = ₹${ans}।`,
    ]);
  } else {
    const m1 = k - 5;
    const d1 = 12;
    const m2 = m1 * 2;
    const d2 = d1 / 2;
    const opts = rotateOptions(`${d2} days`, `${d1 * 2} days`, `${d2 + 2} days`, `${d2 + 4} days`, tIdx);
    mathCh11Mcqs.push([
      'Medium',
      `If ${m1} painters finish a room in ${d1} days, how many days will ${m2} painters take?`,
      `यदि ${m1} पेंटर एक कमरा ${d1} दिन में रंगते हैं, तो ${m2} पेंटर कितने दिन लेंगे?`,
      opts,
      opts,
      tIdx,
      `Inverse proportion: (${m1} × ${d1}) ÷ ${m2} = ${d2} days.`,
      `व्युत्क्रमानुपात से (${m1} × ${d1}) ÷ ${m2} = ${d2} दिन।`,
    ]);
  }
}

// Ch 12: Factorisation
const mathCh12Mcqs: McqTuple[] = [
  ['Easy', 'Find the common factor of 12x and 36:', '12x और 36 का सार्व गुणनखंड क्या है?', ['6', '12', '12x', '3x'], ['6', '12', '12x', '3x'], 1, '12 divides both 12x and 36.', '12 दोनों पदों का महत्तम उभयनिष्ठ गुणनखंड है।'],
  ['Easy', 'Factorise: x² - 49', 'गुणनखंड करें: x² - 49', ['(x - 7)²', '(x - 7)(x + 7)', '(x + 7)²', 'x(x - 49)'], ['(x - 7)²', '(x - 7)(x + 7)', '(x + 7)²', 'x(x - 49)'], 1, 'a² - b² = (a - b)(a + b) ⇒ (x - 7)(x + 7).', 'x² - 7² = (x - 7)(x + 7)।'],
  ['Medium', 'Factorise: p² + 6p + 8', 'गुणनखंड करें: p² + 6p + 8', ['(p + 2)(p + 4)', '(p + 1)(p + 8)', '(p - 2)(p - 4)', '(p + 3)²'], ['(p + 2)(p + 4)', '(p + 1)(p + 8)', '(p - 2)(p - 4)', '(p + 3)²'], 0, '2 + 4 = 6 and 2 × 4 = 8.', '2 + 4 = 6 तथा 2 × 4 = 8।'],
  ['Medium', 'Divide (15x² + 25x) by 5x:', '(15x² + 25x) को 5x से भाग देने पर प्राप्त होता है:', ['3x + 25', '3x + 5', '3x² + 5', '5x + 3'], ['3x + 25', '3x + 5', '3x² + 5', '5x + 3'], 1, '5x(3x + 5) ÷ 5x = 3x + 5.', '5x उभयनिष्ठ लेकर भाग देने पर 3x + 5 आता है।'],
  ['Medium', 'Factorise: 4p² - 9q²', 'गुणनखंड करें: 4p² - 9q²', ['(2p - 3q)²', '(2p - 3q)(2p + 3q)', '(4p - 9q)(4p + 9q)', '(2p + 3q)²'], ['(2p - 3q)²', '(2p - 3q)(2p + 3q)', '(4p - 9q)(4p + 9q)', '(2p + 3q)²'], 1, '(2p)² - (3q)² = (2p - 3q)(2p + 3q).', 'a² - b² सूत्र से (2p - 3q)(2p + 3q)।'],
  ['Hard', 'Factorise by regrouping: xy + y + x + 1', 'पुनः समूहन द्वारा गुणनखंड करें: xy + y + x + 1', ['(x + 1)(y + 1)', '(x - 1)(y + 1)', '(x + y)(x + 1)', '(xy + 1)(x + y)'], ['(x + 1)(y + 1)', '(x - 1)(y + 1)', '(x + y)(x + 1)', '(xy + 1)(x + y)'], 0, 'y(x + 1) + 1(x + 1) = (x + 1)(y + 1).', 'y(x+1) + 1(x+1) = (x+1)(y+1)।'],
  ['Easy', 'Factorise: 7a² + 14a', 'गुणनखंड करें: 7a² + 14a', ['7(a + 2)', '7a(a + 2)', '7a(a + 14)', '14a(a + 1)'], ['7(a + 2)', '7a(a + 2)', '7a(a + 14)', '14a(a + 1)'], 1, 'Common factor is 7a ⇒ 7a(a + 2).', 'सार्व गुणनखंड 7a लेने पर 7a(a + 2)।'],
  ['Medium', 'Spot the error: (3x + 2)² = 3x² + 6x + 4. Corrected RHS is:', 'त्रुटि सुधारें: (3x + 2)² का सही मान है:', ['9x² + 12x + 4', '9x² + 6x + 4', '3x² + 12x + 4', '9x² + 4'], ['9x² + 12x + 4', '9x² + 6x + 4', '3x² + 12x + 4', '9x² + 4'], 0, '(3x)² + 2(3x)(2) + 2² = 9x² + 12x + 4.', '9x² + 12x + 4।'],
  ['Hard', 'Divide (z² - 16) by (z - 4):', '(z² - 16) ÷ (z - 4) का मान है:', ['z - 4', 'z + 4', 'z + 16', 'z - 12'], ['z - 4', 'z + 4', 'z + 16', 'z - 12'], 1, '(z - 4)(z + 4)/(z - 4) = z + 4.', '(z-4)(z+4)/(z-4) = z+4।'],
  ['Medium', 'Factorise: m² - 10m + 25', 'गुणनखंड करें: m² - 10m + 25', ['(m + 5)²', '(m - 5)²', '(m - 25)(m + 1)', '(m - 5)(m + 5)'], ['(m + 5)²', '(m - 5)²', '(m - 25)(m + 1)', '(m - 5)(m + 5)'], 1, 'm² - 2(5)m + 5² = (m - 5)².', '(m - 5)²।'],
];

for (let k = 1; k <= 20; k++) {
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  if (k <= 10) {
    const r = k + 1;
    const sq = r * r;
    const opts = rotateOptions(`(x - ${r})(x + ${r})`, `(x - ${r})²`, `(x + ${r})²`, `(x - ${sq})(x + 1)`, tIdx);
    mathCh12Mcqs.push([
      'Easy',
      `Factorise completely: x² - ${sq}`,
      `पूर्ण गुणनखंड कीजिए: x² - ${sq}`,
      opts,
      opts,
      tIdx,
      `x² - ${r}² = (x - ${r})(x + ${r}).`,
      `a² - b² से (x - ${r})(x + ${r})।`,
    ]);
  } else {
    const a = 1;
    const b = k - 9;
    const sum = a + b;
    const prod = a * b;
    const opts = rotateOptions(`(x + ${a})(x + ${b})`, `(x - ${a})(x - ${b})`, `(x + ${sum})(x + 1)`, `(x + ${b})²`, tIdx);
    mathCh12Mcqs.push([
      'Medium',
      `Factorise quadratic trinomial: x² + ${sum}x + ${prod}`,
      `गुणनखंड कीजिए: x² + ${sum}x + ${prod}`,
      opts,
      opts,
      tIdx,
      `Split middle term: ${a} + ${b} = ${sum} and ${a} × ${b} = ${prod} ⇒ (x + ${a})(x + ${b}).`,
      `${a} + ${b} = ${sum} और ${a} × ${b} = ${prod} ⇒ (x + ${a})(x + ${b})।`,
    ]);
  }
}

// Ch 13: Introduction to Graphs
const mathCh13Mcqs: McqTuple[] = [
  ['Easy', 'What are the coordinates of the origin O?', 'मूल बिंदु O के निर्देशांक क्या होते हैं?', ['(1, 1)', '(0, 0)', '(0, 1)', '(1, 0)'], ['(1, 1)', '(0, 0)', '(0, 1)', '(1, 0)'], 1, 'The intersection of x-axis and y-axis is (0, 0).', 'x-अक्ष और y-अक्ष का प्रतिच्छेद बिंदु (0, 0) है।'],
  ['Easy', 'In the ordered pair (4, 9), the y-coordinate (ordinate) is:', 'क्रमित युग्म (4, 9) में y-निर्देशांक (कोटि) क्या है?', ['4', '9', '13', '5'], ['4', '9', '13', '5'], 1, 'First value is x-coordinate (abscissa = 4), second is y-coordinate (ordinate = 9).', 'पहला मान x और दूसरा मान y (9) होता है।'],
  ['Medium', 'A point with coordinates (0, 7) lies on:', 'बिंदु (0, 7) किस पर स्थित होगा?', ['x-axis', 'y-axis', 'Origin', 'First quadrant interior'], ['x-अक्ष', 'y-अक्ष', 'मूल बिंदु', 'प्रथम चतुर्थांश के भीतर'], 1, 'Since x = 0 and y ≠ 0, the point lies on the y-axis.', 'x = 0 होने से बिंदु y-अक्ष पर स्थित है।'],
  ['Medium', 'A point whose y-coordinate is 0 and x-coordinate is 5 lies on:', 'वह बिंदु जिसका y-निर्देशांक 0 और x-निर्देशांक 5 है, स्थित है:', ['y-axis', 'x-axis', 'Origin', 'Quadrant II'], ['y-अक्ष पर', 'x-अक्ष पर', 'मूल बिंदु पर', 'द्वितीय चतुर्थांश में'], 1, 'Any point (a, 0) lies on the x-axis.', '(a, 0) रूप का प्रत्येक बिंदु x-अक्ष पर होता है।'],
  ['Easy', 'Which graph displays data that changes continuously over periods of time?', 'समय के साथ निरंतर बदलने वाले आँकड़ों को कौन-सा आलेख दिखाता है?', ['Pie chart', 'Line graph', 'Bar graph', 'Pictograph'], ['पाई चार्ट', 'रेखा आलेख (Line graph)', 'दंड आलेख', 'चित्रालेख'], 1, 'A line graph connects data points over time.', 'रेखा आलेख समय के साथ परिवर्तन को दर्शाता है।'],
  ['Medium', 'In a distance-time graph with constant speed, the graph is always a:', 'समान चाल के लिए दूरी-समय आलेख सदैव कैसा होता है?', ['Curved parabola', 'Straight line', 'Circle', 'Zigzag'], ['वक्र', 'सरल रेखा', 'वृत्त', 'टेढ़ी-मेढ़ी रेखा'], 1, 'Direct proportion y = kx always plots as a straight line passing through origin.', 'समान चाल से दूरी-समय ग्राफ एक सरल रेखा होता है।'],
  ['Medium', 'Distance of point (6, 8) from the y-axis is:', 'बिंदु (6, 8) की y-अक्ष से दूरी कितनी है?', ['8 units', '6 units', '14 units', '2 units'], ['8 इकाई', '6 इकाई', '14 इकाई', '2 इकाई'], 1, 'Distance from y-axis equals the x-coordinate = 6 units.', 'y-अक्ष से दूरी = x-निर्देशांक = 6 इकाई।'],
  ['Hard', 'Distance of point (5, 9) from the x-axis is:', 'बिंदु (5, 9) की x-अक्ष से दूरी कितनी है?', ['5 units', '9 units', '4 units', '14 units'], ['5 इकाई', '9 इकाई', '4 इकाई', '14 इकाई'], 1, 'Distance from x-axis equals the y-coordinate = 9 units.', 'x-अक्ष से दूरी = y-निर्देशांक = 9 इकाई।'],
  ['Medium', 'If cost C = 15 × n (n = pens), what is the point on the graph for 6 pens?', 'यदि मूल्य C = 15 × n हो, तो 6 पेन का बिंदु निर्देशांक क्या होगा?', ['(15, 6)', '(6, 90)', '(90, 6)', '(6, 15)'], ['(15, 6)', '(6, 90)', '(90, 6)', '(6, 15)'], 1, 'Independent variable n = 6, dependent cost = 15 × 6 = 90 ⇒ (6, 90).', '(6, 90)।'],
];

for (let k = 1; k <= 21; k++) {
  const x = k;
  const y = k * 3;
  const tIdx = (k % 4) as 0 | 1 | 2 | 3;
  if (k % 2 === 1) {
    const opts = rotateOptions(`${x} units`, `${y} units`, `${x + y} units`, `${Math.abs(y - x)} units`, tIdx);
    mathCh13Mcqs.push([
      'Easy',
      `What is the perpendicular distance of point P(${x}, ${y}) from the y-axis?`,
      `बिंदु P(${x}, ${y}) की y-अक्ष से लंबवत दूरी क्या है?`,
      opts,
      opts,
      tIdx,
      `Perpendicular distance from the y-axis equals the x-coordinate = ${x} units.`,
      `y-अक्ष से दूरी = x-निर्देशांक = ${x} इकाई।`,
    ]);
  } else {
    const opts = rotateOptions(`(${x}, ${y})`, `(${y}, ${x})`, `(${x}, ${x + 3})`, `(0, ${y})`, tIdx);
    mathCh13Mcqs.push([
      'Medium',
      `For the linear relation y = 3x, which point lies on its line graph when x = ${x}?`,
      `रैखिक संबंध y = 3x के लिए x = ${x} पर ग्राफ का कौन-सा बिंदु प्राप्त होगा?`,
      opts,
      opts,
      tIdx,
      `When x = ${x}, y = 3 × ${x} = ${y}, giving point (${x}, ${y}).`,
      `x = ${x} रखने पर y = ${y}, अतः बिंदु (${x}, ${y})।`,
    ]);
  }
}

export const MATH_BANK_PART2: ChapterEnrichmentPack[] = [
  {
    chapterId: 'math-ch8',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 · Ch 6 We Distribute, Yet Things Multiply',
    illustrationCaption: {
      en: 'Geometric area model illustrating (a + b)² = a² + 2ab + b² using four rectangles/squares.',
      hi: 'आयत व वर्ग के क्षेत्रफल द्वारा (a + b)² = a² + 2ab + b² का ज्यामितीय प्रदर्शन।',
    },
    realLifeApplications: {
      en: [
        'Fast mental squaring of numbers like 99² or 104² in commerce and competitive exams.',
        'Computing areas of expandable rectangular gardens and borders algebraically.',
      ],
      hi: [
        'व्यापार व परीक्षाओं में 99² या 104² जैसे वर्गों की त्वरित मानसिक गणना।',
        'आयताकार बगीचों व रास्तों का बीजीय क्षेत्रफल ज्ञात करने में।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'Why are expressions like (a + b)² = a² + 2ab + b² called "identities" instead of equations?', hi: '(a + b)² = a² + 2ab + b² को समीकरण के बजाय "सर्वसमिका" क्यों कहते हैं?' },
        answer: { en: 'An identity holds true for EVERY possible value of its variables, whereas an equation holds only for specific values.', hi: 'सर्वसमिका चर के प्रत्येक मान के लिए सत्य होती है, जबकि समीकरण केवल कुछ विशेष मानों के लिए।' },
      },
    ],
    mcqs: mathCh8Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch8', 'up-short-1', 'short', 'Easy', 'Multiply (x - 4) and (2x + 3).', '(x - 4) और (2x + 3) का गुणनफल ज्ञात करें।', '2x² - 5x - 12', '2x² - 5x - 12', 'x(2x+3) - 4(2x+3) = 2x² + 3x - 8x - 12.', '2x² + 3x - 8x - 12 = 2x² - 5x - 12।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch8', 'up-long-1', 'long', 'Medium', 'Simplify: (a + b)(2a - 3b + c) - (2a - 3b)c.', 'सरल करें: (a + b)(2a - 3b + c) - (2a - 3b)c।', '2a² - ab - 3b² - ac + 4bc', '2a² - ab - 3b² - ac + 4bc', 'Expand both products carefully and combine like terms.', 'दोनों गुणनफल फैलाकर समान पदों को जोड़ें/घटाएँ।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch8', 'up-hots-1', 'hots', 'Hard', 'Find (10.2 × 9.8) mentally using an algebraic identity.', 'बीजीय सर्वसमिका से 10.2 × 9.8 का मान निकालें।', '99.96', '99.96', '(10 + 0.2)(10 - 0.2) = 10² - 0.2² = 100 - 0.04 = 99.96.', '100 - 0.04 = 99.96।', 3),
    ],
  },
  {
    chapterId: 'math-ch9',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 2 · Ch 14 Area & Solids',
    illustrationCaption: {
      en: 'Surface area net and volume comparison of Cube, Cuboid, and Right Circular Cylinder.',
      hi: 'घन, घनाभ और लंब वृत्तीय बेलन के पृष्ठीय क्षेत्रफल एवं आयतन की तुलना।',
    },
    realLifeApplications: {
      en: [
        'Calculating paint required for room walls, wrapping paper for gift boxes, and water capacity of cylindrical overhead tanks.',
        'Manufacturing cylindrical tin cans, road rollers, and cardboard cartons.',
      ],
      hi: [
        'कमरे की दीवारों पर पेंट, गिफ्ट बॉक्स रैपिंग और बेलनाकार पानी की टंकी की क्षमता निकालना।',
        'सड़क रोलर व टिन के डिब्बों का निर्माण क्षेत्रफल ज्ञात करना।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What is the difference between surface area and volume?', hi: 'पृष्ठीय क्षेत्रफल और आयतन में क्या अंतर है?' },
        answer: { en: 'Surface area measures the outer 2D covering of a 3D solid (in sq. units), whereas volume measures the 3D space occupied inside it (in cubic units).', hi: 'पृष्ठीय क्षेत्रफल ठोस के बाहरी सतहों का क्षेत्रफल है, जबकि आयतन उसके भीतर के स्थान की माप है।' },
      },
    ],
    mcqs: mathCh9Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch9', 'up-short-1', 'short', 'Medium', 'A road roller makes 750 revolutions to level a road. Diameter = 84 cm, length = 1 m. Find road area.', 'एक रोड रोलर (व्यास 84 सेमी, लंबाई 1 मी) सड़क समतल करने में 750 चक्कर लगाता है। सड़क का क्षेत्रफल ज्ञात करें।', '1980 m²', '1980 मी²', 'r = 0.42 m, h = 1 m; CSA = 2×(22/7)×0.42×1 = 2.64 m²; 750 × 2.64 = 1980 m².', '1 चक्कर = 2.64 m² ⇒ 750 चक्कर = 1980 मी²।', 3),
      makeSubjectiveQuestion('mathematics', 'math-ch9', 'up-long-1', 'long', 'Hard', 'A rectangular paper 14 cm × 44 cm is rolled along its length to form a cylinder. Find its volume.', '14 सेमी × 44 सेमी के आयताकार कागज को लंबाई के अनुदिश मोड़कर बेलन बनाया गया। आयतन ज्ञात करें।', '2156 cm³', '2156 सेमी³', '2πr = 44 ⇒ r = 7 cm, h = 14 cm ⇒ V = (22/7)×7×7×14 = 2156 cm³.', 'त्रिज्या = 7 सेमी, ऊँचाई = 14 सेमी ⇒ आयतन = 2156 सेमी³।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch9', 'up-hots-1', 'hots', 'Hard', 'Compare the capacities of a cube of side 7 cm and a cylinder of diameter 7 cm and height 7 cm.', '7 सेमी भुजा वाले घन और 7 सेमी व्यास व 7 सेमी ऊँचाई वाले बेलन के आयतनों की तुलना करें।', 'Cube (343 cm³) has greater volume than Cylinder (269.5 cm³).', 'घन (343 सेमी³) का आयतन बेलन (269.5 सेमी³) से अधिक है।', 'V_cube = 7³ = 343 cm³; V_cyl = (22/7)×3.5²×7 = 269.5 cm³.', 'दोनों के आयतन अलग-अलग ज्ञात कर तुलना करें।', 3),
    ],
  },
  {
    chapterId: 'math-ch10',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 · Ch 2 Power Play',
    illustrationCaption: {
      en: 'Powers of 10 scale from sub-atomic nanometres (10⁻⁹) to astronomical distances (10¹¹).',
      hi: 'अति सूक्ष्म (10⁻⁹) से खगोलीय दूरियों (10¹¹) तक 10 की घातों का मानक पैमाना।',
    },
    realLifeApplications: {
      en: [
        'Expressing mass of Earth (5.97 × 10²⁴ kg) and size of viruses/bacteria (10⁻⁶ m) concisely.',
        'Computer storage scaling in powers of 2 (KB = 2¹⁰, MB = 2²⁰ bytes).',
      ],
      hi: [
        'पृथ्वी का द्रव्यमान (5.97 × 10²⁴ किग्रा) तथा बैक्टीरिया का आकार (10⁻⁶ मी) लिखने में।',
        'कंप्यूटर मेमोरी (KB = 2¹⁰ बाइट्स) की गणना में।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What does a negative exponent a⁻ⁿ mean?', hi: 'ऋणात्मक घातांक a⁻ⁿ का क्या अर्थ होता है?' },
        answer: { en: 'a⁻ⁿ is the reciprocal of aⁿ, i.e., 1 / aⁿ (for a ≠ 0).', hi: 'a⁻ⁿ का अर्थ aⁿ का व्युत्क्रम अर्थात् 1/aⁿ होता है।' },
      },
    ],
    mcqs: mathCh10Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch10', 'up-short-1', 'short', 'Easy', 'Express 3⁻¹ + 4⁻¹ + 5⁻¹ whole raised to power 0.', '(3⁻¹ + 4⁻¹ + 5⁻¹)⁰ का मान ज्ञात कीजिए।', '1', '1', 'Any non-zero base raised to power 0 equals 1.', 'शून्येतर आधार की घात 0 सदैव 1 होती है।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch10', 'up-long-1', 'long', 'Hard', 'Simplify: (25 × t⁻⁴) / (5⁻³ × 10 × t⁻⁸) where t ≠ 0.', 'सरल करें: (25 × t⁻⁴) / (5⁻³ × 10 × t⁻⁸)।', '(625 / 2) × t⁴', '(625 / 2) × t⁴', '5² × 5³ / (2 × 5) × t^(-4+8) = (5⁴/2)t⁴ = 625t⁴/2.', 'घातांक नियमों से 625t⁴/2 प्राप्त होता है।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch10', 'up-hots-1', 'hots', 'Hard', 'Compare 1.496 × 10¹¹ m (Sun–Earth) and 3.84 × 10⁸ m (Moon–Earth). How many times farther is the Sun?', 'सूर्य-पृथ्वी दूरी (1.496×10¹¹ मी) चंद्रमा-पृथ्वी दूरी (3.84×10⁸ मी) से लगभग कितने गुना है?', 'About 390 times farther.', 'लगभग 390 गुना दूर।', '(1.496 / 3.84) × 10³ ≈ 389.6 times.', 'अनुपात निकालने पर ~390 गुना।', 3),
    ],
  },
  {
    chapterId: 'math-ch11',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 1 & 2 · Ch 7 & Ch 10 Proportional Reasoning',
    illustrationCaption: {
      en: 'Direct variation (constant slope x/y = k) contrasted with inverse variation hyperbola (xy = k).',
      hi: 'प्रत्यक्ष समानुपात (x/y = k) और व्युत्क्रमानुपात (xy = k) का ग्राफ़ीय अंतर।',
    },
    realLifeApplications: {
      en: [
        'Scaling cooking ingredients for extra guests (direct proportion).',
        'Estimating construction crew size needed to complete a project faster (inverse proportion).',
      ],
      hi: [
        'अधिक मेहमानों के लिए भोजन सामग्री का अनुपात बढ़ाना (प्रत्यक्ष समानुपात)।',
        'कम समय में कार्य पूरा करने हेतु अधिक श्रमिकों की गणना (व्युत्क्रमानुपात)।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'How do you identify quickly whether a word problem is direct or inverse proportion?', hi: 'शब्द समस्या में प्रत्यक्ष या व्युत्क्रमानुपात कैसे पहचानें?' },
        answer: { en: 'If increasing A causes B to increase at the same rate, it is direct; if increasing A causes B to decrease so A×B stays constant, it is inverse.', hi: 'एक राशि बढ़ने पर दूसरी बढ़े तो प्रत्यक्ष, और एक बढ़ने पर दूसरी घटे तो व्युत्क्रमानुपात होता है।' },
      },
    ],
    mcqs: mathCh11Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch11', 'up-short-1', 'short', 'Easy', 'An electric pole 14 m high casts a shadow of 10 m. Find height of a tree casting a 15 m shadow at the same time.', '14 मी ऊँचा खंभा 10 मी परछाई बनाता है। उसी समय 15 मी परछाई बनाने वाले पेड़ की ऊँचाई क्या होगी?', '21 m', '21 मीटर', '14/10 = h/15 ⇒ h = 21 m.', 'प्रत्यक्ष अनुपात: h = (14×15)/10 = 21 मी।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch11', 'up-long-1', 'long', 'Medium', '2 persons could fit new windows in a house in 3 days. How many persons would be needed to fit them in 1 day?', '2 व्यक्ति 3 दिन में खिड़कियाँ लगाते हैं। 1 दिन में काम पूरा करने हेतु कितने व्यक्ति चाहिए?', '6 persons', '6 व्यक्ति', 'Inverse proportion: 2 × 3 = p × 1 ⇒ p = 6.', 'व्युत्क्रमानुपात से 2 × 3 = 6 व्यक्ति।', 3),
      makeSubjectiveQuestion('mathematics', 'math-ch11', 'up-hots-1', 'hots', 'Hard', 'Does a person’s age and weight always vary in direct proportion? Why or why not?', 'क्या व्यक्ति की आयु और उसका भार सदैव प्रत्यक्ष समानुपात में होते हैं?', 'No, because weight does not increase in a fixed constant ratio with age throughout life.', 'नहीं, क्योंकि आयु के साथ भार का अनुपात स्थिर नहीं रहता।', 'Direct proportion requires y/x to be strictly constant.', 'x/y सदैव स्थिर होना आवश्यक है।', 3),
    ],
  },
  {
    chapterId: 'math-ch12',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 2 · Ch 13 Algebra Play',
    illustrationCaption: {
      en: 'Factor tree breaking an algebraic polynomial into irreducible factors.',
      hi: 'बीजीय बहुपद को अखंडनीय गुणनखंडों में तोड़ने की विधि।',
    },
    realLifeApplications: {
      en: [
        'Finding side dimensions of rectangular rooms or gardens from quadratic area formulas.',
        'Simplifying complex engineering & physics rational expressions before substituting numbers.',
      ],
      hi: [
        'क्षेत्रफल के बीजीय व्यंजक से लंबाई और चौड़ाई ज्ञात करना।',
        'भौतिकी व इंजीनियरिंग सूत्रों को सरल बनाने में।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What are the four main methods to factorise algebraic expressions in Class 8?', hi: 'कक्षा 8 में गुणनखंड करने की चार प्रमुख विधियाँ कौन-सी हैं?' },
        answer: { en: '1. Common factor method, 2. Regrouping terms, 3. Using identities (a±b)², a²-b², 4. Splitting the middle term for x² + (a+b)x + ab.', hi: '1. सार्व गुणनखंड, 2. पुनः समूहन, 3. सर्वसमिकाएँ, 4. मध्य पद विभक्त करना।' },
      },
    ],
    mcqs: mathCh12Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch12', 'up-short-1', 'short', 'Medium', 'Factorise: a⁴ - b⁴.', 'गुणनखंड करें: a⁴ - b⁴।', '(a² + b²)(a - b)(a + b)', '(a² + b²)(a - b)(a + b)', 'Apply difference of squares twice.', 'दो बार a² - b² सूत्र लगाएँ।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch12', 'up-long-1', 'long', 'Medium', 'Divide 44(x⁴ - 5x³ - 24x²) by 11x(x - 8).', '44(x⁴ - 5x³ - 24x²) को 11x(x - 8) से भाग दीजिए।', '4x(x + 3)', '4x(x + 3)', 'Factor out x² ⇒ x²(x - 8)(x + 3); cancel 11x(x - 8).', 'अंश का गुणनखंड कर हर से काटने पर 4x(x+3) बचता है।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch12', 'up-hots-1', 'hots', 'Hard', 'Find the common mistake in (x + 5)² = x² + 25 and write the correct expansion.', '(x + 5)² = x² + 25 में सामान्य त्रुटि पहचानकर सही रूप लिखें।', 'Missing middle term 10x; correct is x² + 10x + 25.', 'मध्य पद 10x छूट गया है; सही उत्तर x² + 10x + 25 है।', '(a + b)² = a² + 2ab + b².', 'सर्वसमिका से 2ab पद आवश्यक है।', 3),
    ],
  },
  {
    chapterId: 'math-ch13',
    subjectId: 'mathematics',
    ncert2026Ref: 'Ganita Prakash Part 2 · Ch 12 Tales by Dots and Lines',
    illustrationCaption: {
      en: 'First-quadrant Cartesian coordinate grid showing independent x-axis and dependent y-axis.',
      hi: 'प्रथम चतुर्थांश कार्तीय तल पर x-अक्ष और y-अक्ष के निर्देशांक।',
    },
    realLifeApplications: {
      en: [
        'Patient fever temperature charts in hospitals and GPS map latitude-longitude grids.',
        'Simple interest vs deposit amount straight-line bank graphs.',
      ],
      hi: [
        'अस्पतालों में मरीज के तापमान का ग्राफ और मानचित्र निर्देशांक प्रणाली।',
        'बैंक जमा राशि बनाम ब्याज का सरल रेखीय ग्राफ।',
      ],
    },
    importantQnA: [
      {
        question: { en: 'What is the difference between independent and dependent variables on a graph?', hi: 'ग्राफ में स्वतंत्र और आश्रित चर क्या होते हैं?' },
        answer: { en: 'The independent variable (plotted on x-axis) can be chosen freely, while the dependent variable (y-axis) changes according to it.', hi: 'स्वतंत्र चर (x-अक्ष) अपनी इच्छा से चुना जाता है, जबकि आश्रित चर (y-अक्ष) उस पर निर्भर करता है।' },
      },
    ],
    mcqs: mathCh13Mcqs,
    extraQuestions: [
      makeSubjectiveQuestion('mathematics', 'math-ch13', 'up-short-1', 'short', 'Easy', 'Check if points (1, 2), (2, 4), (3, 6), (4, 8) lie on a straight line passing through origin.', 'जाँचें कि (1,2), (2,4), (3,6), (4,8) मूल बिंदु से जाने वाली सरल रेखा पर हैं या नहीं।', 'Yes, they satisfy y = 2x and pass through (0, 0).', 'हाँ, ये y = 2x का पालन करते हैं और मूल बिंदु से गुजरते हैं।', 'Constant ratio y/x = 2.', 'प्रत्येक बिंदु के लिए y/x = 2 स्थिर है।', 2),
      makeSubjectiveQuestion('mathematics', 'math-ch13', 'up-long-1', 'long', 'Medium', 'Ajit rides a scooter at constant speed 30 km/h. List coordinates for 1, 2, 3, 4 hours and find time to travel 75 km.', 'अजीत 30 किमी/घंटा की चाल से चलता है। 1 से 4 घंटे के निर्देशांक लिखें और 75 किमी जाने का समय बताएँ।', '(1,30), (2,60), (3,90), (4,120); Time for 75 km = 2.5 hours.', '(1,30), (2,60), (3,90), (4,120); 75 किमी में समय = 2.5 घंटे।', 'Time = Distance / Speed = 75 / 30 = 2.5 h.', 'समय = 75 / 30 = 2.5 घंटे।', 4),
      makeSubjectiveQuestion('mathematics', 'math-ch13', 'up-hots-1', 'hots', 'Hard', 'Are the points (4, 2) and (2, 4) at the same position on the Cartesian plane? Explain.', 'क्या बिंदु (4, 2) और (2, 4) कार्तीय तल में एक ही स्थान पर होते हैं? स्पष्ट करें।', 'No; order matters! (4, 2) is 4 units along x and 2 along y, whereas (2, 4) is 2 along x and 4 along y.', 'नहीं; (4,2) और (2,4) अलग-अलग स्थान हैं क्योंकि क्रम महत्वपूर्ण है।', 'Ordered pairs (x, y) ≠ (y, x) unless x = y.', 'जब तक x = y न हो, क्रमित युग्म भिन्न होते हैं।', 3),
    ],
  },
];
