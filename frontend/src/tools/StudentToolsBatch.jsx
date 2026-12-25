import { useState, useEffect } from 'react';
import { Plus, Trash2, Copy, Check, RotateCcw, Play, Pause } from 'lucide-react';

const PERIODIC_ELEMENTS = [
  { num: 1, sym: 'H', name: 'Hydrogen', mass: '1.008', group: 'Nonmetal', config: '1s¹' },
  { num: 2, sym: 'He', name: 'Helium', mass: '4.0026', group: 'Noble Gas', config: '1s²' },
  { num: 3, sym: 'Li', name: 'Lithium', mass: '6.94', group: 'Alkali Metal', config: '[He] 2s¹' },
  { num: 4, sym: 'Be', name: 'Beryllium', mass: '9.0122', group: 'Alkaline Earth', config: '[He] 2s²' },
  { num: 5, sym: 'B', name: 'Boron', mass: '10.81', group: 'Metalloid', config: '[He] 2s² 2p¹' },
  { num: 6, sym: 'C', name: 'Carbon', mass: '12.011', group: 'Nonmetal', config: '[He] 2s² 2p²' },
  { num: 7, sym: 'N', name: 'Nitrogen', mass: '14.007', group: 'Nonmetal', config: '[He] 2s² 2p³' },
  { num: 8, sym: 'O', name: 'Oxygen', mass: '15.999', group: 'Nonmetal', config: '[He] 2s² 2p⁴' },
  { num: 9, sym: 'F', name: 'Fluorine', mass: '18.998', group: 'Halogen', config: '[He] 2s² 2p⁵' },
  { num: 10, sym: 'Ne', name: 'Neon', mass: '20.180', group: 'Noble Gas', config: '[He] 2s² 2p⁶' },
  { num: 11, sym: 'Na', name: 'Sodium', mass: '22.990', group: 'Alkali Metal', config: '[Ne] 3s¹' },
  { num: 12, sym: 'Mg', name: 'Magnesium', mass: '24.305', group: 'Alkaline Earth', config: '[Ne] 3s²' },
  { num: 13, sym: 'Al', name: 'Aluminium', mass: '26.982', group: 'Post-Transition', config: '[Ne] 3s² 3p¹' },
  { num: 14, sym: 'Si', name: 'Silicon', mass: '28.085', group: 'Metalloid', config: '[Ne] 3s² 3p²' },
  { num: 15, sym: 'P', name: 'Phosphorus', mass: '30.974', group: 'Nonmetal', config: '[Ne] 3s² 3p³' },
  { num: 16, sym: 'S', name: 'Sulfur', mass: '32.06', group: 'Nonmetal', config: '[Ne] 3s² 3p⁴' },
  { num: 17, sym: 'Cl', name: 'Chlorine', mass: '35.45', group: 'Halogen', config: '[Ne] 3s² 3p⁵' },
  { num: 18, sym: 'Ar', name: 'Argon', mass: '39.948', group: 'Noble Gas', config: '[Ne] 3s² 3p⁶' },
  { num: 19, sym: 'K', name: 'Potassium', mass: '39.098', group: 'Alkali Metal', config: '[Ar] 4s¹' },
  { num: 20, sym: 'Ca', name: 'Calcium', mass: '40.078', group: 'Alkaline Earth', config: '[Ar] 4s²' },
  { num: 26, sym: 'Fe', name: 'Iron', mass: '55.845', group: 'Transition Metal', config: '[Ar] 3d⁶ 4s²' },
  { num: 29, sym: 'Cu', name: 'Copper', mass: '63.546', group: 'Transition Metal', config: '[Ar] 3d¹⁰ 4s¹' },
  { num: 30, sym: 'Zn', name: 'Zinc', mass: '65.38', group: 'Transition Metal', config: '[Ar] 3d¹⁰ 4s²' },
  { num: 47, sym: 'Ag', name: 'Silver', mass: '107.87', group: 'Transition Metal', config: '[Kr] 4d¹⁰ 5s¹' },
  { num: 53, sym: 'I', name: 'Iodine', mass: '126.90', group: 'Halogen', config: '[Kr] 4d¹⁰ 5s² 5p⁵' },
  { num: 79, sym: 'Au', name: 'Gold', mass: '196.97', group: 'Transition Metal', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹' },
  { num: 80, sym: 'Hg', name: 'Mercury', mass: '200.59', group: 'Transition Metal', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s²' },
  { num: 82, sym: 'Pb', name: 'Lead', mass: '207.2', group: 'Post-Transition', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²' },
  { num: 92, sym: 'U', name: 'Uranium', mass: '238.03', group: 'Actinide', config: '[Rn] 5f³ 6d¹ 7s²' },
];

export default function StudentToolsBatch({ toolId }) {
  const [copied, setCopied] = useState('');

  // 1. GPA / CGPA / Marks Percentage states
  const [subjects, setSubjects] = useState([
    { id: 1, name: 'Mathematics', credits: 4, gradePoint: 9.0 },
    { id: 2, name: 'Physics', credits: 4, gradePoint: 8.5 },
    { id: 3, name: 'Computer Science', credits: 3, gradePoint: 9.5 },
  ]);
  const [marksObtained, setMarksObtained] = useState('435');
  const [totalMarks, setTotalMarks] = useState('500');

  // 2. Exam Countdown & Pomodoro states
  const [examName, setExamName] = useState('Final Semester Exam');
  const [examDate, setExamDate] = useState('2027-02-15T09:00');
  const [nowTick, setNowTick] = useState(Date.now());
  const [pomoMins, setPomoMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // 3. Citation Generator states
  const [sourceType, setSourceType] = useState('book');
  const [author, setAuthor] = useState('Cormen, Thomas H.');
  const [title, setTitle] = useState('Introduction to Algorithms');
  const [publisherOrSite, setPublisherOrSite] = useState('MIT Press');
  const [pubYear, setPubYear] = useState('2022');
  const [sourceUrl, setSourceUrl] = useState('https://mit.edu');

  // 4. Flashcard / Quiz states
  const [cards, setCards] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('kitflowz_flashcards') || '[]');
      return saved.length
        ? saved
        : [
            { q: 'What is Newton’s Second Law of Motion?', a: 'Force equals mass times acceleration (F = m × a).' },
            { q: 'What is the powerhouse of the cell?', a: 'Mitochondria (produces ATP energy).' },
          ];
    } catch {
      return [];
    }
  });
  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // 5. Equation Solver states
  const [eqType, setEqType] = useState('quadratic'); // 'linear' | 'quadratic'
  const [coefA, setCoefA] = useState('1');
  const [coefB, setCoefB] = useState('-5');
  const [coefC, setCoefC] = useState('6');

  // 6. Periodic Table states
  const [elSearch, setElSearch] = useState('');
  const [selectedEl, setSelectedEl] = useState(PERIODIC_ELEMENTS[5]);

  // 7. Student Scientific Calculator states
  const [degMode, setDegMode] = useState(true);
  const [calcExpr, setCalcExpr] = useState('');
  const [calcAns, setCalcAns] = useState('0');

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const copyText = (val) => {
    navigator.clipboard.writeText(val);
    setCopied(val);
    setTimeout(() => setCopied(''), 1500);
  };

  // =========================================================================
  // 1. GPA / CGPA / GRADE / MARKS PERCENTAGE CALCULATOR
  // =========================================================================
  if (toolId.includes('gpa')) {
    const addSubject = () =>
      setSubjects((p) => [...p, { id: Date.now(), name: `Subject ${p.length + 1}`, credits: 3, gradePoint: 8.0 }]);

    const updateSubject = (id, key, val) =>
      setSubjects((p) => p.map((s) => (s.id === id ? { ...s, [key]: val } : s)));

    const totalCredits = subjects.reduce((s, item) => s + (Number(item.credits) || 0), 0);
    const weightedSum = subjects.reduce(
      (s, item) => s + (Number(item.credits) || 0) * (Number(item.gradePoint) || 0),
      0
    );
    const cgpa = totalCredits ? (weightedSum / totalCredits).toFixed(2) : '0.00';

    const pct = Number(totalMarks) > 0 ? ((Number(marksObtained) / Number(totalMarks)) * 100).toFixed(2) : '0.00';
    const letterGrade =
      Number(pct) >= 90 ? 'O (Outstanding)' : Number(pct) >= 80 ? 'A+ (Excellent)' : Number(pct) >= 70 ? 'A (Very Good)' : Number(pct) >= 60 ? 'B+ (Good)' : Number(pct) >= 50 ? 'B (Average)' : 'C / Pass';

    return (
      <div className="space-y-6">
        {/* CGPA Section */}
        <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-600">Credit-Weighted CGPA Calculator (10-Point Scale)</span>
            <button onClick={addSubject} className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline">
              <Plus className="w-3.5 h-3.5" /> Add Subject
            </button>
          </div>

          {subjects.map((sub) => (
            <div key={sub.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={sub.name}
                onChange={(e) => updateSubject(sub.id, 'name', e.target.value)}
                className="col-span-6 p-2 border border-slate-300 rounded-lg text-xs bg-white"
              />
              <input
                type="number"
                min="1"
                max="10"
                value={sub.credits}
                onChange={(e) => updateSubject(sub.id, 'credits', e.target.value)}
                placeholder="Credits"
                className="col-span-2 p-2 border border-slate-300 rounded-lg text-xs bg-white"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={sub.gradePoint}
                onChange={(e) => updateSubject(sub.id, 'gradePoint', e.target.value)}
                placeholder="Grade Pt"
                className="col-span-3 p-2 border border-slate-300 rounded-lg text-xs bg-white"
              />
              <button
                onClick={() => subjects.length > 1 && setSubjects((p) => p.filter((x) => x.id !== sub.id))}
                className="col-span-1 text-rose-500 flex justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          <div className="p-3.5 bg-slate-900 text-emerald-300 rounded-xl text-sm flex flex-wrap justify-between gap-2">
            <span>Calculated CGPA: <strong className="text-lg">{cgpa} / 10</strong></span>
            <span>Equivalent Percentage (×9.5): <strong>{(Number(cgpa) * 9.5).toFixed(2)}%</strong></span>
          </div>
        </div>

        {/* Marks to Percentage & Grade */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <span className="block text-xs font-bold uppercase text-slate-600">Marks Percentage & Grade Calculator</span>
          <div className="grid grid-cols-2 gap-3 max-w-sm">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Marks Obtained</label>
              <input type="number" value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Maximum Marks</label>
              <input type="number" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" />
            </div>
          </div>
          <div className="text-sm font-semibold text-indigo-700">
            Percentage: <strong>{pct}%</strong> • Grade: <strong>{letterGrade}</strong>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. EXAM COUNTDOWN / STUDY TIMER / POMODORO TIMER
  // =========================================================================
  if (toolId.includes('exam-countdown')) {
    const diffMs = Math.max(0, new Date(examDate).getTime() - nowTick);
    const d = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const h = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diffMs / 1000 / 60) % 60);
    const s = Math.floor((diffMs / 1000) % 60);

    const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const secsDisplay = String(secondsLeft % 60).padStart(2, '0');

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Exam Countdown */}
        <div className="p-5 bg-indigo-950 text-white rounded-2xl space-y-4">
          <div className="text-xs font-bold uppercase text-indigo-300">Exam Countdown</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" value={examName} onChange={(e) => setExamName(e.target.value)} className="p-2 rounded-lg bg-indigo-900 border border-indigo-700 text-xs text-white" />
            <input type="datetime-local" value={examDate} onChange={(e) => setExamDate(e.target.value)} className="p-2 rounded-lg bg-indigo-900 border border-indigo-700 text-xs text-white" />
          </div>

          <div className="text-lg font-bold text-amber-300">{examName}</div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Days', val: d },
              { label: 'Hours', val: h },
              { label: 'Mins', val: m },
              { label: 'Secs', val: s },
            ].map((box) => (
              <div key={box.label} className="bg-indigo-900/80 p-3 rounded-xl">
                <div className="text-2xl font-mono font-bold">{box.val}</div>
                <div className="text-[11px] text-indigo-300">{box.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pomodoro Study Timer */}
        <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col justify-between items-center text-center space-y-4">
          <div className="w-full flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Pomodoro Study Timer</span>
            <div className="flex gap-1.5">
              {[25, 45, 5].map((presetMin) => (
                <button
                  key={presetMin}
                  onClick={() => {
                    setTimerRunning(false);
                    setPomoMins(presetMin);
                    setSecondsLeft(presetMin * 60);
                  }}
                  className={`px-2.5 py-1 text-xs font-semibold rounded ${pomoMins === presetMin ? 'bg-indigo-600 text-white' : 'bg-white border'}`}
                >
                  {presetMin}m
                </button>
              ))}
            </div>
          </div>

          <div className="text-5xl font-mono font-bold text-slate-900 my-2">
            {minsDisplay}:{secsDisplay}
          </div>

          <div className="flex gap-2">
            <button onClick={() => setTimerRunning(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
              <Play className="w-3.5 h-3.5" /> Start
            </button>
            <button onClick={() => setTimerRunning(false)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 text-white text-xs font-semibold rounded-lg">
              <Pause className="w-3.5 h-3.5" /> Pause
            </button>
            <button
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(pomoMins * 60);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. CITATION / BIBLIOGRAPHY GENERATOR (APA, MLA, Chicago, IEEE)
  // =========================================================================
  if (toolId.includes('citation')) {
    const citations = {
      'APA 7th Edition':
        sourceType === 'website'
          ? `${author} (${pubYear}). ${title}. ${publisherOrSite}. ${sourceUrl}`
          : `${author} (${pubYear}). ${title}. ${publisherOrSite}.`,
      'MLA 9th Edition':
        sourceType === 'website'
          ? `${author} "${title}." ${publisherOrSite}, ${pubYear}, ${sourceUrl}.`
          : `${author} ${title}. ${publisherOrSite}, ${pubYear}.`,
      'Chicago Style': `${author} ${title}. ${publisherOrSite}, ${pubYear}.`,
      'IEEE Style': `${author}, "${title}," ${publisherOrSite}, ${pubYear}.`,
    };

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Source Type</label>
            <select value={sourceType} onChange={(e) => setSourceType(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm">
              <option value="book">Book</option>
              <option value="website">Website / Online Article</option>
              <option value="journal">Research Journal</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Author (Last, First)</label>
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Publication Year</label>
            <input type="text" value={pubYear} onChange={(e) => setPubYear(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Title of Work / Article</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Publisher / Website Name</label>
            <input type="text" value={publisherOrSite} onChange={(e) => setPublisherOrSite(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        {sourceType === 'website' && (
          <input type="text" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="URL" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
        )}

        <div className="space-y-2.5">
          {Object.entries(citations).map(([styleName, textVal]) => (
            <div key={styleName} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-indigo-700">{styleName}</span>
                <button onClick={() => copyText(textVal)} className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-indigo-600">
                  {copied === textVal ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === textVal ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-xs text-slate-800">{textVal}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 4. FLASHCARD / QUIZ GENERATOR (LocalStorage)
  // =========================================================================
  if (toolId.includes('flashcard')) {
    const saveCards = (next) => {
      setCards(next);
      localStorage.setItem('kitflowz_flashcards', JSON.stringify(next));
    };

    const handleAddCard = () => {
      if (!newQ.trim() || !newA.trim()) return;
      saveCards([...cards, { q: newQ.trim(), a: newA.trim() }]);
      setNewQ('');
      setNewA('');
    };

    const currentCard = cards[quizIndex % Math.max(1, cards.length)];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Interactive Quiz Card */}
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase text-slate-500">
            Interactive Study Deck ({cards.length} Cards)
          </div>
          {currentCard ? (
            <div
              onClick={() => setFlipped((f) => !f)}
              className="h-52 p-6 bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer shadow-md select-none"
            >
              <span className="text-[11px] uppercase tracking-wider text-indigo-200 mb-2">
                {flipped ? 'ANSWER (Click to see question)' : `QUESTION ${(quizIndex % cards.length) + 1} OF ${cards.length} (Click to flip)`}
              </span>
              <p className="text-lg font-bold">{flipped ? currentCard.a : currentCard.q}</p>
            </div>
          ) : (
            <div className="h-52 border-2 border-dashed rounded-2xl flex items-center justify-center text-xs text-slate-500">
              Add your first flashcard on the right!
            </div>
          )}

          {cards.length > 0 && (
            <div className="flex justify-between items-center">
              <button
                onClick={() => {
                  setFlipped(false);
                  setQuizIndex((i) => (i - 1 + cards.length) % cards.length);
                }}
                className="px-4 py-2 bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg"
              >
                ← Previous
              </button>
              <button
                onClick={() => {
                  setFlipped(false);
                  setQuizIndex((i) => (i + 1) % cards.length);
                }}
                className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
              >
                Next Card →
              </button>
            </div>
          )}
        </div>

        {/* Add New Card Form */}
        <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <span className="block text-xs font-bold uppercase text-slate-600">Add New Flashcard</span>
          <input type="text" value={newQ} onChange={(e) => setNewQ(e.target.value)} placeholder="Front: Question or Term" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <textarea rows={3} value={newA} onChange={(e) => setNewA(e.target.value)} placeholder="Back: Answer or Definition" className="w-full p-2.5 border border-slate-300 rounded-lg text-sm bg-white" />
          <button onClick={handleAddCard} className="w-full py-2.5 bg-emerald-600 text-white text-xs font-semibold rounded-lg">
            Save Flashcard
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 5. EQUATION SOLVER / MATH PROBLEM SOLVER
  // =========================================================================
  if (toolId.includes('equation')) {
    const a = Number(coefA) || 0;
    const b = Number(coefB) || 0;
    const c = Number(coefC) || 0;

    let solutionSteps = '';
    if (eqType === 'linear') {
      // ax + b = c
      if (a === 0) {
        solutionSteps = 'Coefficient a cannot be 0 in a linear equation.';
      } else {
        const x = (c - b) / a;
        solutionSteps = `Equation: ${a}x + (${b}) = ${c}\nStep 1: ${a}x = ${c} - (${b}) = ${c - b}\nStep 2: x = ${c - b} / ${a}\nSolution: x = ${Number(x.toFixed(6))}`;
      }
    } else {
      // ax^2 + bx + c = 0
      const disc = b * b - 4 * a * c;
      if (a === 0) {
        solutionSteps = 'Coefficient a cannot be 0 for a quadratic equation.';
      } else if (disc > 0) {
        const x1 = (-b + Math.sqrt(disc)) / (2 * a);
        const x2 = (-b - Math.sqrt(disc)) / (2 * a);
        solutionSteps = `Equation: ${a}x² + (${b})x + (${c}) = 0\nDiscriminant (Δ = b² - 4ac): ${disc} (> 0, two real roots)\nx₁ = ${Number(x1.toFixed(6))}\nx₂ = ${Number(x2.toFixed(6))}`;
      } else if (disc === 0) {
        const x = -b / (2 * a);
        solutionSteps = `Discriminant (Δ): 0 (one repeated real root)\nx = ${Number(x.toFixed(6))}`;
      } else {
        const realPart = (-b / (2 * a)).toFixed(4);
        const imagPart = (Math.sqrt(-disc) / (2 * a)).toFixed(4);
        solutionSteps = `Discriminant (Δ): ${disc} (< 0, complex conjugate roots)\nx₁ = ${realPart} + ${imagPart}i\nx₂ = ${realPart} - ${imagPart}i`;
      }
    }

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button onClick={() => setEqType('quadratic')} className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${eqType === 'quadratic' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            Quadratic (ax² + bx + c = 0)
          </button>
          <button onClick={() => setEqType('linear')} className={`px-3.5 py-2 text-xs font-semibold rounded-lg ${eqType === 'linear' ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
            Linear (ax + b = c)
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">a</label>
            <input type="number" value={coefA} onChange={(e) => setCoefA(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">b</label>
            <input type="number" value={coefB} onChange={(e) => setCoefB(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">c</label>
            <input type="number" value={coefC} onChange={(e) => setCoefC(e.target.value)} className="w-full p-2.5 border border-slate-300 rounded-lg text-sm" />
          </div>
        </div>

        <pre className="p-4 bg-slate-900 text-emerald-300 rounded-xl text-sm font-mono whitespace-pre-wrap">
          {solutionSteps}
        </pre>
      </div>
    );
  }

  // =========================================================================
  // 6. PERIODIC TABLE (Interactive Search & Inspector)
  // =========================================================================
  if (toolId.includes('periodic-table')) {
    const q = elSearch.trim().toLowerCase();
    const filtered = PERIODIC_ELEMENTS.filter(
      (el) =>
        el.name.toLowerCase().includes(q) ||
        el.sym.toLowerCase().includes(q) ||
        String(el.num) === q ||
        el.group.toLowerCase().includes(q)
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <input
            type="text"
            value={elSearch}
            onChange={(e) => setElSearch(e.target.value)}
            placeholder="Search by element name, symbol (Fe, Au), atomic number, or group..."
            className="w-full sm:max-w-md p-2.5 border border-slate-300 rounded-lg text-sm"
          />
          {selectedEl && (
            <div className="px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-xl text-xs">
              <strong>#{selectedEl.num} {selectedEl.name} ({selectedEl.sym})</strong> • Mass: {selectedEl.mass} • {selectedEl.group} • Config: <code>{selectedEl.config}</code>
            </div>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
          {filtered.map((el) => (
            <button
              key={el.num}
              onClick={() => setSelectedEl(el)}
              className={`p-2.5 rounded-xl border text-left transition-all ${
                selectedEl?.num === el.num
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow'
                  : 'bg-white border-slate-200 hover:border-indigo-400'
              }`}
            >
              <div className="text-[10px] opacity-75">{el.num}</div>
              <div className="text-xl font-bold">{el.sym}</div>
              <div className="text-[11px] truncate">{el.name}</div>
              <div className="text-[9px] opacity-70">{el.mass}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 7. STUDENT SCIENTIFIC CALCULATOR (DEG / RAD Toggle)
  // =========================================================================
  const evaluateStudentCalc = () => {
    try {
      const factor = degMode ? '*(Math.PI/180)' : '';
      const compiled = calcExpr
        .replace(/π/g, 'Math.PI')
        .replace(/e/g, 'Math.E')
        .replace(/sin\(([^)]+)\)/g, `Math.sin(($1)${factor})`)
        .replace(/cos\(([^)]+)\)/g, `Math.cos(($1)${factor})`)
        .replace(/tan\(([^)]+)\)/g, `Math.tan(($1)${factor})`)
        .replace(/log\(/g, 'Math.log10(')
        .replace(/ln\(/g, 'Math.log(')
        .replace(/√\(/g, 'Math.sqrt(')
        .replace(/\^/g, '**');

      const out = Function(`"use strict"; return (${compiled})`)();
      setCalcAns(Number.isFinite(out) ? String(Number(out.toFixed(8))) : 'Math Error');
    } catch {
      setCalcAns('Syntax Error');
    }
  };

  const sciKeys = [
    'sin(', 'cos(', 'tan(', '√(',
    'log(', 'ln(', '^', 'π',
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '(', ')',
  ];

  return (
    <div className="max-w-sm space-y-3 bg-slate-900 p-4 rounded-2xl text-white">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-400 font-semibold">ANGLE MODE</span>
        <button
          onClick={() => setDegMode((d) => !d)}
          className="px-2.5 py-1 bg-indigo-600 rounded font-bold"
        >
          {degMode ? 'DEG (Degrees)' : 'RAD (Radians)'}
        </button>
      </div>

      <div className="bg-slate-800 p-3 rounded-xl text-right space-y-1">
        <input
          type="text"
          value={calcExpr}
          onChange={(e) => setCalcExpr(e.target.value)}
          placeholder="0"
          className="w-full bg-transparent text-right text-sm text-slate-300 font-mono focus:outline-none"
        />
        <div className="text-2xl font-mono font-bold text-emerald-400 truncate">{calcAns}</div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {sciKeys.map((k) => (
          <button
            key={k}
            onClick={() => setCalcExpr((p) => p + k)}
            className="py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-mono font-semibold"
          >
            {k}
          </button>
        ))}
        <button onClick={() => { setCalcExpr(''); setCalcAns('0'); }} className="py-2 bg-rose-600 rounded-lg text-xs font-bold">
          AC
        </button>
        <button onClick={() => setCalcExpr((p) => p.slice(0, -1))} className="py-2 bg-amber-600 rounded-lg text-xs font-bold">
          DEL
        </button>
        <button onClick={() => setCalcExpr((p) => p + '+')} className="py-2 bg-slate-700 rounded-lg text-xs font-bold">
          +
        </button>
        <button onClick={evaluateStudentCalc} className="py-2 bg-indigo-600 rounded-lg text-sm font-bold">
          =
        </button>
      </div>
    </div>
  );
}
