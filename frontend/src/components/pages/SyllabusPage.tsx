import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  BookOpen,
  Atom,
  FlaskConical,
  Calculator,
  Dna,
  Binary,
  TrendingUp,
  Briefcase,
  Landmark,
  Globe,
  Award,
  ChevronRight,
  CheckCircle2,
  X,
  Search,
  Check,
  GraduationCap
} from 'lucide-react';

const SUBJECT_IMAGES: Record<string, string> = {
  physics: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80',
  chemistry: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80',
  mathematics: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80',
  biology: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=600&q=80',
  computer_science: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
  english_literature: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80',
  economics: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80',
  business_studies: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
  history_civics: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&w=600&q=80',
  environmental_science: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=600&q=80',
};

interface ChapterItem {
  title: string;
  summary: string;
  key_concepts: string[];
  exam_tips: string;
}

interface SubjectItem {
  id: string;
  name: string;
  grade: string;
  category: string;
  description: string;
  chapters: ChapterItem[];
  suggested_questions: string[];
}

export default function SyllabusPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [subjects, setSubjects] = useState<SubjectItem[]>(() => {
    try {
      const stored = localStorage.getItem('custom_subjects');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentStudentName, setCurrentStudentName] = useState<string>('');

  // Enrollment Modal state
  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollingSubject, setEnrollingSubject] = useState<SubjectItem | null>(null);
  const [enrollForm, setEnrollForm] = useState({
    studentName: '',
    email: '',
    courseName: '',
    stream: 'Science & Technology',
    studyGoal: 'Board Exam Preparation & Mock Drills',
    notes: ''
  });
  const [enrollSubmitted, setEnrollSubmitted] = useState(false);
  const [submittingEnroll, setSubmittingEnroll] = useState(false);

  // Read current student if logged in
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const userParam = searchParams.get('user');
    let currentStudentName = userParam || '';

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

    const searchVal = searchParams.get('search');
    if (searchVal) {
      setSearchQuery(searchVal);
    }
  }, [location.search]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/subjects', { timeout: 2500 });
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setSubjects(res.data);
          localStorage.setItem('custom_subjects', JSON.stringify(res.data));
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Backend subjects fetch offline, falling back to local storage:", err);
      }
      try {
        const stored = localStorage.getItem('custom_subjects');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSubjects(parsed);
            setLoading(false);
            return;
          }
        }
      } catch (e) {}
      setLoading(false);
    };
    fetchSubjects();
  }, []);

  const getSubjectIcon = (id: string) => {
    switch (id) {
      case 'physics': return <Atom size={18} className="text-blue-600" />;
      case 'chemistry': return <FlaskConical size={18} className="text-emerald-600" />;
      case 'mathematics': return <Calculator size={18} className="text-indigo-600" />;
      case 'biology': return <Dna size={18} className="text-rose-600" />;
      case 'computer_science': return <Binary size={18} className="text-cyan-600" />;
      case 'english_literature': return <BookOpen size={18} className="text-amber-600" />;
      case 'economics': return <TrendingUp size={18} className="text-teal-600" />;
      case 'business_studies': return <Briefcase size={18} className="text-orange-600" />;
      case 'history_civics': return <Landmark size={18} className="text-purple-600" />;
      case 'environmental_science': return <Globe size={18} className="text-emerald-600" />;
      default: return <BookOpen size={18} className="text-blue-600" />;
    }
  };

  const filteredSubjects = subjects.filter((s) => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = !searchQuery || 
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleStartQuiz = (subjectName: string) => {
    const searchParams = new URLSearchParams(location.search);
    const user = searchParams.get('user');
    const userPart = user ? `&user=${encodeURIComponent(user)}` : '';
    navigate(`/quiz?topic=${encodeURIComponent(subjectName)}${userPart}`);
  };

  const handleOpenEnroll = (subject: SubjectItem) => {
    setEnrollingSubject(subject);
    setEnrollForm(prev => ({
      ...prev,
      courseName: subject.name,
      stream: subject.category || 'Science & Technology'
    }));
    setEnrollSubmitted(false);
    setEnrollModalOpen(true);
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollForm.studentName.trim() || !enrollForm.courseName.trim()) return;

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

    // Update local student store
    try {
      const studentName = enrollForm.studentName.trim();
      const existingKey = `student_${studentName.toLowerCase()}`;
      const saved = localStorage.getItem(existingKey) || localStorage.getItem('current_student');
      let stObj: any = saved ? JSON.parse(saved) : {
        username: studentName,
        email: enrollForm.email,
        enrolled_courses: [],
        quizzes_completed: 0,
        progress_pct: 20
      };

      if (!stObj.enrolled_courses.includes(enrollForm.courseName)) {
        stObj.enrolled_courses.push(enrollForm.courseName);
        stObj.progress_pct = Math.min(100, (stObj.progress_pct || 0) + 20);
      }

      localStorage.setItem('current_student', JSON.stringify(stObj));
      localStorage.setItem(existingKey, JSON.stringify(stObj));
    } catch (e) {
      console.error(e);
    }

    setSubmittingEnroll(false);
    setEnrollSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-2 min-[320px]:px-4 sm:px-6 lg:px-8 pt-9 min-[250px]:pt-10 sm:pt-12 pb-16 space-y-5 sm:space-y-6 font-sans w-full max-w-full overflow-x-hidden">
      
      {/* Page Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2 sm:space-y-2.5 pb-2 sm:pb-3">
        <span className="text-[9px] min-[320px]:text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-blue-100">
          Senior Secondary Academic Curriculum
        </span>
        <h1 className="text-lg min-[320px]:text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight break-words">
          Senior Class Syllabus & Course Hub
        </h1>
        <p className="text-slate-600 text-[10px] min-[320px]:text-xs sm:text-sm leading-relaxed max-w-2xl mx-auto">
          Explore complete syllabus outlines, chapter notes, and question suggestions across core senior secondary subjects.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="mt-2 mb-3 sm:mb-4 flex flex-col sm:flex-row justify-between items-center gap-2 sm:gap-3 bg-slate-50 p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border border-slate-200">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1 sm:gap-1.5 w-full sm:w-auto">
          {['All', 'Science & Technology', 'Commerce', 'Humanities'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] min-[320px]:text-xs font-semibold rounded-lg sm:rounded-xl transition cursor-pointer border-0 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search size={13} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search syllabus topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1 sm:py-1.5 text-[10px] min-[320px]:text-xs bg-white border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-800"
          />
        </div>
      </div>

      {/* Cards in responsive Grid */}
      {loading ? (
        <div className="text-center py-16 text-slate-400 text-xs">
          Loading curriculum subjects...
        </div>
      ) : (
        <div className="grid grid-cols-1 min-[300px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {filteredSubjects.map((subject, idx) => {
            // Directional smooth animation: 2 cards from left, 2 cards from right
            const isLeftSlide = idx % 4 === 0 || idx % 4 === 1;
            const animationClass = isLeftSlide ? 'animate-slide-left-smooth' : 'animate-slide-right-smooth';

            return (
              <div
                key={subject.id}
                className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-400 transition-all duration-300 flex flex-col justify-between overflow-hidden group ${animationClass}`}
              >
                <div>
                  {/* Image Banner */}
                  <div className="relative h-32 overflow-hidden bg-slate-100">
                    <img
                      src={SUBJECT_IMAGES[subject.id] || 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80'}
                      alt={subject.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Category Badge */}
                    <span className="absolute top-2 right-2 bg-white/95 backdrop-blur-xs border border-slate-200 text-blue-600 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                      {subject.category}
                    </span>

                    {/* Icon Badge */}
                    <div className="absolute bottom-2 left-3 w-8 h-8 rounded-lg bg-white/95 backdrop-blur-xs border border-slate-200 flex items-center justify-center shadow-md">
                      {getSubjectIcon(subject.id)}
                    </div>
                  </div>

                  {/* Compact Card Content */}
                  <div className="p-3.5 pt-2 space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <h3
                        onClick={() => setSelectedSubject(subject)}
                        className="text-xs min-[320px]:text-sm font-bold text-slate-900 tracking-tight group-hover:text-blue-600 transition-colors line-clamp-1 cursor-pointer"
                        title="Click to view course chapters"
                      >
                        {subject.name}
                      </h3>
                      <span className="text-[8px] min-[320px]:text-[9px] text-blue-600 font-semibold bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 shrink-0 ml-1">
                        {subject.grade.split(' ')[0]}
                      </span>
                    </div>

                    <p className="text-[10px] min-[320px]:text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                      {subject.description}
                    </p>

                  </div>
                </div>

                {/* Card Action Buttons: View Units, Learn Now, Practice */}
                <div className="p-2.5 min-[320px]:p-3.5 pt-0 space-y-1.5">
                  <div className="flex gap-1 sm:gap-1.5">
                    <button
                      onClick={() => setSelectedSubject(subject)}
                      className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-[10px] min-[320px]:text-[11px] font-semibold py-1 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <BookOpen size={11} /> Units
                    </button>
                    <button
                      onClick={() => handleStartQuiz(subject.name)}
                      className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[10px] min-[320px]:text-[11px] font-semibold py-1 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Award size={11} /> Practice
                    </button>
                  </div>

                  {/* Learn Now Button navigates to Chat Tutor */}
                  <button
                    onClick={() => navigate(`/chat?topic=${encodeURIComponent(subject.name)}${currentStudentName ? `&user=${encodeURIComponent(currentStudentName)}` : ''}`)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-[10px] min-[320px]:text-[11px] font-bold py-1.5 sm:py-2 rounded-lg transition-all duration-300 shadow-xs hover:shadow-sm flex items-center justify-center gap-1 cursor-pointer border-0"
                  >
                    <span>Learn Now</span>
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================
          ENROLL NOW MODAL POPUP
          - Background completely blurred (backdrop-blur-md bg-black/60)
          - Only modal pop-up is shown
          - Form for syllabus and services enrollment
          - Cross button functionality to close & dismiss
          - Submissions sync to admin site
          ======================================================== */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/60 overflow-y-auto flex items-start min-[351px]:items-center justify-center pt-5 pb-4 px-2 min-[250px]:px-3 sm:p-4 animate-fade-in">
          <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95vw] sm:max-w-md w-full border border-slate-200 overflow-hidden my-auto flex flex-col">
            
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0c1e4a] via-[#122b68] to-[#0284c7] text-white p-3 sm:p-4 flex justify-between items-start min-[351px]:items-center gap-2 shrink-0">
              <div className="flex items-start min-[351px]:items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shrink-0">
                  <GraduationCap size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs min-[250px]:text-sm sm:text-base font-bold text-white tracking-tight break-words leading-snug">Academic Course Enrollment</h3>
                  <p className="text-[9px] min-[250px]:text-[10px] sm:text-xs text-sky-200 break-words leading-snug">Register for curriculum study & examination mastery</p>
                </div>
              </div>

              {/* Cross (Close) Button */}
              <button
                onClick={() => setEnrollModalOpen(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer border-0 shrink-0"
                title="Close"
              >
                <X size={15} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-3 min-[250px]:p-4 sm:p-5">
              {enrollSubmitted ? (
                <div className="text-center py-4 sm:py-5 space-y-3 animate-fade-in">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                    <CheckCircle2 size={28} />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">Enrollment Successful!</h4>
                    <p className="text-[10px] sm:text-xs text-slate-600 mt-1 max-w-xs mx-auto">
                      <strong>{enrollForm.studentName}</strong> has been successfully enrolled in <strong>{enrollForm.courseName}</strong>. Your academic syllabus progress has been synced.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-wrap sm:flex-nowrap justify-center gap-1.5 sm:gap-2">
                    <button
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[10px] sm:text-xs transition cursor-pointer border-0"
                    >
                      Done & Return
                    </button>
                    <button
                      onClick={() => { setEnrollModalOpen(false); handleStartQuiz(enrollForm.courseName); }}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[10px] sm:text-xs transition cursor-pointer border-0 shadow-sm"
                    >
                      Start Practice Drill
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-2.5 sm:space-y-3.5">
                  <div>
                    <label className="block text-[9px] min-[250px]:text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sarah Mitchell, Alex Morgan"
                      value={enrollForm.studentName}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studentName: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-[10px] min-[250px]:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] min-[250px]:text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="student@eduguide.edu"
                      value={enrollForm.email}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-2.5 py-1.5 text-[10px] min-[250px]:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                    <div>
                      <label className="block text-[9px] min-[250px]:text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Selected Course
                      </label>
                      <select
                        value={enrollForm.courseName}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, courseName: e.target.value }))}
                        className="w-full px-2 py-1.5 text-[10px] min-[250px]:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        {subjects.map(s => (
                          <option key={s.id} value={s.name}>{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] min-[250px]:text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Academic Stream
                      </label>
                      <select
                        value={enrollForm.stream}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, stream: e.target.value }))}
                        className="w-full px-2 py-1.5 text-[10px] min-[250px]:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        <option value="Science & Technology">Science & Technology</option>
                        <option value="Commerce & Economics">Commerce & Economics</option>
                        <option value="Humanities & Social Sciences">Humanities</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] min-[250px]:text-[10px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Study Goals & Exam Preparation Programs
                    </label>
                    <select
                      value={enrollForm.studyGoal}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studyGoal: e.target.value }))}
                      className="w-full px-2 py-1.5 text-[10px] min-[250px]:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-900"
                    >
                      <option value="Senior Board & Exam Prep Bootcamp">Senior Board & Exam Prep Bootcamp</option>
                      <option value="1-on-1 Personalized Science & Tech Mentoring">1-on-1 Personalized Science & Tech Mentoring</option>
                      <option value="Interactive Digital Science Laboratory">Interactive Digital Science Laboratory</option>
                      <option value="University Admissions & Scholarship Guidance">University Admissions & Scholarship Guidance</option>
                      <option value="24/7 Academic Tutor & Academic Doubt Desk">24/7 Academic Tutor & Academic Doubt Desk</option>
                      <option value="Weekend Crash Revision & Test Series">Weekend Crash Revision & Test Series</option>
                    </select>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-2 flex gap-1.5 sm:gap-2 justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-3 py-1.5 text-[10px] min-[250px]:text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer border border-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingEnroll}
                      className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] min-[250px]:text-xs rounded-lg transition shadow-md shadow-blue-500/20 cursor-pointer border-0 flex items-center gap-1.5"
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

      {/* Subject Detailed Units Drawer / Modal - Clean Chapter Index */}
      {selectedSubject && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#0c1e4a] via-[#122b68] to-[#0284c7] text-white p-5 border-b border-blue-900/60 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300">
                  {getSubjectIcon(selectedSubject.id)}
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">{selectedSubject.name}</h2>
                  <span className="text-xs text-sky-200 font-medium">Official Curriculum Chapters & Topics Index</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedSubject(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer border-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Content - Chapter Index Only */}
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Index of Chapters ({selectedSubject.chapters?.length || 0})
                </span>
                <span className="text-[11px] text-blue-600 font-medium">Click any chapter to learn with Chat Tutor</span>
              </div>

              <div className="divide-y divide-slate-100">
                {selectedSubject.chapters?.map((chap, cIdx) => (
                  <div
                    key={cIdx}
                    onClick={() => {
                      setSelectedSubject(null);
                      navigate(`/chat?topic=${encodeURIComponent(selectedSubject.name)}&chapter=${encodeURIComponent(chap.title)}${currentStudentName ? `&user=${encodeURIComponent(currentStudentName)}` : ''}`);
                    }}
                    className="py-2.5 px-3 rounded-xl hover:bg-blue-50/80 transition flex items-center justify-between group cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-100/70 group-hover:bg-blue-600 group-hover:text-white text-blue-700 text-xs font-bold flex items-center justify-center shrink-0 transition-colors">
                        {cIdx + 1}
                      </span>
                      <span className="font-semibold text-slate-800 group-hover:text-blue-700 text-xs sm:text-sm truncate">
                        {chap.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400 group-hover:text-blue-600 shrink-0 transition-colors">
                      <span className="hidden sm:inline text-[11px]">Learn</span>
                      <ChevronRight size={14} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
              <button
                onClick={() => {
                  const sub = selectedSubject;
                  setSelectedSubject(null);
                  handleOpenEnroll(sub);
                }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer border-0"
              >
                Enroll in Course
              </button>
              <button
                onClick={() => {
                  const sub = selectedSubject;
                  setSelectedSubject(null);
                  navigate(`/chat?topic=${encodeURIComponent(sub.name)}${currentStudentName ? `&user=${encodeURIComponent(currentStudentName)}` : ''}`);
                }}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer border-0 shadow-sm flex items-center gap-1.5"
              >
                <span>Learn with Chat Tutor</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
