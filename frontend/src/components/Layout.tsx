import { ReactNode, useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  ArrowRight,
  LogOut,
  CheckCircle2,
  Check
} from 'lucide-react';
import axios from 'axios';
import ChatWidget from './ChatWidget';
import ScrollToTop from './ScrollToTop';

// Custom SVG Social Icons
const Facebook = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const Twitter = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const Linkedin = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Instagram = ({ size = 14, className = "" }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  const footerRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setFooterVisible(true);
        }
      },
      { threshold: 0.1 }
    );
    if (footerRef.current) {
      observer.observe(footerRef.current);
    }
    return () => observer.disconnect();
  }, []);

  // Read student synchronously from URL or localStorage to prevent any layout flash
  const [currentStudent, setCurrentStudent] = useState<string>(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const userParam = searchParams.get('user');
      if (userParam) return userParam;

      const rawUser = localStorage.getItem('student_username');
      if (rawUser) return rawUser;

      const stored = localStorage.getItem('current_student');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.username) return parsed.username;
      }
    } catch (e) {}
    return '';
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const userParam = searchParams.get('user');

    if (userParam) {
      setCurrentStudent(userParam);
      localStorage.setItem('student_username', userParam);
      const studentKey = `student_${userParam.toLowerCase()}`;
      const savedStudent = localStorage.getItem(studentKey) || localStorage.getItem('current_student');
      if (!savedStudent) {
        const freshProfile = {
          username: userParam,
          email: `${userParam.toLowerCase()}@eduguide.edu`,
          enrolled_courses: [],
          quizzes_completed: 0,
          progress_pct: 0,
          points: 0
        };
        localStorage.setItem('current_student', JSON.stringify(freshProfile));
        localStorage.setItem(studentKey, JSON.stringify(freshProfile));
      }
    } else {
      const rawUser = localStorage.getItem('student_username');
      const stored = localStorage.getItem('current_student');
      let effectiveName = rawUser || '';
      if (!effectiveName && stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.username) effectiveName = parsed.username;
        } catch (e) {}
      }
      if (effectiveName) {
        setCurrentStudent(effectiveName);
        const params = new URLSearchParams(location.search);
        if (!params.get('user')) {
          params.set('user', effectiveName);
          window.history.replaceState(null, '', `${location.pathname}?${params.toString()}`);
        }
      }
    }
  }, [location.search]);

  // Construct links while preserving the student user param in the URL
  const withUser = (path: string) => {
    if (!currentStudent) return path;
    const separator = path.includes('?') ? '&' : '?';
    return `${path}${separator}user=${encodeURIComponent(currentStudent)}`;
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Syllabus & Courses', path: '/syllabus' },
    { name: 'Services', path: '/services' },
    { name: 'Chat Tutor', path: '/chat' },
    { name: 'Practice Exams', path: '/quiz' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [platformQuery, setPlatformQuery] = useState('');

  // Lock body scroll and handle Escape key for search modal
  useEffect(() => {
    if (!searchModalOpen) {
      return undefined;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchModalOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchModalOpen]);

  const [enrollModalOpen, setEnrollModalOpen] = useState(false);
  const [enrollSubmitted, setEnrollSubmitted] = useState(false);
  const [submittingEnroll, setSubmittingEnroll] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    studentName: '',
    email: '',
    courseName: 'Senior Physics',
    stream: 'Science & Technology',
    studyProgram: 'Senior Board & Exam Prep Bootcamp'
  });

  useEffect(() => {
    if (currentStudent) {
      setEnrollForm(prev => ({
        ...prev,
        studentName: currentStudent,
        email: `${currentStudent.toLowerCase()}@eduguide.edu`
      }));
    }
  }, [currentStudent]);

  const handleOpenEnroll = () => {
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
        notes: enrollForm.studyProgram
      });
    } catch (err) {
      console.warn('Backend enroll fallback to local state:', err);
    }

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

      if (!stObj.enrolled_courses.includes(enrollForm.courseName)) {
        stObj.enrolled_courses.push(enrollForm.courseName);
        stObj.progress_pct = Math.min(100, (stObj.progress_pct || 0) + 20);
      }

      localStorage.setItem('current_student', JSON.stringify(stObj));
      localStorage.setItem(existingKey, JSON.stringify(stObj));
      setCurrentStudent(studentName);
    } catch (e) {
      console.error(e);
    }

    setSubmittingEnroll(false);
    setEnrollSubmitted(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('student_logged_in');
    localStorage.removeItem('current_student');
    localStorage.removeItem('student_username');
    setCurrentStudent('');
    navigate('/login?mode=signin');
  };

  const PLATFORM_SEARCH_ITEMS = [
    { title: 'Senior Physics', category: 'Subject', path: '/syllabus?search=physics', desc: 'Mechanics, Electromagnetism, Wave Optics' },
    { title: 'Advanced Chemistry', category: 'Subject', path: '/syllabus?search=chemistry', desc: 'Equilibrium, Kinetics, Organic Chemistry' },
    { title: 'Higher Mathematics', category: 'Subject', path: '/syllabus?search=mathematics', desc: 'Calculus, Vectors, Probability' },
    { title: 'Senior Biology', category: 'Subject', path: '/syllabus?search=biology', desc: 'Genetics, Physiology, Ecology' },
    { title: 'Computer Science & IT', category: 'Subject', path: '/syllabus?search=computer', desc: 'Algorithms, Data Structures, SQL' },
    { title: 'Economics & Public Policy', category: 'Subject', path: '/syllabus?search=economics', desc: 'Microeconomics, Macroeconomics, Monetary Policy' },
    { title: 'Business Management', category: 'Subject', path: '/syllabus?search=business', desc: 'Marketing, Financial Accounting, Operations' },
    { title: 'English Literature', category: 'Subject', path: '/syllabus?search=english', desc: 'Drama Analysis, Poetry, Critical Essays' },
    { title: 'History & Civics', category: 'Subject', path: '/syllabus?search=history', desc: 'World Revolutions, Constitutional Law' },
    { title: 'Environmental Science', category: 'Subject', path: '/syllabus?search=environmental', desc: 'Climate Science, Renewable Energy' },
    { title: 'Senior Board Exam Masterclass', category: 'Service', path: '/services', desc: 'Intensive syllabus revision & past papers' },
    { title: '1-on-1 Faculty Mentorship', category: 'Service', path: '/services', desc: 'Dedicated academic mentor guidance' },
    { title: 'Science Laboratory Simulator', category: 'Service', path: '/services', desc: 'Virtual simulations for Physics, Chemistry, Biology' },
    { title: 'Practice Exams & Quizzes', category: 'Page', path: '/quiz', desc: 'Comprehensive mock examinations' },
    { title: 'Chat Tutor', category: 'Page', path: '/chat', desc: 'Interactive academic tutor & curriculum questions' },
    { title: 'Syllabus & Courses Hub', category: 'Page', path: '/syllabus', desc: 'Curriculum library and outlines' },
    { title: 'Educational Services', category: 'Page', path: '/services', desc: 'Official faculty coaching programs' },
  ];

  const filteredSearchItems = PLATFORM_SEARCH_ITEMS.filter(item =>
    !platformQuery.trim() ||
    item.title.toLowerCase().includes(platformQuery.toLowerCase()) ||
    item.desc.toLowerCase().includes(platformQuery.toLowerCase()) ||
    item.category.toLowerCase().includes(platformQuery.toLowerCase())
  );

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-800">
      <ScrollToTop />

      {/* Main Navbar: Transparent on Hero Section, White when Scrolled */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isHome && !scrolled
            ? 'bg-transparent border-b border-transparent shadow-none text-slate-900'
            : 'bg-white text-slate-800 border-b border-slate-100 shadow-xs'
        }`}
      >
        <div className="max-w-7xl mx-auto px-2 min-[250px]:px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12 min-[250px]:h-14 sm:h-16 md:h-20">
            {/* Logo: Scalable and responsive down to 55px screens without cropping */}
            <Link
              to={withUser('/')}
              className={`${
                isHome && !scrolled ? 'hidden sm:flex' : 'flex'
              } items-center gap-1 min-[220px]:gap-1.5 sm:gap-2.5 md:gap-3 no-underline group min-w-0 shrink-0`}
            >
              <div className="w-5 h-5 min-[200px]:w-6 min-[200px]:h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-md sm:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform shrink-0">
                <GraduationCap className="w-3 h-3 min-[200px]:w-3.5 min-[200px]:h-3.5 sm:w-5 sm:h-5 md:w-6 md:h-6" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-baseline">
                  <span className="text-[8.5px] min-[150px]:text-[10px] min-[200px]:text-xs min-[300px]:text-sm sm:text-lg md:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
                    EduGuide
                  </span>
                  <span className="text-[8.5px] min-[150px]:text-[10px] min-[200px]:text-xs min-[300px]:text-sm sm:text-lg md:text-2xl font-bold text-amber-500">.</span>
                </div>
                <span className="hidden min-[280px]:inline text-[7px] min-[320px]:text-[8px] sm:text-[9px] md:text-[10px] font-medium tracking-wide text-slate-500 -mt-0.5 truncate">
                  Learning for everyone
                </span>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center space-x-1 lg:space-x-3">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={withUser(link.path)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    isActive(link.path)
                      ? 'text-blue-600 bg-blue-50/80 shadow-xs'
                      : 'text-slate-700 hover:text-blue-600 hover:bg-slate-100/60'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Right Action Buttons: Search, Enroll Now, Logout Arrow */}
            <div className="hidden md:flex items-center space-x-2 lg:space-x-3">
              {currentStudent ? (
                <span className="text-xs sm:text-sm font-semibold text-slate-800 select-none truncate max-w-[120px]">
                  {currentStudent}
                </span>
              ) : null}

              {/* Functional Search Button */}
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                className="p-1.5 sm:p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100/60 rounded-xl transition cursor-pointer border-0 bg-transparent"
                title="Search Platform Courses, Subjects & Services"
                aria-label="Search"
              >
                <Search size={16} />
              </button>

              {/* Enroll Now Button */}
              <button
                type="button"
                onClick={handleOpenEnroll}
                className="bg-[#0c1e4a] hover:bg-blue-950 text-white font-bold text-[9.5px] lg:text-[10.5px] uppercase tracking-wider px-2.5 lg:px-3 py-1.5 rounded-lg transition-all duration-300 shadow-sm hover:shadow-md hover:scale-105 flex items-center gap-1 cursor-pointer border-0"
              >
                <span>Enroll Now</span>
                <ArrowRight size={11} />
              </button>

              {/* Logout Arrow Button on the right side */}
              <button
                type="button"
                onClick={handleLogout}
                className="p-1.5 sm:p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer border-0 bg-transparent"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>

            {/* Mobile Actions: Compact toggle button */}
            <div className="md:hidden flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-1 min-[200px]:p-1.5 rounded-lg text-slate-700 hover:bg-slate-100 transition cursor-pointer border-0 bg-transparent shrink-0"
                aria-label="Toggle Menu"
              >
                <Menu className="w-4 h-4 min-[250px]:w-4.5 min-[250px]:h-4.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu: Attached directly to the top without any gap, showing Logo, Brand Name & Cross Icon in the top row */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-2xl border-b border-slate-200 animate-fade-in text-slate-800">
            {/* Top Row: Logo, Brand & Cross Button directly on nav bar from the top */}
            <div className="flex items-center justify-between px-2.5 min-[250px]:px-3.5 py-2 border-b border-slate-100 bg-white">
              <Link
                to={withUser('/')}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 no-underline min-w-0"
              >
                <div className="w-5 h-5 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <GraduationCap size={12} />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-baseline">
                    <span className="text-[9.5px] min-[200px]:text-xs font-bold tracking-tight text-slate-900 whitespace-nowrap">
                      EduGuide
                    </span>
                    <span className="text-[9.5px] min-[200px]:text-xs font-bold text-amber-500">.</span>
                  </div>
                  <span className="text-[7px] font-medium text-slate-500 -mt-0.5 truncate">
                    Learning for everyone
                  </span>
                </div>
              </Link>

              {/* Responsive Smaller Cross Icon */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition cursor-pointer border-0 bg-transparent shrink-0"
                aria-label="Close Menu"
              >
                <X size={15} />
              </button>
            </div>

            <div className="px-2.5 min-[250px]:px-3.5 py-2 space-y-1.5 max-h-[80vh] overflow-y-auto">
              {/* Search trigger inside menu */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchModalOpen(true);
                }}
                className="w-full flex items-center justify-between px-2 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-[9px] min-[250px]:text-[10px] font-medium transition border border-slate-200 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Search size={11} className="text-blue-600" />
                  <span className="truncate">Search Courses & Services...</span>
                </span>
                <span className="text-[8px] text-blue-600 uppercase font-bold shrink-0">Find</span>
              </button>

              <ul className="space-y-1 p-0 m-0 list-none">
                {navLinks.map((link) => (
                  <li key={link.path}>
                    <Link
                      to={withUser(link.path)}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
                        isActive(link.path)
                          ? 'bg-blue-50 text-blue-600 font-bold'
                          : 'text-slate-700 hover:bg-slate-50 active:bg-slate-100'
                      }`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="pt-1.5 border-t border-slate-100 space-y-1">
                {/* Responsive Compact Enroll Button */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleOpenEnroll();
                  }}
                  className="w-auto min-w-[90px] max-w-full mx-auto text-center bg-[#0c1e4a] hover:bg-blue-950 text-white font-bold text-[7.5px] min-[200px]:text-[8.5px] min-[280px]:text-[9.5px] uppercase tracking-wider px-2.5 min-[250px]:px-3.5 py-1 min-[250px]:py-1.5 rounded-md min-[250px]:rounded-lg shadow-sm transition-colors duration-200 cursor-pointer border-0 flex items-center justify-center gap-1"
                >
                  <span>Enroll Now</span>
                  <ArrowRight className="w-2.5 h-2.5 min-[250px]:w-3 min-[250px]:h-3 shrink-0" />
                </button>

                {/* Responsive Compact Logout Button */}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full max-w-xs mx-auto flex items-center justify-center gap-1 py-1 px-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[9px] min-[250px]:text-[10px] font-semibold transition cursor-pointer"
                >
                  <LogOut size={11} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content: Hero section on Home page starts at pt-0 from top without white background */}
      <main className={`flex-grow w-full ${isHome ? 'pt-0' : 'pt-14 sm:pt-16 md:pt-20'}`}>
        {children}
      </main>

      {/* 3. Footer with smooth directional fade-in animation: Left 2 columns from left, Right 2 columns from right */}
      <footer ref={footerRef} className="bg-[#0c1e4a] text-slate-300 text-xs border-t border-blue-950 mt-12 overflow-hidden w-full max-w-full">
        <div className="max-w-7xl mx-auto px-2.5 min-[250px]:px-4 sm:px-6 lg:px-8 py-8 sm:py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 sm:gap-8 mb-6 sm:mb-8 text-center sm:text-left">
            {/* Column 1 (Left 1): Brand column - Fade in from Left */}
            <div
              className={`space-y-2.5 flex flex-col items-center sm:items-start transition-all duration-1000 ease-out ${
                footerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'
              }`}
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <GraduationCap className="w-3.5 h-3.5 sm:w-4.5 sm:h-4.5" />
                </div>
                <span className="text-sm sm:text-lg font-bold text-white tracking-tight">EduGuide<span className="text-amber-400">.</span></span>
              </div>
              <p className="text-slate-400 leading-relaxed text-[10px] min-[250px]:text-[11px] sm:text-xs max-w-xs text-center sm:text-left">
                Empowering secondary students toward academic success and board exam readiness with comprehensive curriculum tools.
              </p>
              <div className="flex items-center space-x-2 pt-0.5">
                <a href="#facebook" className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-blue-900/40 hover:bg-blue-600 flex items-center justify-center text-slate-300 hover:text-white transition"><Facebook size={11} /></a>
                <a href="#twitter" className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-blue-900/40 hover:bg-blue-600 flex items-center justify-center text-slate-300 hover:text-white transition"><Twitter size={11} /></a>
                <a href="#linkedin" className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-blue-900/40 hover:bg-blue-600 flex items-center justify-center text-slate-300 hover:text-white transition"><Linkedin size={11} /></a>
                <a href="#instagram" className="w-6 h-6 sm:w-7 sm:h-7 rounded-md bg-blue-900/40 hover:bg-blue-600 flex items-center justify-center text-slate-300 hover:text-white transition"><Instagram size={11} /></a>
              </div>
            </div>

            {/* Column 2 (Left 2): Quick Links with centered UL & LI - Fade in from Left */}
            <div
              className={`flex flex-col items-center text-center transition-all duration-1000 ease-out delay-150 ${
                footerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'
              }`}
            >
              <h4 className="text-white font-bold mb-2.5 text-[10px] min-[250px]:text-[11px] sm:text-xs uppercase tracking-wider border-b border-blue-900/80 pb-1.5 w-full text-center">Academic Links</h4>
              <ul className="space-y-1.5 sm:space-y-2.5 w-full text-center list-none p-0 m-0">
                <li className="flex justify-center"><Link to={withUser('/')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Academy Home</Link></li>
                <li className="flex justify-center"><Link to={withUser('/syllabus')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Syllabus & Courses</Link></li>
                <li className="flex justify-center"><Link to={withUser('/services')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Educational Services</Link></li>
                <li className="flex justify-center"><Link to={withUser('/quiz')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Practice Exams & Quizzes</Link></li>
                <li className="flex justify-center"><Link to={withUser('/chat')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Chat Tutor</Link></li>
              </ul>
            </div>

            {/* Column 3 (Right 1): Senior Streams with centered UL & LI - Fade in from Right */}
            <div
              className={`flex flex-col items-center text-center transition-all duration-1000 ease-out delay-150 ${
                footerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'
              }`}
            >
              <h4 className="text-white font-bold mb-2.5 text-[10px] min-[250px]:text-[11px] sm:text-xs uppercase tracking-wider border-b border-blue-900/80 pb-1.5 w-full text-center">Senior Streams</h4>
              <ul className="space-y-1.5 sm:space-y-2.5 w-full text-center list-none p-0 m-0">
                <li className="flex justify-center"><Link to={withUser('/syllabus')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Pure Sciences & Computing</Link></li>
                <li className="flex justify-center"><Link to={withUser('/syllabus')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Commerce & Economics</Link></li>
                <li className="flex justify-center"><Link to={withUser('/syllabus')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Humanities & Social Sciences</Link></li>
                <li className="flex justify-center"><Link to={withUser('/quiz')} className="text-slate-400 hover:text-amber-400 transition hover:translate-x-0.5 text-[9px] min-[250px]:text-[10px] sm:text-xs">Senior Mock Exam Series</Link></li>
              </ul>
            </div>

            {/* Column 4 (Right 2): Faculty Portal - Fade in from Right */}
            <div
              className={`flex flex-col items-center sm:items-start text-center sm:text-left transition-all duration-1000 ease-out ${
                footerVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'
              }`}
            >
              <h4 className="text-white font-bold mb-2.5 text-[10px] min-[250px]:text-[11px] sm:text-xs uppercase tracking-wider border-b border-blue-900/80 pb-1.5 w-full">Faculty Portal</h4>
              <p className="text-slate-400 leading-relaxed mb-2.5 text-[10px] min-[250px]:text-[11px] sm:text-xs">
                Authorized staff can manage curriculum, questions, and student records:
              </p>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900/40 hover:bg-blue-600 text-slate-200 hover:text-white transition font-medium border border-blue-800/80 text-[10px] min-[250px]:text-[11px] sm:text-xs shadow-xs"
              >
                <ShieldCheck size={13} className="text-amber-400 shrink-0" />
                <span>Faculty & Staff Access</span>
              </Link>
            </div>
          </div>

          <div className="pt-4 sm:pt-6 border-t border-blue-950/80 flex flex-col sm:flex-row justify-between items-center gap-1.5 text-[8px] min-[250px]:text-[9px] sm:text-[11px] text-slate-400 text-center sm:text-left">
            <p>&copy; {new Date().getFullYear()} EduGuide Academic Platform. All rights reserved.</p>
            <p>Empowering Senior Class Secondary & University Readiness.</p>
          </div>
        </div>
      </footer>

      {/* Floating Chat Widget */}
      <ChatWidget />

      {/* Functional Interactive Platform Search Modal (Mounted outside header to prevent stacking context or layout clipping) */}
      {searchModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-start justify-center pt-16 sm:pt-20 p-4 animate-fade-in"
          onClick={() => setSearchModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95vw] sm:max-w-xl w-full border border-slate-200 overflow-hidden text-slate-800 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Bar */}
            <div className="p-2 min-[250px]:p-2.5 sm:p-4 border-b border-slate-100 flex items-center gap-1.5 sm:gap-3 bg-slate-50 min-w-0">
              <Search size={14} className="text-blue-600 shrink-0 sm:w-4 sm:h-4" />
              <input
                type="text"
                autoFocus
                value={platformQuery}
                onChange={(e) => setPlatformQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filteredSearchItems.length > 0) {
                    setSearchModalOpen(false);
                    navigate(withUser(filteredSearchItems[0].path));
                  }
                }}
                placeholder="Search courses, science subjects, services..."
                className="w-full bg-transparent text-[10px] min-[250px]:text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none min-w-0"
              />
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="p-1 sm:p-1.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer border-0 bg-transparent transition shrink-0"
                aria-label="Close search"
              >
                <X size={14} className="sm:w-4 sm:h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-72 sm:max-h-80 overflow-y-auto p-2 sm:p-3 space-y-1">
              {filteredSearchItems.length > 0 ? (
                filteredSearchItems.map((item, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setSearchModalOpen(false);
                      navigate(withUser(item.path));
                    }}
                    className="p-2 sm:p-3 rounded-xl sm:rounded-2xl hover:bg-blue-50/80 cursor-pointer transition flex items-center justify-between group"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                          {item.title}
                        </span>
                        <span className="text-[9px] sm:text-[10px] uppercase font-bold text-blue-600 bg-blue-100/70 px-1.5 sm:px-2 py-0.5 rounded-full">
                          {item.category}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-xs text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                    <ArrowRight size={13} className="text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No courses or services found matching "{platformQuery}".
                </div>
              )}
            </div>

            <div className="p-2.5 sm:p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400">
              <span>Quick search across all curriculum resources</span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="text-xs font-semibold text-slate-600 hover:text-blue-600 cursor-pointer border-0 bg-transparent"
              >
                Close (ESC)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Platform Enrollment Modal */}
      {enrollModalOpen && (
        <div className="fixed inset-0 z-50 backdrop-blur-md bg-black/60 overflow-y-auto flex items-start min-[351px]:items-center justify-center pt-5 pb-4 px-2 min-[320px]:px-3 sm:p-4 animate-fade-in">
          <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-[95vw] sm:max-w-lg w-full border border-slate-200 overflow-hidden my-auto flex flex-col">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0c1e4a] via-[#122b68] to-[#0284c7] text-white p-2.5 sm:p-5 flex justify-between items-start min-[351px]:items-center gap-2 shrink-0">
              <div className="flex items-start min-[351px]:items-center gap-2 sm:gap-3 min-w-0 flex-1">
                <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shrink-0">
                  <GraduationCap size={15} className="sm:w-[22px] sm:h-[22px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs sm:text-base font-bold text-white tracking-tight break-words leading-snug">Academic Course Enrollment</h3>
                  <p className="text-[9px] sm:text-xs text-sky-200 break-words leading-snug">Register for curriculum study & examination preparation</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnrollModalOpen(false)}
                className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/25 text-white flex items-center justify-center transition cursor-pointer border-0 shrink-0"
                title="Close"
              >
                <X size={14} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </div>
            {/* Modal Body */}
            <div className="p-3 sm:p-6">
              {enrollSubmitted ? (
                <div className="text-center py-4 sm:py-6 space-y-3 sm:space-y-4 animate-fade-in">
                  <div className="w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                    <CheckCircle2 size={22} className="sm:w-9 sm:h-9" />
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-lg font-bold text-slate-900">Enrollment Successful!</h4>
                    <p className="text-[10px] sm:text-xs text-slate-600 mt-1 max-w-xs mx-auto">
                      <strong>{enrollForm.studentName}</strong> has been successfully enrolled in <strong>{enrollForm.courseName}</strong> under the <strong>{enrollForm.studyProgram}</strong>.
                    </p>
                  </div>
                  <div className="pt-1 sm:pt-2 flex flex-wrap sm:flex-nowrap justify-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[10px] sm:text-xs transition cursor-pointer border-0 shrink-0"
                    >
                      Done & Return
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEnrollModalOpen(false);
                        navigate(withUser(`/chat?topic=${encodeURIComponent(enrollForm.courseName)}`));
                      }}
                      className="px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#0c1e4a] hover:bg-blue-900 text-white font-semibold text-[10px] sm:text-xs transition cursor-pointer border-0 shrink-0"
                    >
                      Open Chat Tutor
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnrollSubmit} className="space-y-3 sm:space-y-4">
                  <div>
                    <label className="block text-[9px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kenzy, Sarah Mitchell"
                      value={enrollForm.studentName}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studentName: e.target.value }))}
                      className="w-full px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Student Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="student@eduguide.edu"
                      value={enrollForm.email}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[10px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 sm:gap-3">
                    <div>
                      <label className="block text-[9px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Selected Courses
                      </label>
                      <select
                        value={enrollForm.courseName}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, courseName: e.target.value }))}
                        className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        <option value="Senior Physics">Senior Physics</option>
                        <option value="Advanced Chemistry">Advanced Chemistry</option>
                        <option value="Higher Mathematics">Higher Mathematics</option>
                        <option value="Senior Biology">Senior Biology</option>
                        <option value="English Literature & Composition">English Literature & Composition</option>
                        <option value="Computer Science & IT">Computer Science & IT</option>
                        <option value="Economics & Public Policy">Economics & Public Policy</option>
                        <option value="Business Management & Studies">Business Management & Studies</option>
                        <option value="History & Political Governance">History & Political Governance</option>
                        <option value="Environmental Science & Sustainability">Environmental Science & Sustainability</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Academic Stream
                      </label>
                      <select
                        value={enrollForm.stream}
                        onChange={(e) => setEnrollForm(prev => ({ ...prev, stream: e.target.value }))}
                        className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                      >
                        <option value="Science & Technology">Science & Technology</option>
                        <option value="Commerce & Economics">Commerce & Economics</option>
                        <option value="Humanities & Social Sciences">Humanities & Social Sciences</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Study Goals & Exam Preparation Programs
                    </label>
                    <select
                      value={enrollForm.studyProgram}
                      onChange={(e) => setEnrollForm(prev => ({ ...prev, studyProgram: e.target.value }))}
                      className="w-full px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs bg-slate-50 border border-slate-200 rounded-lg sm:rounded-xl focus:outline-none focus:border-blue-500 text-slate-900"
                    >
                      <option value="Senior Board & Exam Prep Bootcamp">Senior Board & Exam Prep Bootcamp</option>
                      <option value="1-on-1 Personalized Science & Tech Mentoring">1-on-1 Personalized Science & Tech Mentoring</option>
                      <option value="Interactive Digital Science Laboratory">Interactive Digital Science Laboratory</option>
                      <option value="University Admissions & Scholarship Guidance">University Admissions & Scholarship Guidance</option>
                      <option value="24/7 Academic Tutor & Academic Doubt Desk">24/7 Academic Tutor & Academic Doubt Desk</option>
                      <option value="Weekend Crash Revision & Test Series">Weekend Crash Revision & Test Series</option>
                    </select>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 sm:pt-3 flex gap-2 justify-end border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer border border-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingEnroll}
                      className="px-4 sm:px-6 py-1.5 sm:py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] sm:text-xs rounded-xl transition shadow-md shadow-blue-500/20 cursor-pointer border-0 flex items-center gap-1 sm:gap-1.5"
                    >
                      <span>{submittingEnroll ? 'Submitting...' : 'Confirm Enrollment'}</span>
                      <Check size={12} className="sm:w-[14px] sm:h-[14px]" />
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
