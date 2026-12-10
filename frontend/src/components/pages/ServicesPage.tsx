import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  Clock,
  ArrowRight,
  CheckCircle,
  MessageSquareText,
  Search,
  GraduationCap,
  X,
  CheckCircle2,
  Check,
  Award
} from 'lucide-react';

interface AcademyService {
  id?: string;
  _id?: string;
  title: string;
  category: string;
  description: string;
  badge?: string;
  duration?: string;
  features: string[];
}

const DEFAULT_SERVICES: AcademyService[] = [
  {
    id: "service_1",
    title: "Senior Board & Exam Prep Bootcamp",
    category: "Academic Tutoring",
    badge: "Top Rated",
    duration: "12 Weeks Intensive",
    description: "Comprehensive structured exam revision program for Grade 11 & 12 senior classes covering past papers, exam techniques, and time management.",
    features: [
      "Complete coverage of past 10 years exam papers",
      "Weekly timed mock evaluations with detailed grade reports",
      "Targeted coaching on examiner marking schemes"
    ]
  },
  {
    id: "service_2",
    title: "1-on-1 Personalized Science & Tech Mentoring",
    category: "Personal Mentorship",
    badge: "Popular",
    duration: "Flexible Schedules",
    description: "Dedicated subject specialists providing tailored instruction in Higher Mathematics, Advanced Physics, Chemistry, and Computing.",
    features: [
      "Customized pace matching student learning curve",
      "Formula revision and step-by-step problem derivations",
      "Interactive digital whiteboards and annotated notes"
    ]
  },
  {
    id: "service_3",
    title: "Interactive Digital Science Laboratory",
    category: "Practical Training",
    badge: "Interactive",
    duration: "Year-Round",
    description: "Hands-on virtual science lab sessions covering senior curriculum experiments, equipment calibrations, and laboratory safety protocols.",
    features: [
      "Simulated titrations, circuits, and organic chemistry syntheses",
      "Full experiment record book preparation assistance",
      "Viva-voce practice questions and practical exam drills"
    ]
  },
  {
    id: "service_4",
    title: "University Admissions & Scholarship Guidance",
    category: "Higher Education",
    badge: "Career Prep",
    duration: "Term-based",
    description: "Professional counseling for university entrance, competitive examination prep, admissions personal statements, and scholarship portfolios.",
    features: [
      "Personalized university matching and major selection",
      "Personal statement and essay editing workshops",
      "Interview simulation with academic admission panels"
    ]
  },
  {
    id: "service_5",
    title: "24/7 AI Tutor & Academic Doubt Desk",
    category: "Digital Support",
    badge: "24/7 Access",
    duration: "Unlimited",
    description: "Always-available academic assistant trained directly on curriculum textbooks for immediate explanation of difficult syllabus concepts.",
    features: [
      "Instant answers to syllabus questions across all 10 senior subjects",
      "Interactive concept breakdown with intuitive analogies",
      "Practice quiz generation on demand"
    ]
  },
  {
    id: "service_6",
    title: "Weekend Crash Revision & Test Series",
    category: "Test Series",
    badge: "Weekend Batches",
    duration: "Saturdays & Sundays",
    description: "Fast-track weekend review sessions designed to consolidate core high-yield topics ahead of midterms, finals, and board exams.",
    features: [
      "High-yield formula and summary cheat sheets provided",
      "Live problem-solving marathons with expert instructors",
      "Benchmarked national-level rank scoring"
    ]
  }
];

const CURRICULUM_COURSES = [
  "Senior Physics",
  "Advanced Chemistry",
  "Higher Mathematics",
  "Senior Biology",
  "English Literature & Composition",
  "Computer Science & IT",
  "Economics & Public Policy",
  "Business Management & Studies",
  "History & Political Governance",
  "Environmental Science & Sustainability"
];

const ALL_SERVICES_DROPDOWN = [
  "Senior Board & Exam Prep Bootcamp",
  "1-on-1 Personalized Science & Tech Mentoring",
  "Interactive Digital Science Laboratory",
  "University Admissions & Scholarship Guidance",
  "24/7 AI Tutor & Academic Doubt Desk",
  "Weekend Crash Revision & Test Series"
];

