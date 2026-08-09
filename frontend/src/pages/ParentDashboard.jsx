import React, { useEffect, useState, useRef } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  Users,
  Link as LinkIcon,
  TrendingUp,
  Clock,
  AlertTriangle,
  Bell,
  Check,
  Eye,
  Activity,
  Zap,
  Shield,
  XCircle,
  Inbox,
  ArrowRight,
  Sparkles,
  Calendar
} from 'lucide-react';

const ParentDashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  
  const [students, setStudents] = useState([]);
  const [linkEmail, setLinkEmail] = useState('');
  const [activeStudent, setActiveStudent] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [sentRequests, setSentRequests] = useState([]);
  const [socketData, setSocketData] = useState({}); // studentId -> live status
  const [systemAlerts, setSystemAlerts] = useState([]);
  const [dbNotifications, setDbNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [linking, setLinking] = useState(false);
  const [linkSuccess, setLinkSuccess] = useState('');
  const [linkError, setLinkError] = useState('');
  const socketRef = useRef(null);

  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionPage, setSessionPage] = useState(1);
  const sessionsPerPage = 5;

  const parseSessionSummary = (message) => {
    const durationMatch = message.match(/session of (\d+)\s*mins/i);
    const focusMatch = message.match(/Avg Focus Score:\s*(\d+)%/i);
    const prodMatch = message.match(/Avg Productivity:\s*(\d+)%/i);
    const blinksMatch = message.match(/Total Blinks:\s*(\d+)/i);
    const alertsMatch = message.match(/Drowsy Alerts:\s*(\d+)/i);
    const detailsMatch = message.match(/\.\s*((?:Issues detected|Excellent session).+)$/i);

    return {
      duration: durationMatch ? durationMatch[1] + 'm' : 'N/A',
      focus: focusMatch ? parseInt(focusMatch[1]) : null,
      productivity: prodMatch ? parseInt(prodMatch[1]) : null,
      blinks: blinksMatch ? blinksMatch[1] : '0',
      alerts: alertsMatch ? alertsMatch[1] : '0',
      details: detailsMatch ? detailsMatch[1].trim() : message,
      isGoodSession: !message.toLowerCase().includes('issues detected'),
    };
  };

  useEffect(() => {
    fetchLinkedStudents();
    fetchNotifications();
    fetchSentRequests();

    socketRef.current = io(SOCKET_URL, { query: { userId: user._id, role: user.role } });

    socketRef.current.on('status_update', (data) => {
      setSocketData((prev) => ({
        ...prev,
        [data.studentId]: {
          ...prev[data.studentId],
          ...data,
          active: data.status === 'studying' || data.active,
          lastUpdated: Date.now()
        }
      }));
    });

    socketRef.current.on('new_notification', (notif) => {
      setDbNotifications((prev) => [notif, ...prev]);
      const newAlert = {
        id: Date.now(),
        studentName: 'System',
        message: notif.title,
        time: new Date().toLocaleTimeString()
      };
      setSystemAlerts((prev) => [newAlert, ...prev]);
    });

    socketRef.current.on('sleep_alert', (data) => {
      const newAlert = {
        id: Date.now(),
        studentName: data.studentName,
        message: data.alertMsg,
        time: new Date().toLocaleTimeString()
      };
      setSystemAlerts((prev) => [newAlert, ...prev]);

      setSocketData((prev) => ({
        ...prev,
        [data.studentId]: {
          ...prev[data.studentId],
          eyesClosed: true,
          attentionLevel: 'Low',
          focusScore: data.focusScore
        }
      }));
    });

    const activeCheck = setInterval(() => {
      setSocketData((prev) => {
        const updated = { ...prev };
        Object.keys(updated).forEach((id) => {
          if (Date.now() - updated[id].lastUpdated > 10000) {
            updated[id].active = false;
          }
        });
        return updated;
      });
    }, 5000);

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      clearInterval(activeCheck);
    };
  }, []);

  useEffect(() => {
    if (socketRef.current) {
      if (user?._id) {
        socketRef.current.emit('join_room', `student_${user._id}`);
      }
      if (students.length > 0) {
        students.forEach((std) => {
          socketRef.current.emit('join_room', `student_${std._id}`);
        });
      }
    }
  }, [students, user]);

  const fetchLinkedStudents = async () => {
    try {
      const res = await api.get('/parent/students');
      setStudents(res.data || []);
      if (res.data.length > 0 && !activeStudent) {
        selectStudent(res.data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSentRequests = async () => {
    try {
      const res = await api.get('/link-requests/sent');
      setSentRequests(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const sendParentNudge = (studentId, studentName) => {
    if (socketRef.current) {
      socketRef.current.emit('parent_nudge', {
        studentId,
        message: `Keep up the great work! Your parent is cheering you on! ❤️`
      });
      const newAlert = {
        id: Date.now(),
        studentName: 'System',
        message: `Encouragement Nudge sent to ${studentName}!`,
        time: new Date().toLocaleTimeString()
      };
      setSystemAlerts((prev) => [newAlert, ...prev]);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setDbNotifications(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const selectStudent = async (student) => {
    setActiveStudent(student);
    setStudentData(null);
    setSessionSearch('');
    setSessionPage(1);
    try {
      const res = await api.get(`/reports/student/${student._id}`);
      setStudentData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLinkStudent = async (e) => {
    e.preventDefault();
    setLinking(true);
    setLinkError('');
    setLinkSuccess('');
    try {
      const res = await api.post('/parent/link', { email: linkEmail });
      setLinkSuccess(res.data.message);
      setLinkEmail('');
      fetchLinkedStudents();
      fetchSentRequests();
    } catch (err) {
      setLinkError(err.response?.data?.message || 'Failed to link student');
    } finally {
      setLinking(false);
    }
  };

  const dismissAlert = (id) => {
    setSystemAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  if (loading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-16 bg-white/[0.03] border border-white/[0.04] rounded-2xl animate-pulse w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="bg-white/[0.03] border border-white/[0.04] h-60 rounded-3xl animate-pulse" />
          <div className="lg:col-span-3 bg-white/[0.03] border border-white/[0.04] h-96 rounded-3xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Pre-process student reports chart formats
  const chartDataFormatted = studentData?.reports?.slice(0, 10).reverse().map((r) => ({
    name: new Date(r.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    hours: Math.round((r.totalStudyTime / 3600) * 10) / 10,
    focus: r.averageFocusScore
  })) || [];

  const allSessions = studentData?.sessions || [];
  const filteredSessions = allSessions.filter(s => {
    const dateStr = new Date(s.startTime).toLocaleDateString().toLowerCase();
    const focusStr = `${Math.round(s.averageFocusScore)}%`;
    const prodStr = `${Math.round(s.averageProductivityScore)}%`;
    return dateStr.includes(sessionSearch.toLowerCase()) || 
           focusStr.includes(sessionSearch) ||
           prodStr.includes(sessionSearch);
  });
  const totalPages = Math.ceil(filteredSessions.length / sessionsPerPage);
  const currentSessions = filteredSessions.slice((sessionPage - 1) * sessionsPerPage, sessionPage * sessionsPerPage);

  return (
    <div className="space-y-8 pb-12 relative">
      
      {/* Toast alert banners */}
      <div className="fixed top-6 right-6 z-50 space-y-3 max-w-sm w-full">
        <AnimatePresence>
          {systemAlerts.map((alert) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: 50, y: -20 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="p-4 rounded-2xl border border-red-500/20 bg-red-950/90 text-white backdrop-blur-md shadow-2xl flex gap-3 cursor-pointer"
              onClick={() => dismissAlert(alert.id)}
            >
              <AlertTriangle className="text-red-500 text-3xl shrink-0 animate-bounce" />
              <div>
                <h4 className="font-extrabold text-[10px] uppercase tracking-wider text-red-500">Sleep Warning Alert</h4>
                <p className="text-xs text-slate-200 mt-1 font-bold">{alert.message}</p>
                <span className="text-[9px] text-slate-400 mt-1 block">{alert.time}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Header bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start gap-6 border-b border-white/[0.04] pb-6">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold tracking-widest uppercase mb-1">
            <Users className="w-3.5 h-3.5" /> Parent Safety Portal
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Family Study Console
          </h1>
          <p className="text-slate-400 text-sm mt-1">Monitor child study sessions in real-time, track focus scores, and send motivation alerts.</p>
        </div>

        {/* Link Student Form */}
        <form onSubmit={handleLinkStudent} className="flex gap-2 w-full lg:w-auto self-start lg:self-center">
          <div className="relative flex-1 lg:flex-none">
            <LinkIcon className="absolute left-3.5 top-3 text-slate-400 w-4 h-4 opacity-70" />
            <input
              type="email"
              placeholder="child@college.edu"
              required
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
              className={`pl-10 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:border-brand-primary w-full lg:w-60 transition ${
                theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-white border-slate-200'
              }`}
            />
          </div>
          <button type="submit" disabled={linking} className="btn-gradient text-xs px-5 py-2.5 rounded-xl font-bold flex items-center gap-1 shrink-0 cursor-pointer">
            {linking ? 'Connecting...' : 'Connect Child'}
          </button>
        </form>
      </div>

      {linkError && <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl font-bold">{linkError}</div>}
      {linkSuccess && <div className="p-3 text-xs bg-green-500/10 border border-green-500/20 text-green-500 rounded-xl font-bold flex items-center gap-1.5"><Check /> {linkSuccess}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Monitored Children Panel */}
        <div className="space-y-4">
          <h3 className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Users className="w-4 h-4 text-rose-400" /> My Children
          </h3>

          {students.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 leading-relaxed">
              No linked children found. Insert their academic email address in the field above to connect.
            </p>
          ) : (
            <div className="space-y-3">
              {students.map((student) => {
                const live = socketData[student._id];
                const isActive = activeStudent?._id === student._id;

                return (
                  <div
                    key={student._id}
                    onClick={() => selectStudent(student)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all duration-300 ${
                      live?.eyesClosed
                        ? 'border-red-500 bg-red-500/10 shadow-lg animate-pulse'
                        : isActive
                        ? 'border-rose-500 bg-rose-500/[0.03] shadow-md'
                        : theme === 'dark'
                        ? 'bg-[#1E1E1E]/40 border-white/[0.04] hover:bg-white/[0.02]'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="min-w-0 flex-1 pr-2">
                        <h4 className="font-extrabold text-sm text-slate-200 truncate">{student.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{student.email}</p>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase shrink-0 tracking-wider ${
                        live?.active
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : live?.status === 'online'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                      }`}>
                        {live?.active ? 'STUDYING' : live?.status === 'online' ? 'ONLINE' : 'OFFLINE'}
                      </span>
                    </div>

                    {/* Nudge button if active or online */}
                    {(live?.active || live?.status === 'online') && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          sendParentNudge(student._id, student.name);
                        }}
                        className="mt-3 w-full py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                      >
                        ❤️ Send Nudge Cheer
                      </button>
                    )}

                    {live?.active && (
                      <div className="mt-4 pt-3 border-t border-white/[0.04] space-y-3">
                        <div className="grid grid-cols-4 gap-1.5 text-center text-[9px] font-bold text-slate-400">
                          <div>
                            <p className="text-[8px] uppercase tracking-wider">Focus</p>
                            <p className="text-xs font-extrabold text-rose-400 mt-0.5">{Math.round(live.focusScore)}%</p>
                          </div>
                          <div>
                            <p className="text-[8px] uppercase tracking-wider">Attention</p>
                            <p className={`text-xs font-extrabold mt-0.5 ${
                              live.attentionLevel === 'High' ? 'text-emerald-400' : 'text-amber-400'
                            }`}>{live.attentionLevel}</p>
                          </div>
                          <div>
                            <p className="text-[8px] uppercase tracking-wider">Rate/m</p>
                            <p className="text-xs font-extrabold text-rose-400 mt-0.5">{Math.round(live.blinkRate || 0)}</p>
                          </div>
                          <div>
                            <p className="text-[8px] uppercase tracking-wider">Blinks</p>
                            <p className="text-xs font-extrabold text-rose-400 mt-0.5">{live.blinkCount || 0}</p>
                          </div>
                        </div>

                        {/* Live alarms HUD row */}
                        <div className="grid grid-cols-3 gap-1.5 text-center text-[9px] font-bold bg-white/[0.02] border border-white/[0.04] p-2 rounded-xl">
                          <div>
                            <p className="text-[7px] uppercase tracking-wider text-slate-400">Sleep events</p>
                            <p className="text-xs font-extrabold text-red-400 mt-0.5">{live.sleepCount || 0}</p>
                          </div>
                          <div>
                            <p className="text-[7px] uppercase tracking-wider text-slate-400">Warnings</p>
                            <p className="text-xs font-extrabold text-amber-400 mt-0.5">{live.alertCount || 0}</p>
                          </div>
                          <div>
                            <p className="text-[7px] uppercase tracking-wider text-slate-400">Sirens</p>
                            <p className="text-xs font-extrabold text-orange-400 mt-0.5">{live.sirenCount || 0}</p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {live?.eyesClosed && (
                      <div className="mt-3 p-2 bg-red-500/20 text-red-500 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 animate-pulse">
                        <AlertTriangle className="w-3.5 h-3.5" /> SLEEP DETECTED!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Sent Link Requests */}
          {sentRequests && sentRequests.length > 0 && (
            <div className="space-y-3 pt-6 border-t border-white/[0.04]">
              <h3 className="font-extrabold text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-brand-primary" /> Sent Requests
              </h3>
              <div className="space-y-2">
                {sentRequests.map((req) => (
                  <div
                    key={req._id}
                    className={`p-3 rounded-xl border text-[10px] flex justify-between items-center ${
                      theme === 'dark' ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="font-bold text-slate-200 truncate">{req.receiverId?.name || 'Unknown Student'}</p>
                      <p className="opacity-50 text-[9px] truncate mt-0.5">{req.receiverId?.email}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase shrink-0 ${
                      req.status === 'pending'
                        ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                        : 'bg-red-500/10 text-red-500 border border-red-500/20'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Selected Student Metrics & Performance Details */}
        <div className="lg:col-span-3 space-y-8">
          {activeStudent ? (
            <>
              {/* Overall performance header stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
                  theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="p-3 bg-brand-primary/10 rounded-xl border border-brand-primary/15 text-brand-primary shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Accumulated Hours</span>
                    <h3 className="text-xl font-extrabold text-slate-200 mt-1">
                      {((studentData?.reports || []).reduce((acc, r) => acc + (r.totalStudyTime / 3600), 0)).toFixed(1)} hrs
                    </h3>
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
                  theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="p-3 bg-brand-secondary/10 rounded-xl border border-brand-secondary/15 text-brand-secondary shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Avg Concentration</span>
                    <h3 className="text-xl font-extrabold text-slate-200 mt-1">
                      {studentData?.reports && studentData.reports.length > 0
                        ? Math.round(studentData.reports.reduce((acc, r) => acc + r.averageFocusScore, 0) / studentData.reports.length)
                        : 0}%
                    </h3>
                  </div>
                </div>

                <div className={`p-5 rounded-2xl border flex items-center gap-4 ${
                  theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                }`}>
                  <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/15 text-red-500 shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Log warnings</span>
                    <h3 className="text-xl font-extrabold text-slate-200 mt-1">
                      {(studentData?.reports || []).reduce((acc, r) => acc + r.alertCount, 0)} events
                    </h3>
                  </div>
                </div>
              </div>

              {/* Live Tracking overlay indicator if student is currently studying */}
              {socketData[activeStudent._id]?.active && (
                <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 flex items-center justify-between text-xs animate-pulse">
                  <span className="flex items-center gap-2 font-bold uppercase tracking-wider">
                    <Zap className="w-4 h-4 text-emerald-500 shrink-0" /> {activeStudent.name} is studying live right now
                  </span>
                  <span className="text-[10px] bg-emerald-500 text-white font-extrabold px-2 py-0.5 rounded-full shrink-0">
                    ACTIVE POLLING
                  </span>
                </div>
              )}

              {/* Charts area */}
              <div className={`p-6 rounded-[24px] border ${
                theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center justify-between mb-6 border-b border-white/[0.03] pb-4">
                  <h3 className="font-extrabold text-sm flex items-center gap-2">
                    <Activity className="text-brand-primary w-4 h-4" /> Focus Velocity Trend History
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last 10 Cycles</span>
                </div>
                
                {!studentData?.reports || studentData.reports.length === 0 ? (
                  <div className="h-60 flex items-center justify-center text-xs text-slate-400 font-semibold">
                    No active focus reports logged for this student.
                  </div>
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartDataFormatted} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="parentAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                        <XAxis dataKey="name" fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                        <YAxis domain={[50, 100]} fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: theme === 'dark' ? '#1E1E1E' : '#FFFFFF',
                            border: theme === 'dark' ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                            borderRadius: '12px',
                            color: theme === 'dark' ? '#F5F5F7' : '#0F172A'
                          }}
                        />
                        <Area type="monotone" dataKey="focus" name="Average Focus Score" stroke={theme === 'dark' ? '#F97316' : '#EA580C'} strokeWidth={2.5} fillOpacity={1} fill="url(#parentAreaGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Detailed sessions table */}
              <div className={`p-6 rounded-[24px] border ${
                theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-slate-200 dark:border-white/[0.03] pb-4">
                  <h3 className="font-extrabold text-sm flex items-center gap-2">
                    <Calendar className="text-brand-primary w-4 h-4" /> Study Session Telemetry Archives
                  </h3>
                  <input
                    type="text"
                    placeholder="Search sessions..."
                    value={sessionSearch}
                    onChange={(e) => {
                      setSessionSearch(e.target.value);
                      setSessionPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs border focus:outline-none focus:border-brand-primary transition-all w-full sm:w-48 ${
                      theme === 'dark' ? 'bg-[#1E1E1E]/60 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  />
                </div>

                {filteredSessions.length === 0 ? (
                  <p className="text-xs text-slate-400 font-semibold py-6 text-center">
                    {allSessions.length === 0 
                      ? "No study sessions logged yet for this student." 
                      : "No study sessions matched your search criteria."}
                  </p>
                ) : (
                  <>
                    <div className="overflow-x-auto max-h-[380px] overflow-y-auto pr-1">
                      <table className="w-full text-left text-xs border-separate border-spacing-y-2">
                        <thead>
                          <tr className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Date</th>
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Start Time</th>
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Duration</th>
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Avg Focus</th>
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Avg Productivity</th>
                            <th className="pb-2 px-4 sticky top-0 bg-white dark:bg-[#1E1E1E] z-10">Drowsy Alerts</th>
                          </tr>
                        </thead>
                        <tbody>
                          {currentSessions.map((session) => (
                            <tr key={session._id} className="hover:bg-white/[0.04] transition duration-150 group">
                              <td className="py-3 px-4 font-semibold text-slate-200 bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-l border-white/[0.04] rounded-l-xl">
                                {new Date(session.startTime).toLocaleDateString()}
                              </td>
                              <td className="py-3 px-4 text-slate-400 font-medium bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-white/[0.04]">
                                {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td className="py-3 px-4 font-semibold text-slate-200 bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-white/[0.04]">
                                {Math.round(session.duration / 60)} mins
                              </td>
                              <td className="py-3 px-4 font-extrabold text-brand-primary bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-white/[0.04]">
                                {Math.round(session.averageFocusScore)}%
                              </td>
                              <td className="py-3 px-4 font-extrabold text-brand-secondary bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-white/[0.04]">
                                {Math.round(session.averageProductivityScore)}%
                              </td>
                              <td className="py-3 px-4 bg-white/[0.01] group-hover:bg-white/[0.02] border-y border-r border-white/[0.04] rounded-r-xl">
                                {session.alertCount > 0 ? (
                                  <span className="bg-red-500/10 text-red-500 px-2.5 py-0.5 rounded-full border border-red-500/20 font-bold text-[9px]">
                                    {session.alertCount} warning alerts
                                  </span>
                                ) : (
                                  <span className="text-slate-400 font-medium">None</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-4 border-t border-white/[0.04] mt-4">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                          Page {sessionPage} of {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            disabled={sessionPage === 1}
                            onClick={() => setSessionPage(prev => Math.max(prev - 1, 1))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              sessionPage === 1
                                ? 'opacity-40 cursor-not-allowed border-white/5 text-slate-500'
                                : 'border-white/10 text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            Prev
                          </button>
                          <button
                            disabled={sessionPage === totalPages}
                            onClick={() => setSessionPage(prev => Math.min(prev + 1, totalPages))}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                              sessionPage === totalPages
                                ? 'opacity-40 cursor-not-allowed border-white/5 text-slate-500'
                                : 'border-white/10 text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* DB notifications alerts history log */}
              <div className={`p-6 rounded-[24px] border ${
                theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex justify-between items-center mb-6 border-b border-white/[0.03] pb-4">
                  <h3 className="font-extrabold text-sm flex items-center gap-2">
                    <Bell className="text-brand-primary w-4 h-4" /> Telemetry Warnings & Reports History
                  </h3>
                  <span className="text-[10px] font-bold text-slate-400 bg-white/[0.02] border border-white/5 px-2 py-0.5 rounded">
                    {dbNotifications.length} Events
                  </span>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {dbNotifications.length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-400 font-semibold space-y-2">
                      <Inbox className="w-8 h-8 mx-auto text-brand-primary opacity-60" />
                      <p>Clean diagnostic feed.</p>
                      <p className="opacity-70 text-[10px]">No logs generated yet.</p>
                    </div>
                  ) : (
                    dbNotifications.map((notif) => {
                      const isSummary = notif.type === 'session_summary';
                      const parsed = isSummary ? parseSessionSummary(notif.message) : null;
                      
                      return (
                        <div
                          key={notif._id}
                          className={`p-4 rounded-2xl border transition-all ${
                            notif.type === 'sleep_alert' || notif.type === 'face_alert'
                              ? 'bg-red-500/[0.02] border-red-500/10'
                              : 'bg-white/[0.01] border-white/[0.03]'
                          }`}
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div className="space-y-1">
                              <h5 className="font-extrabold text-xs text-slate-200 flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                  notif.type === 'sleep_alert' || notif.type === 'face_alert' ? 'bg-red-500 animate-pulse' : 'bg-brand-primary'
                                }`} />
                                {notif.title}
                              </h5>
                              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                              <span className="text-[9px] text-slate-500 block pt-1">
                                {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="h-96 flex flex-col justify-center items-center text-center space-y-4">
              <div className="w-16 h-16 bg-brand-primary/5 rounded-3xl border border-brand-primary/10 flex items-center justify-center text-brand-primary text-2xl">
                <Users />
              </div>
              <h3 className="font-extrabold text-lg">No Student Selected</h3>
              <p className="text-slate-400 text-xs max-w-xs leading-relaxed">
                Select a connected student from the monitored sidebar panel to audit focus summaries, euler positions, and logs.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default ParentDashboard;
