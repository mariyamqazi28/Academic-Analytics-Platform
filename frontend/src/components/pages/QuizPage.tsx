import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Binary,
  TrendingUp,
  RotateCcw,
  CheckCircle,
  HelpCircle,
  BarChart3,
  GraduationCap
} from 'lucide-react';

interface QuestionItem {
  question: string;
  options: string[];
  answer: string;
}

interface CategoryInfo {
  id: string;
  name: string;
  questionsCount: number;
  icon: any;
  description: string;
  level: string;
}

const CATEGORIES: CategoryInfo[] = [
  {
    id: 'math',
    name: 'Mathematics',
    questionsCount: 10,
    icon: Calculator,
    description: 'Calculus, Vectors, Probability, Trigonometry & Coordinate Geometry',
    level: 'Senior Level'
  },
  {
    id: 'physics',
    name: 'Physics',
    questionsCount: 10,
    icon: Atom,
    description: 'Mechanics, Optics, Thermodynamics, Electromagnetism & Modern Physics',
    level: 'Senior Level'
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    questionsCount: 10,
    icon: FlaskConical,
    description: 'Equilibrium, Reaction Kinetics, Organic Reactions & Periodic Laws',
    level: 'Senior Level'
  },
  {
    id: 'biology',
    name: 'Biology',
    questionsCount: 10,
    icon: Dna,
    description: 'Genetics, Human Physiology, Cellular Respiration & Ecosystems',
    level: 'Senior Level'
  },
  {
    id: 'cs',
    name: 'Computer Science',
    questionsCount: 10,
    icon: Binary,
    description: 'Algorithms, Data Structures, Networking Protocols & DBMS',
    level: 'Senior Level'
  },
  {
    id: 'economics',
    name: 'Economics',
    questionsCount: 10,
    icon: TrendingUp,
    description: 'Macro & Micro Policies, Inflation, Market Structures & Fiscal Systems',
    level: 'Senior Level'
  }
];

