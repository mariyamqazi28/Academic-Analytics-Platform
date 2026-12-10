import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  Award,
  BookOpen,
  ArrowRight,
  Clock,
  PlayCircle,
  HelpCircle,
  ShieldCheck,
  Headphones,
  Users,
  Check,
  ChevronLeft,
  ChevronRight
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

interface SeniorSubject {
  id: string;
  name: string;
  grade: string;
  category: string;
  description: string;
}

// 4 Senior Secondary Courses configured cleanly in 4-column layout
const POPULAR_COURSES = [
  {
    id: 1,
    title: "Senior Physics: Classical Mechanics & Modern Physics",
    category: "Science & Technology",
    duration: "12 WEEKS",
    rating: 4.9,
    reviews: 145,
    lessons: 14,
    students: "120+",
    level: "Grades 11 & 12",
    author: "Dr. Sarah Mitchell",
    price: "CURRICULUM",
    image: "https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    title: "Higher Mathematics: Differential & Integral Calculus",
    category: "Mathematics",
    duration: "14 WEEKS",
    rating: 4.8,
    reviews: 110,
    lessons: 16,
    students: "95+",
    level: "Grades 11 & 12",
    author: "Prof. Alan Ross",
    price: "CURRICULUM",
    image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    title: "Advanced Chemistry: Chemical Equilibrium & Organic Mechanisms",
    category: "Science & Technology",
    duration: "12 WEEKS",
    rating: 4.9,
    reviews: 130,
    lessons: 12,
    students: "85+",
    level: "Grades 11 & 12",
    author: "Dr. Evelyn Reed",
    price: "CURRICULUM",
    image: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    title: "Computer Science & IT: Algorithms & Data Structures",
    category: "Science & Technology",
    duration: "10 WEEKS",
    rating: 4.8,
    reviews: 98,
    lessons: 15,
    students: "110+",
    level: "Grades 11 & 12",
    author: "Prof. Robert Evans",
    price: "CURRICULUM",
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80"
  }
];

const ENVIRONMENT_CARDS = [
  {
    title: "Advanced Faculty Lectures",
    subtitle: "Lecture Amphitheater",
    description: "Interactive presentations with digital projection and faculty sessions.",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=700&q=80"
  },
  {
    title: "Practical Experiments",
    subtitle: "Science & Tech Labs",
    description: "Hands-on apparatus for Physics, Chemistry titrations, and Biology microscopy.",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=700&q=80"
  },
  {
    title: "Quiet Study & Research Pods",
    subtitle: "Academic Library",
    description: "Extensive physical catalog and computer stations with 24/7 syllabus access.",
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=700&q=80"
  },
  {
    title: "Collaborative Peer Tutoring",
    subtitle: "Student Communities",
    description: "Small study circles guided by top senior mentors and past paper workshops.",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=700&q=80"
  }
];

