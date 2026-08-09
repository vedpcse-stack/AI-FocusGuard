import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { Lock, Activity, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const ResetPassword = () => {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!token) {
      setErrorMsg('No password reset token was provided in the URL.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const response = await axios.post(`${apiBase}/auth/reset-password`, { token, password });
      setSuccessMsg(response.data.message || 'Password has been reset successfully!');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      setErrorMsg(error.response?.data?.message || 'Failed to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex items-center justify-center p-6 transition-colors duration-500 ${
      theme === 'dark' ? 'bg-[#121212] text-slate-100' : 'bg-[#FCFBF9] text-slate-900'
    }`}>
      {/* Background spotlights */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full glow-blur opacity-10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="p-2.5 bg-brand-primary/10 rounded-2xl border border-brand-primary/15 inline-block">
              <Activity className="text-brand-primary text-3xl pulse-glow-orange" />
            </div>
          </div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent lg:text-white">
            Choose New Password
          </h1>
          <p className="text-slate-400 text-xs md:text-sm">
            Reset your FocusGuard AI account security
          </p>
        </div>

        <div className={`p-8 rounded-[28px] border shadow-2xl backdrop-blur-xl ${
          theme === 'dark' ? 'bg-[#1E1E1E]/75 border-white/[0.05]' : 'bg-white border-slate-200/90'
        }`}>
          {successMsg ? (
            <div className="text-center space-y-4 py-4 animate-fade-in">
              <div className="flex justify-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-500 animate-bounce" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-white">Success!</h3>
                <p className="text-xs text-slate-400">{successMsg}</p>
              </div>
              <p className="text-[10px] text-slate-500">Redirecting you to Login page...</p>
              <div className="pt-2">
                <Link to="/login" className="btn-gradient px-6 py-2.5 rounded-xl text-xs font-bold inline-block">
                  Go to Login
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {errorMsg && (
                <div className="p-3 bg-red-500/15 border border-red-500/25 text-red-500 text-xs rounded-xl font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                </div>
              )}

              {/* Password Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  New Password
                </label>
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

              {/* Confirm Password Input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-11 pr-11 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                      theme === 'dark' ? 'bg-white/[0.03] border-white/5 text-white' : 'bg-slate-50 border-slate-200'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-white transition"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-gradient w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                {loading ? 'Resetting...' : 'Reset Password'} <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center mt-4">
                <Link to="/login" className="text-xs font-bold text-brand-primary hover:underline cursor-pointer">
                  Cancel & Go Back
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
