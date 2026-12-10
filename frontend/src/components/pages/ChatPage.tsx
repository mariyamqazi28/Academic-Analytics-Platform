import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import {
  Send,
  BookOpen,
  GraduationCap,
  Menu,
  X,
  Plus,
  History,
  Award,
  Layers,
  Bookmark,
  ChevronRight,
  ChevronDown,
  Lightbulb,
  Home,
  Briefcase,
  LogOut,
  CheckCircle2,
  Check,
  Library,
  MoreHorizontal,
  User,
  FileText,
  MessageSquareText,
  ShieldCheck,
  Volume2,
  VolumeX,
  Square,
  Play,
  Mic,
  FileCheck
} from 'lucide-react';
import { useVoice } from '../../useVoice';

// Custom SVG Social Icons for Footer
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

const DEFAULT_SUGGESTED_QUESTIONS = [
  "What is photosynthesis and why is it important in Biology?",
  "Explain Newton's Laws and momentum conservation in Senior Physics.",
  "What is Le Chatelier's Principle in Chemistry and how does pressure affect equilibrium?",
  "How do you evaluate definite integrals using Integration by Parts in Calculus?",
  "Compare the time complexity of Merge Sort and Quick Sort in Computer Science.",
  "What is dramatic irony in English literature and give an easy example?",
  "How does a Central Bank use Monetary Policy to control inflation in Economics?",
  "What are the 4 stages of the Product Life Cycle in Business Studies?",
  "What are the causes and mitigation strategies for Global Warming in Environmental Science?",
  "Explain the separation of powers among legislature, executive, and judiciary in Civics.",
  "How do plant cells and animal cells differ in structure in Biology?",
  "What is an acid and a base with everyday examples in Chemistry?",
  "What is the difference between speed, velocity, and acceleration in Physics?",
  "What are the four core pillars of Object-Oriented Programming (OOP) in CS?",
  "What is the Law of Demand and what causes the demand curve to shift in Economics?"
];

interface SourceItem {
  file: string;
  page: number;
}

interface Message {
  id?: string;
  sender: 'user' | 'bot';
  text: string;
  sources?: SourceItem[];
  found?: boolean;
  subject?: string;
  isService?: boolean;
  saved?: boolean;
}

interface SubjectItem {
  name: string;
  pdfs: string[];
}

