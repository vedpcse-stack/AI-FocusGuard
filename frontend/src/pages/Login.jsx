import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Mail, Lock, Activity, ArrowRight, Eye, EyeOff, Sparkles, AlertCircle } from 'lucide-react';
import { FiGithub } from 'react-icons/fi';
import axios from 'axios';

const Login = () => {
  const { login } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [viewMode, setViewMode] = useState('login'); // 'login' or 'forgot'
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [debugResetLink, setDebugResetLink] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      const storedUser = JSON.parse(localStorage.getItem('user'));
      if (storedUser.role === 'parent') navigate('/parent');
      else if (storedUser.role === 'mentor') navigate('/mentor');
      else navigate('/dashboard');
    } else {
      setErrorMsg(res.message);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setForgotSuccess('');
    setErrorMsg('');
    setForgotLoading(true);

    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(`${apiBase}/auth/forgot-password`, { email: forgotEmail });
      setForgotSuccess(response.data.message);
      if (response.data.debugLink) {
        setDebugResetLink(response.data.debugLink);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to send password reset request.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex transition-colors duration-500 ${
      theme === 'dark' ? 'bg-[#121212] text-slate-100' : 'bg-[#FCFBF9] text-slate-900'
    }`}>
      
      {/* Left Column: SaaS Promo illustration Section (Desktop Only) */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-tr from-brand-primary/10 via-brand-secondary/5 to-transparent flex-col justify-between p-16 relative overflow-hidden border-r border-brand-border">
        {/* Glow blur spotlights */}
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full glow-blur opacity-25 blur-3xl pointer-events-none" />
        
        {/* Top Header branding */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="p-2 bg-brand-primary/10 rounded-xl border border-brand-primary/20">
            <Activity className="text-brand-primary text-2xl pulse-glow-orange" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-gradient-orange">FocusGuard AI</span>
        </div>

        {/* Center promotional copy & interactive HUD simulation */}
        <div className="space-y-8 relative z-10 max-w-lg">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-[10px] font-bold text-brand-primary tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen Telemetry
            </div>
            <h2 className="text-4xl font-black tracking-tight leading-tight">
              Optimize Concentration. Prevent Fatigue.
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Log in to access real-time webcam telemetry, custom machine learning analysis, and linked supervisor progress maps.
            </p>
          </div>

          {/* Interactive HUD Card mockup */}
          <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.05] shadow-2xl space-y-4 backdrop-blur-xl animate-float">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-brand-primary">FOCUS RATE MONITOR</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Concentration Index</span>
                <span className="font-bold text-white">94.2%</span>
              </div>
              <div className="h-2 bg-white/[0.04] rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full" style={{ width: '94.2%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-xs text-slate-400 relative z-10">
          FocusGuard platform security certified. Local microservice processing.
        </div>
      </div>

      {/* Right Column: Glassmorphic Sign In Card Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-12 relative">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full glow-blur opacity-10 blur-3xl pointer-events-none" />
        
        <div className="w-full max-w-md space-y-8 relative z-10">
          <div className="text-center space-y-2">
            <div className="lg:hidden flex justify-center mb-4">
              <div className="p-2.5 bg-brand-primary/10 rounded-2xl border border-brand-primary/15 inline-block">
                <Activity className="text-brand-primary text-3xl pulse-glow-orange" />
              </div>
            </div>
            <h1 className="text-3xl font-black tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent lg:text-white">
              Welcome Back
            </h1>
            <p className="text-slate-400 text-xs md:text-sm">
              Focus monitoring for high performance.
            </p>
          </div>

          <div className={`p-8 rounded-[28px] border shadow-2xl backdrop-blur-xl transition-all duration-300 ${
            theme === 'dark' ? 'bg-[#1E1E1E]/75 border-white/[0.05]' : 'bg-white border-slate-200/90'
          }`}>
            {viewMode === 'login' ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3 bg-red-500/15 border border-red-500/25 text-red-500 text-xs rounded-xl font-bold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                    </div>
                  )}

                  {/* Email Input */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                      <input
                        type="email"
                        required
                        placeholder="name@college.edu"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                          theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode('forgot');
                          setErrorMsg('');
                          setForgotSuccess('');
                          setDebugResetLink('');
                        }}
                        className="text-[11px] font-bold text-brand-primary hover:underline cursor-pointer"
                      >
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="••••••••"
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
                  </div>

                  {/* Remember Me and terms */}
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded text-brand-primary border-slate-200 focus:ring-brand-primary accent-brand-primary"
                      />
                      <span>Remember me</span>
                    </label>
                  </div>

                  {/* Submit button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gradient w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer mt-2"
                  >
                    {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
            ) : (
              <form onSubmit={handleForgotPassword} className="space-y-5 animate-fade-in">
                {errorMsg && (
                  <div className="p-3 bg-red-500/15 border border-red-500/25 text-red-500 text-xs rounded-xl font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                  </div>
                )}
                {forgotSuccess && (
                  <div className="p-4 bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 text-xs rounded-xl font-medium space-y-2">
                    <div className="font-bold">{forgotSuccess}</div>
                    {debugResetLink && (
                      <div className="mt-2 p-2 bg-[#121212] border border-emerald-500/30 rounded-lg space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">Developer Reset Link (Click below to test):</span>
                        <a 
                          href={debugResetLink}
                          className="text-brand-primary hover:underline break-all font-bold block"
                        >
                          {debugResetLink}
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="text-sm font-extrabold text-white">Reset Password</h3>
                  <p className="text-xs text-slate-400">Enter your email and we'll generate a secure password reset link.</p>
                </div>

                {/* Email Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                    <input
                      type="email"
                      required
                      placeholder="name@college.edu"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                        theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                      }`}
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="btn-gradient w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer mt-2"
                >
                  {forgotLoading ? 'Processing...' : 'Request Reset Link'} <ArrowRight className="w-4 h-4" />
                </button>

                <div className="text-center mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('login');
                      setErrorMsg('');
                      setForgotSuccess('');
                      setDebugResetLink('');
                    }}
                    className="text-xs font-bold text-brand-primary hover:underline cursor-pointer"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            )}
            </div>

            <p className="mt-8 text-center text-xs text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-bold text-brand-primary hover:underline ml-1">
                Register Here
              </Link>
            </p>
          </div>
        </div>
      </div>
  );
};

export default Login;
