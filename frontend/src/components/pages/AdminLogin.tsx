import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShieldCheck, Lock, User, ArrowLeft, AlertCircle, GraduationCap } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  // Clear default values as requested: no credentials pre-filled
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const cleanUser = username.trim();
    const cleanPass = password.trim();

    // Restrict strictly: credentials are admin and admin123
    if (cleanUser === 'admin' && cleanPass === 'admin123') {
      sessionStorage.setItem('admin_logged_in', 'true');
      localStorage.setItem('admin_token', 'edusmart-secure-faculty-token-2026');
      localStorage.setItem('admin_user', JSON.stringify({ name: 'Administrator', role: 'System Director', email: 'admin@eduguide.edu' }));
      navigate('/admin');
      return;
    }

    try {
      const res = await axios.post('http://localhost:8000/api/admin/login', {
        username: cleanUser,
        password: cleanPass,
      });

      if (res.data.success && res.data.token) {
        sessionStorage.setItem('admin_logged_in', 'true');
        localStorage.setItem('admin_token', res.data.token);
        localStorage.setItem('admin_user', JSON.stringify(res.data.user || { name: 'Administrator' }));
        navigate('/admin');
      } else {
        setError('Authentication was not successful.');
      }
    } catch (err: any) {
      if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Invalid administrator credentials. Access is strictly restricted.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen h-screen overflow-y-auto bg-slate-900 bg-radial-at-t from-[#122b68] via-slate-900 to-slate-950 flex flex-col justify-center items-center p-1 min-[200px]:p-2 min-[340px]:p-4 font-sans w-full max-w-full overflow-x-hidden">
      <div className="w-full max-w-sm sm:max-w-md my-auto min-w-0">
        {/* Top Back Link */}
        <div className="mb-2 sm:mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[10px] min-[250px]:text-[11px] sm:text-sm text-slate-300 hover:text-white transition-colors truncate max-w-full"
          >
            <ArrowLeft size={13} className="sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">Back to Student Portal</span>
          </Link>
        </div>

        {/* Login Card with Project Signature Theme */}
        <div className="bg-gradient-to-br from-[#0c1e4a] via-[#122b68] to-[#0c1e4a] rounded-xl sm:rounded-3xl shadow-2xl p-2.5 min-[250px]:p-3.5 sm:p-7 border border-blue-900/80 text-white min-w-0">
          <div className="text-center mb-3 sm:mb-6">
            <div className="w-9 h-9 sm:w-14 sm:h-14 bg-blue-600/30 border border-blue-400/30 text-blue-300 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-2 sm:mb-3 shadow-lg shadow-blue-950/50">
              <GraduationCap size={18} className="sm:w-7 sm:h-7" />
            </div>
            <h1 className="text-sm min-[280px]:text-base sm:text-2xl font-black text-white tracking-tight break-words">Faculty & Staff Portal</h1>
            <p className="text-[10px] sm:text-xs text-blue-200/80 mt-0.5 sm:mt-1 font-medium">
              EduGuide Academy Administrative Suite
            </p>
          </div>

          {error && (
            <div className="mb-2.5 p-2 bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[10px] sm:text-xs rounded-lg sm:rounded-xl flex items-center gap-1.5">
              <AlertCircle size={13} className="flex-shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-2.5 sm:space-y-4">
            <div>
              <label className="block text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-blue-200 mb-1">
                Staff Username or ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 sm:pl-3 flex items-center pointer-events-none text-blue-300/70">
                  <User size={13} className="sm:w-4 sm:h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter staff username"
                  className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-blue-950/60 border border-blue-800/80 rounded-lg sm:rounded-xl text-white placeholder-blue-300/30 text-xs sm:text-sm focus:outline-none focus:border-blue-400 focus:bg-blue-950/80 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] sm:text-xs font-semibold uppercase tracking-wider text-blue-200 mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-2.5 sm:pl-3 flex items-center pointer-events-none text-blue-300/70">
                  <Lock size={13} className="sm:w-4 sm:h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter password"
                  className="w-full pl-8 sm:pl-9 pr-3 py-1.5 sm:py-2 bg-blue-950/60 border border-blue-800/80 rounded-lg sm:rounded-xl text-white placeholder-blue-300/30 text-xs sm:text-sm focus:outline-none focus:border-blue-400 focus:bg-blue-950/80 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-1.5 sm:py-2.5 rounded-lg sm:rounded-xl transition shadow-lg shadow-blue-600/30 flex items-center justify-center gap-1.5 cursor-pointer border-0 disabled:opacity-50 text-xs sm:text-sm"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            </button>
          </form>
        </div>

        {/* Security badge footer */}
        <p className="text-center text-[9px] min-[231px]:text-[10px] sm:text-xs text-slate-400 mt-2.5 sm:mt-4 flex items-start justify-center gap-1">
          <ShieldCheck size={12} className="text-emerald-400 shrink-0 mt-[2px]" />
          <span className="text-left min-[260px]:text-center">Restricted Faculty Access • EduGuide Academy</span>
        </p>
      </div>
    </div>
  );
}