export default function ServicesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [services, setServices] = useState<AcademyService[]>(() => {
    try {
      const stored = localStorage.getItem('custom_services');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return DEFAULT_SERVICES;
  });
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentStudentName, setCurrentStudentName] = useState('');

  // Enrollment Modal State
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentName: '',
    email: '',
    courseName: 'Senior Physics',
    stream: 'Science & Technology',
    studyGoal: 'Senior Board & Exam Prep Bootcamp'
  });
  const [enrollSubmitted, setEnrollSubmitted] = useState(false);
  const [submittingEnroll, setSubmittingEnroll] = useState(false);

  // Auto-fill logged-in student info
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    let currentStudentName = searchParams.get('user') || '';

    if (!currentStudentName) {
      const stored = localStorage.getItem('current_student');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          currentStudentName = parsed.username || '';
        } catch (e) {}
      }
    }

    if (currentStudentName) {
      setCurrentStudentName(currentStudentName);
      setEnrollForm(prev => ({
        ...prev,
        studentName: currentStudentName,
        email: `${currentStudentName.toLowerCase()}@eduguide.edu`
      }));
    }
  }, [location.search]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/services', { timeout: 3000 });
        if (res.data && res.data.length > 0) {
          setServices(res.data);
          localStorage.setItem('custom_services', JSON.stringify(res.data));
        }
      } catch (err) {
        console.warn("Using stored/default academy services fallback:", err);
        const stored = localStorage.getItem('custom_services');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) setServices(parsed);
          } catch (e) {}
        }
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const categories = ['All', 'Academic Tutoring', 'Personal Mentorship', 'Practical Training', 'Higher Education', 'Digital Support', 'Test Series'];

  const filteredServices = services.filter((srv) => {
    const matchesCat = selectedCategory === 'All' || srv.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleConsultService = (serviceTitle: string) => {
    navigate(`/chat?topic=${encodeURIComponent(serviceTitle)}&context=service${currentStudentName ? `&user=${encodeURIComponent(currentStudentName)}` : ''}`);
  };

  const handleOpenEnrollForService = (serviceTitle: string) => {
    setEnrollForm(prev => ({
      ...prev,
      studyGoal: serviceTitle
    }));
    setEnrollSubmitted(false);
    setEnrollModalOpen(true);
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollForm.studentName.trim()) return;

    setSubmittingEnroll(true);
    try {
      await axios.post('http://localhost:8000/api/students/enroll', {
        student_name: enrollForm.studentName.trim(),
        email: enrollForm.email.trim(),
        course_name: enrollForm.courseName.trim(),
        stream: enrollForm.stream,
        notes: enrollForm.studyGoal
      });
    } catch (err) {
      console.warn('Backend enroll fallback to local state:', err);
    }

    // Save to local storage
    try {
      const studentName = enrollForm.studentName.trim();
      const existingKey = `student_${studentName.toLowerCase()}`;
      const saved = localStorage.getItem(existingKey) || localStorage.getItem('current_student');
      let stObj: any = saved ? JSON.parse(saved) : {
        username: studentName,
        email: enrollForm.email,
        enrolled_courses: [],
        enrolled_services: [],
        quizzes_completed: 0,
        progress_pct: 20
      };

      if (!stObj.enrolled_courses) stObj.enrolled_courses = [];
      if (!stObj.enrolled_services) stObj.enrolled_services = [];

      if (enrollForm.courseName && !stObj.enrolled_courses.includes(enrollForm.courseName)) {
        stObj.enrolled_courses.push(enrollForm.courseName);
        stObj.progress_pct = Math.min(100, (stObj.progress_pct || 0) + 20);
      }

      const srvName = enrollForm.studyGoal || enrollForm.courseName;
      if (srvName && !stObj.enrolled_services.includes(srvName)) {
        stObj.enrolled_services.push(srvName);
      }

      localStorage.setItem('current_student', JSON.stringify(stObj));
      localStorage.setItem(existingKey, JSON.stringify(stObj));

      // Also sync with registered_students
      try {
        const regStr = localStorage.getItem('registered_students');
        if (regStr) {
          const reg = JSON.parse(regStr);
          if (Array.isArray(reg)) {
            const rIdx = reg.findIndex(r => r.username?.toLowerCase() === studentName.toLowerCase());
            if (rIdx >= 0) {
              reg[rIdx].enrolled_services = stObj.enrolled_services;
              reg[rIdx].enrolled_courses = stObj.enrolled_courses;
            } else {
              reg.push(stObj);
            }
            localStorage.setItem('registered_students', JSON.stringify(reg));
          }
        }
      } catch (e) {}
    } catch (e) {
      console.error(e);
    }

    setSubmittingEnroll(false);
    setEnrollSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-2.5 min-[250px]:px-4 sm:px-6 lg:px-8 pt-8 min-[250px]:pt-9 sm:pt-8 md:pt-10 pb-16 space-y-5 sm:space-y-6 font-sans">
      
      {/* Streamlined header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
            Official Academic Programs
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight mt-1.5">
            Academy Educational Services
          </h1>
          <p className="text-slate-500 text-xs mt-1.5 max-w-xl">
            Comprehensive faculty coaching, 1-on-1 mentorship, and exam preparation programs.
          </p>
        </div>

        {/* Search bar positioned in header row */}
        <div className="relative w-full md:w-72">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white text-slate-800 shadow-xs"
          />
        </div>
      </div>

      {/* Category filter pills */}
      <div className="mt-3 mb-4 sm:mt-4 sm:mb-5 py-1.5 flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition cursor-pointer border ${
              selectedCategory === cat
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services Grid with 2 Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-3 sm:pt-4">
        {filteredServices.map((srv) => (
          <div
            key={srv.id || srv._id}
            className="bg-white rounded-2xl border border-blue-400 shadow-sm hover:shadow-xl hover:border-blue-600 p-5 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              {/* Category & Badge */}
              <div className="flex justify-between items-center mb-2.5">
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  {srv.category}
                </span>
                {srv.badge && (
                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    {srv.badge}
                  </span>
                )}
              </div>

              {/* Title & Duration */}
              <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                {srv.title}
              </h3>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1 mb-2">
                <Clock size={12} className="text-amber-500" />
                <span>Duration: {srv.duration || 'Flexible Schedule'}</span>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                {srv.description}
              </p>

              {/* Key Features (Compact bullet tags) */}
              {srv.features && srv.features.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1">
                  {srv.features.slice(0, 3).map((feat, fIdx) => (
                    <div key={fIdx} className="text-[11px] text-slate-700 flex items-center gap-1.5">
                      <CheckCircle size={12} className="text-emerald-500 shrink-0" />
                      <span className="truncate">{feat}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action buttons: Enroll Now + Consult with Chat Tutor */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => handleOpenEnrollForService(srv.title)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border-0 shadow-sm hover:shadow"
              >
                <Award size={13} />
                <span>Enroll Now</span>
              </button>

              <button
                onClick={() => handleConsultService(srv.title)}
                className="flex-1 bg-[#0c1e4a] hover:bg-slate-800 text-white text-xs font-semibold py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer border-0 shadow-xs hover:shadow"
              >
                <MessageSquareText size={13} />
                <span className="truncate">Consult with Chat Tutor</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ========================================================
          ENROLLMENT MODAL POPUP FOR SERVICES
          ======================================================== */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/60 overflow-y-auto flex items-start min-[351px]:items-center justify-center pt-5 pb-4 px-2.5 sm:p-4 animate-fade-in">
          <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95vw] sm:max-w-lg w-full border border-slate-200 overflow-hidden my-auto flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0c1e4a] via-[#122b68] to-[#0284c7] text-white p-3 sm:p-5 flex justify-between items-start min-[351px]:items-center gap-2 shrink-0">
              <div className="flex items-start min-[351px]:items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shrink-0">
                  <GraduationCap size={18} className="sm:w-[22px] sm:h-[22px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs min-[320px]:text-sm sm:text-base font-bold text-white tracking-tight break-words leading-snug">Academic Program Enrollment</h3>
                  <p className="text-[10px] sm:text-xs text-sky-200 break-words leading-snug">Register for curriculum study & exam preparation programs</p>
                </div>
              </div>

              {/* Cross (Close) Button */}
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer border-0 shrink-0"
                title="Close"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-3 sm:p-6">
              {enrollSubmitted ? (
                <div className="text-center py-4 sm:py-6 space-y-3 sm:space-y-4 animate-fade-in">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                    <CheckCircle2 size={24} className="sm:w-9 sm:h-9" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-lg font-bold text-slate-900">Enrollment Confirmed!</h4>
                    <p className="text-[11px] sm:text-xs text-slate-600 mt-1 max-w-xs mx-auto">
                      <strong>{enrollForm.studentName}</strong> has been enrolled in <strong>{enrollForm.courseName}</strong> under <strong>{enrollForm.studyGoal}</strong>.
                    </p>
                  </div>
                  <div className="pt-2 flex justify-center">
                    <button
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition cursor-pointer border-0 shadow-sm"
                    >
                      Done & Return
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-2.5 sm:space-y-4">
                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Mitchell"
                      value={enrollForm.studentName}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studentName: e.target.value }))}
                      className="w-full px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="student@eduguide.edu"
                      value={enrollForm.email}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="block text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Selected Course
                      </label>
                      <select
                        value={enrollForm.courseName}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, courseName: e.target.value }))}
                        className="w-full px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        {CURRICULUM_COURSES.map(course => (
                          <option key={course} value={course}>{course}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Academic Stream
                      </label>
                      <select
                        value={enrollForm.stream}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, stream: e.target.value }))}
                        className="w-full px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        <option value="Science & Technology">Science & Technology</option>
                        <option value="Commerce & Economics">Commerce & Economics</option>
                        <option value="Humanities & Social Sciences">Humanities</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Study Goals & Exam Preparation Programs
                    </label>
                    <select
                      value={enrollForm.studyGoal}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studyGoal: e.target.value }))}
                      className="w-full px-2.5 py-1.5 sm:py-2 text-[11px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    >
                      {ALL_SERVICES_DROPDOWN.map(service => (
                        <option key={service} value={service}>{service}</option>
                      ))}
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 sm:pt-3 flex gap-2 justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg sm:rounded-xl transition cursor-pointer border border-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingEnroll}
                      className="px-4 py-1.5 sm:px-6 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] sm:text-xs rounded-lg sm:rounded-xl transition shadow-md shadow-blue-500/20 cursor-pointer border-0 flex items-center gap-1.5"
                    >
                      <span>{submittingEnroll ? 'Submitting...' : 'Confirm Enrollment'}</span>
                      <Check size={13} />
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