// 10 Fallback Academic Questions per Category
const FALLBACK_QUESTION_BANKS: Record<string, QuestionItem[]> = {
  math: [
    {
      question: "What is the derivative of sin(x) with respect to x?",
      options: ["-cos(x)", "cos(x)", "tan(x)", "sec²(x)"],
      answer: "cos(x)"
    },
    {
      question: "Which 3 positive integers have the exact same answer whether they are added or multiplied together?",
      options: ["6, 3 and 4", "1, 2 and 3", "2, 4 and 6", "1, 2 and 4"],
      answer: "1, 2 and 3"
    },
    {
      question: "What is the value of log₁₀(1000)?",
      options: ["1", "2", "3", "10"],
      answer: "3"
    },
    {
      question: "If a triangle has angles measuring 50° and 60°, what is the measurement of the third angle?",
      options: ["60°", "70°", "80°", "90°"],
      answer: "70°"
    },
    {
      question: "What is the slope of the linear equation 2y = 4x + 6?",
      options: ["2", "4", "1", "6"],
      answer: "2"
    },
    {
      question: "What is the value of 5 factorial (5!)?",
      options: ["60", "100", "120", "24"],
      answer: "120"
    },
    {
      question: "In standard trigonometry, what is sin(90°)?",
      options: ["0", "0.5", "1", "Undefined"],
      answer: "1"
    },
    {
      question: "What is the sum of the interior angles of any planar quadrilateral?",
      options: ["180°", "270°", "360°", "540°"],
      answer: "360°"
    },
    {
      question: "What is the square root of 225?",
      options: ["13", "14", "15", "16"],
      answer: "15"
    },
    {
      question: "If x + 7 = 15, what is the value of the algebraic term 2x - 3?",
      options: ["11", "13", "15", "16"],
      answer: "13"
    }
  ],
  physics: [
    {
      question: "If an object travels with uniform velocity, what is its acceleration?",
      options: ["Zero", "9.8 m/s²", "Infinite", "Proportional to velocity"],
      answer: "Zero"
    },
    {
      question: "What is the SI unit of electrical resistance?",
      options: ["Ampere", "Volt", "Ohm", "Watt"],
      answer: "Ohm"
    },
    {
      question: "According to Newton's Second Law of Motion, force is equal to mass multiplied by what?",
      options: ["Velocity", "Acceleration", "Displacement", "Time"],
      answer: "Acceleration"
    },
    {
      question: "What type of optical lens is prescribed to correct myopia (nearsightedness)?",
      options: ["Convex lens", "Concave lens", "Cylindrical lens", "Bifocal lens"],
      answer: "Concave lens"
    },
    {
      question: "What is the approximate speed of light in a vacuum?",
      options: ["3 × 10⁶ m/s", "3 × 10⁸ m/s", "3 × 10¹⁰ m/s", "3 × 10⁵ m/s"],
      answer: "3 × 10⁸ m/s"
    },
    {
      question: "Which thermodynamic principle states that energy cannot be created or destroyed?",
      options: ["First Law of Thermodynamics", "Second Law of Thermodynamics", "Coulomb's Law", "Hooke's Law"],
      answer: "First Law of Thermodynamics"
    },
    {
      question: "What is the standard physical unit of frequency?",
      options: ["Second", "Joule", "Hertz", "Newton"],
      answer: "Hertz"
    },
    {
      question: "What gravitational force keeps satellites and planets in their planetary orbits?",
      options: ["Magnetic force", "Gravitational force", "Centrifugal force", "Nuclear force"],
      answer: "Gravitational force"
    },
    {
      question: "Work done on a body is calculated as the scalar dot product of force and what?",
      options: ["Time", "Displacement", "Velocity", "Power"],
      answer: "Displacement"
    },
    {
      question: "Mechanical sound waves are unable to propagate through which medium?",
      options: ["Water", "Steel", "Air", "Vacuum"],
      answer: "Vacuum"
    }
  ],
  chemistry: [
    {
      question: "According to Le Chatelier's Principle, increasing pressure on a gaseous equilibrium shifts the reaction toward:",
      options: ["Side with fewer gas moles", "Side with more gas moles", "Neither side", "Dissociation products"],
      answer: "Side with fewer gas moles"
    },
    {
      question: "What is the neutral pH value of pure water at 25°C?",
      options: ["0", "7", "14", "1"],
      answer: "7"
    },
    {
      question: "What is the chemical formula for common table salt?",
      options: ["KCl", "NaCl", "Na₂CO₃", "CaCl₂"],
      answer: "NaCl"
    },
    {
      question: "Which fundamental subatomic particle carries a negative electric charge?",
      options: ["Proton", "Neutron", "Electron", "Positron"],
      answer: "Electron"
    },
    {
      question: "What type of chemical bond is established through mutual sharing of electron pairs?",
      options: ["Ionic bond", "Covalent bond", "Hydrogen bond", "Metallic bond"],
      answer: "Covalent bond"
    },
    {
      question: "What is the atomic number of Carbon on the periodic table?",
      options: ["4", "6", "8", "12"],
      answer: "6"
    },
    {
      question: "What gas is evolved when active zinc reacts with dilute hydrochloric acid?",
      options: ["Oxygen", "Hydrogen", "Chlorine", "Carbon dioxide"],
      answer: "Hydrogen"
    },
    {
      question: "What is the most abundant chemical element by volume in Earth's atmosphere?",
      options: ["Oxygen", "Carbon dioxide", "Nitrogen", "Argon"],
      answer: "Nitrogen"
    },
    {
      question: "What thermodynamic phase transition describes a solid converting directly into gas?",
      options: ["Condensation", "Sublimation", "Evaporation", "Deposition"],
      answer: "Sublimation"
    },
    {
      question: "Which organic element serves as the primary backbone of all biochemical polymers?",
      options: ["Hydrogen", "Carbon", "Oxygen", "Nitrogen"],
      answer: "Carbon"
    }
  ],
  biology: [
    {
      question: "Which organelle is designated as the cellular powerhouse responsible for ATP production?",
      options: ["Nucleus", "Ribosome", "Mitochondria", "Endoplasmic reticulum"],
      answer: "Mitochondria"
    },
    {
      question: "What biological pigment absorbs radiant solar photons during photosynthesis?",
      options: ["Hemoglobin", "Chlorophyll", "Carotene", "Melanin"],
      answer: "Chlorophyll"
    },
    {
      question: "Which blood vessels transport oxygenated blood away from the heart toward peripheral tissues?",
      options: ["Veins", "Arteries", "Capillaries", "Venules"],
      answer: "Arteries"
    },
    {
      question: "Which macromolecule encodes hereditary genomic blueprints in eukaryotic organisms?",
      options: ["RNA", "DNA", "ATP", "Glucose"],
      answer: "DNA"
    },
    {
      question: "Which endocrine organ synthesizes insulin to modulate plasma glucose equilibrium?",
      options: ["Liver", "Pancreas", "Kidney", "Gallbladder"],
      answer: "Pancreas"
    },
    {
      question: "What is the primary structural and functional filtration unit of the mammalian kidney?",
      options: ["Neuron", "Nephron", "Alveolus", "Villus"],
      answer: "Nephron"
    },
    {
      question: "Which cell division pathway yields haploid reproductive gametes?",
      options: ["Mitosis", "Meiosis", "Binary fission", "Budding"],
      answer: "Meiosis"
    },
    {
      question: "What vital gas do photosynthetic organisms release into the atmosphere?",
      options: ["Carbon dioxide", "Oxygen", "Nitrogen", "Methane"],
      answer: "Oxygen"
    },
    {
      question: "What rigid cellulose boundary surrounds plant cells but is absent in animal cells?",
      options: ["Cell membrane", "Cell wall", "Cytoplasm", "Capsule"],
      answer: "Cell wall"
    },
    {
      question: "Which essential vitamin is synthesized in human cutaneous tissue under solar UV radiation?",
      options: ["Vitamin A", "Vitamin B12", "Vitamin C", "Vitamin D"],
      answer: "Vitamin D"
    }
  ],
  cs: [
    {
      question: "What is the worst-case asymptotic time complexity of binary search in a sorted array?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      answer: "O(log n)"
    },
    {
      question: "Which fundamental data structure operates strictly under the First-In-First-Out (FIFO) protocol?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      answer: "Queue"
    },
    {
      question: "What does the network protocol acronym HTTP represent?",
      options: ["HyperText Transfer Protocol", "High Transfer Text Program", "Hyperlink Text Transmission Protocol", "Host Terminal Transfer Process"],
      answer: "HyperText Transfer Protocol"
    },
    {
      question: "Which instructions are decoded and executed natively by a central processing unit (CPU)?",
      options: ["Python scripts", "Machine code", "Java bytecode", "C++ headers"],
      answer: "Machine code"
    },
    {
      question: "In object-oriented design, what term describes bundling fields and methods while restricting direct access?",
      options: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction"],
      answer: "Encapsulation"
    },
    {
      question: "What is the 8-bit binary representation of the decimal integer 5?",
      options: ["00000100", "00000101", "00000110", "00000111"],
      answer: "00000101"
    },
    {
      question: "Which divide-and-conquer sorting algorithm guarantees an O(n log n) runtime across all cases?",
      options: ["Bubble Sort", "Merge Sort", "Insertion Sort", "Selection Sort"],
      answer: "Merge Sort"
    },
    {
      question: "What does SQL represent in relational database management systems?",
      options: ["Structured Query Language", "Simple Query Logic", "System Question Language", "Sequential Query Library"],
      answer: "Structured Query Language"
    },
    {
      question: "Which data structure follows the Last-In-First-Out (LIFO) order of execution?",
      options: ["Queue", "Stack", "Array", "Linked List"],
      answer: "Stack"
    },
    {
      question: "What core subsystem of an operating system manages CPU scheduling, memory, and hardware drivers?",
      options: ["Shell", "Kernel", "Compiler", "Window Manager"],
      answer: "Kernel"
    }
  ],
  economics: [
    {
      question: "What economic condition denotes an ongoing, aggregate increase in the general price level?",
      options: ["Deflation", "Inflation", "Stagflation", "Depression"],
      answer: "Inflation"
    },
    {
      question: "Holding supply constant, what occurs to market equilibrium price when consumer demand increases?",
      options: ["Decreases", "Increases", "Remains unchanged", "Drops to zero"],
      answer: "Increases"
    },
    {
      question: "What macroeconomic indicator measures the monetary market value of all finished domestic goods and services?",
      options: ["Gross Domestic Product", "General Demand Price", "Government Debt Percentage", "Global Domestic Production"],
      answer: "Gross Domestic Product"
    },
    {
      question: "What economic principle describes the benefit forgone from the next best alternative choice?",
      options: ["Marginal cost", "Opportunity cost", "Sunk cost", "Fixed cost"],
      answer: "Opportunity cost"
    },
    {
      question: "Which financial regulatory authority sets official interest rates and directs sovereign monetary policy?",
      options: ["Stock Exchange", "Central Bank", "Commercial Bank", "Ministry of Commerce"],
      answer: "Central Bank"
    },
    {
      question: "What market structure is characterized by an exclusive, single supplier with no close substitutes?",
      options: ["Oligopoly", "Monopoly", "Monopsony", "Perfect Competition"],
      answer: "Monopoly"
    },
    {
      question: "Which fiscal tax framework levies higher percentage tax rates upon upper-income brackets?",
      options: ["Regressive tax", "Progressive tax", "Flat tax", "Sales excise"],
      answer: "Progressive tax"
    },
    {
      question: "What economic model illustrates the short-run inverse relationship between unemployment and inflation?",
      options: ["Demand Curve", "Phillips Curve", "Lorenz Curve", "Laffer Curve"],
      answer: "Phillips Curve"
    },
    {
      question: "In a floating exchange rate mechanism, what happens to domestic currency when exports exceed imports?",
      options: ["Depreciates", "Appreciates", "Freezes", "Devalues automatically"],
      answer: "Appreciates"
    },
    {
      question: "What fundamental economic reality arises because human desires exceed available finite productive resources?",
      options: ["Abundance", "Scarcity", "Equilibrium", "Surplus"],
      answer: "Scarcity"
    }
  ]
};

