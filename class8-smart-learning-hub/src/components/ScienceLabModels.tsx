import type { BilingualText } from '../types/learning';

export interface ScienceExperimentMeta {
  id: string;
  title: BilingualText;
  steps: string[];
  safetyNotice: string;
  concept: BilingualText;
  knowledgeCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const SCIENCE_EXPERIMENTS: ScienceExperimentMeta[] = [
  {
    id: 'force_pressure',
    title: { en: '1. Force and Pressure Simulator', hi: '1. बल तथा दाब सिमुलेटर' },
    steps: [
      'Select Applied Force (N) using the force slider.',
      'Adjust Contact Area (m²) between sharp edge and wide base.',
      'Observe sponge compression and calculated Pressure (Pa = F / A).',
    ],
    safetyNotice: 'Virtual Simulation: Real heavy weights can crush fingers; always place blocks securely on level lab benches.',
    concept: { en: 'Pressure increases directly with Force and inversely with Contact Area (P = F / A).', hi: 'समान बल लगाने पर क्षेत्रफल कम करने से दाब बढ़ जाता है।' },
    knowledgeCheck: {
      question: 'If 200 N force acts on an area of 0.25 m², what is the pressure?',
      options: ['50 Pa', '400 Pa', '800 Pa', '200 Pa'],
      correctIndex: 2,
      explanation: 'P = F / A = 200 / 0.25 = 800 Pa.',
    },
  },
  {
    id: 'friction_exp',
    title: { en: '2. Friction Experiment', hi: '2. घर्षण प्रयोग' },
    steps: [
      'Choose a surface: Ice, Polished Wood, Carpet, or Sandpaper.',
      'Adjust the mass of the wooden block (kg).',
      'Read the spring balance pull force (N) needed to start sliding.',
    ],
    safetyNotice: 'Virtual Simulation: In a physical lab, avoid snapping spring balances beyond maximum scale rating.',
    concept: { en: 'Rougher surfaces have greater microscopic interlocking, increasing sliding friction.', hi: 'खुरदरी सतहों पर अंतःबंधन अधिक होने से घर्षण बल बढ़ जाता है।' },
    knowledgeCheck: {
      question: 'Which surface produces the LEAST sliding friction?',
      options: ['Sandpaper', 'Carpet', 'Polished Ice', 'Brick Floor'],
      correctIndex: 2,
      explanation: 'Ice has minimal surface irregularities, giving the lowest friction.',
    },
  },
  {
    id: 'sound_wave',
    title: { en: '3. Sound Wave Simulator', hi: '3. ध्वनि तरंग सिमुलेटर' },
    steps: [
      'Vary Frequency (Hz) to observe pitch & wavelength change.',
      'Vary Amplitude (mm) to observe loudness & wave height.',
      'Toggle Vacuum Pump to verify sound requires a material medium.',
    ],
    safetyNotice: 'Virtual Simulation: Never expose ears to high-decibel physical speakers (> 85 dB).',
    concept: { en: 'Pitch is determined by frequency (Hz), while loudness is proportional to amplitude².', hi: 'तारत्व आवृत्ति पर और प्रबलता आयाम के वर्ग पर निर्भर करती है।' },
    knowledgeCheck: {
      question: 'If frequency increases from 250 Hz to 1000 Hz, the sound becomes:',
      options: ['Louder', 'Shriller (Higher Pitch)', 'Inaudible', 'Slower'],
      correctIndex: 1,
      explanation: 'Higher frequency produces higher pitch (shriller sound).',
    },
  },
  {
    id: 'light_optics',
    title: { en: '4. Light Reflection & Refraction', hi: '4. प्रकाश परावर्तन एवं अपवर्तन' },
    steps: [
      'Drag the Incident Ray angle slider (10° to 80°).',
      'Verify ∠i = ∠r on the plane mirror.',
      'Switch to Glass Slab mode to observe bending toward the normal.',
    ],
    safetyNotice: 'Virtual Simulation: Never aim real laser pointers directly into eyes or reflective mirrors toward faces.',
    concept: { en: 'Angle of incidence equals angle of reflection (∠i = ∠r). Entering a denser medium bends light toward the normal.', hi: 'आपतन कोण = परावर्तन कोण। सघन माध्यम में प्रकाश अभिलंब की ओर मुड़ता है।' },
    knowledgeCheck: {
      question: 'If a ray hits a mirror at 30° to the normal, what is the angle between incident and reflected rays?',
      options: ['30°', '60°', '90°', '120°'],
      correctIndex: 1,
      explanation: '∠i = 30° and ∠r = 30°, so total angle = 30° + 30° = 60°.',
    },
  },
  {
    id: 'electric_circuit',
    title: { en: '5. Electricity Circuit & Liquid Tester', hi: '5. विद्युत परिपथ एवं द्रव चालकता' },
    steps: [
      'Close the circuit switch and choose a test liquid.',
      'Compare Distilled Water, Tap Water, Lemon Juice, and Salt Solution.',
      'Observe LED brightness and gas bubbles at electrodes.',
    ],
    safetyNotice: 'Virtual Simulation: Real liquid conductivity tests must ONLY use low-voltage batteries (3V–9V), NEVER wall AC mains!',
    concept: { en: 'Acids, bases, and salt solutions contain free ions that conduct electric current and cause chemical effects.', hi: 'अम्ल, क्षार और लवण विलयन आयनों के कारण विद्युत के सुचालक होते हैं।' },
    knowledgeCheck: {
      question: 'Which liquid makes the LED glow brightest in an NCERT tester?',
      options: ['Distilled water', 'Vegetable oil', 'Salt water / Lemon juice', 'Kerosene'],
      correctIndex: 2,
      explanation: 'Dissolved salt and citric acid provide abundant ions for conduction.',
    },
  },
  {
    id: 'chem_reaction',
    title: { en: '6. Chemical Reaction Demonstrator', hi: '6. रासायनिक अभिक्रिया प्रदर्शक' },
    steps: [
      'Select reaction: Iron + Copper Sulphate OR Magnesium + Oxygen OR Zinc + Acid.',
      'Click "Mix Reactants" and record colour/gas observations.',
      'Read the balanced word/chemical equation.',
    ],
    safetyNotice: 'Virtual Simulation: Wear safety goggles and use tongs when handling acids or burning magnesium in a real lab.',
    concept: { en: 'A more reactive metal (Fe) displaces a less reactive metal (Cu) from its salt solution (CuSO₄).', hi: 'अधिक अभिक्रियाशील धातु कम अभिक्रियाशील धातु को उसके विलयन से विस्थापित कर देती है।' },
    knowledgeCheck: {
      question: 'What colour does blue CuSO₄ solution turn when an iron nail is dipped in it?',
      options: ['Red', 'Pale Green (FeSO₄)', 'Colourless', 'Black'],
      correctIndex: 1,
      explanation: 'Iron displaces copper, forming pale green Iron Sulphate (FeSO₄) and brown copper deposit.',
    },
  },
  {
    id: 'metals_nonmetals',
    title: { en: '7. Metals and Non-Metals Explorer', hi: '7. धातु एवं अधातु अन्वेषक' },
    steps: [
      'Select sample: Copper, Iron, Sodium, Sulphur, or Carbon (Graphite).',
      'Test Malleability, Sonority, Electrical Conductivity, and Oxide Nature.',
      'Compare metal vs non-metal properties in the table.',
    ],
    safetyNotice: 'Virtual Simulation: Sodium reacts violently with water/air and is kept in kerosene in real labs.',
    concept: { en: 'Metals are malleable, ductile, sonorous, and form basic oxides; non-metals generally form acidic oxides.', hi: 'धातुएँ आघातवर्ध्य, तन्य व ध्वानिक होती हैं; अधातु भंगुर होती हैं।' },
    knowledgeCheck: {
      question: 'Which non-metal is a good conductor of electricity?',
      options: ['Sulphur', 'Phosphorus', 'Graphite (Carbon)', 'Iodine'],
      correctIndex: 2,
      explanation: 'Graphite conducts electricity despite being a non-metal.',
    },
  },
  {
    id: 'cell_explorer',
    title: { en: '8. Cell Structure Explorer', hi: '8. कोशिका संरचना अन्वेषक' },
    steps: [
      'Toggle between Plant Cell and Animal Cell.',
      'Click organelles (Nucleus, Mitochondria, Chloroplast, Vacuole, Cell Wall).',
      'Compare structures unique to plants.',
    ],
    safetyNotice: 'Virtual Simulation: Handle glass microscope slides and methylene blue/safranin stains carefully in real labs.',
    concept: { en: 'Plant cells possess a rigid cell wall, chloroplasts, and a large central vacuole absent in animal cells.', hi: 'पादप कोशिका में कोशिका भित्ति, हरितलवक और बड़ी रिक्तिका होती है।' },
    knowledgeCheck: {
      question: 'Which organelle is known as the "control centre" of the cell?',
      options: ['Vacuole', 'Nucleus', 'Golgi body', 'Cell wall'],
      correctIndex: 1,
      explanation: 'The nucleus regulates cellular activities and houses chromosomes/genes.',
    },
  },
  {
    id: 'microbes_lab',
    title: { en: '9. Microorganism Explorer', hi: '9. सूक्ष्मजीव अन्वेषक' },
    steps: [
      'Select group: Bacteria, Fungi (Yeast), Algae (Spirogyra), Protozoa (Amoeba), or Virus.',
      'Inspect shape, habitat, and whether friendly or pathogenic.',
    ],
    safetyNotice: 'Virtual Simulation: Always wash hands with soap after handling soil or pond water samples.',
    concept: { en: 'Bacteria and fungi help in curd, bread, nitrogen fixation, and decomposition; pathogens cause communicable diseases.', hi: 'सूक्ष्मजीव दही, ब्रेड, एंटीबायोटिक और नाइट्रोजन स्थिरीकरण में सहायक हैं।' },
    knowledgeCheck: {
      question: 'Which microorganism fixes atmospheric nitrogen in leguminous root nodules?',
      options: ['Lactobacillus', 'Rhizobium', 'Amoeba', 'Penicillium'],
      correctIndex: 1,
      explanation: 'Rhizobium lives symbiotically in root nodules of peas and beans.',
    },
  },
  {
    id: 'reproduction_lab',
    title: { en: '10. Reproduction in Animals Module', hi: '10. जंतुओं में जनन मॉड्यूल' },
    steps: [
      'Select organism: Amoeba (Binary Fission), Hydra (Budding), or Frog (Metamorphosis).',
      'Step through Stage 1 to Stage 4 of the life cycle.',
    ],
    safetyNotice: 'Virtual Simulation: Observe pond tadpoles ethically without disturbing natural habitats.',
    concept: { en: 'Asexual reproduction involves a single parent; sexual reproduction involves fusion of gametes.', hi: 'अलैंगिक जनन में एक जनक भाग लेता है जबकि लैंगिक जनन में युग्मकों का संलयन होता है।' },
    knowledgeCheck: {
      question: 'In which organism does asexual reproduction occur via budding?',
      options: ['Amoeba', 'Hydra', 'Frog', 'Earthworm'],
      correctIndex: 1,
      explanation: 'Hydra develops external bulges called buds that grow into new individuals.',
    },
  },
  {
    id: 'adolescence_lab',
    title: { en: '11. Adolescence & Endocrine Module', hi: '11. किशोरावस्था एवं हार्मोन मॉड्यूल' },
    steps: [
      'Inspect Endocrine Glands: Pituitary, Thyroid, Adrenal, Pancreas.',
      'View target hormone, function, and deficiency disorder.',
    ],
    safetyNotice: 'Educational Model: Consult qualified doctors for any real endocrine or nutritional health questions.',
    concept: { en: 'Endocrine glands release hormones directly into blood to coordinate growth, metabolism, and stress response.', hi: 'अंतःस्रावी ग्रंथियाँ सीधे रक्त में हार्मोन स्रावित करती हैं।' },
    knowledgeCheck: {
      question: 'Deficiency of iodine in diet causes goitre due to low production of:',
      options: ['Insulin', 'Thyroxine', 'Adrenaline', 'Growth hormone'],
      correctIndex: 1,
      explanation: 'Thyroid gland needs iodine to synthesize thyroxine.',
    },
  },
  {
    id: 'crop_sim',
    title: { en: '12. Crop Production Simulator', hi: '12. फसल उत्पादन सिमुलेटर' },
    steps: [
      'Choose season (Kharif / Rabi), fertilizer type (Organic Manure / Urea), and irrigation (Flood / Drip).',
      'Run simulation to evaluate crop yield & soil sustainability.',
    ],
    safetyNotice: 'Virtual Simulation: Handle real agricultural fertilizers/weedicides with gloves and masks.',
    concept: { en: 'Organic manure + drip irrigation maintains long-term soil humus and conserves water.', hi: 'जैविक खाद और ड्रिप सिंचाई मिट्टी की उर्वरता और जल दोनों बचाते हैं।' },
    knowledgeCheck: {
      question: 'Which practice naturally restores nitrogen in soil between cereal crops?',
      options: ['Continuous wheat', 'Crop rotation with legumes', 'Excessive flooding', 'Burning stubble'],
      correctIndex: 1,
      explanation: 'Legumes host Rhizobium bacteria that replenish soil nitrates.',
    },
  },
  {
    id: 'combustion_sim',
    title: { en: '13. Combustion & Fire Triangle Lab', hi: '13. दहन एवं अग्नि त्रिकोण प्रयोग' },
    steps: [
      'Toggle Fuel, Oxygen (Air), and Heat (above Ignition Temp).',
      'Observe how removing any ONE element extinguishes combustion.',
    ],
    safetyNotice: 'Virtual Simulation: NEVER play with real matches, fuels, or flames without adult supervision.',
    concept: { en: 'Combustion requires Fuel + Oxygen + Ignition Temperature simultaneously.', hi: 'दहन के लिए ईंधन, ऑक्सीजन और ज्वलन ताप तीनों आवश्यक हैं।' },
    knowledgeCheck: {
      question: 'Why does wrapping a blanket around a person whose clothes caught fire extinguish the flames?',
      options: ['Adds fuel', 'Cuts off oxygen supply', 'Increases ignition temp', 'Produces methane'],
      correctIndex: 1,
      explanation: 'The blanket blocks atmospheric oxygen from reaching the fire.',
    },
  },
  {
    id: 'pollution_lab',
    title: { en: '14. Pollution & Conservation Explorer', hi: '14. प्रदूषण एवं संरक्षण अन्वेषक' },
    steps: [
      'Adjust Green Cover (%) and Clean Energy (%) sliders.',
      'Observe estimated Air Quality Index (AQI) and CO₂ trend.',
    ],
    safetyNotice: 'Educational Simulator: Based on simplified environmental impact relationships for Class 8 learning.',
    concept: { en: 'Reducing fossil fuel emissions and increasing reforestation lowers greenhouse warming and improves air quality.', hi: 'स्वच्छ ऊर्जा और वृक्षारोपण हरितगृह प्रभाव को कम करते हैं।' },
    knowledgeCheck: {
      question: 'Which gas is primarily responsible for the Greenhouse Effect & global warming?',
      options: ['Nitrogen', 'Oxygen', 'Carbon dioxide (CO₂)', 'Argon'],
      correctIndex: 2,
      explanation: 'Excess CO₂ traps outgoing infrared heat in Earth’s atmosphere.',
    },
  },
  {
    id: 'solar_system',
    title: { en: '15. Solar System Explorer', hi: '15. सौरमंडल अन्वेषक' },
    steps: [
      'Click any planet (Mercury to Neptune) to inspect orbit, moons, and unique NCERT facts.',
      'Toggle Moon Phase slider to view New Moon to Full Moon.',
    ],
    safetyNotice: 'Virtual Simulation: Never look directly at the real Sun without certified solar eclipse filters.',
    concept: { en: 'Inner rocky planets (Mercury–Mars) orbit faster than outer gas/ice giants (Jupiter–Neptune).', hi: 'सूर्य के निकट के ग्रह (बुध-मंगल) बाहरी ग्रहों की तुलना में तेज़ी से परिक्रमा करते हैं।' },
    knowledgeCheck: {
      question: 'Which planet has density less than water and prominent icy rings?',
      options: ['Jupiter', 'Saturn', 'Uranus', 'Mars'],
      correctIndex: 1,
      explanation: 'Saturn is the least dense planet in our Solar System.',
    },
  },
  {
    id: 'human_body',
    title: { en: '16. Human Body Learning Models', hi: '16. मानव शरीर तंत्र मॉडल' },
    steps: [
      'Switch between Respiratory, Circulatory, Digestive, and Nervous systems.',
      'Click key organs to review structure and physiological function.',
    ],
    safetyNotice: 'Educational Anatomy Model: Simplified instructional diagrams for Class 8 biology.',
    concept: { en: 'Human organ systems work in coordination: lungs exchange gases, heart pumps blood, stomach/intestines digest food, brain coordinates signals.', hi: 'मानव शरीर के श्वसन, परिसंचरण, पाचन और तंत्रिका तंत्र मिलकर कार्य करते हैं।' },
    knowledgeCheck: {
      question: 'Where does exchange of oxygen and carbon dioxide occur in the human lungs?',
      options: ['Trachea', 'Alveoli', 'Diaphragm', 'Esophagus'],
      correctIndex: 1,
      explanation: 'Tiny air sacs called alveoli provide massive surface area for gas exchange.',
    },
  },
];
