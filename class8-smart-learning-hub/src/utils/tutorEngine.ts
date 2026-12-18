import type { ChapterContent, Language, TutorLevel } from '../types/learning';
import { solveLinearEquation } from './mathEngine';

export interface TutorResponse {
  source: 'local' | 'gemini';
  title: string;
  explanation: string;
  steps?: string[];
  dailyLifeExample: string;
  hint: string;
  followUpQuestions: string[];
  practiceQuestion: {
    prompt: string;
    answer: string;
  };
}

export function generateLocalTutorResponse(
  query: string,
  level: TutorLevel,
  language: Language,
  chapters: ChapterContent[],
  mode: 'explain' | 'hint' | 'wrong_answer' | 'practice' = 'explain'
): TutorResponse {
  const qLower = query.toLowerCase().trim();

  // 1. Check if the user typed a linear equation like "3x + 5 = 2x + 12" or "2x - 4 = 10"
  const eqMatch = qLower.replace(/\s+/g, '').match(/^(-?\d*)x([+-]\d+)?=(-?\d*)x?([+-]\d+)?$/);
  if (eqMatch) {
    const parseCoeff = (s: string | undefined) => {
      if (s === undefined || s === '') return 1;
      if (s === '-') return -1;
      return Number(s);
    };
    const hasRightX = qLower.split('=')[1]?.includes('x');
    const a = parseCoeff(eqMatch[1]);
    const b = eqMatch[2] ? Number(eqMatch[2]) : 0;
    const c = hasRightX ? parseCoeff(eqMatch[3]) : 0;
    const d = hasRightX
      ? eqMatch[4]
        ? Number(eqMatch[4])
        : 0
      : eqMatch[3]
      ? Number(eqMatch[3])
      : 0;
    const sol = solveLinearEquation(a, b, c, d);
    return {
      source: 'local',
      title: language === 'hi' ? 'रैखिक समीकरण का चरणबद्ध हल' : 'Step-by-Step Linear Equation Solution',
      explanation:
        language === 'hi'
          ? 'एक चर वाले रैखिक समीकरण को हल करने के लिए हम तराजू के नियम का उपयोग करते हैं: जो क्रिया बाएँ पक्ष में करें, वही दाएँ पक्ष में करें या पदों का पक्षांतरण (sign बदलकर) करें।'
          : 'To solve a linear equation in one variable, imagine a balanced weighing scale. Move variable terms (with x) to one side and constant numbers to the other by changing their signs.',
      steps: language === 'hi' ? sol.stepsHi : sol.stepsEn,
      dailyLifeExample:
        language === 'hi'
          ? 'जैसे दुकान पर एक थैले में रखे सेबों का वजन निकालने के लिए दोनों पलड़ों से बराबर वजन हटाया जाता है।'
          : 'Just like removing equal weights from both pans of a balance scale to find the weight of an unknown packet.',
      hint:
        language === 'hi'
          ? 'संकेत: पहले x वाले सभी पदों को बाएँ पक्ष में इकट्ठा करें।'
          : 'Hint: Start by grouping all terms containing x on the Left Hand Side (LHS).',
      followUpQuestions:
        language === 'hi'
          ? ['क्या आप जाँच कर सकते हैं कि x का मान समीकरण को संतुष्ट करता है?', 'यदि +5 को दाएँ पक्ष में ले जाएँ तो उसका चिह्न क्या होगा?']
          : ['Can you verify your answer by substituting x back into LHS and RHS?', 'What sign does +5 take when transposed to the RHS?'],
      practiceQuestion: {
        prompt: language === 'hi' ? 'अभ्यास प्रश्न: 4x - 7 = 2x + 5 को हल करें।' : 'Practice Question: Solve 4x - 7 = 2x + 5.',
        answer: language === 'hi' ? 'x = 6 (क्योंकि 2x = 12)' : 'x = 6 (since 4x - 2x = 5 + 7 => 2x = 12)',
      },
    };
  }

  // 2. Search across all NCERT chapters for best keyword match
  let bestChapter: ChapterContent | null = null;
  let bestScore = 0;
  const words = qLower.split(/\s+/).filter((w) => w.length > 2);

  for (const ch of chapters) {
    const haystack = [
      ch.title.en,
      ch.title.hi,
      ch.introduction.en,
      ch.introduction.hi,
      ...ch.definitions.map((d) => `${d.term.en} ${d.meaning.en} ${d.term.hi} ${d.meaning.hi}`),
      ...ch.detailedNotes.en,
      ...ch.detailedNotes.hi,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const w of words) {
      if (haystack.includes(w)) score += 1;
    }
    if (ch.title.en.toLowerCase().includes(qLower) || ch.title.hi.includes(query)) score += 5;
    if (score > bestScore) {
      bestScore = score;
      bestChapter = ch;
    }
  }

  if (bestChapter && bestScore > 0) {
    const firstDef = bestChapter.definitions[0];
    const firstNote = language === 'hi' ? bestChapter.detailedNotes.hi[0] : bestChapter.detailedNotes.en[0];
    const secondNote = language === 'hi' ? bestChapter.detailedNotes.hi[1] : bestChapter.detailedNotes.en[1];
    const firstExample = bestChapter.solvedExamples[0];
    const sampleQ = bestChapter.questions[0];

    const levelPrefix =
      level === 'Basic'
        ? language === 'hi'
          ? 'सरल स्तर (Basic): '
          : 'Simple Foundation: '
        : level === 'Advanced'
        ? language === 'hi'
          ? 'उन्नत/ओलंपियाड स्तर (Advanced): '
          : 'Advanced HOTS Insight: '
        : '';

    const modeNote =
      mode === 'wrong_answer'
        ? language === 'hi'
          ? 'गलती सुधार विश्लेषण: अक्सर छात्र मुख्य परिभाषा और इकाई (unit) में भ्रमित हो जाते हैं। नीचे दिए गए चरणों से सही अवधारणा समझें।'
          : 'Mistake Analysis: Students commonly confuse the core rule or unit here. Review the key NCERT rule below before re-trying.'
        : '';

    return {
      source: 'local',
      title: `${bestChapter.title[language]} (${bestChapter.bookRef})`,
      explanation: `${levelPrefix}${modeNote ? modeNote + ' ' : ''}${bestChapter.introduction[language]} ${
        firstDef ? `${firstDef.term[language]}: ${firstDef.meaning[language]}` : ''
      }`,
      steps: [
        firstNote || bestChapter.concepts[0]?.detail[language] || '',
        secondNote || bestChapter.concepts[1]?.detail[language] || '',
        firstExample ? `${firstExample.problem[language]} -> ${firstExample.solution[language]}` : '',
      ].filter(Boolean),
      dailyLifeExample:
        bestChapter.importantFacts[language][0] ||
        (language === 'hi'
          ? 'दैनिक जीवन में हम अपने आसपास इस वैज्ञानिक/गणितीय सिद्धांत का प्रयोग हर दिन देखते हैं।'
          : 'You can observe this NCERT principle in action in everyday household and school activities.'),
      hint:
        language === 'hi'
          ? `संकेत: मुख्य सूत्र या परिभाषा "${firstDef?.term.hi || bestChapter.title.hi}" को ध्यान से पढ़ें।`
          : `Hint: Focus on the core definition of "${firstDef?.term.en || bestChapter.title.en}" before looking at the final answer.`,
      followUpQuestions:
        language === 'hi'
          ? [
              `क्या आप "${bestChapter.title.hi}" से एक और उदाहरण देखना चाहेंगे?`,
              'क्या हम इस अध्याय का 5 प्रश्नों का त्वरित परीक्षण शुरू करें?',
            ]
          : [
              `Would you like another solved example from "${bestChapter.title.en}"?`,
              'Should we test your understanding with a practice question from this chapter?',
            ],
      practiceQuestion: {
        prompt: sampleQ
          ? sampleQ.question[language]
          : language === 'hi'
          ? `${bestChapter.title.hi} के मुख्य बिंदु लिखिए।`
          : `Explain one key principle from ${bestChapter.title.en}.`,
        answer: sampleQ
          ? sampleQ.answer[language]
          : bestChapter.revisionSummary[language][0] || '',
      },
    };
  }

  // 3. Thoughtful general Class 8 Teacher response when query is broad
  return {
    source: 'local',
    title: language === 'hi' ? 'विश्वेन्द्र सर मार्गदर्शन — स्मार्ट ट्यूटर' : 'Guided Study Support — Class 8 Tutor',
    explanation:
      language === 'hi'
        ? `बहुत अच्छा प्रश्न! "${query}" को समझने के लिए सबसे पहले मुख्य शब्दों को पहचानें और उन्हें अपने NCERT कक्षा 8 के विषय (गणित, विज्ञान, सामाजिक विज्ञान, अंग्रेजी या हिंदी) से जोड़ें। आप कोई समीकरण (जैसे 3x + 4 = 19) या अध्याय का नाम लिखकर भी चरणबद्ध उत्तर पा सकते हैं।`
        : `Great question! To master "${query}" at the ${level} level, break the problem into: (1) Given facts, (2) NCERT rule or formula involved, and (3) Step-by-step reasoning. Try entering a topic like "Force and Pressure", "Rational Numbers", "Microorganisms", or an equation like "3x + 5 = 17".`,
    steps:
      language === 'hi'
        ? [
            'चरण 1: प्रश्न में दी गई जानकारी और पूछे गए उत्तर को अलग-अलग लिखें।',
            'चरण 2: संबंधित NCERT अध्याय के सूत्र या परिभाषा का चयन करें।',
            'चरण 3: प्राप्त उत्तर की इकाइयों (units) और तर्क की जाँच करें।',
          ]
        : [
            'Step 1: Identify what is given and what needs to be found.',
            'Step 2: Recall the matching NCERT Class 8 concept, law, or formula.',
            'Step 3: Solve step-by-step and verify units or reasonableness.',
          ],
    dailyLifeExample:
      language === 'hi'
        ? 'जैसे रसोई में प्रेशर कुकर दाब और क्वथनांक का उदाहरण है, और बाज़ार में छूट (Discount) प्रतिशत गणित का उदाहरण है।'
        : 'For example, a pressure cooker demonstrates force & pressure, while store discounts apply percentage calculations.',
    hint:
      language === 'hi'
        ? 'संकेत: अपने प्रश्न में विषय या अध्याय का नाम जोड़ें।'
        : 'Hint: Include the specific chapter keyword (e.g., Friction, Cell, Sound, Square Root, Constitution).',
    followUpQuestions:
      language === 'hi'
        ? ['आप किस विषय में सहायता चाहते हैं — गणित या विज्ञान?', 'क्या आप इस विषय का अभ्यास प्रश्न हल करना चाहेंगे?']
        : ['Which NCERT subject is this question from — Mathematics, Science, or Social Science?', 'Would you like a practice question at your current level?'],
    practiceQuestion: {
      prompt:
        language === 'hi'
          ? 'त्वरित अभ्यास: यदि बल समान रहे और क्षेत्रफल आधा हो जाए, तो दाब पर क्या प्रभाव पड़ेगा?'
          : 'Quick Practice: If Force stays constant and Area is halved, what happens to Pressure?',
      answer:
        language === 'hi'
          ? 'दाब दोगुना हो जाता है (Pressure = Force / Area)।'
          : 'Pressure doubles, because Pressure = Force / Area.',
    },
  };
}