export default function QuizPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Student Profile state - Synchronously loaded from URL or localStorage without Kenzy fallback
  const [studentName, setStudentName] = useState<string>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const u = params.get('user');
      if (u) return u;
      const un = localStorage.getItem('student_username');
      if (un) return un;
      const s = localStorage.getItem('current_student');
      if (s) {
        const p = JSON.parse(s);
        if (p?.username) return p.username;
      }
    } catch (e) {}
    return 'Student';
  });

  // Screen View: 'hub' (category list) | 'active' (timed test) | 'feedback' (completion popup)
  const [viewState, setViewState] = useState<'hub' | 'active' | 'feedback'>('hub');

  const [activeCategory, setActiveCategory] = useState<CategoryInfo>(CATEGORIES[0]);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: string }>({});
  const [timeLeft, setTimeLeft] = useState(300); // Continuous 5-minute timer across all 10 questions
  const [loading, setLoading] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  // Initialize student from URL or localStorage
  useEffect(() => {
    const userParam = searchParams.get('user');
    let current = userParam || '';
    if (!current) {
      const storedUser = localStorage.getItem('student_username');
      if (storedUser) {
        current = storedUser;
      } else {
        const stored = localStorage.getItem('current_student');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            current = parsed.username || 'Student';
          } catch (e) {}
        } else {
          current = 'Student';
        }
      }
    }
    setStudentName(current);

    const topicParam = searchParams.get('topic');
    if (topicParam) {
      const matchedCat = CATEGORIES.find(c => c.name.toLowerCase().includes(topicParam.toLowerCase())) || {
        id: 'custom',
        name: topicParam,
        questionsCount: 10,
        icon: Award,
        description: 'Comprehensive Exam Preparation Assessment',
        level: 'Senior Level'
      };
      setActiveCategory(matchedCat);
      startQuizForCategory(matchedCat);
    }
  }, [searchParams]);

  // Continuous Countdown timer across all questions: automatically submits when time expires
  useEffect(() => {
    if (viewState !== 'active') return;

    if (timeLeft <= 0) {
      finishQuiz();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [viewState, timeLeft]);

  const startQuizForCategory = async (cat: CategoryInfo) => {
    setActiveCategory(cat);
    setLoading(true);
    setCurrentQIndex(0);
    setSelectedAnswers({});
    setTimeLeft(300); // 300 seconds continuous total

    try {
      const res = await axios.post('http://localhost:8000/api/quiz/generate', {
        topic: cat.name,
        num_questions: 10
      }, { timeout: 4000 });

      if (res.data?.questions && res.data.questions.length >= 10) {
        setQuestions(res.data.questions);
      } else {
        throw new Error('Fallback needed for 10-question standard');
      }
    } catch (err) {
      const catKey = cat.id.toLowerCase();
      const fallbackList = FALLBACK_QUESTION_BANKS[catKey] || FALLBACK_QUESTION_BANKS.math;
      setQuestions(fallbackList);
    } finally {
      setLoading(false);
      setViewState('active');
    }
  };

  const handleSelectOption = (option: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQIndex]: option
    }));
  };

  const handleNextQuestion = () => {
    if (currentQIndex < questions.length - 1) {
      setCurrentQIndex(prev => prev + 1);
      // NOTE: Do NOT reset timer here; timer continues across all questions continuously!
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) {
        score++;
      }
    });

    setFinalScore(score);

    // Save to backend database
    try {
      await axios.post('http://localhost:8000/api/quiz/submit', {
        user_id: studentName,
        topic: activeCategory.name,
        score,
        total: questions.length
      });
    } catch (err) {
      console.warn('Backend quiz submit offline sync');
    }

    // Save to local student profile with percentage score
    try {
      const studentKey = `student_${studentName.toLowerCase()}`;
      const savedStr = localStorage.getItem(studentKey) || localStorage.getItem('current_student');
      let stObj: any = savedStr ? JSON.parse(savedStr) : { username: studentName };

      stObj.quizzes_completed = (stObj.quizzes_completed || 0) + 1;
      const scorePct = Math.round((score / questions.length) * 100);
      stObj.average_score = Math.round(((stObj.average_score || scorePct) + scorePct) / 2);
      stObj.progress_pct = Math.max(stObj.progress_pct || 0, scorePct);

      localStorage.setItem('current_student', JSON.stringify(stObj));
      localStorage.setItem(studentKey, JSON.stringify(stObj));
    } catch (e) {
      console.error(e);
    }

    setViewState('feedback');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  // Performance status evaluator based on percentage
  const getPerformanceStatus = (pct: number) => {
    if (pct >= 90) {
      return {
        status: 'Distinction Mastery',
        badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        remark: 'Outstanding academic excellence! You have demonstrated exceptional mastery across all tested syllabus principles.'
      };
    }
    if (pct >= 75) {
      return {
        status: 'Merit Standing',
        badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
        remark: 'Commendable performance! You maintain a strong foundation with high conceptual accuracy.'
      };
    }
    if (pct >= 60) {
      return {
        status: 'Proficient Pass',
        badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        remark: 'Solid foundational knowledge demonstrated. Targeted revision on secondary topics is recommended.'
      };
    }
    return {
      status: 'Needs Additional Revision',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      remark: 'Core conceptual clarity requires focused practice. Review the syllabus modules and retake the assessment.'
    };
  };

  const percentage = questions.length > 0 ? Math.round((finalScore / questions.length) * 100) : 0;
  const performance = getPerformanceStatus(percentage);

  return (
    <div className="min-h-screen bg-slate-50/60 pt-10 sm:pt-16 pb-20 px-2 min-[340px]:px-4 sm:px-6 lg:px-8 font-sans w-full max-w-full overflow-x-hidden">
      <div className="w-full max-w-5xl mx-auto space-y-4 sm:space-y-6">

        {/* ========================================================
            SCREEN 1: SUBJECT CATEGORIES HUB
            ======================================================== */}
        {viewState === 'hub' && (
          <div className="space-y-4 sm:space-y-6 animate-fade-in">
            
            {/* Professional Page Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3 pb-3 border-b border-slate-200">
              <div>
                <h1 className="text-xl min-[340px]:text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight break-words">
                  Practice Quizzes
                </h1>
                <p className="text-[10px] min-[340px]:text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1">
                  Select a subject to begin.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg sm:rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-[10px] sm:text-xs font-semibold">
                  <Clock size={12} className="text-blue-600 sm:w-[14px] sm:h-[14px]" />
                  <span>5-Minute Timer • 10 Questions</span>
                </span>
              </div>
            </div>

            {/* Subject Categories Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <div
                    key={cat.id}
                    onClick={() => startQuizForCategory(cat)}
                    className="bg-white rounded-2xl sm:rounded-3xl border border-blue-400 p-3.5 sm:p-6 shadow-xs hover:shadow-xl hover:border-blue-600 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="space-y-2 sm:space-y-3.5">
                      <div className="flex items-start justify-between">
                        <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm group-hover:scale-105">
                          <span className="inline-block animate-icon-movement">
                            <Icon size={18} className="sm:w-6 sm:h-6" />
                          </span>
                        </div>
                        <span className="text-[8px] sm:text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                          {cat.level}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {cat.name}
                        </h3>
                        <p className="text-[10px] sm:text-xs text-slate-500 mt-1 leading-relaxed line-clamp-2">
                          {cat.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3.5 pt-2.5 sm:mt-5 sm:pt-3.5 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[9px] min-[320px]:text-[10px] sm:text-[11px] text-slate-500 font-medium flex items-center gap-1">
                        <Clock size={11} className="text-amber-500" />
                        10 Qs • 5 Mins
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startQuizForCategory(cat);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[7.5px] min-[171px]:text-[10px] min-[320px]:text-xs px-1.5 py-0.5 min-[171px]:px-2.5 min-[171px]:py-1 sm:px-3.5 sm:py-1.5 rounded-md min-[171px]:rounded-lg sm:rounded-xl transition shadow-xs group-hover:shadow-md flex items-center gap-0.5 min-[171px]:gap-1 cursor-pointer border-0 shrink-0 leading-tight"
                      >
                        <span>Start Quiz</span>
                        <ArrowRight className="w-2 h-2 min-[171px]:w-[11px] min-[171px]:h-[11px] group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================
            SCREEN 2: ACTIVE TIMED TEST (Continuous Timer)
            - 10 Questions standard
            - Continuous countdown timer (does not reset between questions)
            - Compact, zero-excess padding so question and submit are visible without scroll
            ======================================================== */}
        {viewState === 'active' && questions.length > 0 && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-3.5 sm:space-y-4 max-w-3xl mx-auto animate-fade-in">
            
            {/* Top Navigation & Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-100 gap-2">
              <button
                onClick={() => setViewState('hub')}
                className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#0c1e4a] cursor-pointer bg-transparent border-0"
              >
                <ArrowLeft size={16} />
                <span>Return to Assessments</span>
              </button>

              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#0c1e4a] hidden sm:inline-block">
                  {activeCategory.name} Examination
                </span>

                {/* Continuous Countdown Timer across all questions */}
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-mono font-bold transition-colors ${
                  timeLeft <= 30
                    ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                    : 'bg-blue-50 text-blue-700 border-blue-200'
                }`}>
                  <Clock size={14} />
                  <span>
                    {Math.floor(timeLeft / 60) < 10 ? '0' : ''}{Math.floor(timeLeft / 60)}:{timeLeft % 60 < 10 ? '0' : ''}{timeLeft % 60}
                  </span>
                </div>
              </div>
            </div>

            {/* Advancing Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>
                  Question <span className="text-blue-600 font-extrabold">{currentQIndex + 1}</span> of {questions.length}
                </span>
                <span className="text-slate-500 font-medium">
                  {Math.round(((currentQIndex + 1) / questions.length) * 100)}% Complete
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-300 ease-out"
                  style={{ width: `${((currentQIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Question Text Box */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block mb-0.5">
                Conceptual Question #{currentQIndex + 1}
              </span>
              <p className="text-xs sm:text-sm font-semibold text-[#0c1e4a] leading-snug sm:leading-relaxed">
                {questions[currentQIndex]?.question}
              </p>
            </div>

            {/* Options List */}
            <div className="space-y-2">
              {questions[currentQIndex]?.options.map((opt, oIdx) => {
                const label = ['A', 'B', 'C', 'D'][oIdx] || `${oIdx + 1}`;
                const isSelected = selectedAnswers[currentQIndex] === opt;

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full p-2.5 sm:p-3 rounded-xl text-left text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2.5 sm:gap-3 border ${
                      isSelected
                        ? 'bg-blue-50/80 border-blue-600 text-blue-950 shadow-xs ring-1 ring-blue-600'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 uppercase transition ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 border border-slate-200 text-slate-600'
                    }`}>
                      {label}
                    </span>
                    <span className="flex-1 leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Next / Submit Actions */}
            <div className="pt-1.5 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {selectedAnswers[currentQIndex] ? 'Choice recorded' : 'Please select an answer'}
              </span>

              <button
                onClick={handleNextQuestion}
                disabled={!selectedAnswers[currentQIndex]}
                className="py-2 sm:py-2.5 px-5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-sm cursor-pointer border-0 flex items-center gap-2"
              >
                <span>{currentQIndex === questions.length - 1 ? 'Submit Test' : 'Next Question'}</span>
                <ArrowRight size={15} />
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            SCREEN 3: COMPLETION FEEDBACK CARD
            - Percentage score
            - Distinction / Merit Standing
            - Detailed evaluation remarks
            ======================================================== */}
        {viewState === 'feedback' && (
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6 animate-fade-in text-center max-w-2xl mx-auto">
            
            {/* Header Badge */}
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 mx-auto flex items-center justify-center">
              <CheckCircle size={32} />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold text-[#0c1e4a] tracking-tight">
                Test Completed
              </h2>
              <p className="text-xs text-slate-500">
                {activeCategory.name} Senior Examination Module
              </p>
            </div>

            {/* Marks in Percentage & Performance Status */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 max-w-md mx-auto">
              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">
                  Examination Result
                </span>
                <div className="text-4xl font-extrabold text-[#0c1e4a]">
                  {percentage}%
                </div>
              </div>

              {/* Status Badge */}
              <div className="inline-block">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${performance.badgeColor}`}>
                  {performance.status}
                </span>
              </div>

              {/* Assessment Metrics */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/80 text-left">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200/60">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total Questions</span>
                  <span className="text-sm font-bold text-slate-800">{questions.length}</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200/60">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Correct Answers</span>
                  <span className="text-sm font-bold text-slate-800">{finalScore}</span>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200/60">
                  <span className="text-[10px] text-slate-400 block font-semibold uppercase">Percentage</span>
                  <span className="text-sm font-bold text-slate-800">{percentage}%</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 max-w-md mx-auto">
              <button
                onClick={() => startQuizForCategory(activeCategory)}
                className="w-full sm:w-1/2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition shadow-xs cursor-pointer border-0 flex items-center justify-center gap-1.5"
              >
                <RotateCcw size={14} />
                <span>Retake Test</span>
              </button>

              <button
                onClick={() => setViewState('hub')}
                className="w-full sm:w-1/2 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Subject</span>
              </button>
            </div>

            <div className="pt-1">
              <button
                onClick={() => navigate(`/?user=${encodeURIComponent(studentName)}`)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer bg-transparent border-0"
              >
                Return to Home
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
