import mongoose from 'mongoose';


const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Set MONGODB_URI in .env.local before running seed:demo');
  process.exit(1);
}

await mongoose.connect(uri);

const Question = mongoose.models.Question || mongoose.model('Question', new mongoose.Schema({}, { strict: false }));
const Test = mongoose.models.Test || mongoose.model('Test', new mongoose.Schema({}, { strict: false }));
const ShortNote = mongoose.models.ShortNote || mongoose.model('ShortNote', new mongoose.Schema({}, { strict: false }));
const MindMap = mongoose.models.MindMap || mongoose.model('MindMap', new mongoose.Schema({}, { strict: false }));

const demoQuestions = await Question.insertMany([
  {
    subject: 'Physics',
    classLevel: 'Class 11',
    chapter: 'Center of Mass',
    topic: 'Discrete Systems',
    examType: 'PRACTICE',
    questionType: 'MCQ_SINGLE',
    statement: '[DEMO PRACTICE — NOT AN OFFICIAL PYQ] Two particles of masses 2 kg and 4 kg are placed along the x-axis at x = 0 m and x = 6 m respectively. Find the x-coordinate of their center of mass.',
    options: ['2 m', '3 m', '4 m', '5 m'],
    correctAnswer: 'C',
    answerVerified: true,
    solution: 'x_cm = (m1*x1 + m2*x2) / (m1 + m2) = (2*0 + 4*6) / (2 + 4) = 24 / 6 = 4 m.',
    importantConcept: 'Center of mass lies closer to the heavier particle.',
    difficulty: 'Easy',
    marks: 4,
    negativeMarks: 1,
    isAuthenticPYQ: false,
    isDemo: true,
    status: 'published',
    version: 1,
  },
  {
    subject: 'Mathematics',
    classLevel: 'Class 11',
    chapter: 'Coordinate Geometry',
    topic: 'Section Formula',
    examType: 'PRACTICE',
    questionType: 'NUMERICAL',
    statement: '[DEMO PRACTICE — NOT AN OFFICIAL PYQ] Find the x-coordinate of the point that divides the join of A(1, 2) and B(7, 8) internally in the ratio 1 : 2.',
    options: [],
    correctAnswer: '3',
    answerVerified: true,
    solution: 'Using internal section formula: x = (1*7 + 2*1) / (1 + 2) = 9 / 3 = 3.',
    importantConcept: 'Internal section formula: (m*x2 + n*x1)/(m + n).',
    difficulty: 'Easy',
    marks: 4,
    negativeMarks: 0,
    isAuthenticPYQ: false,
    isDemo: true,
    status: 'published',
    version: 1,
  },
]);

await Test.create({
  title: 'Demo Diagnostic CBT Test (Physics + Math)',
  description: 'Clearly labeled demonstration test to verify the CBT interface. Remove before production using npm run clear:demo.',
  examType: 'JEE_MAIN',
  testType: 'CHAPTER',
  subjects: ['Physics', 'Mathematics'],
  durationMinutes: 15,
  markingScheme: { mcqCorrect: 4, mcqIncorrect: -1, numericalCorrect: 4, numericalIncorrect: 0 },
  questions: demoQuestions.map((q) => q._id),
  status: 'published',
  isDemo: true,
});

await ShortNote.create({
  title: '[DEMO] Center of Mass — Quick Revision',
  slug: `demo-com-${Date.now()}`,
  subject: 'Physics',
  classLevel: 'Class 11',
  chapter: 'Center of Mass',
  topic: 'Core Formulas',
  contentHTML: '<h1>Center of Mass</h1><div class="formula-box"><p><strong>Discrete System:</strong> R_cm = Σ(m_i r_i) / Σm_i</p></div><div class="concept-box"><p><strong>Key Concept:</strong> Internal forces cannot accelerate the center of mass of an isolated system.</p></div>',
  formulas: [{ name: 'Discrete COM', latex: 'x_cm = (m1*x1 + m2*x2) / (m1 + m2)', note: 'Weighted average by mass' }],
  status: 'published',
  isDemo: true,
  version: 1,
});

await MindMap.create({
  title: '[DEMO] Mechanics Foundation Mind Map',
  subject: 'Physics',
  chapter: 'Center of Mass',
  nodes: [
    { id: '1', data: { label: 'Center of Mass' }, position: { x: 250, y: 20 } },
    { id: '2', data: { label: 'Discrete Particles' }, position: { x: 80, y: 140 } },
    { id: '3', data: { label: 'Continuous Rigid Bodies' }, position: { x: 400, y: 140 } },
  ],
  edges: [
    { id: 'e1-2', source: '1', target: '2' },
    { id: 'e1-3', source: '1', target: '3' },
  ],
  status: 'published',
  isDemo: true,
});

console.log('Demo records seeded (all tagged isDemo: true). Run npm run clear:demo before production.');
await mongoose.disconnect();