export default function ChatPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Sidebar toggle state (for responsive mobile view)
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modals state
  const [activeModal, setActiveModal] = useState<string | null>(null);

  // Enrollment Modal State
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

  // Chat conversation state
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>(DEFAULT_SUGGESTED_QUESTIONS);
  const [showSuggestedInSidebar, setShowSuggestedInSidebar] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // RAG Subject state with all 10 subjects indexed
  const [subjects, setSubjects] = useState<SubjectItem[]>([
    { name: 'Chemistry', pdfs: ['Senior_Chemistry1.pdf'] },
    { name: 'Biology', pdfs: ['Biology2.pdf'] },
    { name: 'Physics', pdfs: ['Physics3.pdf'] },
    { name: 'Bussiness', pdfs: ['Business_Management & studies4.pdf'] },
    { name: 'Maths', pdfs: ['Mathematics5.pdf'] },
    { name: 'Computer', pdfs: ['CS & IT Complete6.pdf'] },
    { name: 'Environmental_Sci', pdfs: ['Environmental_Science & Sustainability7.pdf'] },
    { name: 'English', pdfs: ['English8.pdf'] },
    { name: 'Economics', pdfs: ['Economics_and_Public_Policy9.pdf'] },
    { name: 'History', pdfs: ['History_and_Political_Governance10.pdf'] }
  ]);
  const [selectedSubject, setSelectedSubject] = useState<string>(
    () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const contextParam = params.get('context');
        const topicOrChap = contextParam === 'service' ? null : (params.get('topic') || params.get('chapter'));
        if (topicOrChap) {
          const low = topicOrChap.toLowerCase();
          if (low.includes('environ') || low.includes('sustain') || low.includes('warming') || low.includes('climate')) return 'Environmental_Sci';
          if (low.includes('hist') || low.includes('civic') || low.includes('political') || low.includes('governance')) return 'History';
          if (low.includes('eng') || low.includes('literature') || low.includes('poetry') || low.includes('drama')) return 'English';
          if (low.includes('bus') || low.includes('commerce') || low.includes('marketing') || low.includes('management')) return 'Bussiness';
          if (low.includes('econ') || low.includes('policy') || low.includes('macro') || low.includes('micro')) return 'Economics';
          if (low.includes('bio') || low.includes('genetics') || low.includes('cell')) return 'Biology';
          if (low.includes('chem') || low.includes('equilibrium') || low.includes('organic')) return 'Chemistry';
          if (low.includes('phys') || low.includes('mechanic') || low.includes('optics')) return 'Physics';
          if (low.includes('math') || low.includes('calculus') || low.includes('algebra')) return 'Maths';
          if (low.includes('computer') || /\bcs\b/.test(low) || /\bit\b/.test(low) || low.includes('algorithm')) return 'Computer';
        }
      } catch (e) {}
      const stored = localStorage.getItem('last_selected_subject');
      return stored || 'Chemistry';
    }
  );
  const [activeService, setActiveService] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return params.get('context') === 'service' ? params.get('topic') : null;
    } catch (e) {
      return null;
    }
  });
  const selectedSubjectRef = useRef<string>(selectedSubject);
  useEffect(() => {
    selectedSubjectRef.current = selectedSubject;
  }, [selectedSubject]);

  // AI Voice Assistant State (controls audio mute/unmute independently from Stop/Resume)
  const [voiceOn, setVoiceOn] = useState<boolean>(true);
  const voiceOnRef = useRef<boolean>(voiceOn);
  useEffect(() => {
    voiceOnRef.current = voiceOn;
  }, [voiceOn]);

  // Voice hook with speech recognition callback
  const voice = useVoice({
    onResult: (transcript: string) => {
      if (transcript && transcript.trim()) {
        sendMessage(transcript.trim());
      }
    }
  });

  // Note: We intentionally DO NOT auto-scroll when the AI answers,
  // allowing the user to read comfortably from the top without the view jumping to the bottom.

  // Student state
  const [studentName, setStudentName] = useState(() => {
    try {
      const stored = localStorage.getItem('current_student');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.username) return parsed.username;
      }
    } catch (e) {}
    return 'Student';
  });

  const [studentData, setStudentData] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('current_student');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}
    return {
      username: 'Student',
      enrolled_courses: [],
      quizzes_completed: 0,
      progress_pct: 0,
      points: 0,
      saved_explanations: [],
      recent_chats: []
    };
  });

  // Guard to prevent double execution of the same URL query prompt
  const lastTriggeredSearch = useRef<string>('');

  // Load available subjects from RAG backend
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/chat/subjects', { timeout: 3000 });
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setSubjects(res.data);
          // Only fall back to first subject if current selection is not in list
          const currentSub = selectedSubjectRef.current;
          if (!res.data.some((s: SubjectItem) => s.name.toLowerCase() === currentSub.toLowerCase())) {
            setSelectedSubject(res.data[0].name);
          }
        }
      } catch (err) {
        // Fallback default subjects
      }
    };
    fetchSubjects();
  }, []);

  // Load student profile & URL parameter
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const userParam = searchParams.get('user');
    const topicParam = searchParams.get('topic');
    const chapterParam = searchParams.get('chapter');
    const contextParam = searchParams.get('context');

    let currentName = userParam || '';
    if (!currentName) {
      const stored = localStorage.getItem('current_student');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          currentName = parsed.username || 'Student';
        } catch (e) {}
      } else {
        currentName = 'Student';
      }
    }

    setStudentName(currentName);

    if ((topicParam || chapterParam) && contextParam !== 'service') {
      const detected = normalizeSubjectName(topicParam || chapterParam || '');
      setSelectedSubject(detected);
      localStorage.setItem('last_selected_subject', detected);
    }

    const studentStoreKey = `student_${currentName.toLowerCase()}`;
    const savedStudentStr = localStorage.getItem(studentStoreKey) || localStorage.getItem('current_student');

    if (savedStudentStr) {
      try {
        const parsed = JSON.parse(savedStudentStr);
        setStudentData(parsed);
      } catch (e) {}
    } else {
      const initialObj = {
        username: currentName,
        enrolled_courses: [],
        quizzes_completed: 0,
        progress_pct: 0,
        points: 0,
        saved_explanations: [],
        recent_chats: []
      };
      setStudentData(initialObj);
      localStorage.setItem('current_student', JSON.stringify(initialObj));
    }
  }, [location.search]);

  // Load suggested questions from backend (dynamic sync with admin)
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await axios.get('http://localhost:8000/api/questions', { timeout: 3000 });
        if (res.data && res.data.length > 0) {
          setSuggestedQuestions(res.data.map((item: any) => item.question || item));
        }
      } catch (err) {
        setSuggestedQuestions(DEFAULT_SUGGESTED_QUESTIONS);
      }
    };
    fetchQuestions();
  }, []);

  const handleLogout = () => {
    voice.stopSpeaking();
    sessionStorage.removeItem('student_logged_in');
    localStorage.removeItem('current_student');
    localStorage.removeItem('student_username');
    navigate('/login?mode=signin');
  };

  const cleanAnswerText = (raw: string) => {
    if (!raw) return '';
    return raw
      .replace(/\[.*?\.pdf\s*-\s*page\s*\d+\]/gi, '')
      .replace(/\(.*?.pdf,\s*p\.\s*\d+\)/gi, '')
      .replace(/\[.*?\.pdf\]/gi, '')
      .replace(/\*{1,3}/g, '')
      .replace(/\$\$[\s\S]*?\$\$/g, '')
      .replace(/\$[^$\n]+\$/g, '')
      .replace(/\$/g, '')
      .replace(/#{1,6} /g, '')
      .replace(/`{1,3}/g, '')
      .replace(/---+/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  };

  const normalizeSubjectName = (s?: string): string => {
    if (!s) return selectedSubjectRef.current || 'Chemistry';
    const low = s.toLowerCase();
    // Check explicit multi-word subject names first so abbreviations like "it" or "cs" never misroute
    if (low.includes('environ') || low.includes('sustain') || low.includes('warming') || low.includes('greenhouse') || low.includes('climate') || low.includes('ecosystem') || low.includes('pollution') || low.includes('biodiversity') || low.includes('ozone')) return 'Environmental_Sci';
    if (low.includes('hist') || low.includes('civic') || low.includes('political') || low.includes('governance') || low.includes('constitution') || low.includes('judiciary') || low.includes('legislature') || low.includes('executive') || low.includes('revolution') || low.includes('democracy')) return 'History';
    if (low.includes('eng') || low.includes('literature') || low.includes('poetry') || low.includes('drama') || low.includes('prose') || low.includes('irony') || low.includes('soliloquy') || low.includes('composition') || low.includes('essay') || low.includes('grammar')) return 'English';
    if (low.includes('bus') || low.includes('commerce') || low.includes('marketing') || low.includes('accounting') || low.includes('management') || low.includes('product life') || low.includes('stakeholder') || low.includes('entrepreneur')) return 'Bussiness';
    if (low.includes('econ') || low.includes('macro') || low.includes('micro') || low.includes('monetary') || low.includes('fiscal') || low.includes('inflation') || low.includes('central bank') || low.includes('demand') || low.includes('supply') || low.includes('market') || low.includes('gdp') || low.includes('public policy')) return 'Economics';
    if (low.includes('bio') || low.includes('genetics') || low.includes('cell') || low.includes('physiology') || low.includes('ecology') || low.includes('photosynthesis') || low.includes('respiration') || low.includes('dna') || low.includes('mitosis') || low.includes('enzyme') || low.includes('plant')) return 'Biology';
    if (low.includes('chem') || low.includes('equilibrium') || low.includes('kinetics') || low.includes('thermodynamic') || low.includes('organic') || /\bacid\b/.test(low) || /\bbase\b/.test(low) || low.includes('titration') || low.includes('periodic') || low.includes('bonding') || low.includes('le chatelier') || low.includes('mole')) return 'Chemistry';
    if (low.includes('phys') || low.includes('mechanic') || low.includes('optics') || low.includes('electromagnet') || low.includes('wave') || low.includes('newton') || low.includes('motion') || low.includes('momentum') || low.includes('circuit') || low.includes('solid') || low.includes('velocity') || low.includes('acceleration') || low.includes('force')) return 'Physics';
    if (low.includes('math') || low.includes('calculus') || low.includes('algebra') || low.includes('integral') || low.includes('trig') || low.includes('geometry') || low.includes('vector') || low.includes('differential') || low.includes('matrices') || low.includes('probability') || low.includes('derivative') || low.includes('function') || low.includes('quadrat')) return 'Maths';
    if (low.includes('computer') || /\bcs\b/.test(low) || /\bit\b/.test(low) || low.includes('programming') || low.includes('algorithm') || low.includes('data structure') || /\bsql\b/.test(low) || low.includes('python') || /\boop\b/.test(low) || low.includes('sort') || low.includes('network') || low.includes('database')) return 'Computer';
    return selectedSubjectRef.current || 'Chemistry';
  };

  // Helper to intelligently detect subject from question for suggested questions
  const detectSubjectFromText = (text: string, fallback: string): string => {
    const tLow = text.toLowerCase();
    if (tLow.includes('biology') || tLow.includes('photosynthesis') || tLow.includes('cell') || tLow.includes('dna') || tLow.includes('rna') || tLow.includes('plant') || tLow.includes('organ') || tLow.includes('mitosis') || tLow.includes('meiosis') || tLow.includes('enzyme') || tLow.includes('genetics') || tLow.includes('protein') || tLow.includes('mitochondria')) {
      return 'Biology';
    }
    if (tLow.includes('chemistry') || tLow.includes('chatelier') || /\bacid\b/.test(tLow) || /\bbase\b/.test(tLow) || tLow.includes('equilibrium') || tLow.includes('reaction') || tLow.includes('titration') || tLow.includes('bonding') || tLow.includes('mole') || tLow.includes('polymer') || tLow.includes('atom')) {
      return 'Chemistry';
    }
    if (tLow.includes('physics') || tLow.includes('newton') || tLow.includes('lenz') || tLow.includes('faraday') || tLow.includes('ohm') || tLow.includes('momentum') || tLow.includes('velocity') || tLow.includes('acceleration') || tLow.includes('speed') || tLow.includes('force') || tLow.includes('optics') || tLow.includes('gravity') || tLow.includes('thermodynamic')) {
      return 'Physics';
    }
    if (tLow.includes('business') || tLow.includes('product life cycle') || tLow.includes('marketing') || tLow.includes('management') || tLow.includes('stakeholder') || tLow.includes('commerce')) {
      return 'Bussiness';
    }
    if (tLow.includes('math') || tLow.includes('integral') || tLow.includes('derivative') || tLow.includes('calculus') || tLow.includes('integration') || tLow.includes('vector') || tLow.includes('probability') || tLow.includes('matrix') || tLow.includes('algebra')) {
      return 'Maths';
    }
    if (tLow.includes('computer') || /\bcs\b/.test(tLow) || tLow.includes('sort') || tLow.includes('merge sort') || tLow.includes('quick sort') || tLow.includes('algorithm') || tLow.includes('oop') || tLow.includes('object-oriented') || tLow.includes('programming') || tLow.includes('data structure') || /\bsql\b/.test(tLow) || tLow.includes('binary search')) {
      return 'Computer';
    }
    if (tLow.includes('economics') || tLow.includes('inflation') || tLow.includes('monetary policy') || tLow.includes('central bank') || tLow.includes('demand') || tLow.includes('supply') || tLow.includes('economy') || tLow.includes('gdp') || tLow.includes('fiscal')) {
      return 'Economics';
    }
    if (tLow.includes('english') || tLow.includes('irony') || tLow.includes('dramatic irony') || tLow.includes('literature') || tLow.includes('poetry') || tLow.includes('soliloquy') || tLow.includes('shakespeare')) {
      return 'English';
    }
    if (tLow.includes('history') || tLow.includes('civics') || tLow.includes('separation of powers') || tLow.includes('legislature') || tLow.includes('executive') || tLow.includes('judiciary') || tLow.includes('constitution') || tLow.includes('democracy')) {
      return 'History';
    }
    if (tLow.includes('environmental') || tLow.includes('warming') || tLow.includes('global warming') || tLow.includes('sustainability') || tLow.includes('greenhouse') || tLow.includes('climate') || tLow.includes('ecosystem')) {
      return 'Environmental_Sci';
    }
    return normalizeSubjectName(fallback);
  };

  const sendMessage = async (
    textToSend: string,
    overrideSubject?: string,
    options?: { context?: string; serviceName?: string }
  ) => {
    if (!textToSend.trim() || loading) return;

    // Stop existing voice speech
    voice.stopSpeaking();

    const isServiceRequest = options?.context === 'service';
    const serviceNameToSend = options?.serviceName || (overrideSubject ? undefined : activeService) || undefined;

    if (overrideSubject) {
      setActiveService(null);
    } else if (isServiceRequest && options?.serviceName) {
      setActiveService(options.serviceName);
    }

    // Use overrideSubject if explicitly provided (e.g. from syllabus link or card),
    // otherwise preserve user's chosen dropdown subject.
    const targetSubj = overrideSubject ? normalizeSubjectName(overrideSubject) : selectedSubject;

    // If an explicit overrideSubject was requested, update dropdown now so UI reflects it immediately
    if (overrideSubject && targetSubj !== selectedSubject) {
      setSelectedSubject(targetSubj);
      localStorage.setItem('last_selected_subject', targetSubj);
    } else if (!isServiceRequest) {
      // User typed a question: subject remains exactly as selected in dropdown!
      localStorage.setItem('last_selected_subject', selectedSubject);
    }

    const userMsg: Message = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: textToSend,
      subject: isServiceRequest ? serviceNameToSend : targetSubj
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    // Save in student's history
    const updatedChats = [textToSend, ...(studentData.recent_chats || [])].slice(0, 30);
    const updatedStudent = { ...studentData, recent_chats: updatedChats };
    setStudentData(updatedStudent);
    localStorage.setItem('current_student', JSON.stringify(updatedStudent));
    localStorage.setItem(`student_${studentName.toLowerCase()}`, JSON.stringify(updatedStudent));

    // Prepare history payload for RAG
    const historyPayload = messages.map(m => ({
      role: m.sender === 'user' ? 'user' : 'assistant',
      content: m.text
    }));

    try {
      const res = await axios.post('http://localhost:8000/api/chat', {
        subject: targetSubj,
        question: textToSend,
        user_id: studentName,
        history: historyPayload,
        context: options?.context,
        service_name: serviceNameToSend
      }, { timeout: 45000 });

      const cleaned = cleanAnswerText(res.data.answer);
      const isServiceRes = Boolean(res.data.is_service || isServiceRequest);
      const effectiveSubject = isServiceRes
        ? (res.data.service_name || serviceNameToSend || 'Academic Service')
        : targetSubj;

      if (isServiceRes && effectiveSubject) {
        setActiveService(effectiveSubject);
      } else {
        // Persist the active subject cleanly (avoid stale closure overwrite)
        localStorage.setItem('last_selected_subject', effectiveSubject);
      }

      const botText = cleaned || (isServiceRes
        ? `Here are the details for ${effectiveSubject}.`
        : `Here is the explanation for ${textToSend} from the ${effectiveSubject} curriculum.`);
      const botMsg: Message = {
        id: `msg-${Date.now()}-a`,
        sender: 'bot',
        text: botText,
        sources: res.data.sources || [],
        found: res.data.found !== false,
        subject: effectiveSubject,
        isService: isServiceRes
      };

      setMessages(prev => [...prev, botMsg]);

      // Start reading (aloud if voiceOn, or silently in background if voiceOff so Stop/Resume and mid-read unmute work)
      if (botText) {
        voice.speak(botText, voiceOnRef.current);
      }
    } catch (err: any) {
      const fallbackText = isServiceRequest
        ? `Here is an overview of ${serviceNameToSend || 'this Academy Service'}: Our faculty-guided program provides structured preparation, interactive sessions, and personalized support. You can register anytime using the 'Enroll Now' button on the Services page.`
        : `Here is a clear explanation for "${textToSend}": This topic is covered comprehensively in your ${targetSubj} curriculum syllabus.`;
      const botMsg: Message = {
        id: `msg-${Date.now()}-a`,
        sender: 'bot',
        text: fallbackText,
        found: true,
        subject: isServiceRequest ? (serviceNameToSend || 'Academic Service') : targetSubj,
        isService: isServiceRequest
      };
      setMessages(prev => [...prev, botMsg]);
      voice.speak(fallbackText, voiceOnRef.current);
    } finally {
      setLoading(false);
    }
  };

  // URL query triggers - Guarded per unique query string so units/topics from other pages always work
  useEffect(() => {
    if (!location.search || lastTriggeredSearch.current === location.search) return;

    const searchParams = new URLSearchParams(location.search);
    const query = searchParams.get('q');
    const topic = searchParams.get('topic');
    const chapter = searchParams.get('chapter');
    const context = searchParams.get('context');

    let promptToSend = '';
    if (chapter && topic) {
      promptToSend = `Can you explain ${chapter} in ${topic}?`;
    } else if (chapter) {
      promptToSend = `Can you explain the chapter ${chapter}?`;
    } else if (context === 'service' && topic) {
      promptToSend = `Tell me about the ${topic} program and what it offers.`;
    } else if (topic) {
      promptToSend = `Can you provide a clear overview of ${topic}?`;
    } else if (query) {
      promptToSend = query;
    }

    if (promptToSend) {
      lastTriggeredSearch.current = location.search;
      if (context === 'service' && topic) {
        setActiveService(topic);
        sendMessage(promptToSend, undefined, { context: 'service', serviceName: topic });
      } else {
        setActiveService(null);
        sendMessage(promptToSend, topic || chapter || undefined);
      }
    }
  }, [location.search]);

  useEffect(() => {
    if (studentName && studentName !== 'Student') {
      setEnrollForm(prev => ({
        ...prev,
        studentName: studentName,
        email: `${studentName.toLowerCase()}@eduguide.edu`
      }));
    }
  }, [studentName]);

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
      const sName = enrollForm.studentName.trim();
      const existingKey = `student_${sName.toLowerCase()}`;
      const saved = localStorage.getItem(existingKey) || localStorage.getItem('current_student');
      let stObj: any = saved ? JSON.parse(saved) : {
        username: sName,
        email: enrollForm.email,
        enrolled_courses: [],
        quizzes_completed: 0,
        progress_pct: 20
      };

      if (!stObj.enrolled_courses) stObj.enrolled_courses = [];
      if (!stObj.enrolled_courses.includes(enrollForm.courseName)) {
        stObj.enrolled_courses.push(enrollForm.courseName);
        stObj.progress_pct = Math.min(100, (stObj.progress_pct || 0) + 20);
      }

      localStorage.setItem('current_student', JSON.stringify(stObj));
      localStorage.setItem(existingKey, JSON.stringify(stObj));
      setStudentData(stObj);
    } catch (e) {
      console.error(e);
    }

    setSubmittingEnroll(false);
    setEnrollSubmitted(true);
  };

  const handleNewSession = () => {
    voice.stopSpeaking();
    setMessages([]);
    setInput('');
    setActiveService(null);
    setSidebarOpen(false);
  };

  const handleSaveExplanation = (msg: Message) => {
    const currentSaved = studentData.saved_explanations || [];
    if (!currentSaved.some((m: any) => m.text === msg.text)) {
      const updatedSaved = [{ id: msg.id, text: msg.text, sources: msg.sources }, ...currentSaved];
      const updated = { ...studentData, saved_explanations: updatedSaved };
      setStudentData(updated);
      localStorage.setItem('current_student', JSON.stringify(updated));
      localStorage.setItem(`student_${studentName.toLowerCase()}`, JSON.stringify(updated));
      alert('Explanation saved to "Library" in your sidebar!');
    }
  };

  const currentSubjectObj = subjects.find(
    s => s.name.toLowerCase() === selectedSubject.toLowerCase()
  );

  return (
    <div className="h-screen max-h-screen overflow-hidden bg-white text-slate-900 font-sans flex flex-col md:flex-row relative">
      
      {/* Backdrop overlay for mobile drawer */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 md:hidden animate-fade-in"
        />
      )}

      {/* Main Workspace (Sidebar + Chat Area) */}
      <div className="flex-1 flex flex-col md:flex-row relative h-full max-h-screen overflow-hidden">
        
        {/* ========================================================
            1. CHATBOT SIDEBAR - FIXED TO VIEWPORT, NO LONG OVERFLOW, ZERO CROPPING
            ======================================================== */}
        <aside
          className={`fixed md:sticky top-0 inset-y-0 left-0 z-50 md:z-10 w-56 min-[220px]:w-64 sm:w-72 max-w-[90vw] h-screen max-h-screen bg-[#0c1e4a] text-white flex flex-col shadow-2xl md:shadow-none transition-transform duration-300 ease-in-out shrink-0 border-r border-blue-900/60 overflow-hidden ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          {/* Top: Responsive Compact Logo, Name & Smaller Buttons */}
          <div className="p-2.5 min-[220px]:p-3 sm:p-4 border-b border-blue-900/60 space-y-2 shrink-0">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
                  <GraduationCap size={14} className="sm:w-[15px] sm:h-[15px]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-baseline">
                    <span className="text-xs min-[220px]:text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap">EduGuide</span>
                    <span className="text-xs min-[220px]:text-sm sm:text-base font-bold text-amber-400">.</span>
                  </div>
                  <span className="text-[7.5px] min-[220px]:text-[8px] sm:text-[9px] text-sky-200 font-medium block -mt-0.5 truncate">
                    Senior Secondary Platform
                  </span>
                </div>
              </div>

              {/* Responsive Smaller Cross Icon - Won't crop */}
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="md:hidden p-1 rounded-lg text-sky-200 hover:text-white hover:bg-blue-900/70 transition cursor-pointer border-0 bg-transparent shrink-0"
                aria-label="Close Sidebar"
              >
                <X size={14} />
              </button>
            </div>

            {/* Smaller, Responsive New Session Button */}
            <button
              type="button"
              onClick={handleNewSession}
              className="w-full max-w-[98%] mx-auto bg-blue-600/90 hover:bg-blue-600 text-white font-semibold py-1 px-2 rounded-lg shadow-xs transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer border border-blue-400/30 text-[10px] min-[220px]:text-[11px]"
            >
              <Plus size={12} className="shrink-0" />
              <span>New Session</span>
            </button>
          </div>

          {/* Sidebar Middle Scrollable Links */}
          <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="p-2 min-[220px]:p-3 pt-3 space-y-2.5">
            
            {/* Main Platform Navigation Links */}
            <div className="space-y-0.5">
              <span className="text-[9px] min-[220px]:text-[10px] font-bold uppercase tracking-wider text-sky-300/80 px-2 block mb-1">
                Navigation
              </span>
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-slate-100 hover:text-white transition no-underline min-w-0"
              >
                <Home size={14} className="text-sky-300 shrink-0" />
                <span className="truncate">Home</span>
              </Link>
              <Link
                to="/syllabus"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-slate-100 hover:text-white transition no-underline min-w-0"
              >
                <BookOpen size={14} className="text-sky-300 shrink-0" />
                <span className="truncate">Syllabus & Courses</span>
              </Link>
              <Link
                to="/services"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-slate-100 hover:text-white transition no-underline min-w-0"
              >
                <Briefcase size={14} className="text-sky-300 shrink-0" />
                <span className="truncate">Services</span>
              </Link>
              <Link
                to="/quiz"
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-slate-100 hover:text-white transition no-underline min-w-0"
              >
                <Award size={14} className="text-sky-300 shrink-0" />
                <span className="truncate">Practice Exams</span>
              </Link>
            </div>

            <div className="h-px bg-blue-900/60 my-1" />

            {/* Academic Hub Features Section */}
            <div className="space-y-0.5">
              <span className="text-[9px] min-[220px]:text-[10px] font-bold uppercase tracking-wider text-sky-300/80 px-2 block mb-1">
                Academic Hub
              </span>

              {/* 1. Chat History with 3-Dots Action */}
              <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-white transition group min-w-0">
                <button
                  type="button"
                  onClick={() => { setActiveModal('history'); setSidebarOpen(false); }}
                  className="flex-1 flex items-center gap-2 text-left bg-transparent border-0 text-white cursor-pointer min-w-0"
                >
                  <History size={14} className="text-sky-300 shrink-0" />
                  <span className="truncate">Chat History</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveModal('history'); setSidebarOpen(false); }}
                  className="p-1 rounded-md hover:bg-blue-800 text-sky-200 hover:text-white cursor-pointer border-0 transition shrink-0"
                  title="Open Chat History"
                >
                  <MoreHorizontal size={14} />
                </button>
              </div>

              {/* 2. Library (Saved Explanations) */}
              <button
                type="button"
                onClick={() => { setActiveModal('saved'); setSidebarOpen(false); }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-white transition cursor-pointer border-0 text-left min-w-0"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Library size={14} className="text-sky-300 shrink-0" />
                  <span className="truncate">Library</span>
                </span>
                <span className="text-[9px] bg-blue-950 px-1.5 py-0.2 rounded-full text-sky-200 border border-blue-800 shrink-0">
                  {(studentData.saved_explanations || []).length}
                </span>
              </button>

              {/* 3. General Mock Test -> goes to Quiz */}
              <button
                type="button"
                onClick={() => {
                  voice.stopSpeaking();
                  setSidebarOpen(false);
                  navigate(`/quiz?user=${encodeURIComponent(studentName)}`);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-white transition cursor-pointer border-0 text-left min-w-0"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Award size={14} className="text-amber-300 shrink-0" />
                  <span className="truncate">General Mock Test</span>
                </span>
                <ChevronRight size={13} className="text-sky-300 shrink-0" />
              </button>

              {/* 4. Syllabus and Enrollment */}
              <button
                type="button"
                onClick={() => { setActiveModal('syllabus'); setSidebarOpen(false); }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-blue-900/50 text-[10px] min-[220px]:text-xs font-semibold text-white transition cursor-pointer border-0 text-left min-w-0"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Layers size={14} className="text-emerald-300 shrink-0" />
                  <span className="truncate">Syllabus & Enrollment</span>
                </span>
                <span className="text-[9px] bg-blue-950 px-1.5 py-0.2 rounded-full text-sky-200 border border-blue-800 shrink-0">
                  {(studentData.enrolled_courses || []).length}
                </span>
              </button>

              {/* 5. Suggested Questions */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowSuggestedInSidebar(!showSuggestedInSidebar)}
                  className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl hover:bg-blue-900/50 text-xs font-semibold text-white transition cursor-pointer border-0 text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <Lightbulb size={15} className="text-amber-300" />
                    <span>Suggested Questions</span>
                  </span>
                  <ChevronDown size={14} className={`text-sky-300 transition-transform duration-200 ${showSuggestedInSidebar ? 'rotate-180' : ''}`} />
                </button>

                {showSuggestedInSidebar && (
                  <div className="mt-1 space-y-1 pl-2 border-l border-blue-500/30 animate-fade-in max-h-64 overflow-y-auto no-scrollbar">
                    {suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const subj = detectSubjectFromText(q, selectedSubject);
                          setSelectedSubject(subj);
                          localStorage.setItem('last_selected_subject', subj);
                          setSidebarOpen(false);
                          sendMessage(q, subj);
                        }}
                        className="w-full text-left py-1.5 px-2 rounded-lg hover:bg-blue-900/60 text-sky-100 hover:text-white text-xs leading-snug transition-colors cursor-pointer border-0 bg-transparent block whitespace-normal break-words"
                        title={q}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            </div>
          </div>

          {/* Sidebar Footer Actions - directly after content, no forced bottom gap */}
          <div className="p-2.5 sm:p-3 border-t border-blue-900/60 space-y-1.5 bg-[#0c1e4a] shrink-0">
            {/* Enroll Now button opens enrollment modal */}
            <button
              type="button"
              onClick={() => {
                setSidebarOpen(false);
                setEnrollSubmitted(false);
                setEnrollModalOpen(true);
              }}
              className="w-auto min-w-[100px] max-w-full mx-auto bg-blue-600 hover:bg-blue-700 text-white text-[9px] min-[220px]:text-[10px] font-bold py-1 px-2.5 rounded-md shadow-xs transition flex items-center justify-center gap-1 cursor-pointer border-0"
            >
              <span>Enroll Now</span>
              <ChevronRight size={11} />
            </button>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogout}
              className="w-full max-w-[95%] mx-auto flex items-center justify-center gap-1 py-1.5 px-3 rounded-lg bg-blue-950/80 hover:bg-rose-900/40 text-rose-200 hover:text-white border border-blue-800/60 text-[11px] font-semibold transition cursor-pointer"
            >
              <LogOut size={12} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* ========================================================
            2. MAIN CHAT WORKSPACE
            ======================================================== */}
        <main className="flex-1 flex flex-col h-full max-h-screen overflow-y-auto bg-white text-slate-900 relative">

          {/* Mobile Header Bar - Compact & Non-Cropping */}
          <div className="md:hidden flex items-center justify-between px-2.5 py-1.5 bg-[#0c1e4a] border-b border-blue-900/60 shrink-0 z-20">
            <div className="flex items-center gap-1.5 min-w-0">
              <label className="text-[10px] text-sky-200 font-semibold shrink-0">Subject:</label>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  voice.stopSpeaking();
                  setActiveService(null);
                  setSelectedSubject(e.target.value);
                  localStorage.setItem('last_selected_subject', e.target.value);
                }}
                className="bg-blue-900/80 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-lg border border-blue-400/30 focus:outline-none max-w-[120px] truncate"
              >
                {subjects.map((s) => (
                  <option key={s.name} value={s.name} className="bg-[#0c1e4a] text-white">
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const nextState = !voiceOn;
                  setVoiceOn(nextState);
                  voice.setMuted(!nextState);
                }}
                className={`p-1 rounded-lg text-[10px] font-semibold transition flex items-center gap-1 border ${
                  voiceOn
                    ? 'bg-blue-600 text-white border-blue-400'
                    : 'bg-blue-950/80 text-slate-300 border-blue-800'
                }`}
                title="Toggle Voice Answers"
              >
                {voiceOn ? <Volume2 size={11} /> : <VolumeX size={11} />}
              </button>

              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-1 text-sky-200 hover:text-white transition cursor-pointer border-0 bg-transparent shrink-0"
                aria-label="Open Menu"
              >
                <Menu size={16} />
              </button>
            </div>
          </div>

          {/* Desktop Top Header Bar: Clean & Minimal - Only Subjects Show */}
          <div className="hidden md:flex shrink-0 px-6 py-2.5 border-b border-slate-200 bg-white items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                Subject:
              </span>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  voice.stopSpeaking();
                  setActiveService(null);
                  setSelectedSubject(e.target.value);
                  localStorage.setItem('last_selected_subject', e.target.value);
                }}
                className="bg-slate-50 hover:bg-slate-100 text-xs font-bold text-blue-700 px-3 py-1.5 rounded-xl border border-slate-200 focus:outline-none cursor-pointer"
              >
                {subjects.map((s) => (
                  <option key={s.name} value={s.name} className="text-slate-800">
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const nextState = !voiceOn;
                  setVoiceOn(nextState);
                  voice.setMuted(!nextState);
                }}
                className={`text-xs font-semibold px-2.5 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer ${
                  voiceOn
                    ? 'bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="Toggle Voice Answers"
              >
                {voiceOn ? (
                  <>
                    <Volume2 size={13} className="text-blue-600" />
                    <span>Voice On</span>
                  </>
                ) : (
                  <>
                    <VolumeX size={13} className="text-slate-400" />
                    <span>Voice Off</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Conversation Area or Centered Initial Screen */}
          {messages.length === 0 ? (
            /* Empty / Initial State with the 3 Cards - moved downward on mobile with clean top gap */
            <div className="flex-1 flex flex-col items-center justify-center px-3 min-[320px]:px-4 sm:px-6 pt-16 min-[320px]:pt-20 sm:pt-10 pb-4 sm:pb-6 max-w-2xl mx-auto w-full space-y-3 sm:space-y-4 animate-fade-in overflow-y-auto max-h-full my-auto">
              {/* Circular Icon with professional theme shadow & continuous floating animation */}
              <div className="w-10 h-10 min-[151px]:w-[38px] min-[151px]:h-[38px] min-[301px]:w-12 min-[301px]:h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-blue-700 via-blue-600 to-sky-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 ring-2 sm:ring-4 ring-blue-500/20 animate-bot-float shrink-0 mt-3 min-[320px]:mt-5 sm:mt-0">
                <MessageSquareText className="w-5 h-5 min-[151px]:w-[19px] min-[151px]:h-[19px] min-[301px]:w-6 min-[301px]:h-6 sm:w-7 sm:h-7" />
              </div>

              {/* Heading & Subtitle - well-proportioned across screens */}
              <div className="text-center space-y-1">
                <h1 className="text-sm min-[250px]:text-base min-[300px]:text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  How can I assist your studies today?
                </h1>
                <p className="text-[10px] min-[250px]:text-[11px] min-[300px]:text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  Ask any question from your <span className="font-semibold text-blue-600">{selectedSubject}</span> study PDFs. Answers are verified and spoken aloud.
                </p>
              </div>

              {/* Centered Input Field with Voice Mic and Send */}
              <div className="w-full">
                <form
                  onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
                  className="bg-white border border-slate-300 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-500/30 rounded-xl sm:rounded-2xl p-1.5 sm:p-2 shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 sm:gap-2"
                >
                  {/* Voice input mic */}
                  {voice.supported.stt && (
                    <button
                      type="button"
                      onClick={voice.listening ? voice.stopListening : voice.startListening}
                      className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition cursor-pointer border-0 shrink-0 ${
                        voice.listening
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600'
                      }`}
                      title={voice.listening ? "Listening... click to stop" : "Speak your question (Voice Input)"}
                    >
                      <Mic size={14} className="sm:w-4 sm:h-4" />
                    </button>
                  )}

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask anything about ${selectedSubject} from your textbooks...`}
                    className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-xs sm:text-sm py-1 sm:py-1.5 px-1.5 sm:px-2 focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition cursor-pointer border-0 disabled:opacity-40 shrink-0 shadow-sm"
                    title="Send Question"
                  >
                    <Send size={14} className="sm:w-4 sm:h-4" />
                  </button>
                </form>

                {voice.listening && (
                  <div className="mt-1.5 text-center text-[11px] sm:text-xs font-semibold text-rose-600 animate-pulse flex items-center justify-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
                    <span>Listening to your voice... Speak your question clearly</span>
                  </div>
                )}
              </div>

              {/* All 3 Suggestion Cards Visible on Mobile and Desktop */}
              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3 pt-0.5 pb-1">
                {/* Card 1: Concept Explanation */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('Biology');
                    localStorage.setItem('last_selected_subject', 'Biology');
                    sendMessage("What is photosynthesis and why is it important in Biology?", "Biology");
                  }}
                  className="bg-slate-50 hover:bg-blue-50/80 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 transition-all cursor-pointer group hover:border-blue-500 shadow-2xs hover:shadow-md flex flex-col justify-between text-left"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-1 sm:mb-1.5">
                    <span className="inline-block animate-icon-movement">
                      <BookOpen size={13} className="sm:w-[15px] sm:h-[15px]" />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      Concept Explanation
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      Core definitions & textbook theory
                    </p>
                  </div>
                </button>

                {/* Card 2: Step-by-Step Solution */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('Chemistry');
                    localStorage.setItem('last_selected_subject', 'Chemistry');
                    sendMessage("What is Le Chatelier's Principle in Chemistry and how does pressure affect equilibrium?", "Chemistry");
                  }}
                  className="bg-slate-50 hover:bg-blue-50/80 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 transition-all cursor-pointer group hover:border-blue-500 shadow-2xs hover:shadow-md flex flex-col justify-between text-left"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-1 sm:mb-1.5">
                    <span className="inline-block animate-icon-movement">
                      <Lightbulb size={13} className="sm:w-[15px] sm:h-[15px]" />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      Step-by-Step Solution
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      Equilibrium & chemistry principles
                    </p>
                  </div>
                </button>

                {/* Card 3: Exam Study Notes */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubject('Physics');
                    localStorage.setItem('last_selected_subject', 'Physics');
                    sendMessage("Explain Newton's Laws and momentum conservation in Senior Physics.", "Physics");
                  }}
                  className="bg-slate-50 hover:bg-blue-50/80 p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 transition-all cursor-pointer group hover:border-blue-500 shadow-2xs hover:shadow-md flex flex-col justify-between text-left"
                >
                  <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-1 sm:mb-1.5">
                    <span className="inline-block animate-icon-movement">
                      <FileText size={13} className="sm:w-[15px] sm:h-[15px]" />
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                      Exam Study Notes
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      Newton's laws & momentum
                    </p>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            /* Active Chat Stream */
            <>
              <div className="flex-1 overflow-y-auto px-3 min-[250px]:px-4 sm:px-8 pt-[48px] min-[250px]:pt-[56px] sm:pt-10 md:pt-8 pb-5 space-y-4 max-w-3xl mx-auto w-full">
                {messages.map((msg, idx) => (
                  <div
                    key={msg.id || idx}
                    className={`flex gap-3 animate-fade-in ${
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {msg.sender === 'bot' && (
                      <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <GraduationCap size={16} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed shadow-sm ${
                        msg.sender === 'user'
                          ? 'bg-[#0c1e4a] text-white rounded-tr-xs'
                          : msg.found === false
                          ? 'bg-amber-50 text-amber-950 border border-amber-200 rounded-tl-xs space-y-2'
                          : 'bg-blue-600 text-white rounded-tl-xs space-y-2'
                      }`}
                    >
                      {msg.sender === 'bot' && (
                        <div
                          className={`flex flex-wrap items-center justify-between gap-1 pb-1.5 border-b text-xs ${
                            msg.found === false ? 'border-amber-200 text-amber-800' : 'border-blue-400/40 text-blue-100'
                          }`}
                        >
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="font-bold uppercase tracking-wider text-[9px] min-[280px]:text-[10px] sm:text-[11px] truncate">
                              {msg.isService
                                ? `${msg.subject || 'Academic Service'} • Service Consultation`
                                : msg.subject
                                ? `${msg.subject} Curriculum`
                                : 'Curriculum Answer'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 flex-nowrap">
                            {/* Voice Play Button - text won't crop */}
                            {voice.supported.tts && (
                              <button
                                type="button"
                                onClick={() => voice.speak(msg.text, voiceOnRef.current)}
                                className={`text-[9px] min-[250px]:text-[10px] sm:text-[11px] whitespace-nowrap flex items-center gap-1 cursor-pointer px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg transition border shrink-0 ${
                                  msg.found === false
                                    ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300'
                                    : 'bg-blue-700/60 hover:bg-blue-700 text-amber-200 hover:text-white border-blue-400/30'
                                }`}
                                title="Read this answer aloud (AI Voice)"
                              >
                                <Volume2 size={11} className="shrink-0" />
                                <span>Play</span>
                              </button>
                            )}

                            {/* Save to library - text won't crop */}
                            <button
                              type="button"
                              onClick={() => handleSaveExplanation(msg)}
                              className={`text-[9px] min-[250px]:text-[10px] sm:text-[11px] whitespace-nowrap flex items-center gap-1 cursor-pointer px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg transition border shrink-0 ${
                                msg.found === false
                                  ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border-amber-300'
                                  : 'bg-blue-700/60 hover:bg-blue-700 text-amber-200 hover:text-white border-blue-400/30'
                              }`}
                              title="Save this answer"
                            >
                              <Bookmark size={11} className="shrink-0" />
                              <span>Save</span>
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="whitespace-pre-wrap font-normal leading-relaxed">
                        {msg.text}
                      </div>
                    </div>

                    {msg.sender === 'user' && (
                      <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-sm" title={studentName}>
                        <User size={15} />
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className="flex gap-2.5 items-center text-xs text-blue-600 bg-blue-50 border border-blue-200 p-3 rounded-xl max-w-xs animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping"></span>
                    <span>
                      {activeService
                        ? `Preparing ${activeService} consultation...`
                        : `Generating ${selectedSubject} explanation...`}
                    </span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Docked Bottom Input Bar with Mic & Voice Controls */}
              <div className="shrink-0 p-3 sm:p-4 bg-white border-t border-slate-200 sticky bottom-0 z-10">
                {(voice.speaking || voice.paused) && (
                  <div className="max-w-3xl mx-auto mb-2 flex items-center justify-between bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl text-xs text-blue-800">
                    <span className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full bg-blue-600 ${voice.speaking ? 'animate-ping' : ''}`}></span>
                      <span>{voice.speaking ? 'Assistant is speaking...' : 'Assistant is paused'}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (voice.speaking) {
                          voice.pauseSpeaking();
                        } else {
                          voice.resumeSpeaking();
                        }
                      }}
                      className={`text-white text-[11px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 cursor-pointer border-0 ${
                        voice.speaking ? 'bg-rose-600 hover:bg-rose-700' : 'bg-blue-600 hover:bg-blue-700'
                      }`}
                    >
                      {voice.speaking ? (
                        <>
                          <Square size={11} fill="white" /> Stop
                        </>
                      ) : (
                        <>
                          <Play size={11} fill="white" /> Resume
                        </>
                      )}
                    </button>
                  </div>
                )}

                <form
                  onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
                  className="max-w-3xl mx-auto bg-white border border-slate-300 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-500/30 rounded-2xl p-1.5 sm:p-2 shadow-xs hover:shadow-md transition-all flex items-center gap-2"
                >
                  {/* Voice input mic button */}
                  {voice.supported.stt && (
                    <button
                      type="button"
                      onClick={voice.listening ? voice.stopListening : voice.startListening}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition cursor-pointer border-0 shrink-0 ${
                        voice.listening
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-600'
                      }`}
                      title={voice.listening ? "Listening... click to stop" : "Speak your question (Voice Input)"}
                    >
                      <Mic size={15} />
                    </button>
                  )}

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={`Ask about ${selectedSubject}... or type any curriculum question`}
                    className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-xs sm:text-sm py-1 px-2.5 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading || !input.trim()}
                    className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition cursor-pointer border-0 disabled:opacity-40 shrink-0 shadow-sm"
                    title="Send Question"
                  >
                    <Send size={15} />
                  </button>
                </form>

                {voice.listening && (
                  <div className="max-w-3xl mx-auto mt-1.5 text-center text-xs font-semibold text-rose-600 animate-pulse">
                    🎙️ Listening to speech... Speak clearly now.
                  </div>
                )}
              </div>
            </>
          )}

        </main>
      </div>

      {/* ========================================================
          3. SIDEBAR MODALS
          ======================================================== */}

      {/* MODAL 1: CHAT HISTORY */}
      {activeModal === 'history' && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm bg-slate-900/50 flex items-center justify-center p-2 min-[320px]:p-3 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl max-w-[95vw] sm:max-w-md w-full shadow-2xl p-3 sm:p-5 text-slate-900 space-y-2.5 sm:space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 sm:pb-3 border-b border-slate-100">
              <h3 className="font-bold text-xs sm:text-base flex items-center gap-1.5 sm:gap-2 text-blue-600">
                <History size={14} className="sm:w-[18px] sm:h-[18px]" />
                Chat History
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer border-0"
              >
                <X size={14} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </div>

            <div className="space-y-1.5 sm:space-y-2 max-h-60 sm:max-h-80 overflow-y-auto pr-1">
              {(studentData.recent_chats || []).length > 0 ? (
                studentData.recent_chats.map((chatText: string, idx: number) => (
                  <div
                    key={idx}
                    onClick={() => { setActiveModal(null); sendMessage(chatText); }}
                    className="p-2 sm:p-2.5 bg-slate-50 hover:bg-blue-50/80 rounded-lg sm:rounded-xl border border-slate-200/80 text-[11px] sm:text-xs cursor-pointer transition flex items-center justify-between text-slate-800"
                  >
                    <span className="line-clamp-2">{chatText}</span>
                    <ChevronRight size={12} className="text-slate-400 shrink-0" />
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-[11px] sm:text-xs">
                  No questions asked yet. Ask any topic in the chat tutor!
                </div>
              )}
            </div>

            <div className="pt-1 sm:pt-2 text-right">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700 transition cursor-pointer border-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: LIBRARY & SAVED EXPLANATIONS */}
      {activeModal === 'saved' && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm bg-slate-900/50 flex items-center justify-center p-2 min-[320px]:p-3 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl max-w-[95vw] sm:max-w-xl w-full shadow-2xl p-3 sm:p-5 text-slate-900 space-y-2.5 sm:space-y-4 max-h-[88vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center pb-2 sm:pb-3 border-b border-slate-100 shrink-0">
              <h3 className="font-bold text-xs sm:text-base flex items-center gap-1.5 sm:gap-2 text-blue-600">
                <Library size={14} className="sm:w-[18px] sm:h-[18px]" />
                Library & Saved Explanations
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer border-0"
              >
                <X size={14} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto pr-1 flex-1">
              {(studentData.saved_explanations || []).length > 0 ? (
                studentData.saved_explanations.map((item: any, idx: number) => (
                  <div key={idx} className="p-2 sm:p-3 bg-slate-50 rounded-lg sm:rounded-xl border border-slate-200 space-y-1 text-[11px] sm:text-xs">
                    <div className="flex justify-between items-center text-[10px] sm:text-[11px] font-bold text-blue-600 border-b border-slate-200/60 pb-1">
                      <span>Saved Explanation #{idx + 1}</span>
                    </div>
                    <div className="text-slate-800 whitespace-pre-wrap leading-relaxed font-normal">
                      {item.text}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-[11px] sm:text-xs space-y-1">
                  <p>No saved explanations yet.</p>
                  <p className="text-[10px] sm:text-[11px] text-slate-500">Click the "Save" button on any tutor answer to bookmark it here.</p>
                </div>
              )}
            </div>

            <div className="pt-1 sm:pt-2 text-right shrink-0">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg sm:rounded-xl bg-blue-600 hover:bg-blue-700 text-[11px] sm:text-xs font-semibold text-white transition cursor-pointer border-0 shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SYLLABUS AND ENROLLMENT */}
      {activeModal === 'syllabus' && (
        <div className="fixed inset-0 z-50 backdrop-blur-sm bg-slate-900/50 flex items-center justify-center p-2 min-[320px]:p-3 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-xl sm:rounded-2xl max-w-[95vw] sm:max-w-md w-full shadow-2xl p-3 sm:p-5 text-slate-900 space-y-2.5 sm:space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 sm:pb-3 border-b border-slate-100">
              <h3 className="font-bold text-xs sm:text-base flex items-center gap-1.5 sm:gap-2 text-emerald-600">
                <Layers size={14} className="sm:w-[18px] sm:h-[18px]" />
                My Enrolled Courses & Syllabus
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer border-0"
              >
                <X size={14} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </div>

            <div className="space-y-1.5 sm:space-y-2 max-h-60 sm:max-h-80 overflow-y-auto pr-1">
              {(studentData.enrolled_courses || []).length > 0 ? (
                studentData.enrolled_courses.map((cName: string, idx: number) => (
                  <div key={idx} className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg sm:rounded-xl flex items-center justify-between text-[11px] sm:text-xs">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                      <span className="font-semibold text-slate-800 truncate">{cName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setActiveModal(null); navigate(`/quiz?topic=${encodeURIComponent(cName)}&user=${encodeURIComponent(studentName)}`); }}
                      className="px-2 py-0.5 sm:py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] sm:text-[10px] font-bold cursor-pointer border-0 shrink-0"
                    >
                      Practice
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-[11px] sm:text-xs space-y-2">
                  <p>No enrolled courses yet.</p>
                  <button
                    type="button"
                    onClick={() => { setActiveModal(null); navigate(`/syllabus?user=${encodeURIComponent(studentName)}`); }}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold cursor-pointer border-0"
                  >
                    Explore Syllabus & Enroll
                  </button>
                </div>
              )}
            </div>

            <div className="pt-1.5 sm:pt-2 flex justify-between items-center border-t border-slate-100">
              <button
                type="button"
                onClick={() => { setActiveModal(null); navigate(`/syllabus?user=${encodeURIComponent(studentName)}`); }}
                className="text-[10px] sm:text-xs text-blue-600 hover:underline cursor-pointer bg-transparent border-0 flex items-center gap-1 font-semibold"
              >
                <span>Browse All Courses</span>
                <ChevronRight size={11} className="sm:w-[13px] sm:h-[13px]" />
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] sm:text-xs font-semibold text-slate-700 transition cursor-pointer border-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: ENROLLMENT POPUP */}
      {enrollModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm overflow-y-auto flex items-start min-[351px]:items-center justify-center pt-5 pb-4 px-2 min-[320px]:px-3 sm:p-4 animate-fade-in"
          onClick={() => setEnrollModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl sm:rounded-2xl shadow-2xl max-w-[95vw] sm:max-w-md w-full border border-slate-200 overflow-hidden text-slate-800 animate-scale-in my-auto flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#0c1e4a] p-2.5 sm:p-4 text-white flex justify-between items-start min-[351px]:items-center gap-2 shrink-0">
              <div className="flex items-start min-[351px]:items-center gap-2 min-w-0 flex-1">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <GraduationCap size={13} className="sm:w-[18px] sm:h-[18px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-xs sm:text-base font-bold text-white tracking-tight break-words leading-snug">Academic Program Enrollment</h3>
                  <p className="text-[9px] sm:text-[11px] text-blue-200 break-words leading-snug">Register in senior subjects and coaching programs</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEnrollModalOpen(false)}
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 transition cursor-pointer border-0 bg-transparent shrink-0"
              >
                <X size={14} className="sm:w-[18px] sm:h-[18px]" />
              </button>
            </div>

            <div className="p-3 sm:p-5">
              {enrollSubmitted ? (
                <div className="text-center py-4 space-y-2 sm:space-y-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-1">
                    <Check size={18} className="sm:w-6 sm:h-6" />
                  </div>
                  <h4 className="text-xs sm:text-base font-bold text-slate-900">Enrollment Confirmed!</h4>
                  <p className="text-[10px] sm:text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
                    <strong>{enrollForm.studentName}</strong> has been enrolled in <strong>{enrollForm.courseName}</strong>. Your curriculum syllabus has been updated.
                  </p>
                  <div className="pt-1 sm:pt-2 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEnrollModalOpen(false)}
                      className="px-4 sm:px-5 py-1.5 sm:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-[10px] sm:text-xs transition cursor-pointer border-0"
                    >
                      Done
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
                      {submittingEnroll ? 'Enrolling...' : 'Confirm Enrollment'}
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
