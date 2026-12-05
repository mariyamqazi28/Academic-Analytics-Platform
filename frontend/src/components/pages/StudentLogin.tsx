import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
  GraduationCap,
  Lock,
  User,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react';

interface StudentLoginProps {
  onLoginSuccess?: (username: string) => void;
}

// Client-side SHA-256 helper for password encryption
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export default function StudentLogin({ onLoginSuccess }: StudentLoginProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Default is Sign In as before
  const [isRegister, setIsRegister] = useState(false);

  // Form states
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showSplash] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode');
    if (mode === 'signup') {
      setIsRegister(true);
    } else {
      setIsRegister(false);
    }
  }, [location.search]);

  // Reset errors and clear messages when switching modes
  const handleSwitchMode = (toRegister: boolean) => {
    setIsRegister(toRegister);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    const cleanUser = username.trim();
    const cleanPass = password.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanUser || !cleanPass) {
      setError('Please provide valid credentials.');
      setLoading(false);
      return;
    }

    try {
      // 1. SIGN UP SUBMISSION FLOW
      if (isRegister) {
        if (!cleanEmail) {
          setError('Please provide a valid email address.');
          setLoading(false);
          return;
        }

        // Check if username or email is already taken
        const registeredUsersStr = localStorage.getItem('registered_students');
        let registeredList: any[] = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];

        // Also check localStorage student keys
        const userExists = registeredList.some(
          u => u.username?.toLowerCase() === cleanUser.toLowerCase() || u.email?.toLowerCase() === cleanEmail
        ) || localStorage.getItem(`student_${cleanUser.toLowerCase()}`) !== null;

        if (userExists) {
          setError('Invalid username or email — it is already taken.');
          setLoading(false);
          return;
        }

        const encryptedHash = await sha256(cleanPass);
        const maskedEncrypted = `$sha256$${encryptedHash.slice(0, 8)}...${encryptedHash.slice(-8)}`;

        const newStudent = {
          id: `STU-${Date.now().toString().slice(-4)}`,
          username: cleanUser,
          email: cleanEmail,
          password: cleanPass,
          encrypted_password: maskedEncrypted,
          enrolled_courses: [],
          quizzes_completed: 0,
          average_score: 0,
          progress_pct: 0,
          points: 0,
          saved_explanations: [],
          recent_chats: []
        };

        // Try backend registration
        try {
          await axios.post('http://localhost:8000/api/students/register', {
            username: cleanUser,
            email: cleanEmail,
            password: cleanPass
          }, { timeout: 2500 });
        } catch (err) {
          console.warn('Backend student register offline sync:', err);
        }

        // Save new user in database record
        registeredList.push(newStudent);
        localStorage.setItem('registered_students', JSON.stringify(registeredList));
        localStorage.setItem(`student_${cleanUser.toLowerCase()}`, JSON.stringify(newStudent));

        setLoading(false);
        setPassword('');
        // Upon signup submit, smoothly switch to sign in form
        setIsRegister(false);
        setSuccessMsg('Account created successfully! Please enter your password to sign in.');
        return;
      }

      // 2. SIGN IN SUBMISSION FLOW
      const registeredUsersStr = localStorage.getItem('registered_students');
      let registeredList: any[] = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];

      const foundUser = registeredList.find(
        u => u.username?.toLowerCase() === cleanUser.toLowerCase() || u.email?.toLowerCase() === cleanUser.toLowerCase()
      );

      // Check existing single store
      const existingKey = `student_${cleanUser.toLowerCase()}`;
      const savedStr = localStorage.getItem(existingKey);
      let studentRecord: any = savedStr ? JSON.parse(savedStr) : foundUser;

      // If user does not exist in registered list, block login — no auto-create
      if (!studentRecord) {
        setError('No account found. Please sign up first to create an account.');
        setLoading(false);
        return;
      }

      // Verify credentials if password stored
      if (studentRecord.password && studentRecord.password !== cleanPass) {
        setError('Invalid username or password. Please try again.');
        setLoading(false);
        return;
      }

      // Try backend student login
      try {
        await axios.post('http://localhost:8000/api/students/login', {
          username: cleanUser,
          password: cleanPass
        }, { timeout: 2500 });
      } catch (err) {
        console.warn('Backend student login offline sync:', err);
      }

      // Persist logged-in student info reliably across page refreshes
      sessionStorage.setItem('student_logged_in', 'true');
      localStorage.setItem('current_student', JSON.stringify(studentRecord));
      localStorage.setItem('student_username', cleanUser);
      localStorage.setItem(existingKey, JSON.stringify(studentRecord));

      if (onLoginSuccess) {
        onLoginSuccess(cleanUser);
      }
      navigate(`/?user=${encodeURIComponent(cleanUser)}`);
      return;

    } catch (err: any) {
      setError('An error occurred during authentication. Please retry.');
      setLoading(false);
    }
  };

  // ─── Main Login Page: Same two-column layout (left image, right form) across desktop and mobile screens ────
  return (
    <div className="min-h-screen w-full flex items-start min-[200px]:items-center justify-center p-0.5 min-[151px]:p-1 min-[200px]:p-2 sm:p-4 md:p-6 bg-[#081330] overflow-y-auto select-none font-sans">
      
      {/* Subtle Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/25 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-sky-500/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-blue-900/15 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:28px_28px]" />
      </div>

      {/* Main Card Container: Slightly minimized width and height, fully responsive down to 55px */}
      <div className="relative w-full max-w-[720px] bg-white rounded-lg min-[151px]:rounded-xl min-[200px]:rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-20 my-auto flex flex-col md:flex-row min-w-0">
        
        {/* =========================================================================
            LEFT COLUMN / TOP BANNER: IMAGE BANNER
            ========================================================================= */}
        <div className="w-full md:w-[40%] relative flex flex-col justify-between p-1.5 min-[151px]:p-2 min-[200px]:p-2.5 min-[250px]:p-4 sm:p-5 text-white overflow-hidden bg-[#0c1e4a] shrink-0 min-h-[76px] min-[151px]:min-h-[100px] min-[200px]:min-h-[120px] md:min-h-[460px]">
          <img
            src={
              isRegister
                ? "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80"
            }
            alt="Student Learning"
            className="absolute inset-0 w-full h-full object-cover select-none transition-all duration-700"
            style={{ objectPosition: isRegister ? 'center top' : 'center 20%' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c1e4a] via-[#0c1e4a]/65 to-[#0c1e4a]/35 pointer-events-none" />

          {/* Top Branding */}
          <div className="relative z-10 flex items-center gap-1 min-[151px]:gap-1.5 sm:gap-2">
            <div className="w-4 h-4 min-[151px]:w-5 min-[151px]:h-5 min-[200px]:w-6 min-[200px]:h-6 sm:w-8 sm:h-8 rounded-md sm:rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md border border-white/20 shrink-0">
              <GraduationCap className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 min-[200px]:w-[15px] min-[200px]:h-[15px]" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[9px] min-[151px]:text-[10px] min-[200px]:text-xs sm:text-sm font-bold text-white tracking-tight leading-tight truncate">
                EduGuide<span className="text-amber-400">.</span>
              </span>
              <span className="text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[8px] sm:text-[9px] text-sky-200 truncate">
                Senior Secondary Platform
              </span>
            </div>
          </div>

          {/* Middle Tagline */}
          <div className="relative z-10 space-y-0.5 min-[151px]:space-y-1 py-1 min-[151px]:py-1.5 sm:py-2">
            <span className="inline-flex items-center gap-0.5 min-[151px]:gap-1 px-1.5 min-[151px]:px-2 py-0.5 rounded-full bg-sky-500/30 text-sky-200 text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[8px] min-[250px]:text-[9px] font-semibold border border-sky-400/30 backdrop-blur-md max-w-full">
              <GraduationCap className="w-2 h-2 min-[151px]:w-2.5 min-[151px]:h-2.5 text-amber-300 shrink-0" />
              <span className="truncate">{isRegister ? 'Start Success' : 'Resume Learning'}</span>
            </span>
            <h2 className="text-[9.5px] min-[151px]:text-[11px] min-[200px]:text-xs min-[250px]:text-sm sm:text-base md:text-lg font-bold leading-tight sm:leading-snug drop-shadow-sm text-white">
              {isRegister ? 'Master Your Board Exams' : 'Senior Secondary Portal'}
            </h2>
            <p className="hidden md:block text-[11px] text-sky-100/90 leading-relaxed font-normal">
              {isRegister
                ? 'Curriculum guidance and dynamic mock drills built for high scores.'
                : 'Track course completion and access immediate syllabus explanations.'}
            </p>
          </div>

          {/* Bottom Quote Card */}
          <div className="relative z-10 hidden sm:block bg-white/10 backdrop-blur-md rounded-xl p-2 sm:p-2.5 border border-white/20">
            <p className="text-[10px] sm:text-[11px] text-white/95 italic leading-relaxed">
              {isRegister
                ? '"The future belongs to those who prepare for it today."'
                : '"Consistency transforms average into excellence."'}
            </p>
          </div>
        </div>

        {/* =========================================================================
            RIGHT COLUMN: FORM (Sign In / Sign Up Form)
            ========================================================================= */}
        <div className="w-full md:w-[60%] flex-1 flex flex-col justify-between p-1.5 min-[151px]:p-2 min-[200px]:p-3 min-[340px]:p-4 sm:p-5 md:p-6 bg-white overflow-y-auto min-w-0">
          <div>
            {/* Title & Pill Switcher: SIGN UP & SIGN IN */}
            <div className="flex flex-wrap items-center justify-between gap-1 pb-1.5 min-[200px]:pb-2 border-b border-slate-100">
              <div className="min-w-0">
                <h1 className="text-[9.5px] min-[151px]:text-[10.5px] min-[200px]:text-xs min-[250px]:text-sm sm:text-lg md:text-xl font-extrabold text-slate-900 tracking-tight truncate">
                  {isRegister ? 'Create Account' : 'Sign In'}
                </h1>
                <p className="text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] min-[250px]:text-[10px] sm:text-xs text-slate-500 mt-0.5 truncate">
                  {isRegister ? 'Start academic journey' : 'Access student portal'}
                </p>
              </div>

              {/* Mode Switcher Pill */}
              <div className="flex bg-slate-100 p-0.5 rounded-md min-[200px]:rounded-lg sm:rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => handleSwitchMode(false)}
                  className={`px-1 min-[151px]:px-1.5 min-[200px]:px-2 sm:px-2.5 py-0.5 sm:py-1 text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] sm:text-xs font-bold rounded min-[200px]:rounded-md sm:rounded-lg cursor-pointer border-0 transition whitespace-nowrap leading-tight ${
                    !isRegister
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-blue-600 bg-transparent'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => handleSwitchMode(true)}
                  className={`px-1 min-[151px]:px-1.5 min-[200px]:px-2 sm:px-2.5 py-0.5 sm:py-1 text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] sm:text-xs font-bold rounded min-[200px]:rounded-md sm:rounded-lg cursor-pointer border-0 transition whitespace-nowrap leading-tight ${
                    isRegister
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-blue-600 bg-transparent'
                  }`}
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Feedback Banners */}
            {error && (
              <div className="mt-1.5 min-[200px]:mt-2 p-1 min-[151px]:p-1.5 sm:p-2 bg-rose-50 border border-rose-200 text-rose-700 text-[7.5px] min-[151px]:text-[9px] min-[200px]:text-[10px] sm:text-xs rounded-md min-[200px]:rounded-lg sm:rounded-xl flex items-center gap-1 min-[200px]:gap-1.5 animate-fade-in break-words">
                <AlertCircle className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] shrink-0 text-rose-500" />
                <span>{error}</span>
              </div>
            )}
            {successMsg && (
              <div className="mt-1.5 min-[200px]:mt-2 p-1 min-[151px]:p-1.5 sm:p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[7.5px] min-[151px]:text-[9px] min-[200px]:text-[10px] sm:text-xs rounded-md min-[200px]:rounded-lg sm:rounded-xl flex items-center gap-1 min-[200px]:gap-1.5 animate-fade-in break-words">
                <CheckCircle2 className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] shrink-0 text-emerald-500" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Form Fields */}
            <form onSubmit={handleSubmit} autoComplete="off" noValidate className="mt-1.5 min-[200px]:mt-2 sm:mt-3.5 space-y-1.5 min-[151px]:space-y-2 sm:space-y-3">
              {/* Username */}
              <div className="space-y-0.5 sm:space-y-1">
                <label className="block text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] sm:text-[10px] font-bold uppercase tracking-normal min-[200px]:tracking-wider text-slate-600 leading-tight">
                  Student Username
                </label>
                <div className="relative border border-slate-300 focus-within:border-blue-600 rounded-md min-[200px]:rounded-lg sm:rounded-xl bg-slate-50/60 transition px-1.5 min-[151px]:px-2 min-[200px]:px-2.5 sm:px-3 py-0.5 min-[151px]:py-1 min-[200px]:py-1.5 sm:py-2 flex items-center min-w-0">
                  <User className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] text-slate-400 shrink-0 mr-1 min-[200px]:mr-1.5" />
                  <input
                    type="text"
                    name="student_user_credential"
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder={isRegister ? "e.g. Sarah, Alex" : "Registered username"}
                    className="w-full min-w-0 bg-transparent border-0 text-[8px] min-[151px]:text-[9px] min-[200px]:text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 p-0"
                  />
                </div>
              </div>

              {/* Email: Only on Sign Up */}
              {isRegister && (
                <div className="space-y-0.5 sm:space-y-1">
                  <label className="block text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] sm:text-[10px] font-bold uppercase tracking-normal min-[200px]:tracking-wider text-slate-600 leading-tight">
                    Email Address
                  </label>
                  <div className="relative border border-slate-300 focus-within:border-blue-600 rounded-md min-[200px]:rounded-lg sm:rounded-xl bg-slate-50/60 transition px-1.5 min-[151px]:px-2 min-[200px]:px-2.5 sm:px-3 py-0.5 min-[151px]:py-1 min-[200px]:py-1.5 sm:py-2 flex items-center min-w-0">
                    <Mail className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] text-slate-400 shrink-0 mr-1 min-[200px]:mr-1.5" />
                    <input
                      type="email"
                      name="student_contact_email"
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="student@eduguide.edu"
                      className="w-full min-w-0 bg-transparent border-0 text-[8px] min-[151px]:text-[9px] min-[200px]:text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 p-0"
                    />
                  </div>
                </div>
              )}

              {/* Password */}
              <div className="space-y-0.5 sm:space-y-1">
                <label className="block text-[6.5px] min-[151px]:text-[7.5px] min-[200px]:text-[9px] sm:text-[10px] font-bold uppercase tracking-normal min-[200px]:tracking-wider text-slate-600 leading-tight">
                  Password
                </label>
                <div className="relative border border-slate-300 focus-within:border-blue-600 rounded-md min-[200px]:rounded-lg sm:rounded-xl bg-slate-50/60 transition px-1.5 min-[151px]:px-2 min-[200px]:px-2.5 sm:px-3 py-0.5 min-[151px]:py-1 min-[200px]:py-1.5 sm:py-2 flex items-center min-w-0">
                  <Lock className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] text-slate-400 shrink-0 mr-1 min-[200px]:mr-1.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="student_security_key"
                    id="student_security_key"
                    autoComplete="new-password"
                    data-lpignore="true"
                    data-form-type="other"
                    data-1p-ignore="true"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full min-w-0 bg-transparent border-0 text-[8px] min-[151px]:text-[9px] min-[200px]:text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 p-0 pr-1 min-[200px]:pr-4"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-slate-400 hover:text-slate-600 transition cursor-pointer bg-transparent border-0 shrink-0 p-0"
                  >
                    {showPassword ? <EyeOff className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px]" /> : <Eye className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px]" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-1.5 min-[200px]:mt-2.5 sm:mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 min-[151px]:py-1.5 min-[200px]:py-2 sm:py-2.5 rounded-md min-[200px]:rounded-lg sm:rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-1 min-[200px]:gap-1.5 cursor-pointer border-0 disabled:opacity-50 text-[8px] min-[151px]:text-[9.5px] min-[200px]:text-xs sm:text-sm leading-tight"
              >
                <span>
                  {loading
                    ? (isRegister ? 'Creating...' : 'Signing In...')
                    : (isRegister ? 'Sign Up' : 'Sign In')}
                </span>
                <ArrowRight className="w-2.5 h-2.5 min-[151px]:w-3 min-[151px]:h-3 sm:w-[13px] sm:h-[13px] shrink-0" />
              </button>
            </form>
          </div>

          {/* Bottom Switch Link */}
          <div className="pt-1.5 min-[200px]:pt-2 border-t border-slate-100 flex items-center justify-center text-[7px] min-[151px]:text-[8px] min-[200px]:text-[10px] sm:text-xs text-slate-500 mt-1.5 min-[200px]:mt-2 sm:mt-3 text-center">
            {isRegister ? (
              <span>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode(false)}
                  className="text-blue-600 hover:underline font-bold cursor-pointer bg-transparent border-0 ml-0.5"
                >
                  Sign In
                </button>
              </span>
            ) : (
              <span>
                Need an account?{' '}
                <button
                  type="button"
                  onClick={() => handleSwitchMode(true)}
                  className="text-blue-600 hover:underline font-bold cursor-pointer bg-transparent border-0 ml-0.5"
                >
                  Sign Up
                </button>
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
