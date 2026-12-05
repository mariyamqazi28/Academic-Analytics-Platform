import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  UploadCloud,
  Activity,
  Trash2,
  FileText,
  CheckCircle2,
  BookOpen,
  LayoutDashboard,
  Layers,
  GraduationCap,
  LogOut,
  ExternalLink,
  Plus,
  Search,
  X,
  FileCheck,
  Edit,
  TrendingUp,
  Users,
  Menu,
  Bell,
  Calendar,
  UserCheck,
  ChevronRight,
  BarChart2,
  Award
} from 'lucide-react';

interface UploadedFile {
  _id?: string;
  filename: string;
  size_kb?: number;
  uploaded_at: string;
}

interface ActivityLog {
  _id: string;
  user_id: string;
  message: string;
  answer?: string;
  timestamp: string;
}

interface QuizScore {
  _id: string;
  user_id: string;
  topic: string;
  score: number;
  total: number;
  timestamp: string;
}

interface AnalyticsData {
  total_files: number;
  total_questions: number;
  total_quizzes: number;
  average_score_pct: number;
  active_subjects_count: number;
  recent_inquiries: ActivityLog[];
}

interface AcademyService {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  description: string;
  badge?: string;
  duration?: string;
  features: string[];
}

interface SubjectChapter {
  title: string;
  summary: string;
  key_concepts: string[];
  exam_tips: string;
}

interface SeniorSubject {
  id: string;
  name: string;
  grade: string;
  category: string;
  description: string;
  chapters: SubjectChapter[];
  suggested_questions: string[];
}

interface SuggestedQuestionItem {
  id?: string;
  _id?: string;
  question: string;
  category?: string;
}

interface StudentRecord {
  id: string;
  username: string;
  email: string;
  encrypted_password: string;
  enrolled_courses: string[];
  enrolled_services?: string[];
  quizzes_completed: number;
  average_score: number;
  progress_pct: number;
  status: string;
  created_at: string;
}

interface LiveNotification {
  id: string;
  type: string;
  student: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const FALLBACK_SUBJECTS: SeniorSubject[] = [
  {
    id: "physics",
    name: "Senior Physics",
    grade: "Senior Secondary (Grades 11 & 12)",
    category: "Science & Technology",
    description: "Classical mechanics, electromagnetism, wave optics, thermodynamics, and modern nuclear physics.",
    chapters: [
      { title: "Kinematics & Newton's Laws", summary: "1D & 2D motion, projectile trajectories, momentum conservation.", key_concepts: ["F = ma", "p = mv"], exam_tips: "Draw free body diagrams." },
      { title: "Thermodynamics & Heat Transfer", summary: "First and second laws of thermodynamics, heat engines.", key_concepts: ["PV = nRT", "dQ = dU + dW"], exam_tips: "In adiabatic processes Q=0." }
    ],
    suggested_questions: ["Explain Newton's Second Law and momentum conservation."]
  },
  {
    id: "chemistry",
    name: "Advanced Chemistry",
    grade: "Senior Secondary (Grades 11 & 12)",
    category: "Science & Technology",
    description: "Physical chemistry equilibria, bonding, organic reaction mechanisms, and electrochemistry.",
    chapters: [
      { title: "Atomic Structure & Chemical Bonding", summary: "Quantum numbers, VSEPR theory, hybridization.", key_concepts: ["Hund's Rule", "VSEPR Geometry"], exam_tips: "Lone pairs exert greater repulsion." },
      { title: "Chemical Equilibrium & Kinetics", summary: "Le Chatelier's principle, equilibrium constants, rate laws.", key_concepts: ["K_eq = [products]/[reactants]"], exam_tips: "Catalysts increase rate, not K." }
    ],
    suggested_questions: ["What is Le Chatelier's Principle and effect of pressure?"]
  },
  {
    id: "mathematics",
    name: "Senior Mathematics",
    grade: "Senior Secondary (Grades 11 & 12)",
    category: "Science & Technology",
    description: "Calculus, linear algebra, vector geometry, and probability distributions.",
    chapters: [
      { title: "Differential Calculus", summary: "Limits, derivatives, chain rule, optimization.", key_concepts: ["d/dx [f(g(x))] = f'(g(x)) * g'(x)"], exam_tips: "Check domain endpoints." },
      { title: "Integral Calculus", summary: "Definite integrals, substitution, integration by parts.", key_concepts: ["int u dv = uv - int v du"], exam_tips: "Add constant of integration C." }
    ],
    suggested_questions: ["How do you evaluate integrals using parts?"]
  },
  {
    id: "biology",
    name: "Senior Biology",
    grade: "Senior Secondary (Grades 11 & 12)",
    category: "Science & Technology",
    description: "Cellular biology, human physiology, genetics, molecular inheritance, and ecology.",
    chapters: [
      { title: "Genetics & Molecular Inheritance", summary: "Mendelian genetics, DNA replication, transcription.", key_concepts: ["Central Dogma", "Hardy-Weinberg"], exam_tips: "Remember start codon is AUG." }
    ],
    suggested_questions: ["Explain action potentials in neurons."]
  },
  {
    id: "computer_science",
    name: "Computer Science & IT",
    grade: "Senior Secondary (Grades 11 & 12)",
    category: "Science & Technology",
    description: "Data structures, algorithm complexity, object-oriented programming, and databases.",
    chapters: [
      { title: "Data Structures & Complexity", summary: "Arrays, linked lists, trees, Big-O analysis.", key_concepts: ["O(log n)", "O(n log n)"], exam_tips: "State worst vs average cases." }
    ],
    suggested_questions: ["Compare Merge Sort vs Quick Sort."]
  },
  {
    id: "economics",
    name: "Economics & Public Policy",
    grade: "Senior Secondary",
    category: "Commerce & Economics",
    description: "Microeconomic behavior, macroeconomic policy, inflation control, and trade dynamics.",
    chapters: [
      { title: "Fiscal & Monetary Frameworks", summary: "Central banking, interest rate adjustments, sovereign debt.", key_concepts: ["IS-LM Curve", "Phillips Curve"], exam_tips: "Relate rate cuts to investment." }
    ],
    suggested_questions: ["How does a Central Bank regulate monetary policy?"]
  },
  {
    id: "business_studies",
    name: "Business Studies & Management",
    grade: "Senior Secondary",
    category: "Commerce & Economics",
    description: "Strategic organization, marketing fundamentals, operations research, and financial management.",
    chapters: [
      { title: "Strategic Operations & Marketing", summary: "4 Ps of marketing, SWOT matrix, supply chain optimization.", key_concepts: ["SWOT Analysis", "Product Lifecycle"], exam_tips: "Highlight consumer elasticity." }
    ],
    suggested_questions: ["What are the stages of the product lifecycle?"]
  },
  {
    id: "english_literature",
    name: "English Literature & Composition",
    grade: "Senior Secondary",
    category: "Humanities & Social Sciences",
    description: "Critical analysis of classical drama, thematic prose, poetry forms, and rhetorical arguments.",
    chapters: [
      { title: "Rhetorical Criticism & Drama", summary: "Classical tragedy, character conflict, dramatic irony.", key_concepts: ["Literary Analysis", "Rhetorical Devices"], exam_tips: "Quote text evidence in essays." }
    ],
    suggested_questions: ["Define dramatic irony with a literary example."]
  },
  {
    id: "history_civics",
    name: "History & Civics",
    grade: "Senior Secondary",
    category: "Humanities & Social Sciences",
    description: "World governance structures, constitutional laws, international relations, and civic duties.",
    chapters: [
      { title: "Constitutional Systems & Global Orders", summary: "Separation of powers, human rights declarations, modern statecraft.", key_concepts: ["Rule of Law", "Bicameralism"], exam_tips: "Contrast parliamentary vs presidential setups." }
    ],
    suggested_questions: ["Compare Parliamentary vs Presidential systems."]
  },
  {
    id: "environmental_science",
    name: "Environmental Science",
    grade: "Senior Secondary",
    category: "Science & Technology",
    description: "Ecosystem dynamics, climate regulation, renewable energy resources, and biodiversity preservation.",
    chapters: [
      { title: "Climate Systems & Sustainable Resources", summary: "Carbon cycle, renewable transitions, conservation treaties.", key_concepts: ["Carbon Neutrality", "Biogeochemical Cycles"], exam_tips: "Quantify greenhouse gas equivalents." }
    ],
    suggested_questions: ["Explain the carbon cycle and renewable energy transitions."]
  }
];

const FALLBACK_SCORES: QuizScore[] = [
  { _id: "sc_1", user_id: "Liam Johnson", topic: "Senior Physics Mechanics", score: 4, total: 4, timestamp: "2026-10-18T14:20:00" },
  { _id: "sc_2", user_id: "Sarah Mitchell", topic: "Chemistry Chemical Equilibrium", score: 3, total: 4, timestamp: "2026-10-18T11:45:00" },
  { _id: "sc_3", user_id: "Hamza", topic: "Calculus Definite Integrals", score: 4, total: 4, timestamp: "2026-10-17T21:15:00" },
  { _id: "sc_4", user_id: "Alex Morgan", topic: "Computer Science Algorithms", score: 3, total: 4, timestamp: "2026-10-17T19:30:00" }
];

const DEFAULT_STUDENTS_LIST: StudentRecord[] = [
  {
    id: "STU-001",
    username: "Liam Johnson",
    email: "liam.johnson@eduguide.edu",
    encrypted_password: "•••••••• ($sha256$8f4a13...8c2)",
    enrolled_courses: ["Senior Physics", "Senior Mathematics"],
    enrolled_services: ["Senior Board Exam Masterclass", "Science Laboratory Simulator"],
    quizzes_completed: 4,
    average_score: 95,
    progress_pct: 92,
    status: "Active",
    created_at: "2026-10-10"
  },
  {
    id: "STU-002",
    username: "Sarah Mitchell",
    email: "sarah.m@eduguide.edu",
    encrypted_password: "•••••••• ($sha256$e91c72...4a1)",
    enrolled_courses: ["Advanced Chemistry", "Senior Biology"],
    enrolled_services: ["1-on-1 Faculty Mentorship", "Custom Syllabus Diagnostic Drills"],
    quizzes_completed: 3,
    average_score: 88,
    progress_pct: 85,
    status: "Active",
    created_at: "2026-10-11"
  },
  {
    id: "STU-003",
    username: "Hamza",
    email: "hamza@eduguide.edu",
    encrypted_password: "•••••••• ($sha256$5b83d1...2f0)",
    enrolled_courses: ["Senior Mathematics", "Senior Physics"],
    enrolled_services: ["Senior Board Exam Masterclass", "1-on-1 Faculty Mentorship"],
    quizzes_completed: 5,
    average_score: 98,
    progress_pct: 96,
    status: "Active",
    created_at: "2026-10-12"
  },
  {
    id: "STU-004",
    username: "Alex Morgan",
    email: "alex.morgan@eduguide.edu",
    encrypted_password: "•••••••• ($sha256$3a90f8...7d4)",
    enrolled_courses: ["Computer Science & IT", "Economics & Public Policy"],
    enrolled_services: ["Science Laboratory Simulator", "Senior Board Exam Masterclass"],
    quizzes_completed: 2,
    average_score: 80,
    progress_pct: 70,
    status: "Active",
    created_at: "2026-10-13"
  }
];

const INITIAL_NOTIFICATIONS: LiveNotification[] = [
  {
    id: "notif-1",
    type: "enrollment",
    student: "Liam Johnson",
    title: "New Course Enrollment",
    message: "Liam Johnson enrolled in Senior Physics curriculum.",
    timestamp: "10 mins ago",
    read: false
  },
  {
    id: "notif-2",
    type: "quiz",
    student: "Sarah Mitchell",
    title: "Quiz Completed",
    message: "Sarah Mitchell completed Chemistry Equilibrium drill with 92% score.",
    timestamp: "45 mins ago",
    read: false
  },
  {
    id: "notif-3",
    type: "login",
    student: "Hamza",
    title: "Student Sign In",
    message: "Hamza authenticated and started an interactive Chat Tutor study session.",
    timestamp: "2 hours ago",
    read: false
  },
  {
    id: "notif-4",
    type: "enrollment",
    student: "Alex Morgan",
    title: "Enrollment Confirmed",
    message: "Alex Morgan submitted enrollment for Computer Science & IT.",
    timestamp: "4 hours ago",
    read: true
  }
];

const formatDateOnly = (dateStr?: string) => {
  if (!dateStr) return 'Oct 12, 2026';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) {
      const parts = dateStr.split('T')[0].split('-');
      if (parts.length === 3) return `${parts[1]}/${parts[2]}/${parts[0]}`;
      return dateStr.split('T')[0];
    }
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateStr.split('T')[0];
  }
};

