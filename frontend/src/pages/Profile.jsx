import React, { useEffect, useState } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Mail, BookOpen, Clock, Check, Info, Sparkles, AlertCircle, Award } from 'lucide-react';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { theme } = useTheme();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [college, setCollege] = useState('Stanford University');
  const [goalDesc, setGoalDesc] = useState('Prep for Term Examinations');
  const [dailyMinutes, setDailyMinutes] = useState(120);

  const [success, setSuccess] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }

    const loadProfileDetails = async () => {
      try {
        const goalRes = await api.get('/goals');
        if (goalRes.data.length > 0) {
          setGoalDesc(goalRes.data[0].description);
          setDailyMinutes(goalRes.data[0].dailyGoalMinutes);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProfileDetails();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    setErrorMsg('');

    try {
      const authRes = await updateProfile({ name, email });
      if (!authRes.success) throw new Error(authRes.message);

      await api.post('/goals', {
        description: goalDesc,
        dailyGoalMinutes: dailyMinutes,
      });

      setSuccess('Profile updated successfully!');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile details.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl space-y-8 pb-12 animate-pulse">
        {/* Title Bar Skeleton */}
        <div className="border-b border-white/[0.04] pb-6 space-y-3">
          <div className="h-4 bg-white/5 rounded-full w-24" />
          <div className="h-10 bg-white/5 rounded-2xl w-1/3" />
          <div className="h-4 bg-white/5 rounded-full w-1/2" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6 lg:col-span-1">
            <div className="h-48 bg-white/[0.03] border border-white/[0.04] rounded-[28px]" />
            <div className="h-32 bg-white/[0.03] border border-white/[0.04] rounded-[28px]" />
            <div className="h-36 bg-white/[0.03] border border-white/[0.04] rounded-[28px]" />
          </div>
          <div className="lg:col-span-2 h-[450px] bg-white/[0.03] border border-white/[0.04] rounded-[28px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl space-y-8 pb-12">
      {/* Title Bar */}
      <div className="border-b border-white/[0.04] pb-6">
        <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
          <User className="w-3.5 h-3.5" /> Identity & Targets
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          My Profile Dashboard
        </h1>
        <p className="text-slate-400 text-sm mt-1">Configure your personal credentials and customize your academic daily goal thresholds.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Profile Card, Stats Summary, Achievements */}
        <div className="space-y-6 lg:col-span-1">
          {/* Avatar Card */}
          <div className={`p-6 rounded-[28px] border text-center relative overflow-hidden shadow-sm ${
            theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200'
          }`}>
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full blur-xl pointer-events-none" />
            <div className="flex flex-col items-center space-y-4">
              <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-black text-3xl shadow-lg shadow-brand-primary/10">
                {name?.charAt(0).toUpperCase() || user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-slate-200">{name || user?.name}</h3>
                <p className="text-xs text-slate-400 font-medium truncate max-w-[190px]">{email || user?.email}</p>
              </div>
              <span className="bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                {user?.role} Account
              </span>
            </div>
          </div>

          {/* Quick Study Targets */}
          {user?.role === 'student' && (
            <div className={`p-6 rounded-[28px] border space-y-4 ${
              theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
            }`}>
              <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Clock className="w-4 h-4 text-brand-primary" /> Target Metrics
              </h4>
              <div className="space-y-3">
                <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Daily Goal Target</span>
                  <span className="text-xs font-bold text-slate-200">{dailyMinutes} mins</span>
                </div>
                <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Target Mission</span>
                  <p className="text-xs font-semibold text-slate-200 leading-normal italic">
                    "{goalDesc}"
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Achievements Summary */}
          <div className={`p-6 rounded-[28px] border space-y-4 ${
            theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Award className="w-4 h-4 text-brand-secondary" /> Earned Achievements
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: 'Focus Rookie', glow: 'bg-brand-primary/5 text-brand-primary border-brand-primary/10' },
                { name: 'Study Beginner', glow: 'bg-cyan-500/5 text-cyan-400 border-cyan-500/10' },
                { name: 'Focus Knight', glow: 'bg-amber-500/5 text-amber-400 border-amber-500/10' },
                { name: 'Focus Master', glow: 'bg-emerald-500/5 text-emerald-400 border-emerald-500/10' }
              ].map((badge, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-[9px] font-extrabold uppercase tracking-wider text-center ${badge.glow}`}
                >
                  {badge.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Settings Form */}
        <div className="lg:col-span-2">
          <div className={`p-8 rounded-[28px] border shadow-2xl backdrop-blur-xl ${
            theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200'
          }`}>
            <form onSubmit={handleSubmit} className="space-y-6">
              {success && (
                <div className="p-3.5 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl font-bold flex items-center gap-2">
                  <Check className="w-4 h-4" /> {success}
                </div>
              )}
              {errorMsg && (
                <div className="p-3.5 text-xs bg-red-500/15 border border-red-500/25 text-red-500 rounded-xl font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" /> {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                        theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                        theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                      }`}
                    />
                  </div>
                </div>

                {user?.role === 'student' && (
                  <>
                    {/* University */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">University / College</label>
                      <div className="relative">
                        <BookOpen className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                        <input
                          type="text"
                          value={college}
                          onChange={(e) => setCollege(e.target.value)}
                          className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                            theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Target Minutes */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Daily Target Minutes</label>
                      <div className="relative">
                        <Clock className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                        <input
                          type="number"
                          required
                          value={dailyMinutes}
                          onChange={(e) => setDailyMinutes(parseInt(e.target.value))}
                          className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                            theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Goal description */}
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">Active Study Goal description</label>
                      <div className="relative">
                        <Info className="absolute left-4 top-3.5 text-slate-400 w-4 h-4 opacity-75" />
                        <input
                          type="text"
                          required
                          value={goalDesc}
                          onChange={(e) => setGoalDesc(e.target.value)}
                          className={`w-full pl-11 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                            theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        />
                      </div>
                    </div>
                  </>
                )}

              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-gradient px-6 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-lg mt-4"
              >
                {saving ? 'Saving changes...' : 'Save Profile Settings'}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
