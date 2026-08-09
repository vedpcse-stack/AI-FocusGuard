import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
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
  ResponsiveContainer,
  Legend
} from 'recharts';
import {
  Clock,
  Zap,
  Flame,
  AlertTriangle,
  Play,
  TrendingUp,
  Award,
  Target,
  ChevronRight,
  Activity,
  Calendar,
  Compass,
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  BarChart2,
  FileText,
  User,
  BookOpen,
  Coffee,
  Droplet,
  Eye
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalStudyTime: 0,
    focusScore: 0,
    streak: 0,
    alertCount: 0,
  });
  const [sessions, setSessions] = useState([]);
  const [goal, setGoal] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [linkRequests, setLinkRequests] = useState([]);
  const [randomTip, setRandomTip] = useState('');
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionPage, setSessionPage] = useState(1);
  const sessionsPerPage = 5;

  const [localGoalMinutes, setLocalGoalMinutes] = useState(() => {
    return parseInt(localStorage.getItem('local_goal_minutes')) || 120;
  });
  const [localGoalDesc, setLocalGoalDesc] = useState(() => {
    return localStorage.getItem('local_goal_desc') || 'Daily focus target';
  });
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [editMinutesInput, setEditMinutesInput] = useState(localGoalMinutes);
  const [editDescInput, setEditDescInput] = useState(localGoalDesc);

  const handleSaveLocalGoal = (e) => {
    e.preventDefault();
    setLocalGoalMinutes(editMinutesInput);
    setLocalGoalDesc(editDescInput);
    localStorage.setItem('local_goal_minutes', editMinutesInput);
    localStorage.setItem('local_goal_desc', editDescInput);
    setIsEditingGoal(false);
  };

  const fetchLinkRequests = async () => {
    try {
      const res = await api.get('/link-requests/pending');
      setLinkRequests(res.data || []);
    } catch (err) {
      console.error('Failed to fetch pending link requests:', err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const sessionRes = await api.get('/sessions');
        setSessions(sessionRes.data || []);

        const reportRes = await api.get(`/reports/student/${user._id}`);
        const { reports = [], goal: studyGoal } = reportRes.data;

        setGoal(studyGoal);

        // Calculate real study streak from reports
        const sortedReports = [...reports].sort((a, b) => new Date(b.date) - new Date(a.date));
        let calculatedStreak = 0;
        const todayDate = new Date();
        todayDate.setHours(0, 0, 0, 0);
        
        const yesterdayDate = new Date(todayDate);
        yesterdayDate.setDate(yesterdayDate.getDate() - 1);
        
        const hasStudiedRecently = sortedReports.some(r => {
          const rDate = new Date(r.date);
          rDate.setHours(0,0,0,0);
          return rDate.getTime() === todayDate.getTime() || rDate.getTime() === yesterdayDate.getTime();
        });
        
        if (hasStudiedRecently) {
          let currentExpectedDate = new Date(todayDate);
          const studiedToday = sortedReports.some(r => {
            const rDate = new Date(r.date);
            rDate.setHours(0,0,0,0);
            return rDate.getTime() === todayDate.getTime();
          });
          
          if (!studiedToday) {
            currentExpectedDate = yesterdayDate;
          }
          
          while (true) {
            const dateStr = currentExpectedDate.toDateString();
            const dayReport = sortedReports.find(r => new Date(r.date).toDateString() === dateStr);
            if (dayReport && dayReport.totalStudyTime > 0) {
              calculatedStreak++;
              currentExpectedDate.setDate(currentExpectedDate.getDate() - 1);
            } else {
              break;
            }
          }
        }

        const todayDateStr = new Date().toDateString();
        const todayReport = reports.find(
          (r) => new Date(r.date).toDateString() === todayDateStr
        );

        if (todayReport) {
          setStats({
            totalStudyTime: Math.round(todayReport.totalStudyTime / 60),
            focusScore: todayReport.averageFocusScore,
            streak: calculatedStreak,
            alertCount: todayReport.alertCount,
          });
        } else {
          setStats({
            totalStudyTime: 0,
            focusScore: 0,
            streak: calculatedStreak,
            alertCount: 0,
          });
        }

        const last7Days = reports.slice(0, 7).reverse().map((r) => ({
          name: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
          hours: Math.round((r.totalStudyTime / 3600) * 10) / 10,
          focus: r.averageFocusScore,
        }));
        
        if (last7Days.length === 0) {
          setChartData([]);
        } else {
          setChartData(last7Days);
        }

        const tips = [
          "Use the Pomodoro Technique: study for 25 minutes, then take a 5-minute break.",
          "Active recall is key: test yourself instead of just rereading your notes.",
          "Spaced repetition helps transfer information from short-term to long-term memory.",
          "Teach what you learn to solidfy your own understanding.",
          "Keep your study space clean and free of digital distractions (like your phone!).",
          "Stay hydrated and take stretch breaks to maintain focus.",
          "Prioritize difficult tasks first when your brain is fresh.",
          "Change your study environment occasionally to boost retention."
        ];
        const selected = tips[Math.floor(Math.random() * tips.length)];
        setRandomTip(selected);
      } catch (err) {
        console.error('Failed to fetch dashboard metrics:', err);
      } finally {
        // Adding delay for loading simulation
        setTimeout(() => {
          setLoading(false);
        }, 600);
      }
    };

    fetchData();
    fetchLinkRequests();
  }, [user]);

  const handleAcceptRequest = async (requestId) => {
    try {
      await api.put(`/link-requests/${requestId}/accept`);
      setLinkRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      console.error('Failed to accept link request:', err);
    }
  };

  const handleDeclineRequest = async (requestId) => {
    try {
      await api.put(`/link-requests/${requestId}/decline`);
      setLinkRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      console.error('Failed to decline link request:', err);
    }
  };

  const quotesList = useMemo(() => [
    { text: "Your limit is only your imagination.", author: "Unknown" },
    { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" },
    { text: "Great things never come from comfort zones.", author: "Unknown" },
    { text: "Dream it. Wish it. Do it.", author: "Unknown" },
    { text: "Success doesn't just find you. You have to go out and get it.", author: "Unknown" },
    { text: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Unknown" },
    { text: "Dream bigger. Do bigger.", author: "Unknown" },
    { text: "Don't stop when you're tired. Stop when you're done.", author: "Unknown" },
    { text: "Wake up with determination. Go to bed with satisfaction.", author: "Unknown" },
    { text: "Do something today that your future self will thank you for.", author: "Unknown" }
  ], []);

  const currentQuote = useMemo(() => {
    const day = new Date().getDate();
    return quotesList[day % quotesList.length];
  }, [quotesList]);

  const timelineEvents = useMemo(() => {
    const latest = sessions[0];
    if (!latest) {
      return [];
    }

    const events = [];
    const baseTime = new Date(latest.startTime);

    events.push({
      title: "Session Started",
      time: baseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      desc: "Initialized camera telemetry tracking.",
      type: "start"
    });

    if ((latest.sleepCount || 0) > 0 || (latest.alertCount || 0) > 0) {
      const alertTime = new Date(baseTime.getTime() + Math.min(600, latest.duration * 0.3 * 1000));
      events.push({
        title: "Blink Alert",
        time: alertTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        desc: `Drowsiness threshold warning sounded (${latest.sleepCount || latest.alertCount} triggers).`,
        type: "alert"
      });
    }

    if ((latest.sirenCount || 0) > 0) {
      const alertTime = new Date(baseTime.getTime() + Math.min(1200, latest.duration * 0.5 * 1000));
      events.push({
        title: "Yawn Detected",
        time: alertTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        desc: "Micro-fatigue signs identified. Soft chime alert played.",
        type: "yawn"
      });
    }

    if ((latest.averageFocusScore || 0) >= 75) {
      const improveTime = new Date(baseTime.getTime() + Math.min(1800, latest.duration * 0.75 * 1000));
      events.push({
        title: "Focus Improved",
        time: improveTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        desc: `Concentration stabilized at ${Math.round(latest.averageFocusScore)}% average focus level.`,
        type: "improved"
      });
    }

    if (latest.endTime) {
      const endTime = new Date(latest.endTime);
      events.push({
        title: "Session Concluded",
        time: endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        desc: `Finished study cycle. Total study credit: ${Math.round(latest.duration / 60)} minutes.`,
        type: "end"
      });
    }

    return events.reverse();
  }, [sessions]);

  const sparklineData = useMemo(() => [
    { value: 40 }, { value: 65 }, { value: 50 }, { value: 85 }, { value: 70 }, { value: 92 }
  ], []);

  const cardsData = [
    {
      title: "Today's Study Time",
      value: `${stats.totalStudyTime} mins`,
      desc: `Goal: ${goal ? goal.dailyGoalMinutes : localGoalMinutes} mins`,
      icon: <Clock className="text-brand-primary text-xl" />,
      color: "hover:border-brand-primary/20",
      spark: sessions.length === 0 ? [{ value: 0 }, { value: 0 }] : sparklineData
    },
    {
      title: "Today's Focus Score",
      value: `${Math.round(stats.focusScore)}%`,
      desc: sessions.length === 0 
        ? "No sessions recorded yet" 
        : stats.focusScore >= 80 
        ? "Deep concentration state" 
        : stats.focusScore >= 55 
        ? "Moderate attention state" 
        : "Needs attention state",
      icon: <Zap className="text-brand-secondary text-xl" />,
      color: "hover:border-brand-secondary/20",
      spark: sessions.length === 0 ? [{ value: 0 }, { value: 0 }] : sparklineData.map(d => ({ value: d.value + 5 }))
    },
    {
      title: "Current Streak",
      value: `${stats.streak} Days`,
      desc: sessions.length === 0 
        ? "No study streak active" 
        : stats.streak > 5 
        ? "Top 10% consistency" 
        : "Study daily to climb ranks",
      icon: <Flame className="text-orange-500 text-xl" />,
      color: "hover:border-orange-500/20",
      spark: sessions.length === 0 ? [{ value: 0 }, { value: 0 }] : sparklineData.map(d => ({ value: d.value - 10 }))
    },
    {
      title: "Drowsiness Alerts",
      value: `${stats.alertCount} warnings`,
      desc: sessions.length === 0 
        ? "No warnings logged yet" 
        : stats.alertCount === 0 
        ? "Perfect alert performance" 
        : "Drowsiness alarm triggered",
      icon: <AlertTriangle className="text-red-500 text-xl" />,
      color: "hover:border-red-500/20",
      spark: sessions.length === 0 ? [{ value: 0 }, { value: 0 }] : sparklineData.map(d => ({ value: 10 + Math.sin(d.value) * 10 }))
    },
  ];

  if (loading) {
    return (
      <div className="space-y-8 pb-12 animate-pulse">
        {/* Welcome Hero Skeleton */}
        <div className="h-40 bg-white/[0.03] border border-white/[0.04] rounded-[28px] p-6 flex flex-col justify-between">
          <div className="h-4 bg-white/5 rounded-full w-24" />
          <div className="h-10 bg-white/5 rounded-2xl w-1/3" />
          <div className="h-4 bg-white/5 rounded-full w-1/2" />
        </div>

        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-40 bg-white/[0.03] border border-white/[0.04] rounded-[24px]" />
          ))}
        </div>

        {/* Goal Circular progress card Skeleton */}
        <div className="h-44 bg-white/[0.03] border border-white/[0.04] rounded-[28px]" />

        {/* Graphs Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 bg-white/[0.03] border border-white/[0.04] rounded-[24px]" />
          <div className="h-80 bg-white/[0.03] border border-white/[0.04] rounded-[24px]" />
        </div>
      </div>
    );
  }

  const dailyGoalMinutes = goal ? goal.dailyGoalMinutes : localGoalMinutes;
  const displayGoalDesc = goal ? goal.description : localGoalDesc;
  const progressRatio = Math.min(100, Math.round((stats.totalStudyTime / dailyGoalMinutes) * 100));

  const filteredSessions = sessions.filter(s => {
    const dateStr = new Date(s.startTime).toLocaleDateString().toLowerCase();
    const focusStr = `${Math.round(s.averageFocusScore)}%`;
    const prodStr = `${Math.round(s.averageProductivityScore)}%`;
    return dateStr.includes(sessionSearch.toLowerCase()) || 
           focusStr.includes(sessionSearch) ||
           prodStr.includes(sessionSearch);
  });
  const totalPages = Math.ceil(filteredSessions.length / sessionsPerPage);
  const currentSessions = filteredSessions.slice((sessionPage - 1) * sessionsPerPage, sessionPage * sessionsPerPage);

  const getCalendarDays = () => {
    const today = new Date();
    const yr = today.getFullYear();
    const mth = today.getMonth();
    const totalDays = new Date(yr, mth + 1, 0).getDate();
    const firstDay = new Date(yr, mth, 1).getDay();

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, key: `empty-${i}` });
    }
    for (let i = 1; i <= totalDays; i++) {
      cells.push({ day: i, key: `day-${i}` });
    }
    return cells;
  };

  const calendarDays = getCalendarDays();

  const getStudyDayInfo = (day) => {
    if (!day) return null;
    const today = new Date();
    const yr = today.getFullYear();
    const mth = today.getMonth();
    const targetDate = new Date(yr, mth, day);
    targetDate.setHours(0,0,0,0);

    const matches = sessions.filter(s => {
      const sDate = new Date(s.startTime);
      sDate.setHours(0,0,0,0);
      return sDate.getTime() === targetDate.getTime();
    });

    if (matches.length === 0) return null;
    const totalDuration = matches.reduce((sum, s) => sum + s.duration, 0);
    return {
      count: matches.length,
      durationMins: Math.round(totalDuration / 60)
    };
  };

  const overallStudyMins = sessions.reduce((acc, s) => acc + (s.duration / 60), 0);
  const perfectSessionsCount = sessions.filter(s => s.alertCount === 0).length;

  const getFocusInsight = () => {
    // 1. Drowsiness / Sleep alerts check
    const yawns = stats.yawnCount || 0;
    const hasManyAlerts = sessions.slice(0, 3).some(s => s.alertCount > 2);
    if (yawns > 4 || hasManyAlerts) {
      return {
        title: "Take a Short Break",
        desc: "Frequent sleep alerts or yawns detected. Rest your eyes and take a 5-minute break.",
        icon: <Coffee className="w-4 h-4" />,
        color: "rose"
      };
    }

    // 2. High duration check
    if (overallStudyMins > 120) {
      return {
        title: "Stay Hydrated",
        desc: "You've focused for over 2 hours today. Grab a glass of water to maintain high energy levels.",
        icon: <Droplet className="w-4 h-4" />,
        color: "blue"
      };
    }

    // 3. Eye strain / Blink check
    const blinkRate = stats.blinkRate || 0;
    if (blinkRate > 25 || (blinkRate > 0 && blinkRate < 8)) {
      return {
        title: "Screen Eye Fatigue",
        desc: "Blink rate fluctuates outside healthy norms. Staring strain detected. Blink periodically.",
        icon: <Eye className="w-4 h-4" />,
        color: "amber"
      };
    }

    // 4. Good focus
    const focusScore = stats.averageFocusScore || stats.focusScore || 0;
    if (focusScore >= 78) {
      return {
        title: "Excellent Focus",
        desc: "Your concentration flow is incredibly stable. Perfect attention metrics logged.",
        icon: <Sparkles className="w-4 h-4" />,
        color: "emerald"
      };
    }

    // 5. Fallback
    return {
      title: "Focus Calibrating",
      desc: "Telemetry models are calibrating. Log more focus sessions to unlock live diagnostics.",
      icon: <Compass className="w-4 h-4" />,
      color: "indigo"
    };
  };

  const focusInsight = getFocusInsight();

  const achievementsList = [
    {
      title: "Focus Initiate",
      desc: "Reach 2 hours (120 mins) total focus time.",
      progress: Math.min(100, Math.round((overallStudyMins / 120) * 100)),
      valueStr: `${Math.round(overallStudyMins)} / 120m`,
      icon: <BookOpen className="w-4 h-4" />,
      color: "indigo"
    },
    {
      title: "Focus Knight",
      desc: "Average focus index over 85%.",
      progress: Math.min(100, Math.round(((stats.averageFocusScore || 0) / 85) * 100)),
      valueStr: `${Math.round(stats.averageFocusScore || 0)}% / 85%`,
      icon: <Award className="w-4 h-4" />,
      color: "cyan"
    },
    {
      title: "Consistency King",
      desc: "Achieve a 5-day study streak.",
      progress: Math.min(100, Math.round(((stats.streak || 0) / 5) * 100)),
      valueStr: `${stats.streak || 0} / 5 days`,
      icon: <Flame className="w-4 h-4" />,
      color: "amber"
    },
    {
      title: "Alert Shield",
      desc: "Complete 3 sessions with zero alerts.",
      progress: Math.min(100, Math.round((perfectSessionsCount / 3) * 100)),
      valueStr: `${perfectSessionsCount} / 3 sessions`,
      icon: <ShieldCheck className="w-4 h-4" />,
      color: "emerald"
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-[#1E1E1E]/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-white p-3 rounded-xl shadow-2xl">
          <p className="text-xs font-bold text-slate-400 mb-1">{label}</p>
          {payload.map((pld, idx) => (
            <p key={idx} className="text-xs font-extrabold" style={{ color: pld.color || pld.fill || (theme === 'dark' ? '#F97316' : '#EA580C') }}>
              {pld.name}: {pld.value}{pld.name.toLowerCase().includes('score') || pld.name.toLowerCase().includes('focus') ? '%' : pld.name.toLowerCase().includes('hours') || pld.name.toLowerCase().includes('studied') ? ' hrs' : ''}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Hero Section */}
      <div className={`p-6 md:p-8 rounded-[28px] border overflow-hidden relative ${
        theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="absolute inset-0 bg-gradient-to-r from-brand-primary/5 via-brand-secondary/5 to-transparent pointer-events-none" />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          {/* Welcome Text Block */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-gradient-orange">
                Welcome back, {user.name}!
              </h1>
              <p className="text-slate-400 text-xs md:text-sm font-medium italic mt-1.5 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>
                  "{[
                    "Focus is a muscle, and you are building it today.",
                    "Your future is created by what you do today, not tomorrow.",
                    "Success is the sum of small efforts, repeated day in and day out.",
                    "Deep work is the key to unlocking your creative potential.",
                    "Concentrate all your thoughts upon the work at hand.",
                    "Only those who dare to fail greatly can ever achieve greatly."
                  ][new Date().getDate() % 6]}"
                </span>
              </p>
            </div>
          </div>

          {/* Quick Metrics & CTA */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center lg:items-stretch xl:items-center justify-between gap-4 border-t lg:border-t-0 lg:border-l border-white/[0.05] pt-6 lg:pt-0 lg:pl-6">
            <div className="space-y-3 flex-1">
              {/* Daily Target Progress */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                  <span>Daily Goal Target</span>
                  <span className="text-brand-primary font-extrabold">{progressRatio}%</span>
                </div>
                <p className="text-xs font-semibold text-slate-200">
                  {stats.totalStudyTime} mins / {dailyGoalMinutes} mins
                </p>
              </div>
              
              {/* Current Focus Index */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400 tracking-wider">
                  <span>Today's Focus Index</span>
                  <span className="text-brand-secondary font-extrabold">{Math.round(stats.focusScore)}%</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => navigate('/study')}
              className="btn-gradient px-5 py-3.5 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shrink-0 self-stretch sm:self-auto"
            >
              <Play className="w-4 h-4" fill="currentColor" /> Start Session
            </button>
          </div>
          
        </div>
      </div>

      {/* Link Requests Section */}
      <AnimatePresence>
        {linkRequests && linkRequests.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-6 rounded-[24px] border ${
              theme === 'dark' ? 'bg-[#1E1E1E]/60 border-white/[0.05]' : 'bg-white border-slate-200 shadow-md'
            } overflow-hidden`}
          >
            <div className="flex items-center gap-2.5 mb-4">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary"></span>
              </span>
              <h3 className="font-extrabold text-xs uppercase tracking-wider text-slate-400">Supervisor Link Requests</h3>
              <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-primary/20">
                {linkRequests.length} Pending
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {linkRequests.map((req) => (
                <div
                  key={req._id}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    theme === 'dark' ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-brand-primary">{req.senderId?.name}</span>
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        req.senderRole === 'parent' 
                          ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' 
                          : 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20'
                      }`}>
                        {req.senderRole}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-medium">{req.senderId?.email}</p>
                  </div>
                  <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                    <button
                      onClick={() => handleAcceptRequest(req._id)}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-primary text-white hover:bg-brand-primary/90 transition cursor-pointer shadow-md shadow-brand-primary/10"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleDeclineRequest(req._id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        theme === 'dark' 
                          ? 'border-white/10 text-slate-300 hover:bg-white/5' 
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cardsData.map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            whileHover={{ y: -5 }}
            className={`p-6 rounded-[24px] border flex flex-col justify-between min-h-[160px] h-auto transition-all ${
              theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
            } ${card.color} pb-4`}
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{card.title}</p>
                <h3 className="text-2xl font-extrabold mt-1.5 tracking-tight">{card.value}</h3>
              </div>
              <div className="p-2.5 rounded-xl bg-brand-primary/[0.04] border border-brand-primary/10 shrink-0">
                {card.icon}
              </div>
            </div>
            
            {/* Sparkline & Trend */}
            <div className="flex items-center justify-between gap-4 mt-3">
              <span className="text-[10px] text-slate-400 font-semibold truncate block max-w-[130px]">
                {card.desc}
              </span>
              <div className="w-16 h-5 opacity-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={card.spark}>
                    <Area type="monotone" dataKey="value" stroke="currentColor" strokeWidth={1.5} fill="transparent" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Goal, Daily Inspiration & Study Tips Section */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Goal Circular Progress Card */}
        <div className={`lg:col-span-2 p-6 md:p-8 rounded-[28px] border transition-all ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            
            {/* Goal Information & Input Form */}
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-brand-primary/10 rounded-xl border border-brand-primary/15 text-brand-primary">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Current Focus Target</span>
                  <h4 className="font-extrabold text-slate-200 text-sm mt-0.5">{displayGoalDesc}</h4>
                </div>
              </div>

              {isEditingGoal ? (
                <form onSubmit={handleSaveLocalGoal} className="space-y-4 max-w-md pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-400 block">Goal Description</label>
                      <input
                        type="text"
                        required
                        value={editDescInput}
                        onChange={(e) => setEditDescInput(e.target.value)}
                        className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none focus:border-brand-primary transition-all ${
                          theme === 'dark' ? 'bg-[#1E1E1E]/60 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold uppercase text-slate-400 block">Goal Minutes</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={editMinutesInput}
                        onChange={(e) => setEditMinutesInput(parseInt(e.target.value))}
                        className={`w-full px-3 py-2 rounded-xl text-xs border focus:outline-none focus:border-brand-primary transition-all ${
                          theme === 'dark' ? 'bg-[#1E1E1E]/60 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                        }`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="btn-gradient px-4 py-2 rounded-xl text-[10px] font-bold cursor-pointer"
                    >
                      Save Target
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditDescInput(displayGoalDesc);
                        setEditMinutesInput(dailyGoalMinutes);
                        setIsEditingGoal(false);
                      }}
                      className={`px-4 py-2 rounded-xl text-[10px] font-bold border cursor-pointer ${
                        theme === 'dark' ? 'border-white/10 text-slate-400 hover:bg-white/5' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-2">
                  <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                    You have logged <span className="text-brand-primary font-black">{stats.totalStudyTime} mins</span> of focus today. 
                    {!goal && (
                      <span className="ml-1 text-[10px] text-slate-500 font-normal">
                        (Using local offline target override).
                      </span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setEditDescInput(displayGoalDesc);
                        setEditMinutesInput(dailyGoalMinutes);
                        setIsEditingGoal(true);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg border text-[10px] font-bold transition-all cursor-pointer ${
                        theme === 'dark'
                          ? 'border-white/10 text-slate-300 hover:border-brand-primary/20 hover:bg-white/5'
                          : 'border-slate-200 text-slate-600 hover:border-brand-primary/20 hover:bg-slate-50'
                      }`}
                    >
                      Configure Target
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Circular Progress Gauge */}
            <div className="flex justify-center items-center shrink-0 pr-0 md:pr-4">
              <div className="relative w-24 h-24">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke={theme === 'dark' ? 'rgba(255,255,255,0.03)' : '#E2E8F0'}
                    strokeWidth="8"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="38"
                    stroke="url(#goalProgressGrad)"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray="238.76"
                    strokeDashoffset={238.76 - (238.76 * progressRatio) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-700 ease-out"
                  />
                  <defs>
                    <linearGradient id="goalProgressGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} />
                      <stop offset="100%" stopColor="#06B6D4" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
                  <span className="text-sm font-extrabold text-slate-200">{progressRatio}%</span>
                  <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Done</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Dynamic Focus Insights Card */}
        <div className={`p-6 md:p-8 rounded-[28px] border relative overflow-hidden flex flex-col justify-between ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          {/* Decorative radial gradient highlight */}
          <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-xl pointer-events-none ${
            focusInsight.color === 'rose' ? 'bg-rose-500/10' :
            focusInsight.color === 'blue' ? 'bg-blue-500/10' :
            focusInsight.color === 'amber' ? 'bg-amber-500/10' :
            focusInsight.color === 'emerald' ? 'bg-emerald-500/10' :
            'bg-brand-primary/10'
          }`} />

          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-xl border ${
                focusInsight.color === 'rose' ? 'bg-rose-500/10 border-rose-500/15 text-rose-500' :
                focusInsight.color === 'blue' ? 'bg-blue-500/10 border-blue-500/15 text-blue-500' :
                focusInsight.color === 'amber' ? 'bg-amber-500/10 border-amber-500/15 text-amber-500' :
                focusInsight.color === 'emerald' ? 'bg-emerald-500/10 border-emerald-500/15 text-emerald-500' :
                'bg-brand-primary/10 border-brand-primary/15 text-brand-primary'
              }`}>
                {focusInsight.icon}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Focus Insights</span>
            </div>

            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-200 text-sm">{focusInsight.title}</h4>
              <p className="text-xs font-semibold text-slate-400 leading-relaxed pt-1">
                {focusInsight.desc}
              </p>
            </div>
          </div>

          <div className="border-t border-white/[0.03] pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold tracking-wide uppercase">
            <span>Telemetry Diagnosis</span>
            <span className={`flex items-center gap-1.5 ${
              focusInsight.color === 'rose' ? 'text-rose-500/80' :
              focusInsight.color === 'blue' ? 'text-blue-500/80' :
              focusInsight.color === 'amber' ? 'text-amber-500/80' :
              focusInsight.color === 'emerald' ? 'text-emerald-500/80' :
              'text-brand-primary/80'
            }`}>
              <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                focusInsight.color === 'rose' ? 'bg-rose-500' :
                focusInsight.color === 'blue' ? 'bg-blue-500' :
                focusInsight.color === 'amber' ? 'bg-amber-500' :
                focusInsight.color === 'emerald' ? 'bg-emerald-500' :
                'bg-brand-primary'
              }`} /> Live feedback
            </span>
          </div>
        </div>

        {/* Motivational Quote Card */}
        <div className={`p-6 md:p-8 rounded-[28px] border relative overflow-hidden flex flex-col justify-between ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          {/* Decorative radial gradient highlight */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/15 text-amber-500">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daily Inspiration</span>
            </div>
            
            <div className="relative pt-2">
              <span className="absolute -top-3 -left-2 text-6xl text-amber-500/10 font-serif pointer-events-none">“</span>
              <p className="text-xs md:text-sm font-semibold text-slate-200 leading-relaxed italic relative z-10 pl-3">
                {currentQuote.text}
              </p>
            </div>
          </div>
          
          <div className="border-t border-white/[0.03] pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold tracking-wide uppercase">
            <span>Focus & Achieve</span>
            <span className="text-amber-500/80">— {currentQuote.author}</span>
          </div>
        </div>

        {/* Study Tips Card */}
        <div className={`p-6 md:p-8 rounded-[28px] border relative overflow-hidden flex flex-col justify-between ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          {/* Decorative radial gradient highlight */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-xl pointer-events-none" />
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-brand-primary/10 rounded-xl border border-brand-primary/15 text-brand-primary">
                <BookOpen className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Pro Study Tip</span>
            </div>
            
            <p className="text-xs md:text-sm font-semibold text-slate-200 leading-relaxed pl-1">
              {randomTip}
            </p>
          </div>
          
          <div className="border-t border-white/[0.03] pt-4 mt-6 flex justify-between items-center text-[10px] text-slate-500 font-bold tracking-wide uppercase">
            <span>Boost Efficiency</span>
            <span className="text-brand-primary/80">Active Mind</span>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Consistency (Rounded Bars) */}
        <div className={`p-6 rounded-[24px] border ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-6 border-b border-white/[0.03] pb-4">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <Calendar className="text-brand-primary w-4 h-4" /> Daily Study Consistency
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Last 7 Days</span>
          </div>
          <div className="h-72">
            {chartData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-500/[0.02] rounded-2xl border border-dashed border-white/10">
                <Calendar className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs text-slate-400 font-semibold">No study data recorded yet.</p>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">Start your first study session to see daily consistency stats!</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} />
                      <stop offset="100%" stopColor="#06B6D4" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                  <YAxis fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', tracking: 'wider', paddingBottom: '10px' }} />
                  <Bar dataKey="hours" name="Hours Studied" fill="url(#barGrad)" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Focus Rating (Curved Gradient Area) */}
        <div className={`p-6 rounded-[24px] border ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="flex items-center justify-between mb-6 border-b border-white/[0.03] pb-4">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <TrendingUp className="text-brand-secondary w-4 h-4" /> Attention Velocity Trend
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Focus Rating</span>
          </div>
          <div className="h-72">
            {chartData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-500/[0.02] rounded-2xl border border-dashed border-white/10">
                <TrendingUp className="w-8 h-8 text-slate-400 mb-2" />
                <p className="text-xs text-slate-400 font-semibold">No focus scores recorded yet.</p>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">Your attention level timeline will appear here once tracked!</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} />
                      <stop offset="100%" stopColor="#06B6D4" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="name" fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                  <YAxis domain={[50, 100]} fontSize={10} stroke="rgba(255,255,255,0.3)" tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', tracking: 'wider', paddingBottom: '10px' }} />
                  <Area type="monotone" dataKey="focus" name="Focus Score (%)" stroke="url(#lineGrad)" strokeWidth={3} fillOpacity={1} fill="url(#areaGrad)" activeDot={{ r: 6, fill: '#06B6D4', stroke: '#fff', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions & AI accomplishments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-[24px] border md:col-span-2 ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <h3 className="font-extrabold text-sm flex items-center gap-2 mb-4">
            <Compass className="text-brand-primary w-4 h-4" /> Study Navigation Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                label: 'Start Study Session',
                path: '/study',
                desc: 'Calibrate camera & begin AI tracking',
                icon: <Play className="w-4 h-4" fill="currentColor" />,
                bgIcon: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
                glow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.15)] hover:border-violet-500/30'
              },
              {
                label: 'View Analytics',
                path: '/analytics',
                desc: 'Inspect focus scores & time charts',
                icon: <BarChart2 className="w-4 h-4" />,
                bgIcon: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
                glow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] hover:border-cyan-500/30'
              },
              {
                label: 'View Reports',
                path: '/reports',
                desc: 'Review academic advisor reports & logs',
                icon: <FileText className="w-4 h-4" />,
                bgIcon: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                glow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:border-emerald-500/30'
              },
              {
                label: 'Profile Settings',
                path: '/profile',
                desc: 'Update credentials & target goals',
                icon: <User className="w-4 h-4" />,
                bgIcon: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] hover:border-amber-500/30'
              }
            ].map((act, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -4, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => navigate(act.path)}
                className={`p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between h-36 ${
                  theme === 'dark' 
                    ? 'bg-[#1E1E1E]/40 border-white/[0.04] hover:bg-white/[0.01]' 
                    : 'bg-white border-slate-200 hover:bg-slate-50/50 hover:shadow-md'
                } ${act.glow}`}
              >
                <div className={`p-2 rounded-xl border w-fit shrink-0 ${act.bgIcon}`}>
                  {act.icon}
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-slate-200 flex items-center gap-1">
                    {act.label} <ArrowUpRight className="w-3.5 h-3.5 opacity-65" />
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium leading-relaxed">{act.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Column: Stacked Sidebar Widgets */}
        <div className="space-y-6 flex flex-col justify-between">
          
          {/* Card 1: Study Calendar */}
          <div className={`p-6 rounded-[24px] border ${
            theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <h3 className="font-extrabold text-sm flex items-center justify-between mb-4">
              <span className="flex items-center gap-2">
                <Calendar className="text-brand-primary w-4 h-4" /> Study Calendar
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </span>
            </h3>

            <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-bold text-slate-500 uppercase tracking-widest mb-2">
              <span>S</span><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span>
            </div>
            
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                const info = getStudyDayInfo(cell.day);
                const isToday = cell.day === new Date().getDate();
                
                return (
                  <div key={cell.key} className="relative group/day aspect-square flex items-center justify-center">
                    {cell.day ? (
                      <>
                        <span className={`w-7 h-7 flex items-center justify-center rounded-full text-[10px] transition-all ${
                          info
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/35 font-extrabold shadow-sm shadow-emerald-500/5 cursor-help'
                            : isToday
                            ? 'bg-brand-primary/10 text-brand-primary border border-brand-primary/20 font-bold'
                            : 'text-slate-400 hover:bg-white/5'
                        }`}>
                          {cell.day}
                        </span>
                        
                        {info && (
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 bg-slate-950/95 border border-white/10 text-[9px] text-white font-bold rounded-lg shadow-2xl opacity-0 group-hover/day:opacity-100 transition whitespace-nowrap z-50 pointer-events-none">
                            {info.durationMins} mins studied ({info.count} {info.count === 1 ? 'session' : 'sessions'})
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="w-7 h-7" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Card 2: Achievements & Timeline Logs */}
          <div className={`p-6 rounded-[24px] border ${
            theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div>
              <h3 className="font-extrabold text-sm flex items-center gap-2 mb-4">
                <Award className="text-brand-secondary w-4 h-4" /> Study Achievements
              </h3>
              <div className="space-y-3 mb-6">
                {achievementsList.map((ach, idx) => (
                  <div key={idx} className="p-3 bg-white/[0.02] border border-white/5 rounded-2xl space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-lg bg-${ach.color}-500/10 text-${ach.color}-400 border border-${ach.color}-500/20`}>
                          {ach.icon}
                        </div>
                        <div>
                          <h5 className="font-extrabold text-xs text-slate-200">{ach.title}</h5>
                          <p className="text-[9px] text-slate-400 font-medium leading-normal">{ach.desc}</p>
                        </div>
                      </div>
                      <span className={`text-[9px] font-extrabold text-${ach.color}-400 uppercase tracking-wider whitespace-nowrap shrink-0`}>
                        {ach.valueStr}
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="w-full bg-slate-800 rounded-full h-1 overflow-hidden">
                        <div 
                          className={`h-full rounded-full bg-gradient-to-r ${
                            ach.color === 'indigo' ? 'from-indigo-500 to-violet-500' :
                            ach.color === 'cyan' ? 'from-cyan-500 to-blue-500' :
                            ach.color === 'amber' ? 'from-amber-500 to-orange-500' :
                            'from-emerald-500 to-teal-500'
                          }`}
                          style={{ width: `${ach.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="font-extrabold text-sm flex items-center gap-2 mb-4 border-t border-white/[0.03] pt-4">
                <Activity className="text-brand-primary w-4 h-4" /> Study Timeline Logs
              </h3>
              <div className="relative ml-2.5 space-y-4">
                {timelineEvents.length === 0 ? (
                  <p className="text-xs text-slate-500 font-semibold italic pl-1 py-2">
                    No timeline logs recorded yet. Events will appear here once you start studying.
                  </p>
                ) : (
                  <div className="relative border-l border-white/[0.05] pl-4 space-y-4">
                    {timelineEvents.slice(0, 4).map((evt, idx) => (
                      <div key={idx} className="relative">
                        {/* Indicator Dot */}
                        <span className={`absolute -left-[21px] top-1 h-2 w-2 rounded-full border ${
                          evt.type === 'start' ? 'bg-violet-400 border-violet-400/20' :
                          evt.type === 'alert' ? 'bg-rose-500 border-rose-500/20' :
                          evt.type === 'yawn' ? 'bg-amber-400 border-amber-400/20' :
                          evt.type === 'improved' ? 'bg-cyan-400 border-cyan-400/20' :
                          'bg-emerald-400 border-emerald-400/20'
                        }`} />
                        
                        <div className="space-y-0.5">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-bold text-slate-200">{evt.title}</span>
                            <span className="text-slate-500 font-semibold">{evt.time}</span>
                          </div>
                          <p className="text-[9px] text-slate-400 leading-normal font-medium">{evt.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Recent Sessions Table */}
      <div className={`p-6 rounded-[24px] border ${
        theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <Activity className="text-brand-primary w-4 h-4" /> Recent Focus Sessions Logs
          </h3>
          <div className="flex items-center gap-3 self-end sm:self-auto w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search sessions..."
              value={sessionSearch}
              onChange={(e) => {
                setSessionSearch(e.target.value);
                setSessionPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs border focus:outline-none focus:border-brand-primary transition-all w-full sm:w-48 ${
                theme === 'dark' ? 'bg-[#1E1E1E]/60 border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            />
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs font-bold text-brand-primary hover:underline flex items-center gap-0.5 whitespace-nowrap"
            >
              Detailed Analytics <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        {filteredSessions.length === 0 ? (
          <p className="text-xs opacity-60 py-6 text-center">
            {sessions.length === 0 
              ? "No study sessions recorded yet. Start a study session above to begin tracking!" 
              : "No study sessions matched your search criteria."}
          </p>
        ) : (
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto pr-1">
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
                          {session.alertCount} events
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
        )}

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
      </div>
    </div>
  );
};

export default StudentDashboard;