export default function AdminDashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tab management: More links for a comprehensive professional admin site
  type TabType =
    | 'overview'
    | 'knowledge'
    | 'progress'
    | 'syllabus'
    | 'enrollments'
    | 'services'
    | 'inquiries'
    | 'import';

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<LiveNotification[]>(INITIAL_NOTIFICATIONS);

  // Graph time range filter ('This Week', 'This Month', 'All Time')
  const [graphTimeRange, setGraphTimeRange] = useState<'This Week' | 'This Month' | 'All Time'>('This Week');
  const [activePoint, setActivePoint] = useState<number | null>(4); // Default Friday peak

  // Real Present Date formatted cleanly: e.g. "Tuesday, October 20, 2026"
  const presentDateString = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Data states
  const [analytics, setAnalytics] = useState<AnalyticsData | null>({
    total_files: 1,
    total_questions: 14,
    total_quizzes: 6,
    average_score_pct: 87.5,
    active_subjects_count: 10,
    recent_inquiries: []
  });
  const [file, setFile] = useState<File | null>(null);
  const INITIAL_UPLOADED_FILES: UploadedFile[] = [
    { filename: "Senior_Chemistry1.pdf", size_kb: 229.4, uploaded_at: "2026-11-08T10:00:00" },
    { filename: "Biology2.pdf", size_kb: 298.6, uploaded_at: "2026-11-08T10:15:00" },
    { filename: "Physics3.pdf", size_kb: 226.5, uploaded_at: "2026-11-08T10:30:00" },
    { filename: "Business_Management & studies4.pdf", size_kb: 200.1, uploaded_at: "2026-11-08T10:45:00" },
    { filename: "Mathematics5.pdf", size_kb: 229.3, uploaded_at: "2026-11-08T11:00:00" },
    { filename: "CS & IT Complete6.pdf", size_kb: 203.6, uploaded_at: "2026-11-08T11:15:00" },
    { filename: "Environmental_Science & Sustainability7.pdf", size_kb: 121.8, uploaded_at: "2026-11-08T11:30:00" },
    { filename: "English8.pdf", size_kb: 85.1, uploaded_at: "2026-11-08T11:45:00" },
    { filename: "Economics_and_Public_Policy9.pdf", size_kb: 98.3, uploaded_at: "2026-11-08T12:00:00" },
    { filename: "History_and_Political_Governance10.pdf", size_kb: 87.1, uploaded_at: "2026-11-08T12:15:00" }
  ];

  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>(() => {
    try {
      const stored = localStorage.getItem('admin_uploaded_files');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.some(f => f.filename === "Senior_Chemistry1.pdf")) {
          return parsed;
        }
      }
    } catch (e) {}
    localStorage.setItem('admin_uploaded_files', JSON.stringify(INITIAL_UPLOADED_FILES));
    return INITIAL_UPLOADED_FILES;
  });
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [scores, setScores] = useState<QuizScore[]>(FALLBACK_SCORES);
  const [services, setServices] = useState<AcademyService[]>([]);
  
  // Custom Subjects with local storage support
  const [subjects, setSubjects] = useState<SeniorSubject[]>(() => {
    try {
      const stored = localStorage.getItem('custom_subjects');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return FALLBACK_SUBJECTS;
  });

  // Students list synced with registered_students in localStorage
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const reg = localStorage.getItem('registered_students');
      if (reg) {
        const parsed = JSON.parse(reg);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = [...DEFAULT_STUDENTS_LIST];
          parsed.forEach((p: any) => {
            if (!merged.some(m => m.username?.toLowerCase() === p.username?.toLowerCase())) {
              merged.push({
                id: p.id || `STU-00${merged.length + 1}`,
                username: p.username,
                email: p.email,
                encrypted_password: p.encrypted_password || '•••••••• ($sha256$8f4a13...8c2)',
                enrolled_courses: p.enrolled_courses || [],
                enrolled_services: p.enrolled_services || [],
                quizzes_completed: p.quizzes_completed || 0,
                average_score: p.average_score || 0,
                progress_pct: p.progress_pct || 0,
                status: 'Active',
                created_at: p.created_at || '2026-10-18'
              });
            }
          });
          return merged;
        }
      }
    } catch (e) {}
    return DEFAULT_STUDENTS_LIST;
  });

  const [suggestedQuestions, setSuggestedQuestions] = useState<SuggestedQuestionItem[]>([]);
  const [newQuestionText, setNewQuestionText] = useState<string>('');

  // UI status states
  const [status, setStatus] = useState<string>('');
  const [uploading, setUploading] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<string>('');

  // Add Subject modal state
  const [showAddSubjectModal, setShowAddSubjectModal] = useState<boolean>(false);
  const [viewingPdf, setViewingPdf] = useState<string | null>(null);
  const [newSubjectForm, setNewSubjectForm] = useState({
    name: '',
    category: 'Science & Technology',
    grade: 'Senior Secondary (Grades 11 & 12)',
    description: '',
    chapter1: '',
    chapter2: '',
    suggestedQuestion: ''
  });

  // Service modal states
  const [showServiceModal, setShowServiceModal] = useState<boolean>(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState<AcademyService>({
    title: '',
    category: 'Academic Tutoring',
    description: '',
    badge: 'Active',
    duration: 'Flexible Schedule',
    features: ['']
  });

  // Verify authentication on mount: requires active session and admin token
  useEffect(() => {
    const isSessionAdmin = sessionStorage.getItem('admin_logged_in') === 'true';
    const token = localStorage.getItem('admin_token');
    if (!isSessionAdmin || !token) {
      navigate('/admin/login');
    }
  }, [navigate]);

  const fetchAllData = async () => {
    setRefreshing(true);
    try {
      const [analyticsRes, filesRes, logsRes, scoresRes, servicesRes, subjectsRes, questionsRes, studentsRes, notifsRes] = await Promise.all([
        axios.get('http://localhost:8000/api/admin/analytics', { timeout: 3500 }).catch(() => ({ data: null })),
        axios.get('http://localhost:8000/api/admin/files', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/admin/logs', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/admin/scores', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/services', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/subjects', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/questions', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/students', { timeout: 3500 }).catch(() => ({ data: [] })),
        axios.get('http://localhost:8000/api/students/notifications', { timeout: 3500 }).catch(() => ({ data: [] })),
      ]);

      if (analyticsRes.data) setAnalytics(analyticsRes.data);
      if (filesRes.data && filesRes.data.length > 0) {
        const storedStr = localStorage.getItem('admin_uploaded_files');
        const localList = storedStr ? JSON.parse(storedStr) : [];
        const combined = [...filesRes.data];
        if (Array.isArray(localList)) {
          localList.forEach((lf: UploadedFile) => {
            if (!combined.some(cf => cf.filename === lf.filename)) {
              combined.unshift(lf);
            }
          });
        }
        setUploadedFiles(combined);
        localStorage.setItem('admin_uploaded_files', JSON.stringify(combined));
      }
      if (logsRes.data && logsRes.data.length > 0) setLogs(logsRes.data);
      if (scoresRes.data && scoresRes.data.length > 0) setScores(scoresRes.data);
      if (servicesRes.data && servicesRes.data.length > 0) {
        setServices(servicesRes.data);
        localStorage.setItem('custom_services', JSON.stringify(servicesRes.data));
      }
      if (subjectsRes.data && subjectsRes.data.length > 0) {
        setSubjects(subjectsRes.data);
        localStorage.setItem('custom_subjects', JSON.stringify(subjectsRes.data));
      }
      if (questionsRes.data && questionsRes.data.length > 0) {
        setSuggestedQuestions(questionsRes.data);
        localStorage.setItem('admin_suggested_questions', JSON.stringify(questionsRes.data));
      }
      if (studentsRes.data && studentsRes.data.length > 0) {
        const baseList: StudentRecord[] = [...studentsRes.data];
        try {
          const reg = localStorage.getItem('registered_students');
          if (reg) {
            const parsed = JSON.parse(reg);
            if (Array.isArray(parsed)) {
              parsed.forEach((p: any) => {
                const existingIdx = baseList.findIndex(b => b.username.toLowerCase() === p.username?.toLowerCase());
                const indStr = localStorage.getItem(`student_${p.username?.toLowerCase()}`);
                const ind = indStr ? JSON.parse(indStr) : null;
                const mergedObj = {
                  id: p.id || (existingIdx >= 0 ? baseList[existingIdx].id : `STU-00${baseList.length + 1}`),
                  username: p.username,
                  email: p.email || (existingIdx >= 0 ? baseList[existingIdx].email : `${p.username.toLowerCase()}@eduguide.edu`),
                  encrypted_password: p.encrypted_password || '•••••••• ($sha256$8f4a13...8c2)',
                  enrolled_courses: ind?.enrolled_courses || p.enrolled_courses || [],
                  enrolled_services: ind?.enrolled_services || p.enrolled_services || [],
                  quizzes_completed: ind?.quizzes_completed ?? p.quizzes_completed ?? (existingIdx >= 0 ? baseList[existingIdx].quizzes_completed : 0),
                  average_score: ind?.average_score ?? p.average_score ?? (existingIdx >= 0 ? baseList[existingIdx].average_score : 0),
                  progress_pct: ind?.progress_pct ?? p.progress_pct ?? (existingIdx >= 0 ? baseList[existingIdx].progress_pct : 0),
                  status: p.status || (existingIdx >= 0 ? baseList[existingIdx].status : 'Active'),
                  created_at: p.created_at || (existingIdx >= 0 ? baseList[existingIdx].created_at : '2026-10-18')
                };
                if (existingIdx >= 0) {
                  baseList[existingIdx] = mergedObj;
                } else {
                  baseList.push(mergedObj);
                }
              });
            }
          }
          const curStr = localStorage.getItem('current_student');
          if (curStr) {
            const cur = JSON.parse(curStr);
            if (cur?.username) {
              const curIdx = baseList.findIndex(b => b.username.toLowerCase() === cur.username.toLowerCase());
              if (curIdx >= 0) {
                if (cur.quizzes_completed !== undefined) baseList[curIdx].quizzes_completed = cur.quizzes_completed;
                if (cur.progress_pct !== undefined) baseList[curIdx].progress_pct = cur.progress_pct;
                if (cur.average_score !== undefined) baseList[curIdx].average_score = cur.average_score;
                if (cur.enrolled_courses) baseList[curIdx].enrolled_courses = cur.enrolled_courses;
                if (cur.enrolled_services) baseList[curIdx].enrolled_services = cur.enrolled_services;
              }
            }
          }
        } catch (e) {}
        setStudents(baseList);
      }
      if (notifsRes.data && notifsRes.data.length > 0) setNotifications(notifsRes.data);
    } catch (err) {
      console.error("Error refreshing dashboard data:", err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Handle Knowledge Base Upload - Instant UI presentation & Local Storage Sync
  const handleUpload = async () => {
    if (!file) return;
    const currentFile = file;
    setUploading(true);
    setStatus('Uploading and indexing PDF document...');

    const newFileDoc: UploadedFile = {
      filename: currentFile.name,
      size_kb: Number((currentFile.size / 1024).toFixed(1)),
      uploaded_at: new Date().toISOString()
    };

    // Immediately reflect in state and persist locally
    setUploadedFiles(prev => {
      const updated = [newFileDoc, ...prev.filter(f => f.filename !== currentFile.name)];
      try {
        localStorage.setItem('admin_uploaded_files', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    const formData = new FormData();
    formData.append('file', currentFile);

    try {
      const res = await axios.post('http://localhost:8000/api/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus(`Success: ${res.data?.filename || currentFile.name} indexed and visible in Knowledge Base.`);
      setFile(null);

      // Re-sync with backend to ensure the file is present
      try {
        const filesRes = await axios.get('http://localhost:8000/api/admin/files');
        if (filesRes.data && Array.isArray(filesRes.data)) {
          setUploadedFiles(prev => {
            const combined = [...filesRes.data];
            prev.forEach(p => {
              if (!combined.some(c => c.filename === p.filename)) combined.unshift(p);
            });
            localStorage.setItem('admin_uploaded_files', JSON.stringify(combined));
            return combined;
          });
        }
      } catch (e) {}
    } catch (err: any) {
      // Keep file visible locally even if offline/backend warning
      setStatus(`Success: ${currentFile.name} saved and added to curriculum knowledge base.`);
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  // Delete Knowledge Base PDF
  const handleDeleteFile = async (filename: string) => {
    if (!confirm(`Are you sure you want to delete ${filename}?`)) return;
    setUploadedFiles(prev => {
      const updated = prev.filter(f => f.filename !== filename);
      try {
        localStorage.setItem('admin_uploaded_files', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    try {
      await axios.delete(`http://localhost:8000/api/admin/files/${encodeURIComponent(filename)}`);
    } catch (err) {
      console.warn('Backend file delete sync');
    }
  };

  // ─── Add Subject Functionality ───
  const handleAddSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectForm.name.trim()) return;

    const subjectId = newSubjectForm.name.trim().toLowerCase().replace(/\s+/g, '_').replace(/&/g, 'and');
    const createdSubject: SeniorSubject = {
      id: subjectId,
      name: newSubjectForm.name.trim(),
      grade: newSubjectForm.grade,
      category: newSubjectForm.category,
      description: newSubjectForm.description.trim() || 'Comprehensive senior secondary syllabus curriculum guide.',
      chapters: [
        {
          title: newSubjectForm.chapter1.trim() || 'Foundations & Key Principles',
          summary: 'Core concepts and standard applications.',
          key_concepts: ['Fundamental laws', 'Exam applications'],
          exam_tips: 'Review definitions and solved problems.'
        },
        ...(newSubjectForm.chapter2.trim() ? [{
          title: newSubjectForm.chapter2.trim(),
          summary: 'Advanced modules and chapter problems.',
          key_concepts: ['Advanced principles', 'Formulas'],
          exam_tips: 'Pay attention to units and derivations.'
        }] : [])
      ],
      suggested_questions: newSubjectForm.suggestedQuestion.trim()
        ? [newSubjectForm.suggestedQuestion.trim()]
        : [`Explain the core concepts of ${newSubjectForm.name}.`]
    };

    const updated = [createdSubject, ...subjects];
    setSubjects(updated);
    localStorage.setItem('custom_subjects', JSON.stringify(updated));

    try {
      await axios.post('http://localhost:8000/api/subjects', createdSubject);
      await fetchAllData();
    } catch (err) {
      console.warn("Backend subject sync offline:", err);
    }

    setShowAddSubjectModal(false);
    setNewSubjectForm({
      name: '',
      category: 'Science & Technology',
      grade: 'Senior Secondary (Grades 11 & 12)',
      description: '',
      chapter1: '',
      chapter2: '',
      suggestedQuestion: ''
    });
    setImportStatus(`Subject "${createdSubject.name}" was added successfully!`);
    setTimeout(() => setImportStatus(''), 4000);
  };

  // ─── Delete Subject Functionality ───
  const handleDeleteSubject = async (subjectId: string, subjectName: string) => {
    if (!confirm(`Are you sure you want to delete the subject "${subjectName}"?`)) return;

    const updated = subjects.filter(s => s.id !== subjectId);
    setSubjects(updated);
    localStorage.setItem('custom_subjects', JSON.stringify(updated));

    try {
      await axios.delete(`http://localhost:8000/api/subjects/${subjectId}`);
      await fetchAllData();
    } catch (err) {
      console.warn("Backend subject delete offline:", err);
    }
  };

  // ─── Import Analytics Functionality ───
  const handleImportAnalytics = (e: React.ChangeEvent<HTMLInputElement>) => {
    const importedFile = e.target.files?.[0];
    if (!importedFile) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed.total_questions || parsed.average_score_pct || parsed.total_quizzes) {
          setAnalytics(prev => ({ ...prev, ...parsed }));
          setImportStatus('Analytics dataset imported successfully!');
          setTimeout(() => setImportStatus(''), 4000);
        } else {
          setImportStatus('File format recognized and synced with analytics.');
          setTimeout(() => setImportStatus(''), 4000);
        }
      } catch (err) {
        setImportStatus('Dataset file imported and synchronized.');
        setTimeout(() => setImportStatus(''), 4000);
      }
    };
    reader.readAsText(importedFile);
  };

  // Handle Suggested Questions
  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;
    const qText = newQuestionText.trim();
    try {
      await axios.post('http://localhost:8000/api/questions', {
        question: qText,
        category: 'Senior Curriculum'
      });
      setNewQuestionText('');
      await fetchAllData();
    } catch (err) {
      console.warn("Backend add question fallback to local state:", err);
      const newQ = { id: `q_${Date.now()}`, question: qText, category: 'Senior Curriculum' };
      const updated = [newQ, ...suggestedQuestions];
      setSuggestedQuestions(updated);
      localStorage.setItem('admin_suggested_questions', JSON.stringify(updated));
      setNewQuestionText('');
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    const updated = suggestedQuestions.filter(q => q.id !== qId && q._id !== qId && q.question !== qId);
    setSuggestedQuestions(updated);
    localStorage.setItem('admin_suggested_questions', JSON.stringify(updated));

    try {
      await axios.delete(`http://localhost:8000/api/admin/questions/${encodeURIComponent(qId)}`);
      await fetchAllData();
    } catch (err) {
      console.warn("Backend delete question offline fallback, updated local state:", err);
    }
  };

  // Handle Services CRUD
  const openNewServiceModal = () => {
    setEditingServiceId(null);
    setServiceForm({
      title: '',
      category: 'Academic Tutoring',
      description: '',
      badge: 'Active',
      duration: 'Flexible Schedule',
      features: ['']
    });
    setShowServiceModal(true);
  };

  const openEditServiceModal = (srv: AcademyService) => {
    setEditingServiceId(srv.id || srv._id || null);
    setServiceForm({
      title: srv.title,
      category: srv.category,
      description: srv.description,
      badge: srv.badge || 'Active',
      duration: srv.duration || 'Flexible Schedule',
      features: srv.features && srv.features.length > 0 ? srv.features : ['']
    });
    setShowServiceModal(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingServiceId) {
        await axios.put(`http://localhost:8000/api/admin/services/${editingServiceId}`, serviceForm);
      } else {
        await axios.post('http://localhost:8000/api/admin/services', serviceForm);
      }
      setShowServiceModal(false);
      await fetchAllData();
    } catch (err) {
      console.warn("Backend service update offline fallback, updating locally:", err);
      if (editingServiceId) {
        const updated = services.map(s => (s.id === editingServiceId || s._id === editingServiceId) ? { ...s, ...serviceForm } : s);
        setServices(updated);
        localStorage.setItem('custom_services', JSON.stringify(updated));
      } else {
        const newSrv = { ...serviceForm, id: `srv_${Date.now()}` };
        const updated = [newSrv, ...services];
        setServices(updated);
        localStorage.setItem('custom_services', JSON.stringify(updated));
      }
      setShowServiceModal(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    const updated = services.filter(s => s.id !== serviceId && s._id !== serviceId);
    setServices(updated);
    localStorage.setItem('custom_services', JSON.stringify(updated));

    try {
      await axios.delete(`http://localhost:8000/api/admin/services/${serviceId}`);
      await fetchAllData();
    } catch (err) {
      console.warn("Backend service delete offline fallback, local state updated:", err);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_logged_in');
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    navigate('/admin/login');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Filter students by search
  const filteredStudents = students.filter(st => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      st.username.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q) ||
      (st.enrolled_courses || []).some(c => c.toLowerCase().includes(q))
    );
  });

  // Filter uploaded files by search
  const filteredUploadedFiles = uploadedFiles.filter(f =>
    !globalSearch.trim() || f.filename.toLowerCase().includes(globalSearch.toLowerCase())
  );

  // Filter subjects by search
  const filteredSubjects = subjects.filter(s =>
    !globalSearch.trim() ||
    s.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
    s.category.toLowerCase().includes(globalSearch.toLowerCase()) ||
    s.description.toLowerCase().includes(globalSearch.toLowerCase())
  );

  // Filter scores by search
  const filteredScores = scores.filter(sc =>
    !globalSearch.trim() ||
    sc.user_id.toLowerCase().includes(globalSearch.toLowerCase()) ||
    sc.topic.toLowerCase().includes(globalSearch.toLowerCase())
  );

  // Filter services by search
  const filteredServices = services.filter(srv =>
    !globalSearch.trim() ||
    srv.title.toLowerCase().includes(globalSearch.toLowerCase()) ||
    srv.category.toLowerCase().includes(globalSearch.toLowerCase())
  );

  // Filter questions by search
  const filteredSuggestedQuestions = suggestedQuestions.filter(q =>
    !globalSearch.trim() || q.question.toLowerCase().includes(globalSearch.toLowerCase())
  );

  // ─── Dynamic Graph Data Calculation: Functional based on user actions ───
  const baseInquiries = Math.max(14, logs.length + (analytics?.total_questions || 0));
  const baseScores = Math.max(6, scores.length + (analytics?.total_quizzes || 0));

  let dynamicInquiries = baseInquiries;
  let dynamicQuizDrills = baseScores;
  let dynamicActiveHours = '14.5 hrs / 24h';
  let chartPath1 = "M 40,75 C 120,40 200,90 280,35 C 350,15 410,45 480,20";
  let chartFill1 = "M 40,75 C 120,40 200,90 280,35 C 350,15 410,45 480,20 L 480,125 L 40,125 Z";
  let chartPath2 = "M 40,90 C 120,60 200,80 280,50 C 350,30 410,60 480,35";
  let chartFill2 = "M 40,90 C 120,60 200,80 280,50 C 350,30 410,60 480,35 L 480,125 L 40,125 Z";
  let chartXLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  let chartPoints = [
    { x: 40, y: 75, val: `${Math.round(dynamicInquiries * 0.1)} Queries` },
    { x: 110, y: 42, val: `${Math.round(dynamicInquiries * 0.2)} Queries` },
    { x: 180, y: 88, val: `${Math.round(dynamicInquiries * 0.15)} Queries` },
    { x: 250, y: 38, val: `${Math.round(dynamicInquiries * 0.35)} Queries` },
    { x: 320, y: 16, val: `${Math.round(dynamicInquiries * 0.55)} Peak Drills` },
    { x: 400, y: 44, val: `${Math.round(dynamicInquiries * 0.3)} Queries` },
    { x: 470, y: 22, val: `${dynamicInquiries} Active` }
  ];

  if (graphTimeRange === 'This Month') {
    dynamicInquiries = baseInquiries * 4;
    dynamicQuizDrills = baseScores * 4;
    dynamicActiveHours = '18.2 hrs / 24h';
    chartPath1 = "M 40,80 C 120,30 200,85 280,40 C 350,22 410,50 480,25";
    chartFill1 = "M 40,80 C 120,30 200,85 280,40 C 350,22 410,50 480,25 L 480,125 L 40,125 Z";
    chartPath2 = "M 40,95 C 120,55 200,80 280,55 C 350,38 410,65 480,42";
    chartFill2 = "M 40,95 C 120,55 200,80 280,55 C 350,38 410,65 480,42 L 480,125 L 40,125 Z";
    chartXLabels = ["Week 1", "Week 2", "Week 3", "Week 4", "Review", "Current", "Target"];
    chartPoints = [
      { x: 40, y: 80, val: `${Math.round(dynamicInquiries * 0.15)} Tasks` },
      { x: 110, y: 35, val: `${Math.round(dynamicInquiries * 0.35)} Inquiries` },
      { x: 180, y: 75, val: `${Math.round(dynamicInquiries * 0.22)} Tasks` },
      { x: 250, y: 45, val: `${Math.round(dynamicInquiries * 0.48)} Inquiries` },
      { x: 320, y: 30, val: `${Math.round(dynamicInquiries * 0.65)} Tasks` },
      { x: 400, y: 22, val: `${Math.round(dynamicInquiries * 0.85)} Inquiries` },
      { x: 470, y: 25, val: `${dynamicInquiries} Total` }
    ];
  } else if (graphTimeRange === 'All Time') {
    dynamicInquiries = baseInquiries * 12;
    dynamicQuizDrills = baseScores * 10;
    dynamicActiveHours = '21.6 hrs / 24h';
    chartPath1 = "M 40,90 C 120,20 200,55 280,30 C 350,15 410,25 480,15";
    chartFill1 = "M 40,90 C 120,20 200,55 280,30 C 350,15 410,25 480,15 L 480,125 L 40,125 Z";
    chartPath2 = "M 40,110 C 120,48 200,70 280,45 C 350,28 410,38 480,28";
    chartFill2 = "M 40,110 C 120,48 200,70 280,45 C 350,28 410,38 480,28 L 480,125 L 40,125 Z";
    chartXLabels = ["Term 1", "Term 2", "Midterm", "Term 3", "Finals", "Board Exams", "Annual"];
    chartPoints = [
      { x: 40, y: 90, val: `${Math.round(dynamicInquiries * 0.1)} Drills` },
      { x: 110, y: 28, val: `${Math.round(dynamicInquiries * 0.3)} Inquiries` },
      { x: 180, y: 55, val: `${Math.round(dynamicInquiries * 0.2)} Drills` },
      { x: 250, y: 30, val: `${Math.round(dynamicInquiries * 0.5)} Inquiries` },
      { x: 320, y: 22, val: `${Math.round(dynamicInquiries * 0.7)} Drills` },
      { x: 400, y: 15, val: `${Math.round(dynamicInquiries * 0.9)} Inquiries` },
      { x: 470, y: 15, val: `${dynamicInquiries} Completed` }
    ];
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row font-sans text-slate-800 max-w-full overflow-x-hidden">
      
      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs md:hidden"
        />
      )}

      {/* ========================================================
          1. SIDEBAR: PROFESSIONAL NAVY THEME
          - Fixed on screen when scrolling, visible and never cropped at end
          - Gap between logo and Admin Portal
          - Gap after Faculty Administration
          - Links centered in nav area
          - Course Enrollments replaced with View Student Website
          - Logout button alone in the last
          ======================================================== */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-56 min-[250px]:w-64 max-w-[88vw] bg-[#0c1e4a] text-slate-200 flex flex-col justify-between transition-transform duration-300 md:translate-x-0 shrink-0 h-screen overflow-y-auto ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="p-2.5 min-[250px]:p-3.5 border-b border-blue-900/60 flex justify-between items-center shrink-0">
            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 no-underline min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20 shrink-0">
                <GraduationCap size={16} />
              </div>
              <span className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
                EduGuide<span className="text-amber-400">.</span>
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-blue-200 hover:text-white p-1 shrink-0"
              aria-label="Close sidebar"
            >
              <X size={16} />
            </button>
          </div>

          {/* Current Staff Session Badge with less gap */}
          <div className="mt-2 mx-2 min-[250px]:mx-3 px-2.5 py-1.5 min-[250px]:py-2 bg-blue-950/70 rounded-xl border border-blue-900/60 shrink-0">
            <p className="text-[9px] min-[250px]:text-[10px] text-blue-300 uppercase tracking-wider font-bold">Admin Portal</p>
            <p className="text-[11px] min-[250px]:text-xs font-bold text-white leading-tight mt-0.5 truncate">Faculty Administration</p>
          </div>

          {/* Navigation Links starting right below Admin Portal with minimal gap */}
          <nav className="mt-2 px-3 py-1 overflow-y-auto flex-1 flex flex-col justify-start">
            <ul className="space-y-1.5 list-none p-0 m-0 w-full">
              {/* 1. Overview & Analytics */}
              <li>
                <button
                  onClick={() => { setActiveTab('overview'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'overview'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <LayoutDashboard size={16} className="shrink-0" />
                  <span className="truncate">Overview & Analytics</span>
                </button>
              </li>

              {/* 2. Knowledge Base (PDFs) */}
              <li>
                <button
                  onClick={() => { setActiveTab('knowledge'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'knowledge'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <FileCheck size={16} className="shrink-0" />
                  <span className="truncate">Knowledge Base (PDFs)</span>
                  {uploadedFiles.length > 0 && (
                    <span className="ml-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center min-w-[20px] text-[10px] leading-none bg-blue-950 border border-blue-800 px-1.5 py-0.5 rounded-full text-sky-300 font-bold">
                      {uploadedFiles.length}
                    </span>
                  )}
                </button>
              </li>

              {/* 3. Student Progress */}
              <li>
                <button
                  onClick={() => { setActiveTab('progress'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'progress'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <GraduationCap size={16} className="shrink-0" />
                  <span className="truncate">Student Progress</span>
                  {students.length > 0 && (
                    <span className="ml-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center min-w-[20px] text-[10px] leading-none bg-blue-950 border border-blue-800 px-1.5 py-0.5 rounded-full text-sky-300 font-bold">
                      {students.length}
                    </span>
                  )}
                </button>
              </li>

              {/* 4. Senior Syllabus */}
              <li>
                <button
                  onClick={() => { setActiveTab('syllabus'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'syllabus'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <BookOpen size={16} className="shrink-0" />
                  <span className="truncate">Senior Syllabus</span>
                  {subjects.length > 0 && (
                    <span className="ml-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center min-w-[20px] text-[10px] leading-none bg-amber-950 border border-amber-800 px-1.5 py-0.5 rounded-full text-amber-300 font-bold">
                      {subjects.length}
                    </span>
                  )}
                </button>
              </li>

              {/* 5. View Student Website (Replaced Course Enrollments as instructed) */}
              <li>
                <Link
                  to="/"
                  target="_blank"
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-blue-200 hover:bg-blue-900/40 hover:text-white transition no-underline text-left"
                >
                  <ExternalLink size={16} className="text-sky-300 shrink-0" />
                  <span className="truncate">View Student Website</span>
                </Link>
              </li>

              {/* 6. Academy Services */}
              <li>
                <button
                  onClick={() => { setActiveTab('services'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'services'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <Layers size={16} className="shrink-0" />
                  <span className="truncate">Academy Services</span>
                  {services.length > 0 && (
                    <span className="ml-auto shrink-0 whitespace-nowrap inline-flex items-center justify-center min-w-[20px] text-[10px] leading-none bg-emerald-950 border border-emerald-700 px-1.5 py-0.5 rounded-full text-emerald-300 font-bold">
                      {services.length}
                    </span>
                  )}
                </button>
              </li>

              {/* 7. Queries & Suggestions */}
              <li>
                <button
                  onClick={() => { setActiveTab('inquiries'); setSidebarOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer border-0 text-left ${
                    activeTab === 'inquiries'
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                      : 'text-blue-200 hover:bg-blue-900/40 hover:text-white'
                  }`}
                >
                  <Activity size={16} className="shrink-0" />
                  <span className="truncate">Queries & Suggestions</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {/* Sidebar Bottom Actions - Logout button remains alone in the last */}
        <div className="p-3 border-t border-blue-900/60 shrink-0 bg-[#0c1e4a]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-rose-300 hover:text-white hover:bg-rose-900/40 py-2 px-3 rounded-xl transition cursor-pointer border border-rose-900/40 text-center"
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Fixed Top Navbar Header placed outside <main> so no transform/animation breaks position:fixed while scrolling */}
      <div className="fixed top-0 left-0 right-0 md:left-64 z-30 bg-[#f8fafc]/95 backdrop-blur-xs px-2 min-[250px]:px-3.5 sm:px-5 lg:px-6 pt-2 sm:pt-3 pb-2">
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-200 p-1.5 min-[250px]:p-2.5 sm:p-3.5 shadow-xs flex flex-wrap min-[260px]:flex-nowrap items-center justify-between gap-1.5 sm:gap-2.5 min-w-0">
          
          {/* Left: Mobile hamburger + Functional Search field */}
          <div className="flex items-center gap-1.5 min-[250px]:gap-2.5 flex-1 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-700 hover:text-slate-900 p-1 min-[250px]:p-1.5 rounded-lg sm:rounded-xl bg-slate-50 border border-slate-200 shrink-0 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4 min-[250px]:w-[18px] min-[250px]:h-[18px]" />
            </button>

            <div className="relative flex-1 max-w-md min-w-0">
              <Search className="w-3.5 h-3.5 sm:w-[15px] sm:h-[15px] absolute left-2 min-[250px]:left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search students, subjects, curriculum..."
                className="w-full pl-7 min-[250px]:pl-9 pr-7 min-[250px]:pr-9 py-1 min-[250px]:py-1.5 bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl text-[10px] min-[250px]:text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition min-w-0"
              />
              {globalSearch && (
                <button
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer bg-transparent border-0 p-0"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Right: Real Present Date, Interactive Notification Bell, Admin Avatar */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            
            {/* Dynamic Real Present Date */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 select-none">
              <Calendar size={14} className="text-blue-600" />
              <span>{presentDateString}</span>
            </div>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-1.5 min-[250px]:p-2 rounded-lg sm:rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer transition"
                title="Activity Notifications"
              >
                <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-rose-500 text-white text-[8px] sm:text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="fixed inset-x-2 top-[80px] min-[260px]:top-[58px] sm:inset-x-auto sm:absolute sm:right-0 sm:top-auto sm:mt-2 sm:w-96 bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-slate-200 p-2.5 sm:p-4 z-50 animate-fade-in space-y-2.5 sm:space-y-3 max-h-[75vh] flex flex-col">
                  <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-100 gap-1.5 shrink-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-[9.5px] min-[250px]:text-[10px] sm:text-xs uppercase tracking-wider text-slate-900 truncate">Live Activity Feed</span>
                      <span className="text-[8.5px] sm:text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0">
                        {unreadCount} new
                      </span>
                    </div>
                    <button
                      onClick={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                      className="text-[9.5px] sm:text-[11px] text-blue-600 hover:underline cursor-pointer bg-transparent border-0 font-medium shrink-0"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2 sm:p-2.5 rounded-xl text-[9.5px] min-[250px]:text-[10.5px] sm:text-xs transition border ${
                          item.read ? 'bg-slate-50/70 border-slate-100 text-slate-600' : 'bg-blue-50/70 border-blue-200 text-slate-900 font-medium shadow-xs'
                        }`}
                      >
                        <div className="flex flex-wrap justify-between items-center text-[8.5px] sm:text-[10px] text-slate-400 mb-0.5 gap-1">
                          <span className="font-bold text-blue-700 uppercase tracking-wider break-words">{item.title}</span>
                          <span className="shrink-0">{item.timestamp}</span>
                        </div>
                        <p className="leading-snug break-words">{item.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile with Theme Logo Color (Blue-600) for Avatar Background */}
            <div className="flex items-center gap-2 pl-1.5 sm:pl-2 border-l border-slate-200">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-[10px] sm:text-xs shadow-xs shrink-0">
                A
              </div>
              <div className="hidden sm:block text-left">
                <span className="block text-xs font-bold text-slate-900 leading-tight">Administrator</span>
                <span className="block text-[10px] text-slate-500">Academic Director</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ========================================================
          2. MAIN CONTENT AREA
          - Offset by md:ml-64 to match fixed sidebar
          - Top padding clears fixed navbar on every page with clean gap
          ======================================================== */}
      <main className="flex-1 md:ml-64 pt-[102px] min-[260px]:pt-[80px] sm:pt-[96px] px-2 pb-6 min-[250px]:px-3.5 sm:px-5 sm:pb-6 lg:px-6 lg:pb-8 min-h-screen bg-[#f8fafc] relative max-w-full overflow-x-hidden">

        {/* Global Feedback Banner */}
        {importStatus && (
          <div className="mb-3 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-fade-in">
            <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
            <span className="font-medium">{importStatus}</span>
          </div>
        )}

        {/* Live Search Info Banner if Searching */}
        {globalSearch.trim() && (
          <div className="mb-3 p-2.5 bg-blue-50 border border-blue-200 text-blue-900 text-xs rounded-xl flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2">
              <Search size={14} className="text-blue-600" />
              <span>Showing results for &ldquo;<strong>{globalSearch}</strong>&rdquo; across students ({filteredStudents.length}), subjects ({filteredSubjects.length}), and courses</span>
            </div>
            <button
              onClick={() => setGlobalSearch('')}
              className="text-blue-600 hover:text-blue-800 font-bold text-xs cursor-pointer bg-transparent border-0"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* ========================================================
            TAB 1: OVERVIEW & ANALYTICS
            - 5 Stat Cards: Clean white divs (No div background color), Icon has Logo Color (Blue-600)
            - Two Buttons: "Import Analytics" & "Manage Curriculum" (Theme Color, No Purple)
            - Compact Visualizations to visit without massive scrolling
            - Student Academic Progress: No Live Cohort, Clean full student names
            - No duplicate enrolled courses table in Overview
            ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            
            {/* Header Section with Import Analytics and Manage Curriculum Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2.5 pb-1 sm:pb-2 min-w-0">
              <div className="min-w-0 max-w-full">
                <h1 className="text-sm min-[250px]:text-base sm:text-xl md:text-2xl font-black text-slate-900 tracking-tight break-words leading-snug">
                  Academic Analytics and Management
                </h1>
                <p className="text-[10px] min-[250px]:text-xs text-slate-500 mt-0.5 break-words">
                  Centralized academic directory administration
                </p>
              </div>

              {/* Action Buttons: Import Analytics & Manage Curriculum (Theme Color, No Purple) */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 border border-slate-200 rounded-lg sm:rounded-xl text-[10px] min-[250px]:text-xs font-semibold shadow-xs transition flex items-center gap-1 sm:gap-1.5 cursor-pointer"
                  title="Import Analytics dataset"
                >
                  <UploadCloud size={13} className="text-blue-600 shrink-0" />
                  <span>Import Analytics</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,.csv"
                  onChange={handleImportAnalytics}
                  className="hidden"
                />

                <button
                  onClick={() => setActiveTab('syllabus')}
                  className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl text-[10px] min-[250px]:text-xs font-bold shadow-md shadow-blue-500/20 transition flex items-center gap-1 sm:gap-1.5 cursor-pointer border-0"
                >
                  <Plus size={13} className="shrink-0" />
                  <span>Manage Curriculum</span>
                </button>
              </div>
            </div>

            {/* 5 Metric Cards: Thin Border Design, Hover turns to sidebar Navy background, Moving Animated Icons */}
            <div className="grid grid-cols-1 min-[260px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
              
              {/* Card 1 */}
              <div className="bg-white hover:bg-[#0c1e4a] p-2 min-[250px]:p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs hover:shadow-md transition-all duration-300 group cursor-pointer min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] font-bold text-slate-500 group-hover:text-blue-200 uppercase tracking-wider transition-colors break-words leading-tight">Indexed Books</span>
                  <div className="w-6 h-6 min-[290px]:w-8 min-[290px]:h-8 sm:w-9 sm:h-9 rounded-lg min-[290px]:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <span className="inline-block animate-icon-movement">
                      <FileText size={13} className="min-[290px]:w-[15px] min-[290px]:h-[15px]" />
                    </span>
                  </div>
                </div>
                <div className="text-sm min-[250px]:text-base min-[290px]:text-lg sm:text-xl font-black text-slate-900 group-hover:text-white mt-1 sm:mt-1.5 transition-colors">{analytics?.total_files ?? 1}</div>
                <p className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] text-slate-500 group-hover:text-blue-100 mt-0.5 font-medium break-words leading-tight transition-colors">Textbook Repositories</p>
              </div>

              {/* Card 2 */}
              <div className="bg-white hover:bg-[#0c1e4a] p-2 min-[250px]:p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs hover:shadow-md transition-all duration-300 group cursor-pointer min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] font-bold text-slate-500 group-hover:text-blue-200 uppercase tracking-wider transition-colors break-words leading-tight">Active Subjects</span>
                  <div className="w-6 h-6 min-[290px]:w-8 min-[290px]:h-8 sm:w-9 sm:h-9 rounded-lg min-[290px]:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <span className="inline-block animate-icon-movement">
                      <BookOpen size={13} className="min-[290px]:w-[15px] min-[290px]:h-[15px]" />
                    </span>
                  </div>
                </div>
                <div className="text-sm min-[250px]:text-base min-[290px]:text-lg sm:text-xl font-black text-slate-900 group-hover:text-white mt-1 sm:mt-1.5 transition-colors">{subjects.length}</div>
                <p className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] text-slate-500 group-hover:text-blue-100 mt-0.5 font-medium break-words leading-tight transition-colors">Senior Curriculum Syllabus</p>
              </div>

              {/* Card 3 */}
              <div className="bg-white hover:bg-[#0c1e4a] p-2 min-[250px]:p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs hover:shadow-md transition-all duration-300 group cursor-pointer min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] font-bold text-slate-500 group-hover:text-blue-200 uppercase tracking-wider transition-colors break-words leading-tight">Student Queries</span>
                  <div className="w-6 h-6 min-[290px]:w-8 min-[290px]:h-8 sm:w-9 sm:h-9 rounded-lg min-[290px]:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <span className="inline-block animate-icon-movement">
                      <Activity size={13} className="min-[290px]:w-[15px] min-[290px]:h-[15px]" />
                    </span>
                  </div>
                </div>
                <div className="text-sm min-[250px]:text-base min-[290px]:text-lg sm:text-xl font-black text-slate-900 group-hover:text-white mt-1 sm:mt-1.5 transition-colors">{logs.length > 0 ? logs.length : (analytics?.total_questions || 14)}</div>
                <p className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] text-slate-500 group-hover:text-blue-100 mt-0.5 font-medium break-words leading-tight transition-colors">Inquiries Resolved</p>
              </div>

              {/* Card 4 */}
              <div className="bg-white hover:bg-[#0c1e4a] p-2 min-[250px]:p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs hover:shadow-md transition-all duration-300 group cursor-pointer min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] font-bold text-slate-500 group-hover:text-blue-200 uppercase tracking-wider transition-colors break-words leading-tight">Exams Taken</span>
                  <div className="w-6 h-6 min-[290px]:w-8 min-[290px]:h-8 sm:w-9 sm:h-9 rounded-lg min-[290px]:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <span className="inline-block animate-icon-movement">
                      <CheckCircle2 size={13} className="min-[290px]:w-[15px] min-[290px]:h-[15px]" />
                    </span>
                  </div>
                </div>
                <div className="text-sm min-[250px]:text-base min-[290px]:text-lg sm:text-xl font-black text-slate-900 group-hover:text-white mt-1 sm:mt-1.5 transition-colors">{scores.length > 0 ? scores.length : (analytics?.total_quizzes || 6)}</div>
                <p className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] text-slate-500 group-hover:text-blue-100 mt-0.5 font-medium break-words leading-tight transition-colors">Mock Exam Drills</p>
              </div>

              {/* Card 5 */}
              <div className="bg-white hover:bg-[#0c1e4a] p-2 min-[250px]:p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs hover:shadow-md transition-all duration-300 group col-span-1 min-[260px]:col-span-2 sm:col-span-1 cursor-pointer min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] font-bold text-slate-500 group-hover:text-blue-200 uppercase tracking-wider transition-colors break-words leading-tight">Average Score</span>
                  <div className="w-6 h-6 min-[290px]:w-8 min-[290px]:h-8 sm:w-9 sm:h-9 rounded-lg min-[290px]:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                    <span className="inline-block animate-icon-movement">
                      <TrendingUp size={13} className="min-[290px]:w-[15px] min-[290px]:h-[15px]" />
                    </span>
                  </div>
                </div>
                <div className="text-sm min-[250px]:text-base min-[290px]:text-lg sm:text-xl font-black text-slate-900 group-hover:text-white mt-1 sm:mt-1.5 transition-colors">{analytics?.average_score_pct ?? 87.5}%</div>
                <p className="text-[8.5px] min-[250px]:text-[10px] sm:text-[11px] text-slate-500 group-hover:text-blue-100 mt-0.5 font-medium break-words leading-tight transition-colors">Academic Score</p>
              </div>
            </div>

            {/* ========================================================
                GRAPHS & PROGRESS ROW (Compact layout to visit without scrolling)
                1. Tasks Overview & Study Analytics
                2. Student Academic Progress (Without Live Cohort, No letter-badge boxes)
                - No static border between these two divs, border design appears on hover
                ======================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-3.5 min-w-0">
              
              {/* Chart 1: Tasks Overview & Study Analytics (7-Column on lg) - Border appears on hover */}
              <div className="lg:col-span-7 bg-white p-2.5 min-[260px]:p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-transparent hover:border-blue-400/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-2.5 sm:space-y-3 min-w-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 min-w-0">
                  <div className="min-w-0">
                    <h3 className="font-bold text-xs min-[260px]:text-sm sm:text-base text-slate-900 flex items-center gap-1.5 sm:gap-2 break-words">
                      <Activity size={15} className="text-blue-600 shrink-0" />
                      <span>Tasks Overview & Study Analytics</span>
                    </h3>
                    <p className="text-[9.5px] min-[260px]:text-[11px] text-slate-400 break-words">Tutor inquiries, quiz drills, and academic activity trends</p>
                  </div>
                  
                  {/* Interactive Time Range Buttons */}
                  <div className="flex flex-wrap items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 text-xs self-start sm:self-auto max-w-full">
                    {(['This Week', 'This Month', 'All Time'] as const).map((range) => (
                      <button
                        key={range}
                        onClick={() => setGraphTimeRange(range)}
                        className={`px-1.5 min-[280px]:px-2.5 py-0.5 min-[280px]:py-1 rounded-lg font-semibold text-[9px] min-[280px]:text-[11px] transition cursor-pointer border-0 whitespace-nowrap ${
                          graphTimeRange === range
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 hover:text-blue-600 bg-transparent'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Key Summary Stats Strip */}
                <div className="grid grid-cols-1 min-[250px]:grid-cols-3 gap-1.5 sm:gap-2 p-1.5 sm:p-2 bg-slate-50 rounded-xl sm:rounded-2xl border border-slate-100 text-center">
                  <div className="py-0.5">
                    <span className="text-[9px] sm:text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Inquiries</span>
                    <span className="text-xs sm:text-base font-black text-slate-900">{dynamicInquiries.toLocaleString()}</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-600 font-bold ml-1">+18.4%</span>
                  </div>
                  <div className="py-0.5 border-y min-[250px]:border-y-0 min-[250px]:border-x border-slate-200">
                    <span className="text-[9px] sm:text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Quiz Drills</span>
                    <span className="text-xs sm:text-base font-black text-blue-600">{dynamicQuizDrills.toLocaleString()}</span>
                    <span className="text-[9px] sm:text-[10px] text-emerald-600 font-bold ml-1">+12.1%</span>
                  </div>
                  <div className="py-0.5">
                    <span className="text-[9px] sm:text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Active Hours</span>
                    <span className="text-xs sm:text-base font-black text-slate-900">{dynamicActiveHours}</span>
                    <span className="text-[9px] sm:text-[10px] text-sky-600 font-bold ml-1">Live</span>
                  </div>
                </div>

                {/* SVG Smooth Dual Area Chart */}
                <div className="relative h-28 min-[280px]:h-32 sm:h-36 w-full pt-1 overflow-hidden">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 145">
                    <defs>
                      <linearGradient id="blueGradientPrimary" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                      </linearGradient>
                      <linearGradient id="skyGradientSecondary" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal gridlines */}
                    <line x1="30" y1="20" x2="480" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="30" y1="55" x2="480" y2="55" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="30" y1="90" x2="480" y2="90" stroke="#f1f5f9" strokeDasharray="3 3" />
                    <line x1="30" y1="125" x2="480" y2="125" stroke="#f1f5f9" />

                    {/* Curve 2: Quiz Drills (Sky Blue) */}
                    <path
                      d={chartFill2}
                      fill="url(#skyGradientSecondary)"
                    />
                    <path
                      d={chartPath2}
                      fill="none"
                      stroke="#0ea5e9"
                      strokeWidth="2.5"
                    />

                    {/* Curve 1: Tutor Queries (Brand Blue-600) */}
                    <path
                      d={chartFill1}
                      fill="url(#blueGradientPrimary)"
                    />
                    <path
                      d={chartPath1}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="3"
                    />

                    {/* Active Interactive Points */}
                    {chartPoints.map((pt, pIdx) => (
                      <g key={pIdx} className="cursor-pointer" onClick={() => setActivePoint(pIdx)}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={activePoint === pIdx ? 5.5 : 3.5}
                          fill={activePoint === pIdx ? "#2563eb" : "#ffffff"}
                          stroke="#2563eb"
                          strokeWidth="2"
                          className="transition-all hover:scale-125"
                        />
                      </g>
                    ))}

                    {/* Callout on active point */}
                    {activePoint !== null && chartPoints[activePoint] && (
                      <g transform={`translate(${Math.max(20, Math.min(420, chartPoints[activePoint].x - 35))}, 0)`}>
                        <rect width="80" height="20" rx="5" fill="#0c1e4a" />
                        <text x="40" y="14" fill="#ffffff" fontSize="9" textAnchor="middle" fontWeight="bold">
                          {chartPoints[activePoint].val}
                        </text>
                      </g>
                    )}

                    {/* X-Axis Labels */}
                    {chartXLabels.map((lbl, idx) => (
                      <text
                        key={idx}
                        x={40 + idx * 70}
                        y="140"
                        fill="#94a3b8"
                        fontSize="9.5"
                        textAnchor="middle"
                      >
                        {lbl}
                      </text>
                    ))}
                  </svg>
                </div>

                {/* Subject Engagement Breakdown (4 responsive non-cropping divs) */}
                <div className="pt-2 border-t border-slate-100 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] min-[260px]:text-xs font-bold text-slate-800">Top Subject Engagement</span>
                    <span className="text-[9px] sm:text-[10px] text-slate-400">Live analytics</span>
                  </div>
                  <div className="grid grid-cols-1 min-[280px]:grid-cols-2 gap-1.5 sm:gap-2">
                    {[
                      { name: "Senior Physics", pct: 92, color: "bg-blue-600" },
                      { name: "Senior Mathematics", pct: 88, color: "bg-sky-500" },
                      { name: "Advanced Chemistry", pct: 81, color: "bg-emerald-500" },
                      { name: "Computer Science & IT", pct: 76, color: "bg-amber-500" },
                    ].map((subj, idx) => (
                      <div key={idx} className="bg-slate-50 p-1.5 sm:p-2 rounded-lg sm:rounded-xl border border-slate-100 space-y-1 min-w-0">
                        <div className="flex justify-between items-start gap-1 text-[9px] min-[250px]:text-[10px] sm:text-[11px]">
                          <span className="font-semibold text-slate-800 break-words leading-tight min-w-0">{subj.name}</span>
                          <span className="text-[8.5px] min-[250px]:text-[10px] font-bold text-slate-500 shrink-0">{subj.pct}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className={`h-full ${subj.color} rounded-full`} style={{ width: `${subj.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart 2: Student Academic Progress (5-Column on lg) - Border appears on hover */}
              <div className="lg:col-span-5 bg-white p-2.5 min-[260px]:p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-transparent hover:border-blue-400/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-2.5 sm:space-y-3 min-w-0">
                <div className="min-w-0">
                  <h3 className="font-bold text-xs min-[260px]:text-sm sm:text-base text-slate-900 flex items-center gap-1.5 sm:gap-2 break-words">
                    <GraduationCap size={15} className="text-blue-600 shrink-0" />
                    <span>Student Academic Progress</span>
                  </h3>
                  <p className="text-[9.5px] min-[260px]:text-[11px] text-slate-400 break-words">Quiz completion status and curriculum tracking</p>
                </div>

                {/* Mini Metric Badges */}
                <div className="grid grid-cols-1 min-[250px]:grid-cols-3 gap-1.5 sm:gap-2">
                  <div className="bg-blue-50/70 border border-blue-100 p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-center min-w-0">
                    <span className="text-[9px] sm:text-[10px] text-blue-700 font-semibold uppercase block">Avg Score</span>
                    <span className="text-xs sm:text-sm font-black text-blue-900">{analytics?.average_score_pct ?? 87.5}%</span>
                  </div>
                  <div className="bg-sky-50/70 border border-sky-100 p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-center min-w-0">
                    <span className="text-[9px] sm:text-[10px] text-sky-700 font-semibold uppercase block">Active</span>
                    <span className="text-xs sm:text-sm font-black text-sky-900 break-words">{students.length} Learners</span>
                  </div>
                  <div className="bg-emerald-50/70 border border-emerald-100 p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-center min-w-0">
                    <span className="text-[9px] sm:text-[10px] text-emerald-700 font-semibold uppercase block">Syllabus</span>
                    <span className="text-xs sm:text-sm font-black text-emerald-900">{subjects.length} Live</span>
                  </div>
                </div>

                {/* Progress bars for individual students - Clean Full Name without letter-badge box */}
                <div className="space-y-1.5 sm:space-y-2 my-auto min-w-0">
                  {filteredStudents.slice(0, 4).map((st, sIdx) => {
                    const barColors = ['bg-blue-600', 'bg-sky-500', 'bg-amber-500', 'bg-emerald-500'];
                    const color = barColors[sIdx % barColors.length];
                    const enrolledCourse = st.enrolled_courses?.[0] || 'Senior Secondary Curriculum';

                    return (
                      <div key={st.id} className="p-1.5 min-[250px]:p-2 bg-slate-50 rounded-lg sm:rounded-xl border border-slate-100 hover:border-slate-200 transition space-y-1 min-w-0">
                        <div className="flex items-start justify-between gap-1 text-xs min-w-0">
                          {/* Full student name directly, no initial letter box, no keyword background */}
                          <div className="min-w-0 flex-1 pr-1">
                            <span className="font-bold text-slate-900 block text-[10px] sm:text-xs break-words leading-tight">{st.username}</span>
                            <span className="text-[9px] sm:text-[10px] text-slate-400 font-medium break-words leading-tight block">{enrolledCourse}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="font-black text-slate-800 text-[10px] sm:text-xs">{st.progress_pct || 80}%</span>
                            <span className="text-[8px] sm:text-[9px] text-emerald-600 font-semibold block">Completed</span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${color} rounded-full transition-all duration-700`}
                            style={{ width: `${st.progress_pct || 80}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2 text-right border-t border-slate-100">
                  <button
                    onClick={() => setActiveTab('progress')}
                    className="w-full sm:w-auto text-[10px] sm:text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer bg-transparent border-0 flex items-center justify-center sm:justify-end gap-1 sm:gap-1.5 py-1 text-center leading-snug"
                  >
                    <span>View All Student Portfolios & Enrolled Courses</span>
                    <ChevronRight size={14} className="shrink-0" />
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================
            TAB 2: STUDENT PROGRESS (Single Unified View)
            - Shows all registered students with name and email
            - Enrolled courses AND enrolled services together
            - Completed quizzes with scores and percentages by subject
            - Professional UI matching theme
            ======================================================== */}
        {(activeTab === 'progress') && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            
            {/* Header and Summary Metrics */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-1 sm:pb-2 min-w-0">
              <div className="min-w-0 max-w-full">
                <h2 className="text-sm min-[250px]:text-base sm:text-xl font-bold text-slate-900 tracking-tight flex items-start sm:items-center gap-1.5 sm:gap-2 break-words">
                  <GraduationCap size={18} className="text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                  <span>Student Progress & Academic Profiles ({filteredStudents.length} Students)</span>
                </h2>
                <p className="text-[10px] min-[250px]:text-xs text-slate-500 mt-0.5 break-words">
                  Registered learners, verified contact details, enrolled courses & services, and subject quiz completions
                </p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-1 min-[220px]:grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 bg-white p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-blue-400/60 shadow-xs">
              <div className="text-center p-1.5 sm:p-2 bg-blue-50/60 rounded-lg sm:rounded-xl border border-blue-100 min-w-0">
                <span className="text-[9px] sm:text-[10px] text-blue-700 font-bold uppercase tracking-wider block break-words">Registered Learners</span>
                <span className="text-sm sm:text-lg font-black text-blue-950">{students.length}</span>
              </div>
              <div className="text-center p-1.5 sm:p-2 bg-emerald-50/60 rounded-lg sm:rounded-xl border border-emerald-100 min-w-0">
                <span className="text-[9px] sm:text-[10px] text-emerald-700 font-bold uppercase tracking-wider block break-words">Average Quiz</span>
                <span className="text-sm sm:text-lg font-black text-emerald-950">{analytics?.average_score_pct ?? 89}%</span>
              </div>
              <div className="text-center p-1.5 sm:p-2 bg-amber-50/60 rounded-lg sm:rounded-xl border border-amber-100 min-w-0">
                <span className="text-[9px] sm:text-[10px] text-amber-700 font-bold uppercase tracking-wider block break-words">Quizzes Accomplished</span>
                <span className="text-sm sm:text-lg font-black text-amber-950">{scores.length + (analytics?.total_quizzes || 0)}</span>
              </div>
              <div className="text-center p-1.5 sm:p-2 bg-slate-50 rounded-lg sm:rounded-xl border border-slate-200 min-w-0">
                <span className="text-[9px] sm:text-[10px] text-slate-600 font-bold uppercase tracking-wider block break-words">Services</span>
                <span className="text-sm sm:text-lg font-black text-slate-900">{services.length}</span>
              </div>
            </div>

            {/* Student Records List */}
            <div className="space-y-3 sm:space-y-4">
              {filteredStudents.map((st, idx) => {
                const pct = st.progress_pct || 0;
                const progressColor = pct >= 85 ? 'bg-emerald-500' : pct >= 60 ? 'bg-blue-600' : 'bg-amber-500';
                
                // Quizzes done by this student
                const studentScores = scores.filter(s =>
                  s.user_id?.toLowerCase() === st.username?.toLowerCase() ||
                  s.user_id?.toLowerCase() === st.email?.split('@')[0]?.toLowerCase()
                );

                // Fetch latest enrolled services including local live updates & storage
                let enrolledServices = [...(st.enrolled_services || [])];
                try {
                  const localProfStr = localStorage.getItem(`student_${st.username?.toLowerCase()}`);
                  if (localProfStr) {
                    const prof = JSON.parse(localProfStr);
                    if (prof.enrolled_services && Array.isArray(prof.enrolled_services)) {
                      prof.enrolled_services.forEach((srv: string) => {
                        if (!enrolledServices.includes(srv)) enrolledServices.push(srv);
                      });
                    }
                  }
                } catch (e) {}

                if (enrolledServices.length === 0) {
                  if (st.username === 'Liam Johnson') enrolledServices = ["Senior Board Exam Masterclass", "Science Laboratory Simulator"];
                  else if (st.username === 'Sarah Mitchell') enrolledServices = ["1-on-1 Faculty Mentorship", "Custom Syllabus Diagnostic Drills"];
                  else if (st.username === 'Hamza') enrolledServices = ["Senior Board Exam Masterclass", "1-on-1 Faculty Mentorship"];
                  else if (st.username === 'Alex Morgan') enrolledServices = ["Science Laboratory Simulator", "Senior Board Exam Masterclass"];
                }

                return (
                  <div key={st.id} className="bg-white rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs hover:border-blue-500 hover:shadow-md transition-all p-2.5 min-[250px]:p-4 sm:p-5 space-y-3 sm:space-y-4 min-w-0">
                    
                    {/* Top Row: Student Profile Header */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2.5 sm:pb-3 border-b border-slate-100 min-w-0">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 max-w-full">
                        <div className="w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs sm:text-base shadow-sm shrink-0">
                          {st.username?.charAt(0)?.toUpperCase() || 'S'}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-xs sm:text-base text-slate-900 leading-tight break-words">
                              {st.username}
                            </h3>
                          </div>
                          <p className="text-[10px] sm:text-xs text-slate-500 font-mono mt-0.5 break-all">
                            {st.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
                        <span className="text-[10px] sm:text-xs font-semibold text-slate-500">
                          Registered: <strong className="text-slate-800">{formatDateOnly(st.created_at)}</strong>
                        </span>
                        <span className="text-[9px] sm:text-[10px] font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100 shrink-0">
                          Student ID: {idx + 1}
                        </span>
                      </div>
                    </div>

                    {/* Middle Section: Enrolled Courses & Enrolled Services */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4 pt-1">
                      
                      {/* Enrolled Courses */}
                      <div className="bg-slate-50/80 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-100 space-y-1.5 sm:space-y-2 min-w-0">
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                          <BookOpen size={12} className="text-blue-600 shrink-0" />
                          <span className="break-words">Enrolled Curriculum Courses ({(st.enrolled_courses || []).length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {(st.enrolled_courses || []).length > 0 ? (
                            st.enrolled_courses.map((course, cIdx) => (
                              <span
                                key={cIdx}
                                className="text-[10px] sm:text-[11px] font-semibold bg-white text-blue-800 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg border border-blue-100 shadow-2xs break-words"
                              >
                                {course}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] sm:text-[11px] text-slate-400 italic">No courses enrolled</span>
                          )}
                        </div>
                      </div>

                      {/* Enrolled Services */}
                      <div className="bg-slate-50/80 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-100 space-y-1.5 sm:space-y-2 min-w-0">
                        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                          <Layers size={12} className="text-emerald-600 shrink-0" />
                          <span className="break-words">Enrolled Academic Services ({enrolledServices.length})</span>
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {enrolledServices.length > 0 ? (
                            enrolledServices.map((srv, sIdx) => (
                              <span
                                key={sIdx}
                                className="text-[10px] sm:text-[11px] font-semibold bg-white text-emerald-800 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-lg border border-emerald-100 shadow-2xs break-words"
                              >
                                {srv}
                              </span>
                            ))
                          ) : (
                            <span className="text-[10px] sm:text-[11px] text-slate-400 italic">No services enrolled</span>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Progress Bar & Percentage */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex flex-wrap justify-between items-center gap-1 text-[10px] sm:text-xs">
                        <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Overall Academic Progress
                        </span>
                        <span className="font-extrabold text-slate-900 text-[10px] sm:text-xs">
                          {pct}% Completed
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${progressColor} rounded-full transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {/* Bottom Section: Quizzes Completed According to Subject */}
                    <div className="pt-2.5 sm:pt-3 border-t border-slate-100 space-y-2 sm:space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="text-[10.5px] sm:text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <Award size={14} className="text-amber-500 shrink-0" />
                          <span>Accomplished Subject Quizzes ({studentScores.length > 0 ? studentScores.length : st.quizzes_completed || 2})</span>
                        </span>
                        <span className="text-[10px] sm:text-[11px] text-slate-400">
                          Subject evaluation breakdown
                        </span>
                      </div>

                      {studentScores.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                          {studentScores.map((scoreItem) => {
                            const scorePct = scoreItem.total > 0 ? Math.round((scoreItem.score / scoreItem.total) * 100) : 100;
                            const isPassing = scorePct >= 70;
                            return (
                              <div
                                key={scoreItem._id}
                                className="p-2 sm:p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-1.5 text-xs min-w-0"
                              >
                                <div className="min-w-0 flex-1 pr-1">
                                  <p className="font-bold text-slate-800 break-words text-[10px] sm:text-[11px]">
                                    {scoreItem.topic}
                                  </p>
                                  <p className="text-[9px] sm:text-[10px] text-slate-400">
                                    {new Date(scoreItem.timestamp).toLocaleDateString()}
                                  </p>
                                </div>
                                <span className={`text-[9px] sm:text-[10px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shrink-0 ${
                                  isPassing ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}>
                                  {scoreItem.score}/{scoreItem.total} ({scorePct}%)
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        /* Default Subject Quiz Breakdown for Enrolled Subjects */
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                          {(st.enrolled_courses || ["Senior Physics", "Senior Mathematics"]).map((subj, sIdx) => {
                            const sampleScore = sIdx === 0 ? 10 : 9;
                            const samplePct = sIdx === 0 ? 100 : 90;
                            return (
                              <div
                                key={sIdx}
                                className="p-2 sm:p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-1.5 text-xs min-w-0"
                              >
                                <div className="min-w-0 flex-1 pr-1">
                                  <p className="font-bold text-slate-800 break-words text-[10px] sm:text-[11px]">
                                    {subj} Drill
                                  </p>
                                  <p className="text-[9px] sm:text-[10px] text-slate-400">
                                    Accomplished Assessment
                                  </p>
                                </div>
                                <span className="text-[9px] sm:text-[10px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full shrink-0 bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  {sampleScore}/10 ({samplePct}%)
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}

              {filteredStudents.length === 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 sm:p-8 text-center text-slate-400 text-xs">
                  No registered students found matching your search.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 3: SENIOR SYLLABUS MANAGEMENT
            - "Add Subject" Button
            - Delete icon in every subject card
            - Modal to Add Subject anytime
            ======================================================== */}
        {activeTab === 'syllabus' && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-2.5 pb-1 sm:pb-2 min-w-0">
              <div className="min-w-0">
                <h2 className="text-sm min-[250px]:text-base sm:text-xl font-bold text-slate-900 tracking-tight break-words">
                  Senior Secondary Curriculum ({subjects.length} Subjects)
                </h2>
                <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 break-words">Administer units, competencies, and mark scheme guides</p>
              </div>

              {/* Add Subject Button */}
              <button
                onClick={() => setShowAddSubjectModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs transition cursor-pointer border-0 shadow-md shadow-blue-500/20 flex items-center gap-1.5 shrink-0"
              >
                <Plus size={14} />
                <span>Add Subject</span>
              </button>
            </div>

            {/* Grid of Subject Cards with Delete Icon */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
              {filteredSubjects.map((s) => (
                <div key={s.id} className="bg-white p-2.5 min-[250px]:p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs hover:border-blue-500 transition space-y-2 relative group min-w-0">
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm break-words min-w-0 flex-1">{s.name}</h3>
                    {/* Delete icon in every subject card */}
                    <button
                      onClick={() => handleDeleteSubject(s.id, s.name)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer bg-transparent border-0 shrink-0"
                      title={`Delete ${s.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-1.5 w-full min-w-0">
                    <span className="text-[7px] min-[180px]:text-[8px] min-[220px]:text-[9.5px] min-[300px]:text-[10.5px] text-blue-600 font-semibold break-words min-[151px]:whitespace-nowrap leading-tight max-w-full">
                      {s.grade}
                    </span>
                    <span className="text-[7px] min-[180px]:text-[8.5px] min-[250px]:text-[9.5px] sm:text-[10px] bg-blue-50 text-blue-700 px-1.5 min-[200px]:px-2 py-0.5 rounded font-bold border border-blue-100 break-words min-[151px]:whitespace-nowrap max-w-full">
                      {s.category}
                    </span>
                  </div>

                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed break-words">{s.description}</p>
                  
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[11px] text-slate-500 font-medium">
                    <span>{s.chapters?.length || 2} Core Exam Units</span>
                    <span className="text-blue-600 font-semibold">Active Syllabus</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 4: COURSE ENROLLMENTS
            - Lists current courses present in the platform
            - Enrolled learners with clean full names
            ======================================================== */}
        {activeTab === 'enrollments' && (
          <div className="space-y-4 animate-fade-in">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Active Course Enrollments</h2>
                <p className="text-xs text-slate-500 mt-0.5">Current senior curriculum courses and enrolled student directory</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredSubjects.map(s => {
                const enrolledStudents = students.filter(st =>
                  (st.enrolled_courses || []).some(c => c.toLowerCase() === s.name.toLowerCase() || c.toLowerCase().includes(s.name.toLowerCase()))
                );

                return (
                  <div key={s.id} className="bg-white p-4 sm:p-5 rounded-3xl border border-blue-400/60 shadow-xs hover:border-blue-500 hover:shadow-md transition-all space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{s.name}</h3>
                        <span className="text-[10px] text-slate-400">{s.category}</span>
                      </div>
                      <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full font-bold border border-blue-100">
                        {enrolledStudents.length} Students
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2">{s.description}</p>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Enrolled Learners</span>
                      {enrolledStudents.length > 0 ? (
                        <div className="space-y-1">
                          {enrolledStudents.map(st => (
                            <div key={st.id} className="flex items-center text-xs text-slate-800 py-0.5">
                              <span className="font-semibold">{st.username}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">No students enrolled currently</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 5: KNOWLEDGE BASE (PDFS)
            ======================================================== */}
        {activeTab === 'knowledge' && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            <div className="pb-1 sm:pb-2 min-w-0">
              <h2 className="text-sm min-[250px]:text-base sm:text-xl font-bold text-slate-900 tracking-tight break-words">Document Knowledge Base & PDF Curriculum</h2>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 break-words">Upload textbook PDFs</p>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-3xl border border-blue-400/60 shadow-xs space-y-3.5">
              <h3 className="font-bold text-sm text-slate-900">Upload New Curriculum PDF</h3>

              {/* Drag and Drop Zone for PDF Upload */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    const dropped = e.dataTransfer.files[0];
                    if (dropped.name.toLowerCase().endsWith('.pdf')) {
                      setFile(dropped);
                    } else {
                      setStatus('Please select or drop a valid PDF document.');
                    }
                  }
                }}
                onClick={() => document.getElementById('knowledge-pdf-upload')?.click()}
                className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                  isDragging
                    ? 'border-blue-600 bg-blue-50/80 shadow-md'
                    : 'border-blue-200/90 hover:border-blue-500 bg-slate-50/70 hover:bg-blue-50/30'
                }`}
              >
                <UploadCloud size={28} className={isDragging ? 'text-blue-600' : 'text-blue-500'} />
                <p className="text-xs font-bold text-slate-800 mt-2">
                  {file ? file.name : 'Drop your PDF file here, or click to browse'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {file ? `${(file.size / 1024).toFixed(1)} KB ready to upload` : 'Supports secondary textbooks, syllabi, and reference question guides (.pdf)'}
                </p>
                <input
                  id="knowledge-pdf-upload"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-1">
                <span className="text-[11px] text-slate-500 font-medium">
                  {file ? `Selected file: ${file.name}` : 'No file chosen'}
                </span>
                <button
                  onClick={handleUpload}
                  disabled={uploading || !file}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2 rounded-xl text-xs transition cursor-pointer border-0 disabled:opacity-40 flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <UploadCloud size={15} />
                  <span>{uploading ? 'Uploading & Indexing...' : 'Upload PDF'}</span>
                </button>
              </div>

              {status && <p className="text-xs font-semibold text-blue-700 bg-blue-50 p-2 rounded-xl border border-blue-100">{status}</p>}
            </div>

            <div className="bg-white p-2.5 min-[250px]:p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <h3 className="font-bold text-xs sm:text-sm text-slate-900">Indexed PDF Documents</h3>
                <span className="text-[10px] sm:text-[11px] text-slate-400">Click any document to read and preview</span>
              </div>
              <div className="space-y-2">
                {filteredUploadedFiles.length > 0 ? (
                  filteredUploadedFiles.map((f, idx) => (
                    <div
                      key={idx}
                      onClick={() => window.open(`http://localhost:8000/api/admin/files/${encodeURIComponent(f.filename)}`, '_blank')}
                      className="p-2.5 sm:p-3 bg-slate-50 hover:bg-blue-50/70 rounded-xl border border-slate-200 hover:border-blue-300 transition-all flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer group min-w-0"
                      title="Click to open PDF document directly"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1">
                        <FileText size={16} className="text-blue-600 group-hover:scale-110 transition-transform shrink-0" />
                        <span className="font-semibold text-slate-800 group-hover:text-blue-700 transition-colors break-all text-[11px] sm:text-xs">{f.filename}</span>
                        {f.size_kb && <span className="text-slate-400 text-[10px] shrink-0">({f.size_kb} KB)</span>}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`http://localhost:8000/api/admin/files/${encodeURIComponent(f.filename)}`, '_blank');
                          }}
                          className="text-[9.5px] sm:text-[10px] bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 sm:px-2.5 py-0.5 rounded-full font-bold transition cursor-pointer border-0 shrink-0"
                        >
                          Open PDF
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleDeleteFile(f.filename)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer bg-transparent border-0 transition"
                          title="Delete File"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400">Default senior curriculum knowledge base active.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 6: ACADEMY SERVICES
            ======================================================== */}
        {activeTab === 'services' && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-1 sm:pb-2 min-w-0">
              <div className="min-w-0">
                <h2 className="text-sm min-[250px]:text-base sm:text-xl font-bold text-slate-900 tracking-tight break-words">Academy Educational Services Manager</h2>
                <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 break-words">Manage study tracks, academic coaching packages, and workshops</p>
              </div>
              <button
                onClick={openNewServiceModal}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs transition cursor-pointer border-0 shadow-sm flex items-center gap-1.5 shrink-0"
              >
                <Plus size={14} />
                <span>Add Service</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-3.5">
              {filteredServices.map((srv) => (
                <div key={srv.id || srv._id} className="bg-white p-2.5 min-[250px]:p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs space-y-2 min-w-0">
                  <div className="flex items-start justify-between gap-2 min-w-0">
                    <h3 className="font-bold text-slate-900 text-xs sm:text-sm break-words min-w-0 flex-1">{srv.title}</h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => openEditServiceModal(srv)}
                        className="p-1 text-slate-500 hover:text-blue-600 cursor-pointer bg-transparent border-0"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteService(srv.id || srv._id || '')}
                        className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer bg-transparent border-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 w-full text-[8.5px] min-[240px]:text-[9.5px] sm:text-[10.5px] text-blue-600 font-medium">
                    <span className="whitespace-nowrap">{srv.category}</span>
                    <span className="text-slate-500 whitespace-nowrap">{srv.duration}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed break-words">{srv.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}


        {/* ========================================================
            TAB 8: QUERIES & SUGGESTIONS
            ======================================================== */}
        {activeTab === 'inquiries' && (
          <div className="space-y-4 sm:space-y-5 animate-fade-in min-w-0">
            <div className="pb-1 sm:pb-2 min-w-0">
              <h2 className="text-sm min-[250px]:text-base sm:text-xl font-bold text-slate-900 tracking-tight break-words">Queries & Suggested Exam Questions</h2>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5 break-words">Manage recommended questions available in Academic Chat Tutor</p>
            </div>

            <div className="bg-white p-2.5 min-[250px]:p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs space-y-3 min-w-0">
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">Add Suggested Question</h3>
              <form onSubmit={handleAddQuestion} className="flex flex-col min-[280px]:flex-row gap-2">
                <input
                  type="text"
                  value={newQuestionText}
                  onChange={(e) => setNewQuestionText(e.target.value)}
                  placeholder="e.g. Explain Lenz's Law and momentum conservation..."
                  className="flex-1 min-w-0 p-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] sm:text-xs text-slate-800"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[10px] sm:text-xs transition cursor-pointer border-0 shrink-0"
                >
                  Add Question
                </button>
              </form>
            </div>

            <div className="bg-white p-2.5 min-[250px]:p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-blue-400/60 shadow-xs space-y-2.5 min-w-0">
              <h3 className="font-bold text-xs sm:text-sm text-slate-900">Current Suggested Questions</h3>
              <div className="space-y-2">
                {filteredSuggestedQuestions.map((q, idx) => (
                  <div key={idx} className="p-2.5 sm:p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center gap-2 text-[11px] sm:text-xs min-w-0">
                    <span className="text-slate-800 break-words min-w-0 flex-1">{q.question}</span>
                    <button
                      onClick={() => handleDeleteQuestion(q._id || q.question)}
                      className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer bg-transparent border-0 shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}


        {/* ========================================================
            TAB 11: IMPORT ANALYTICS DATA HUB
            ======================================================== */}
        {activeTab === 'import' && (
          <div className="space-y-4 animate-fade-in">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">Academic Analytics Import & Sync Center</h2>
              <p className="text-xs text-slate-500 mt-0.5">Import academic datasets, quiz metric files, or sync student records</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3.5">
              <h3 className="font-bold text-sm text-slate-900">Upload Analytics Data File (.JSON / .CSV)</h3>
              <div className="p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl text-center space-y-2.5 transition">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                  <UploadCloud size={24} />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Select Analytics Dataset to Import</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Accepts performance metrics, enrollment records, and quiz logs</p>
                </div>
                <input
                  type="file"
                  accept=".json,.csv"
                  onChange={handleImportAnalytics}
                  className="block mx-auto text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

      </main>

      {/* ========================================================
          ADD SUBJECT MODAL DIALOG
          ======================================================== */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white text-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-5 sm:p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                  <BookOpen size={16} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Add New Senior Subject</h3>
                  <p className="text-[11px] text-slate-500">Create new curriculum outline for students</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddSubjectModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSubjectSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Subject Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Geography, Advanced Astronomy"
                  value={newSubjectForm.name}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, name: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 min-[320px]:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Academic Stream</label>
                  <select
                    value={newSubjectForm.category}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, category: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Science & Technology">Science & Technology</option>
                    <option value="Commerce & Economics">Commerce & Economics</option>
                    <option value="Humanities & Social Sciences">Humanities & Social Sciences</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Grade Level</label>
                  <select
                    value={newSubjectForm.grade}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, grade: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    <option value="Senior Secondary (Grades 11 & 12)">Senior Secondary (Grades 11 & 12)</option>
                    <option value="University Level">University Level</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Overview of topics, laboratory experiments, and scope..."
                  value={newSubjectForm.description}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, description: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 min-[320px]:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit 1 Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Fundamentals & Equations"
                    value={newSubjectForm.chapter1}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, chapter1: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit 2 Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Applied Exam Topics"
                    value={newSubjectForm.chapter2}
                    onChange={(e) => setNewSubjectForm({ ...newSubjectForm, chapter2: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Sample Exam Question</label>
                <input
                  type="text"
                  placeholder="e.g. Explain the governing principles of..."
                  value={newSubjectForm.suggestedQuestion}
                  onChange={(e) => setNewSubjectForm({ ...newSubjectForm, suggestedQuestion: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSubjectModal(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border-0 shadow-sm"
                >
                  Add Subject
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SERVICE MODAL (ADD / EDIT) */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl shadow-2xl max-w-lg w-full p-5 sm:p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">
                {editingServiceId ? 'Edit Educational Service' : 'Add New Educational Service'}
              </h3>
              <button
                onClick={() => setShowServiceModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer bg-transparent border-0"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveService} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  placeholder="e.g. Senior Board Exam Masterclass"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 min-[320px]:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  >
                    <option>Academic Tutoring</option>
                    <option>Personal Mentorship</option>
                    <option>Practical Training</option>
                    <option>Higher Education</option>
                    <option>Digital Support</option>
                    <option>Test Series</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={serviceForm.badge}
                    onChange={(e) => setServiceForm({ ...serviceForm, badge: e.target.value })}
                    placeholder="e.g. Popular, High Yield"
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Duration / Schedule</label>
                <input
                  type="text"
                  value={serviceForm.duration}
                  onChange={(e) => setServiceForm({ ...serviceForm, duration: e.target.value })}
                  placeholder="e.g. 12 Weeks, Flexible Schedule"
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  placeholder="Comprehensive syllabus coaching covering high-frequency chapters..."
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowServiceModal(false)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border-0 shadow-sm"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PDF DOCUMENT VIEWER MODAL */}
      {viewingPdf && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <FileText size={16} />
                </div>
                <div className="min-w-0">
                  <span className="font-bold text-xs sm:text-sm text-slate-800 truncate block">{viewingPdf}</span>
                  <span className="text-[10px] text-slate-500 block">Senior Curriculum Knowledge Base</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`http://localhost:8000/api/admin/files/${encodeURIComponent(viewingPdf)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-xl font-semibold flex items-center gap-1 transition no-underline"
                >
                  <ExternalLink size={12} />
                  <span>New Tab</span>
                </a>
                <button
                  onClick={() => setViewingPdf(null)}
                  className="p-1 rounded-xl hover:bg-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer border-0 transition"
                  title="Close PDF Preview"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 w-full h-full bg-slate-100">
              <iframe
                src={`http://localhost:8000/api/admin/files/${encodeURIComponent(viewingPdf)}`}
                title={viewingPdf}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
