import type { SubjectMeta } from '../types/learning';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'mathematics',
    name: { en: 'Mathematics', hi: 'गणित' },
    description: {
      en: 'NCERT Class 8 Mathematics — Rational numbers, algebra, geometry, mensuration, data & graphs.',
      hi: 'एनसीईआरटी कक्षा 8 गणित — परिमेय संख्याएँ, बीजगणित, ज्यामिति, क्षेत्रमिति एवं आलेख।',
    },
    accentColor: '#2563EB',
    ncertBooks: 'NCERT Mathematics Class VIII',
  },
  {
    id: 'science',
    name: { en: 'Science', hi: 'विज्ञान' },
    description: {
      en: 'NCERT Class 8 Science — Crop science, microbes, materials, force, sound, electricity & light.',
      hi: 'एनसीईआरटी कक्षा 8 विज्ञान — फसल उत्पादन, सूक्ष्मजीव, बल, ध्वनि, विद्युत एवं प्रकाश।',
    },
    accentColor: '#7C3AED',
    ncertBooks: 'NCERT Science Class VIII',
  },
  {
    id: 'social_science',
    name: { en: 'Social Science', hi: 'सामाजिक विज्ञान' },
    description: {
      en: 'History (Our Pasts III), Geography (Resources & Development), and Social & Political Life III.',
      hi: 'इतिहास (हमारे अतीत-III), भूगोल (संसाधन एवं विकास) और सामाजिक एवं राजनीतिक जीवन-III।',
    },
    accentColor: '#0284C7',
    ncertBooks: 'Our Pasts III · Resources & Development · Social & Political Life III',
  },
  {
    id: 'english',
    name: { en: 'English', hi: 'अंग्रेजी' },
    description: {
      en: 'NCERT Honeydew & It So Happened — Prose, poetry, comprehension, grammar & writing.',
      hi: 'एनसीईआरटी हनीड्यू और इट सो हैपन्ड — गद्य, काव्य, व्याकरण एवं लेखन।',
    },
    accentColor: '#4F46E5',
    ncertBooks: 'Honeydew · It So Happened',
  },
  {
    id: 'hindi',
    name: { en: 'Hindi', hi: 'हिन्दी' },
    description: {
      en: 'NCERT Vasant Bhag 3 — गद्य, पद्य, व्याकरण एवं रचनात्मक लेखन।',
      hi: 'एनसीईआरटी वसंत भाग 3 — गद्य, पद्य, व्याकरण एवं रचनात्मक लेखन।',
    },
    accentColor: '#6D28D9',
    ncertBooks: 'वसंत भाग 3 (NCERT Class VIII)',
  },
  {
    id: 'sanskrit',
    name: { en: 'Sanskrit (Optional)', hi: 'संस्कृत (वैकल्पिक)' },
    description: {
      en: 'NCERT Ruchira Bhag 3 — सुभाषितानि, श्लोक, शब्दरूप एवं धातुरूप अभ्यास।',
      hi: 'एनसीईआरटी रुचिरा भाग 3 — सुभाषितानि, श्लोक, शब्दरूप एवं धातुरूप अभ्यास।',
    },
    accentColor: '#1D4ED8',
    ncertBooks: 'रुचिरा भाग 3 (NCERT Class VIII)',
  },
  {
    id: 'computer_science',
    name: { en: 'Computer Science', hi: 'कंप्यूटर विज्ञान' },
    description: {
      en: 'CBSE Class 8 Coding & Digital Systems — Networking, HTML/CSS, Python, Databases & AI.',
      hi: 'कक्षा 8 कोडिंग एवं डिजिटल प्रणाली — नेटवर्किंग, HTML/CSS, पायथन एवं डेटाबेस।',
    },
    accentColor: '#0EA5E9',
    ncertBooks: 'CBSE Class 8 IT & Coding Curriculum',
  },
  {
    id: 'gk',
    name: { en: 'General Knowledge', hi: 'सामान्य ज्ञान' },
    description: {
      en: 'Indian Heritage, Space Missions (ISRO), World Geography, Environment & Current Awareness.',
      hi: 'भारतीय विरासत, अंतरिक्ष मिशन (ISRO), विश्व भूगोल एवं पर्यावरण।',
    },
    accentColor: '#4338CA',
    ncertBooks: 'Class 8 General Awareness Module',
  },
  {
    id: 'mental_ability',
    name: { en: 'Mental Ability & Reasoning', hi: 'मानसिक योग्यता एवं तर्कशक्ति' },
    description: {
      en: 'Number & letter series, coding-decoding, direction sense, blood relations & spatial puzzles.',
      hi: 'संख्या श्रृंखला, कूट-लेखन, दिशा ज्ञान, रक्त संबंध एवं तार्किक पहेलियाँ।',
    },
    accentColor: '#5B21B6',
    ncertBooks: 'Class 8 Olympiad & MAT Prep',
  },
];