export default function Home() {
  const navigate = useNavigate();
  const [services, setServices] = useState<AcademyService[]>(() => {
    try {
      const storedSrv = localStorage.getItem('custom_services');
      if (storedSrv) {
        const parsed = JSON.parse(storedSrv);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [subjects, setSubjects] = useState<SeniorSubject[]>(() => {
    try {
      const storedSub = localStorage.getItem('custom_subjects');
      if (storedSub) {
        const parsed = JSON.parse(storedSub);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}
    return [];
  });
  const [selectedCourseTab, setSelectedCourseTab] = useState('Pure Sciences');
  const [coursesVisible, setCoursesVisible] = useState(false);
  const coursesSectionRef = useRef<HTMLElement>(null);

  // Intersection Observer for Interactive Academic Modules scroll entrance
  const [modulesVisible, setModulesVisible] = useState(false);
  const modulesSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setModulesVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    if (modulesSectionRef.current) {
      observer.observe(modulesSectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [servicesRes, subjectsRes] = await Promise.all([
          axios.get('http://localhost:8000/api/services', { timeout: 3000 }).catch(() => ({ data: [] })),
          axios.get('http://localhost:8000/api/subjects', { timeout: 3000 }).catch(() => ({ data: [] }))
        ]);
        if (servicesRes.data && servicesRes.data.length > 0) {
          setServices(servicesRes.data);
          localStorage.setItem('custom_services', JSON.stringify(servicesRes.data));
        } else {
          const storedSrv = localStorage.getItem('custom_services');
          if (storedSrv) setServices(JSON.parse(storedSrv));
        }
        if (subjectsRes.data && subjectsRes.data.length > 0) {
          setSubjects(subjectsRes.data);
          localStorage.setItem('custom_subjects', JSON.stringify(subjectsRes.data));
        } else {
          const storedSub = localStorage.getItem('custom_subjects');
          if (storedSub) setSubjects(JSON.parse(storedSub));
        }
      } catch (err) {
        console.error("Error loading homepage data:", err);
        const storedSrv = localStorage.getItem('custom_services');
        if (storedSrv) setServices(JSON.parse(storedSrv));
        const storedSub = localStorage.getItem('custom_subjects');
        if (storedSub) setSubjects(JSON.parse(storedSub));
      }
    };
    loadData();
  }, []);

  // Intersection Observer for Popular Courses directional entrance animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setCoursesVisible(true);
        }
      },
      { threshold: 0.15 }
    );
    if (coursesSectionRef.current) {
      observer.observe(coursesSectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const [currentSlide, setCurrentSlide] = useState(0);
  const heroSlides = [
    {
      image: '/hero-student-1.png',
      alt: 'EduGuide Academic Student Cover'
    },
    {
      image: '/hero-slide-2.jpg',
      alt: 'EduGuide Academic Male Student with Laptop'
    }
  ];

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % heroSlides.length);
    }, 5000);
    return () => clearInterval(slideTimer);
  }, [heroSlides.length]);

  return (
    <div className="font-sans text-slate-800 space-y-3 min-[200px]:space-y-4 sm:space-y-8">
      
      {/* ========================================================
          1. HERO SECTION & ATTACHED SCROLL VIEW ANIMATION RIBBON
          - Hero section extends from the very top under the transparent navbar
          - No white background gap
          - Content vertically balanced without spilling to the bottom
          - Ticker scrolling animation ribbon attached flush without overlapping
          ======================================================== */}
      <div className="relative w-full !mt-0 !mb-0">
        <section className="relative overflow-hidden !m-0 !p-0">
          {/* Background Slides - original hero section image height preserved */}
          <div className="relative w-full min-h-[290px] h-auto min-[360px]:min-h-[340px] min-[400px]:min-h-[370px] sm:h-[460px] md:h-[520px] lg:h-[560px]">
            {heroSlides.map((slide, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  currentSlide === idx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full object-cover select-none"
                  style={{
                    objectPosition: idx === 1 ? 'right 15%' : '72% 0%'
                  }}
                />
              </div>
            ))}

            {/* Left / Center content overlay: positioned slightly downward so it avoids the girl/boy body while staying inside the hero image */}
            <div className="relative z-20 flex flex-col justify-end pt-14 pb-9 px-1.5 min-[150px]:px-2 min-[220px]:px-3 min-[300px]:pb-11 min-[320px]:px-4 min-[360px]:pb-12 sm:justify-center sm:pt-20 sm:pb-14 sm:p-8 lg:p-12 min-h-[290px] min-[360px]:min-h-[340px] min-[400px]:min-h-[370px] sm:min-h-full">
              <div className="max-w-7xl mx-auto w-full">
                <div className="max-w-xl space-y-1 min-[220px]:space-y-1.5 sm:space-y-3">
                  {/* Badge hidden on mobile to save space */}
                  <div className="hidden sm:inline-flex items-center gap-2 bg-blue-600 text-white text-xs font-bold px-3.5 py-1 rounded-full shadow-md max-w-full">
                    <span className="inline-flex items-center text-amber-300 animate-bounce shrink-0">
                      <GraduationCap size={15} />
                    </span>
                    <span className="truncate">Senior Secondary Academic Platform</span>
                  </div>

                  <h1 className="text-[9.5px] min-[140px]:text-[11px] min-[200px]:text-xs min-[280px]:text-sm min-[360px]:text-base sm:text-xl md:text-2xl lg:text-[32px] font-extrabold text-slate-900 tracking-tight leading-tight break-words drop-shadow-sm">
                    Your Dream{' '}
                    <span className="text-blue-600">Education</span>{' '}
                    Starts Here
                  </h1>

                  <p className="text-slate-700 text-[7px] min-[140px]:text-[8px] min-[200px]:text-[9px] min-[300px]:text-[10px] sm:text-sm leading-snug sm:leading-relaxed max-w-xs sm:max-w-md font-medium line-clamp-2 min-[300px]:line-clamp-3 sm:line-clamp-none drop-shadow-sm">
                    Access complete digital study materials, dynamic practice quiz drills, and an automated academic tutor synchronized directly with senior secondary textbooks.
                  </p>

                  {/* Responsive Buttons: Slightly minimized on both desktop and mobile */}
                  <div className="flex flex-wrap items-center gap-1 min-[150px]:gap-1.5 min-[220px]:gap-2 sm:gap-2.5 pt-0.5 sm:pt-1">
                    <button
                      onClick={() => navigate('/syllabus')}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[6.5px] min-[140px]:text-[7px] min-[220px]:text-[8px] min-[300px]:text-[9.5px] sm:text-xs md:text-[13px] py-0.5 px-1.5 min-[140px]:py-0.5 min-[140px]:px-2 min-[220px]:py-1 min-[220px]:px-2.5 min-[300px]:py-1 min-[300px]:px-2.5 sm:px-4 sm:py-2 md:px-5 md:py-2.5 rounded min-[220px]:rounded-lg sm:rounded-xl transition shadow-md hover:shadow-lg flex items-center gap-0.5 min-[200px]:gap-1 sm:gap-1.5 cursor-pointer border-0 shrink-0 leading-tight"
                    >
                      <span>Explore Courses</span>
                      <ArrowRight className="w-2 h-2 min-[150px]:w-2.5 min-[150px]:h-2.5 sm:w-3.5 sm:h-3.5 shrink-0" />
                    </button>
                    <button
                      onClick={() => navigate('/chat')}
                      className="bg-white/95 hover:bg-white text-slate-900 border border-slate-300 font-bold text-[6.5px] min-[140px]:text-[7px] min-[220px]:text-[8px] min-[300px]:text-[9.5px] sm:text-xs md:text-[13px] py-0.5 px-1.5 min-[140px]:py-0.5 min-[140px]:px-2 min-[220px]:py-1 min-[220px]:px-2.5 min-[300px]:py-1 min-[300px]:px-2.5 sm:px-4 sm:py-2 md:px-5 md:py-2.5 rounded min-[220px]:rounded-lg sm:rounded-xl transition flex items-center gap-0.5 min-[200px]:gap-1 sm:gap-1.5 cursor-pointer shadow-md hover:shadow-lg shrink-0 leading-tight"
                    >
                      <PlayCircle className="w-2 h-2 min-[150px]:w-2.5 min-[150px]:h-2.5 text-blue-600 sm:w-3.5 sm:h-3.5 shrink-0" />
                      <span>Learn More</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================
            2. SCROLLING ANIMATION RIBBON
            - Pulled directly into the bottom blank wave of hero image so it views without scroll
            - Continuous smooth ticker animation with ZERO text overlap
            ======================================================== */}
        <section className="overflow-hidden py-1.5 sm:py-2.5 bg-white/95 backdrop-blur-xs border-y border-slate-200/90 relative z-20 shadow-xs !m-0 -mt-6 min-[360px]:-mt-8 sm:-mt-12 md:-mt-14 w-full">
          <div className="relative max-w-7xl mx-auto overflow-hidden">
            <div className="flex animate-ticker items-center py-0.5 select-none w-max flex-nowrap">
              {[...Array(2)].map((_, loopIdx) => (
                <div key={loopIdx} className="flex items-center shrink-0 pr-[12px] sm:pr-8 gap-[10px] sm:gap-6 flex-nowrap">
                  <div className="inline-flex items-center gap-[6px] sm:gap-2 px-[10px] sm:px-4 py-[4px] sm:py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[10px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs min-w-max">
                    <div className="w-[20px] h-[20px] sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <GraduationCap size={12} className="sm:w-[15px] sm:h-[15px]" />
                    </div>
                    <span>20k+ Online Courses</span>
                  </div>

                  <div className="inline-flex items-center gap-[6px] sm:gap-2 px-[10px] sm:px-4 py-[4px] sm:py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[10px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs min-w-max">
                    <div className="w-[20px] h-[20px] sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} className="sm:w-[15px] sm:h-[15px]" />
                    </div>
                    <span>Lifetime Access</span>
                  </div>

                  <div className="inline-flex items-center gap-[6px] sm:gap-2 px-[10px] sm:px-4 py-[4px] sm:py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[10px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs min-w-max">
                    <div className="w-[20px] h-[20px] sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Award size={12} className="sm:w-[15px] sm:h-[15px]" />
                    </div>
                    <span>Value For Money</span>
                  </div>

                  <div className="inline-flex items-center gap-[6px] sm:gap-2 px-[10px] sm:px-4 py-[4px] sm:py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[10px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs min-w-max">
                    <div className="w-[20px] h-[20px] sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Headphones size={12} className="sm:w-[15px] sm:h-[15px]" />
                    </div>
                    <span>Lifetime Support</span>
                  </div>

                  <div className="inline-flex items-center gap-[6px] sm:gap-2 px-[10px] sm:px-4 py-[4px] sm:py-1.5 rounded-full bg-blue-50/80 border border-blue-100 text-[10px] sm:text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 shadow-2xs min-w-max">
                    <div className="w-[20px] h-[20px] sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <Users size={12} className="sm:w-[15px] sm:h-[15px]" />
                    </div>
                    <span>Community Support</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ========================================================
          3. DIVINE INTRO ONLINE COURSES (GET TO KNOW ABOUT US)
          - Set with slight balanced gap after hero section
          - Responsive padding and text
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-2.5 min-[250px]:px-4 sm:px-6 !mt-2 min-[200px]:!mt-3 sm:!mt-6 py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          
          {/* Left Visual - Increased width & reduced side gap */}
          <div className="lg:col-span-6 flex justify-center w-full">
            <div className="relative w-full max-w-xl rounded-3xl overflow-hidden shadow-xl border border-blue-100 group">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                alt="Students collaborating and studying"
                loading="lazy"
                className="w-full h-[280px] sm:h-[340px] md:h-[380px] object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-950/20 via-transparent to-transparent pointer-events-none"></div>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-6 space-y-3.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              <BookOpen size={13} />
              GET TO KNOW ABOUT US
            </span>

            <h2 className="text-lg min-[320px]:text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-tight break-words">
              Empowering Senior Secondary Students Toward Academic Excellence
            </h2>

            <p className="text-slate-600 text-[10px] min-[320px]:text-xs sm:text-sm leading-relaxed">
              Our comprehensive academic analytics portal delivers curriculum-synchronized textbooks, targeted chapter outlines, interactive faculty doubt resolution, and board exam mock simulations.
            </p>

            <ul className="space-y-2 pt-1 text-[10px] min-[320px]:text-xs sm:text-sm text-slate-700 font-medium">
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Check size={11} strokeWidth={3} />
                </div>
                <span>Curriculum-synchronized chapter notes and governing formulas</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Check size={11} strokeWidth={3} />
                </div>
                <span>Interactive academic tutor with 24/7 concept clarity</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Check size={11} strokeWidth={3} />
                </div>
                <span>Real-time board exam practice drills and instant evaluation</span>
              </li>
            </ul>

            <div className="pt-1">
              <button
                onClick={() => navigate('/syllabus')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[10px] min-[320px]:text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition shadow-md hover:shadow-lg hover:scale-105 flex items-center gap-1.5 cursor-pointer border-0"
              >
                <span>ABOUT MORE</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================
          4. INTERACTIVE ACADEMIC MODULES
          - Scroll-triggered directional entrance animation (left, center fade, right)
          - Animated icons with continuous smooth movement
          ======================================================== */}
      <section ref={modulesSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5 mt-8 sm:mt-10 overflow-hidden">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Interactive Academic Modules
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm">
            Everything you need for mastery — structured textbooks, mock test simulators, and automated chat guidance.
          </p>
        </div>

        {/* 3 Rich Themed Gradient Cards with Directional Scroll Animations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5">
          {/* Left Card: Comes from left */}
          <div
            onClick={() => navigate('/syllabus')}
            className={`group relative overflow-hidden bg-gradient-to-br from-[#0c1e4a] via-[#122b68] to-[#0c1e4a] text-white p-4 min-[290px]:p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-blue-900/60 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-1000 ease-out cursor-pointer flex flex-col justify-between ${
              modulesVisible ? 'translate-x-0 opacity-100' : '-translate-x-16 opacity-0'
            }`}
          >
            <div className="space-y-2.5 sm:space-y-3.5">
              <div className="w-7 h-7 min-[290px]:w-10 min-[290px]:h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-600/30 border border-blue-400/30 text-blue-300 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                <span className="inline-block animate-icon-movement">
                  <GraduationCap size={16} className="min-[290px]:w-[18px] min-[290px]:h-[18px] sm:w-6 sm:h-6" />
                </span>
              </div>
              <h3 className="font-bold text-sm min-[290px]:text-base sm:text-lg text-white tracking-tight">Syllabus Library</h3>
              <p className="text-blue-100/80 text-[10px] min-[290px]:text-xs sm:text-sm leading-relaxed">
                Review full length digital textbooks and documents synchronized across core course schedules for senior classes.
              </p>
            </div>
            <div className="pt-3 sm:pt-4 border-t border-blue-800/60 flex items-center justify-between text-[10px] min-[290px]:text-xs font-bold text-amber-400">
              <span>Explore Core Subjects</span>
              <ArrowRight size={13} className="sm:w-3.5 sm:h-3.5 group-hover:translate-x-1.5 transition-transform shrink-0" />
            </div>
          </div>

          {/* Center Card: Smooth Fade-In and subtle zoom */}
          <div
            onClick={() => navigate('/quiz')}
            className={`group relative overflow-hidden bg-gradient-to-br from-[#0f245c] via-[#193b8e] to-[#0f245c] text-white p-4 min-[290px]:p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-indigo-900/60 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-1000 ease-out delay-150 cursor-pointer flex flex-col justify-between ${
              modulesVisible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
            }`}
          >
            <div className="space-y-2.5 sm:space-y-3.5">
              <div className="w-7 h-7 min-[290px]:w-10 min-[290px]:h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                <span className="inline-block animate-icon-movement">
                  <Award size={16} className="min-[290px]:w-[18px] min-[290px]:h-[18px] sm:w-6 sm:h-6" />
                </span>
              </div>
              <h3 className="font-bold text-sm min-[290px]:text-base sm:text-lg text-white tracking-tight">Practice Quizzes</h3>
              <p className="text-blue-100/80 text-[10px] min-[290px]:text-xs sm:text-sm leading-relaxed">
                Generate mock exams on demand straight out of active textbook resource systems with instant evaluation.
              </p>
            </div>
            <div className="pt-3 sm:pt-4 border-t border-indigo-800/60 flex items-center justify-between text-[10px] min-[290px]:text-xs font-bold text-emerald-300">
              <span>Start Exam Drill</span>
              <ArrowRight size={13} className="sm:w-3.5 sm:h-3.5 group-hover:translate-x-1.5 transition-transform shrink-0" />
            </div>
          </div>

          {/* Right Card: Comes from right */}
          <div
            onClick={() => navigate('/chat')}
            className={`group relative overflow-hidden bg-gradient-to-br from-[#121f42] via-[#1a3370] to-[#121f42] text-white p-4 min-[290px]:p-5 sm:p-7 rounded-2xl sm:rounded-3xl border border-blue-900/60 shadow-xl hover:shadow-2xl hover:scale-[1.02] transition-all duration-1000 ease-out delay-300 cursor-pointer flex flex-col justify-between ${
              modulesVisible ? 'translate-x-0 opacity-100' : 'translate-x-16 opacity-0'
            }`}
          >
            <div className="space-y-2.5 sm:space-y-3.5">
              <div className="w-7 h-7 min-[290px]:w-10 min-[290px]:h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                <span className="inline-block animate-icon-movement">
                  <HelpCircle size={16} className="min-[290px]:w-[18px] min-[290px]:h-[18px] sm:w-6 sm:h-6" />
                </span>
              </div>
              <h3 className="font-bold text-sm min-[290px]:text-base sm:text-lg text-white tracking-tight">Dynamic Academic Chat Tutor</h3>
              <p className="text-blue-100/80 text-[10px] min-[290px]:text-xs sm:text-sm leading-relaxed">
                Query your context books live and utilize suggested template shortcuts to solve tricky problems step-by-step.
              </p>
            </div>
            <div className="pt-3 sm:pt-4 border-t border-blue-800/60 flex items-center justify-between text-[10px] min-[290px]:text-xs font-bold text-amber-300">
              <span>Ask Questions Live</span>
              <ArrowRight size={13} className="sm:w-3.5 sm:h-3.5 group-hover:translate-x-1.5 transition-transform shrink-0" />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          5. OUR ACADEMIC LEARNING ENVIRONMENT (CAMPUS EXPERIENCE)
          - Forward scrolling movement animation across full width
          - No white masking side backgrounds hiding the cards
          ======================================================== */}
      <section className="w-full overflow-hidden mt-8 sm:mt-10 py-8 bg-slate-50/80 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center space-y-1.5 mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Campus Experience
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900">
            Our Academic Learning Environment
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm max-w-2xl mx-auto">
            State-of-the-art academic facilities designed for focused senior secondary study, collaborative research, and laboratory experiments.
          </p>
        </div>

        {/* Continuous forward scrolling movement without white side backgrounds */}
        <div className="w-full overflow-hidden py-1">
          <div className="animate-env-scroll flex gap-6 select-none pl-4">
            {[...ENVIRONMENT_CARDS, ...ENVIRONMENT_CARDS].map((card, idx) => (
              <div
                key={idx}
                className="w-72 sm:w-80 shrink-0 group overflow-hidden rounded-2xl bg-white border border-blue-200/80 shadow-[0_4px_20px_rgb(37,99,235,0.12)] hover:shadow-[0_8px_30px_rgb(37,99,235,0.25)] transition-all duration-300"
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 left-2 bg-slate-900/80 text-white text-[11px] font-medium px-2.5 py-1 rounded-md backdrop-blur-xs">
                    {card.subtitle}
                  </span>
                </div>
                <div className="p-4">
                  <h4 className="font-bold text-sm text-slate-800">{card.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{card.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          6. 10 CORE SUBJECTS CURRICULUM
          - Placed after Our Academic Learning Environment
          - Parallax styled background
          ======================================================== */}
      <section
        id="core-curriculum"
        className="relative bg-cover bg-center bg-no-repeat overflow-hidden py-6 sm:py-10 px-2.5 min-[320px]:px-4 sm:px-6 rounded-2xl sm:rounded-3xl mx-2 sm:mx-6 shadow-2xl mt-6 sm:mt-10"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80')`
        }}
      >
        {/* Dark overlay to enhance readability */}
        <div className="absolute inset-0 bg-[#071330]/85"></div>

        <div className="relative z-10 max-w-7xl mx-auto space-y-4 sm:space-y-6">
          <div className="max-w-2xl space-y-1.5 sm:space-y-2">
            <span className="text-[9px] min-[320px]:text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full border border-amber-400/20">
              Senior Secondary Academic Catalog
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight break-words">
              Core Subjects Curriculum
            </h2>
            <p className="text-blue-100/80 text-[10px] min-[320px]:text-xs sm:text-sm leading-relaxed">
              Every subject includes chapter summaries, governing formulas, examiner tips, and curated questions that you can instantly practice or discuss with your tutor.
            </p>
          </div>

          {/* Cards with dark navy theme matching navbar (#0c1e4a) */}
          <div className="grid grid-cols-1 min-[280px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 sm:gap-3.5 pt-1">
            {subjects.map((subj, idx) => (
              <button
                key={subj.id}
                onClick={() => navigate('/syllabus')}
                className="p-2.5 min-[280px]:p-3 sm:p-4 bg-[#0c1e4a]/90 hover:bg-blue-600/90 rounded-xl sm:rounded-2xl border border-blue-800/80 hover:border-blue-400 text-left transition cursor-pointer group shadow-md hover:scale-105 backdrop-blur-md"
              >
                <span className="text-[8px] min-[280px]:text-[9px] sm:text-[10px] text-amber-400 group-hover:text-white uppercase font-bold tracking-wider block truncate">
                  {subj.category}
                </span>
                <h4 className="font-bold text-xs sm:text-sm text-white mt-1 group-hover:translate-x-0.5 transition-transform break-words leading-tight">
                  {subj.name}
                </h4>
                {idx < 5 ? (
                  <span className="text-[8px] min-[280px]:text-[9px] sm:text-[11px] text-blue-200/70 group-hover:text-white mt-0.5 sm:mt-1 block">
                    Grades 11 & 12
                  </span>
                ) : (
                  <span className="text-[8px] min-[280px]:text-[9px] sm:text-[11px] text-sky-300/80 group-hover:text-white mt-0.5 sm:mt-1 block">
                    University Level
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="pt-1 flex flex-wrap gap-2 sm:gap-4 items-center">
            <button
              onClick={() => navigate('/syllabus')}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold text-[10px] min-[320px]:text-xs sm:text-sm px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition shadow-lg shadow-sky-500/25 cursor-pointer border-0"
            >
              <span>Open Interactive Syllabus Explorer</span>
              <ArrowRight size={13} className="sm:w-[15px] sm:h-[15px]" />
            </button>
            <button
              onClick={() => navigate('/quiz')}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-[10px] min-[320px]:text-xs sm:text-sm px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl transition border border-white/20 cursor-pointer"
            >
              <span>Take a Mock Test</span>
            </button>
          </div>
        </div>
      </section>

      {/* ========================================================
          7. OUR POPULAR ONLINE COURSES
          - Placed after 10 Core Subjects Curriculum
          - Reduced over-gapping
          ======================================================== */}
      <section ref={coursesSectionRef} className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5 mt-8 sm:mt-10">
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            POPULAR COURSES
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Our Popular Online Courses
          </h2>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { name: 'Pure Sciences', count: '4 Core Subjects' },
            { name: 'Mathematics & IT', count: '3 Core Subjects' },
            { name: 'Commerce & Economics', count: '2 Core Subjects' },
            { name: 'Humanities & Social', count: '2 Core Subjects' },
          ].map((tab) => (
            <button
              key={tab.name}
              onClick={() => setSelectedCourseTab(tab.name)}
              className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                selectedCourseTab === tab.name
                  ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50/50'
              }`}
            >
              <p className="text-xs sm:text-sm font-bold tracking-tight">{tab.name}</p>
              <p className={`text-[11px] mt-0.5 ${selectedCourseTab === tab.name ? 'text-blue-100' : 'text-slate-500'}`}>
                {tab.count}
              </p>
            </button>
          ))}
        </div>

        {/* 4 Cards Aligned Together in a 4-Column Grid with Smooth Left/Right Entrance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {POPULAR_COURSES.map((course, idx) => {
            // First 2 cards slide from left slowly, next 2 cards slide from right slowly
            const isLeft = idx < 2;
            const animClass = coursesVisible
              ? (isLeft ? 'animate-slide-left-smooth' : 'animate-slide-right-smooth')
              : 'opacity-0';

            return (
              <div
                key={course.id}
                className={`bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group ${animClass}`}
              >
                <div>
                  {/* Image & Duration Badge - Properly sized, non-cropped */}
                  <div className="relative h-44 overflow-hidden bg-slate-900">
                    <img
                      src={course.image}
                      alt={course.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm">
                      {course.duration}
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-4 space-y-2.5">
                    {/* Rating Badge */}
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold">
                        Top Rated Curriculum • {course.rating} / 5.0
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors leading-snug">
                      {course.title}
                    </h3>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-2">
                      <span>Lesson {course.lessons}</span>
                      <span>Students {course.students}</span>
                      <span>{course.level}</span>
                    </div>
                  </div>
                </div>

                {/* Author, Price and Sky Blue Action Button */}
                <div className="p-4 pt-2 border-t border-slate-100 mt-2 flex items-center justify-between text-xs gap-2">
                  <div className="flex flex-col">
                    <span className="font-semibold text-slate-700 text-[11px]">
                      {course.author}
                    </span>
                    <span className="font-bold text-sky-600 uppercase text-[11px] mt-0.5">
                      {course.price}
                    </span>
                  </div>
                  <button
                    onClick={() => navigate('/syllabus')}
                    className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-[11px] transition shadow-xs hover:shadow-md cursor-pointer border-0 flex items-center gap-1"
                  >
                    <span>Enroll</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Courses Button */}
        <div className="text-center pt-2">
          <button
            onClick={() => navigate('/syllabus')}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl transition shadow-md shadow-blue-600/20 hover:scale-105 cursor-pointer border-0"
          >
            <span>VIEW ALL COURSES</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* ========================================================
          8. ACADEMY EDUCATIONAL SERVICES (At the end before footer)
          - Reduced over-gapping
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5 mt-8 sm:mt-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 pb-2 border-b border-slate-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
              Academic Offerings
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mt-2">
              Academy Educational Services
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
              Official faculty coaching and examination mastery programs.
            </p>
          </div>
          <button
            onClick={() => navigate('/services')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1.5 cursor-pointer bg-transparent border-0"
          >
            <span>View All Services</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* 3 Sleek Compact Preview Cards linking to /services */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(services.length > 0 ? services.slice(0, 3) : [
            {
              title: "Senior Board Exam Masterclass",
              category: "Academic Tutoring",
              badge: "Popular",
              duration: "12 Weeks",
              description: "Intensive syllabus revision covering high-frequency board examination chapters and formulas."
            },
            {
              title: "1-on-1 Faculty Mentorship",
              category: "Personal Mentorship",
              badge: "Personalized",
              duration: "Flexible Schedule",
              description: "Dedicated mentor guidance focusing on overcoming weak subject units and custom study roadmaps."
            },
            {
              title: "Science Laboratory Simulator",
              category: "Practical Training",
              badge: "Interactive",
              duration: "Ongoing",
              description: "Interactive virtual simulations for Senior Physics, Chemistry titrations, and Biology experiments."
            }
          ]).map((srv, idx) => (
            <div
              key={idx}
              onClick={() => navigate('/services')}
              className="bg-white rounded-2xl border border-blue-400/60 p-6 shadow-xs hover:shadow-xl hover:border-[#0c1e4a] hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-3 py-0.5 rounded-full border border-blue-100">
                    {srv.category}
                  </span>
                  {srv.badge && (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                      {srv.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors">
                  {srv.title}
                </h3>

                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {srv.description}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                  <Clock size={13} className="text-amber-500" />
                  <span>Duration: {srv.duration || 'Flexible Schedule'}</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-600 group-hover:text-blue-700">
                <span>View Full Details</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
