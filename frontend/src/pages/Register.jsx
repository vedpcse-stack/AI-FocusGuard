import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, Activity, ArrowRight, Eye, EyeOff, User, Sparkles, AlertCircle } from 'lucide-react';
import { FiGithub } from 'react-icons/fi';

const Register = () => {
  const { register } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Simple password strength calculator
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: '', score: 0, color: 'bg-slate-700' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score === 1) return { label: 'Weak', score: 25, color: 'bg-red-500' };
    if (score === 2) return { label: 'Fair', score: 50, color: 'bg-amber-500' };
    if (score === 3) return { label: 'Good', score: 75, color: 'bg-brand-primary' };
    return { label: 'Strong', score: 100, color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await register(name, email, password, role);
    setLoading(false);

    if (res.success) {
      if (role === 'parent') navigate('/parent');
      else if (role === 'mentor') navigate('/mentor');
      else navigate('/dashboard');
    } else {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${
      theme === 'dark' ? 'bg-[#121212] text-slate-100' : 'bg-[#FCFBF9] text-slate-900'
    }`}>
      
      {/* Left Column: SaaS Promo illustration Section (Desktop Only) */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-tr from-brand-primary/10 via-brand-secondary/5 to-transparent flex-col justify-between p-16 relative overflow-hidden border-r border-brand-border">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full glow-blur opacity-25 blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
            <Activity className="text-brand-primary text-2xl pulse-glow-orange animate-pulse" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-gradient-orange">FocusGuard AI</span>
        </div>

        <div className="space-y-8 relative z-10 max-w-lg">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-[10px] font-bold text-brand-primary tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Platform Onboarding
            </div>
            <h2 className="text-4xl font-black tracking-tight leading-tight">
              A Unified Academic Diagnostic Environment.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Create your account to unlock comprehensive study analytics, leaderboard gamification, and real-time alert notifications.
            </p>
          </div>

          {/* Quick Info Checklist mockup */}
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] shadow-2xl space-y-4 backdrop-blur-xl animate-float">
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span className="w-2 h-2 bg-brand-primary rounded-full shrink-0 animate-ping" />
              <span>Configure webcam calibration and parameters</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <span className="w-2 h-2 bg-brand-primary rounded-full shrink-0" />
              <span>Link with parents and advisors for telemetry sharing</span>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 relative z-10">
          FocusGuard platform security certified. Local microservice processing.
        </div>
      </div>

      {/* Right Column: Register Card Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative overflow-y-auto">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full glow-blur opacity-10 blur-3xl pointer-events-none" />
        
        <div className="w-full max-w-md space-y-8 relative z-10">
          <div className="text-center space-y-2">
            <div className="lg:hidden flex justify-center mb-4">
              <div className="p-2.5 bg-brand-primary/10 rounded-2xl border border-brand-primary/15 inline-block">
                <Activity className="text-brand-primary text-3xl pulse-glow-orange" />
              </div>
            </div>
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent lg:text-white">
              Create Account
            </h1>
            <p className="text-slate-400 text-xs md:text-sm">
              Join FocusGuard AI Monitoring Platform.
            </p>
          </div>

          <div className={`p-8 rounded-[28px] border shadow-2xl backdrop-blur-xl ${
            theme === 'dark' ? 'bg-[#1E1E1E]/75 border-white/[0.05]' : 'bg-white border-slate-200/90'
          }`}>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-500/15 border border-red-500/25 text-red-500 text-xs rounded-xl font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  I am a...
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['student', 'parent', 'mentor'].map((r) => {
                    const isSelected = role === r;
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-2.5 px-3 rounded-xl border text-[11px] font-extrabold capitalize transition-all cursor-pointer ${
                          isSelected
                            ? 'border-brand-primary bg-brand-primary/15 text-brand-primary shadow-glow-orange'
                            : theme === 'dark'
                            ? 'border-white/5 bg-white/[0.02] text-slate-400 hover:text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                  <input
                    type="text"
                    required
                    placeholder="Your Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                      theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                  <input
                    type="email"
                    required
                    placeholder="email@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                      theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-11 pr-11 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                      theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Strength Meter Bar */}
                {password && (
                  <div className="space-y-1 mt-1.5">
                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className={`h-full ${strength.color} transition-all`} style={{ width: `${strength.score}%` }} />
                    </div>
                    <div className="flex justify-between text-[9px] font-extrabold uppercase text-slate-400">
                      <span>Password Strength</span>
                      <span className={strength.score >= 75 ? 'text-emerald-400' : 'text-amber-400'}>{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {loading ? 'Registering...' : 'Get Started'} <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="mt-8 text-center text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-brand-primary hover:underline ml-1">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Register;
