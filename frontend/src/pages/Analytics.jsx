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
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  RadialBarChart,
  RadialBar
} from 'recharts';
import {
  Brain,
  Clock,
  Eye,
  AlertTriangle,
  Smile,
  Flame,
  TrendingUp,
  Target,
  Activity,
  Calendar,
  Coffee,
  Droplet,
  Zap,
  ChevronRight,
  Info,
  Sparkles,
  Play,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  Compass,
  ArrowRight
} from 'lucide-react';

const Analytics = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Chart Stroke Colors depending on Theme
  const chartStroke = theme === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(15,23,42,0.4)';
  const gridStroke = theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.06)';
  const polarGridStroke = theme === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.09)';
  const polarAngleStroke = theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(15,23,42,0.5)';
  const polarRadiusStroke = theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(15,23,42,0.18)';
  
  // States
  const [reports, setReports] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sleepAlerts, setSleepAlerts] = useState([]);
  const [goal, setGoal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('7d'); // '7d' | '30d' | 'all'
  const [activeMetricTab, setActiveMetricTab] = useState('overview');
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const reportRes = await api.get(`/reports/student/${user._id}`);
        setReports(reportRes.data.reports || []);
        setSessions(reportRes.data.sessions || []);
        setSleepAlerts(reportRes.data.sleepAlerts || []);
        setGoal(reportRes.data.goal || null);
      } catch (err) {
        console.error('Failed to fetch analytics metrics:', err);
      } finally {
        // Add a slight delay for entry skeleton animation demo
        setTimeout(() => {
          setLoading(false);
        }, 800);
      }
    };
    fetchAnalytics();
  }, [user]);

  // --- MOCK FALLBACK DATA (If DB is empty/new user) ---
  const mockReports = useMemo(() => [
    { date: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 7200, averageFocusScore: 88, alertCount: 1, sessionCount: 2 },
    { date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 5400, averageFocusScore: 82, alertCount: 0, sessionCount: 1 },
    { date: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 9000, averageFocusScore: 91, alertCount: 2, sessionCount: 3 },
    { date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 3600, averageFocusScore: 78, alertCount: 1, sessionCount: 1 },
    { date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 10800, averageFocusScore: 94, alertCount: 0, sessionCount: 2 },
    { date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(), totalStudyTime: 8100, averageFocusScore: 89, alertCount: 1, sessionCount: 2 },
    { date: new Date().toISOString(), totalStudyTime: 9600, averageFocusScore: 92, alertCount: 0, sessionCount: 2 }
  ], []);

  const mockSessions = useMemo(() => [
    {
      _id: 's1',
      startTime: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      endTime: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      duration: 3600,
      averageFocusScore: 92,
      averageProductivityScore: 89,
      blinkCount: 780,
      alertCount: 0,
      sleepCount: 0,
      sirenCount: 0,
      logs: Array.from({ length: 12 }, (_, i) => ({
        timestamp: new Date(Date.now() - (3 * 3600 - i * 300) * 1000).toISOString(),
        blinkRate: 11 + Math.sin(i) * 2,
        eyeClosureTime: i === 4 ? 0.8 : 0.05,
        headAngle: -5 + Math.sin(i) * 12,
        faceDetected: true,
        focusScore: 88 + Math.cos(i) * 8,
        productivityScore: 85 + Math.cos(i) * 7,
        attentionLevel: i % 4 === 0 ? 'Medium' : 'High'
      }))
    },
    {
      _id: 's2',
      startTime: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      endTime: new Date(Date.now() - 22.5 * 24 * 3600 * 1000).toISOString(),
      duration: 5400,
      averageFocusScore: 85,
      averageProductivityScore: 80,
      blinkCount: 1100,
      alertCount: 2,
      sleepCount: 1,
      sirenCount: 1,
      logs: Array.from({ length: 18 }, (_, i) => ({
        timestamp: new Date(Date.now() - (24 * 3600 - i * 300) * 1000).toISOString(),
        blinkRate: 13 + Math.cos(i) * 3,
        eyeClosureTime: i === 10 ? 2.5 : 0.08,
        headAngle: i === 8 ? 22 : -10 + Math.sin(i) * 15,
        faceDetected: i !== 14,
        focusScore: i === 10 ? 20 : 80 + Math.sin(i) * 12,
        productivityScore: i === 10 ? 15 : 75 + Math.sin(i) * 10,
        attentionLevel: i === 10 ? 'Low' : (i % 5 === 0 ? 'Medium' : 'High')
      }))
    }
  ], []);

  // Use DB data if present, otherwise merge/fallback to mock data depending on showDemo
  const reportsData = useMemo(() => {
    return reports.length > 0 ? reports : (showDemo ? mockReports : []);
  }, [reports, showDemo, mockReports]);

  const sessionsData = useMemo(() => {
    return sessions.length > 0 ? sessions : (showDemo ? mockSessions : []);
  }, [sessions, showDemo, mockSessions]);

  // Filter based on timeframe
  const filteredReports = useMemo(() => {
    const daysToKeep = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 365;
    return [...reportsData]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-daysToKeep);
  }, [reportsData, timeframe]);

  // --- STATS COMPUTATION & DERIVATIONS ---
  const stats = useMemo(() => {
    const latestReport = reportsData[0] || null;
    
    // Focus Score
    const focusScore = latestReport ? latestReport.averageFocusScore : 92;
    const focusTrend = latestReport && reportsData[1] 
      ? latestReport.averageFocusScore - reportsData[1].averageFocusScore 
      : 4.2;

    // Study Time (Today)
    const todayStudySecs = latestReport ? latestReport.totalStudyTime : 9600;
    const todayStudyMins = Math.round(todayStudySecs / 60);

    // Blinks
    const totalBlinks = sessionsData.reduce((acc, s) => acc + (s.blinkCount || 0), 0);
    const avgBlinkRate = sessionsData.length > 0 
      ? Math.round(sessionsData.reduce((acc, s) => {
          const sLogs = s.logs || [];
          const logAvg = sLogs.length > 0 ? sLogs.reduce((sum, l) => sum + (l.blinkRate || 0), 0) / sLogs.length : 12;
          return acc + logAvg;
        }, 0) / sessionsData.length)
      : 13;

    // Alerts
    const sleepAlertsCount = sleepAlerts.length > 0 
      ? sleepAlerts.length 
      : sessionsData.reduce((acc, s) => acc + (s.sleepCount || 0), 0);

    // Streak
    let streak = 0;
    const sortedForStreak = [...reportsData].sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sortedForStreak.length > 0) {
      let currentExpected = new Date();
      currentExpected.setHours(0,0,0,0);
      
      const lastStudiedDate = new Date(sortedForStreak[0].date);
      lastStudiedDate.setHours(0,0,0,0);

      // If studied today or yesterday, start calculating
      if (currentExpected.getTime() - lastStudiedDate.getTime() <= 24 * 3600 * 1000) {
        let expectedTime = lastStudiedDate.getTime();
        for (let i = 0; i < sortedForStreak.length; i++) {
          const rDate = new Date(sortedForStreak[i].date);
          rDate.setHours(0,0,0,0);
          if (rDate.getTime() === expectedTime && sortedForStreak[i].totalStudyTime > 0) {
            streak++;
            expectedTime -= 24 * 3600 * 1000;
          } else if (rDate.getTime() < expectedTime) {
            break;
          }
        }
      }
    }
    if (streak === 0 && reports.length === 0) streak = 7; // Mock streak fallback

    // Average Emotion derivation
    let focusedCount = 0;
    let happyCount = 0;
    let neutralCount = 0;
    let sleepyCount = 0;
    let sadCount = 0;
    let logTotal = 0;

    sessionsData.forEach(s => {
      (s.logs || []).forEach(l => {
        logTotal++;
        const f = l.focusScore || 100;
        const p = l.productivityScore || 100;
        const ect = l.eyeClosureTime || 0;

        if (f >= 85) focusedCount++;
        else if (f >= 72 && p >= 72) happyCount++;
        else if (f >= 55) neutralCount++;
        else if (ect > 0.4 || l.attentionLevel === 'Low') sleepyCount++;
        else sadCount++;
      });
    });

    if (logTotal === 0) {
      focusedCount = 60; happyCount = 15; neutralCount = 15; sleepyCount = 7; sadCount = 3; logTotal = 100;
    }

    const emotionPercentages = {
      Focused: Math.round((focusedCount / logTotal) * 100),
      Happy: Math.round((happyCount / logTotal) * 100),
      Neutral: Math.round((neutralCount / logTotal) * 100),
      Sleepy: Math.round((sleepyCount / logTotal) * 100),
      Sad: Math.round((sadCount / logTotal) * 100),
    };

    // Find highest percentage emotion
    const dominantEmotion = Object.entries(emotionPercentages).reduce((a, b) => a[1] > b[1] ? a : b)[0];

    return {
      focusScore,
      focusTrend,
      todayStudyMins,
      totalBlinks,
      avgBlinkRate,
      sleepAlertsCount,
      streak,
      dominantEmotion,
      emotionPercentages
    };
  }, [reportsData, sessionsData, sleepAlerts]);

  // AI Focus Score Rating Descriptor
  const scoreRating = useMemo(() => {
    const s = stats.focusScore;
    if (s >= 90) return { label: 'Excellent', text: 'Excellent Focus Today 🚀', color: 'text-emerald-400', glow: 'shadow-emerald-500/20' };
    if (s >= 75) return { label: 'Good', text: 'Great Study Performance! 👍', color: 'text-brand-primary', glow: 'shadow-brand-primary/20' };
    if (s >= 55) return { label: 'Average', text: 'Moderate Attention Logged ⏰', color: 'text-amber-400', glow: 'shadow-amber-500/20' };
    return { label: 'Poor', text: 'Struggling to Focus. Take a Break! 😴', color: 'text-rose-400', glow: 'shadow-rose-500/20' };
  }, [stats.focusScore]);

  // --- CHARTS FORMATTING ---
  
  // 1. Focus Trend Chart
  const focusTrendData = useMemo(() => {
    return filteredReports.map(r => ({
      date: new Date(r.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      focus: r.averageFocusScore
    }));
  }, [filteredReports]);

  // 2. Study Time Chart
  const studyTimeData = useMemo(() => {
    return filteredReports.map(r => ({
      date: new Date(r.date).toLocaleDateString('en-US', { weekday: 'short' }),
      hours: Math.round((r.totalStudyTime / 3600) * 10) / 10
    }));
  }, [filteredReports]);

  // 3. Blink Statistics Semi-circular Gauge
  const blinkGaugeData = useMemo(() => {
    const br = stats.avgBlinkRate;
    return [
      { name: 'Average Rate', value: br, fill: br > 16 ? '#EF4444' : br > 11 ? '#10B981' : '#06B6D4' }
    ];
  }, [stats.avgBlinkRate]);

  // 4. Yawn Statistics (Donut Chart)
  const yawnChartData = useMemo(() => {
    const sleepT = stats.sleepAlertsCount;
    // Map simulated yawn events as derived from sirens/sleepCount
    const mockYawns = sessionsData.reduce((acc, s) => acc + (s.sirenCount || 0) * 2 + (s.sleepCount || 0), 0) || 3;
    return [
      { name: 'Yawn Incidents', value: mockYawns, color: '#F59E0B' },
      { name: 'Drowsiness Spikes', value: sleepT, color: '#EF4444' },
      { name: 'Attentive Period', value: Math.max(20, 100 - mockYawns - sleepT), color: '#4F46E5' }
    ];
  }, [stats.sleepAlertsCount, sessionsData]);

  // 5. Head Rotation Radar Chart
  const headRotationData = useMemo(() => {
    let left = 0, right = 0, center = 0, up = 0, down = 0;
    let logCount = 0;
    
    sessionsData.forEach(s => {
      (s.logs || []).forEach(l => {
        logCount++;
        const angle = l.headAngle || 0;
        const face = l.faceDetected;

        if (!face) {
          down += 2; // Face out of frame is typically looking down or away
        } else {
          if (angle < -12) left++;
          else if (angle > 12) right++;
          else center++;

          if (Math.abs(angle) > 18) up++;
        }
      });
    });

    if (logCount === 0) {
      return [
        { subject: 'Center', A: 80, fullMark: 100 },
        { subject: 'Left', A: 12, fullMark: 100 },
        { subject: 'Right', A: 10, fullMark: 100 },
        { subject: 'Up', A: 4, fullMark: 100 },
        { subject: 'Down', A: 6, fullMark: 100 },
      ];
    }

    const total = left + right + center + up + down;
    return [
      { subject: 'Center', A: Math.round((center / total) * 100), fullMark: 100 },
      { subject: 'Left', A: Math.round((left / total) * 100), fullMark: 100 },
      { subject: 'Right', A: Math.round((right / total) * 100), fullMark: 100 },
      { subject: 'Up', A: Math.round((up / total) * 100), fullMark: 100 },
      { subject: 'Down', A: Math.round((down / total) * 100), fullMark: 100 },
    ];
  }, [sessionsData]);

  // 6. Emotion Distribution
  const emotionChartData = useMemo(() => {
    return Object.entries(stats.emotionPercentages).map(([name, val]) => {
      let color = '#4F46E5';
      if (name === 'Focused') color = '#10B981';
      else if (name === 'Happy') color = '#06B6D4';
      else if (name === 'Neutral') color = '#F59E0B';
      else if (name === 'Sleepy') color = '#8B5CF6';
      else if (name === 'Sad') color = '#EF4444';

      return { name, value: val, color };
    });
  }, [stats.emotionPercentages]);

  // 7. Weekly Focus Heatmap (Last 28 Days Calendar)
  const heatmapDays = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (27 - i));
      const dateStr = date.toDateString();
      const report = reportsData.find(r => new Date(r.date).toDateString() === dateStr);
      const hours = report ? report.totalStudyTime / 3600 : 0;
      const score = report ? report.averageFocusScore : 0;
      return { day: date.getDate(), date, hours, score };
    });
  }, [reportsData]);

  // 8. Hourly Productivity (24h Activity)
  const hourlyProductivityData = useMemo(() => {
    const hourlyProductivity = Array.from({ length: 24 }, (_, hour) => {
      // Find logs inside this hour and average the productivity
      let sum = 0;
      let count = 0;

      sessionsData.forEach(s => {
        (s.logs || []).forEach(l => {
          const lHour = new Date(l.timestamp).getHours();
          if (lHour === hour) {
            sum += l.productivityScore || 80;
            count++;
          }
        });
      });

      // Default circadian curve if no real data points for the hour
      if (count === 0) {
        // High focus in morning (10 AM = 90) and evening (5 PM = 85), low at night/afternoon
        let val = 75;
        if (hour >= 9 && hour <= 12) val = 88 + Math.sin(hour) * 3;
        else if (hour >= 15 && hour <= 18) val = 84 + Math.cos(hour) * 2;
        else if (hour >= 22 || hour <= 5) val = 40 + Math.sin(hour) * 5;
        return { hour: `${hour}:00`, score: Math.round(val) };
      }

      return { hour: `${hour}:00`, score: Math.round(sum / count) };
    });
    return hourlyProductivity;
  }, [sessionsData]);

  // 9. Study Timeline events
  const timelineEvents = useMemo(() => {
    const latestSession = sessionsData[0];
    if (!latestSession) return [];

    const events = [];
    const sTime = new Date(latestSession.startTime);
    
    // Start Event
    events.push({
      time: sTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: 'Session Commenced',
      desc: `Study cycle started with focus set at 100%`,
      type: 'start'
    });

    let loggedAlert = false;
    let loggedPeak = false;

    (latestSession.logs || []).forEach((l, idx) => {
      const timeStr = new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      if (l.eyeClosureTime > 1.5 && !loggedAlert) {
        events.push({
          time: timeStr,
          title: 'Drowsiness Warning',
          desc: 'Sleep threat intercepted. Alarm signal dispatched.',
          type: 'alert'
        });
        loggedAlert = true;
      }
      
      if (l.focusScore > 94 && !loggedPeak && idx > 2) {
        events.push({
          time: timeStr,
          title: 'Peak Attention State',
          desc: `AI detected peak attention velocity of ${Math.round(l.focusScore)}%`,
          type: 'peak'
        });
        loggedPeak = true;
      }
    });

    // End Event
    const eTime = latestSession.endTime ? new Date(latestSession.endTime) : new Date(sTime.getTime() + latestSession.duration * 1000);
    events.push({
      time: eTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      title: 'Session Concluded',
      desc: `Finished cycle. Total study credit: ${Math.round(latestSession.duration / 60)} minutes.`,
      type: 'end'
    });

    return events;
  }, [sessionsData]);

  // Sparkline data for top cards
  const sparklines = useMemo(() => {
    return {
      focus: focusTrendData.slice(-6).map(d => ({ value: d.focus })),
      time: studyTimeData.slice(-6).map(d => ({ value: d.hours })),
      blinks: Array.from({ length: 6 }, (_, i) => ({ value: 10 + Math.sin(i) * 3 })),
      alerts: Array.from({ length: 6 }, (_, i) => ({ value: Math.max(0, 2 - (i % 2)) })),
      emotion: Array.from({ length: 6 }, (_, i) => ({ value: 70 + Math.cos(i) * 15 })),
      streak: Array.from({ length: 6 }, (_, i) => ({ value: 3 + i }))
    };
  }, [focusTrendData, studyTimeData]);

  // Count-up animations for scores
  const [animatedFocusScore, setAnimatedFocusScore] = useState(0);
  useEffect(() => {
    if (loading) return;
    let start = 0;
    const end = stats.focusScore;
    if (start === end) return;
    const duration = 1200;
    const increment = Math.ceil(end / (duration / 16));
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedFocusScore(end);
        clearInterval(timer);
      } else {
        setAnimatedFocusScore(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [stats.focusScore, loading]);

  // Dynamic AI Recommendations
  const aiRecommendations = useMemo(() => {
    const recommendations = [];
    
    // Time Suggestion
    recommendations.push({
      type: 'time',
      icon: <Clock className="text-cyan-400 text-xl" />,
      title: 'Peak Focus Hour',
      desc: 'Concentration density is highest between 9:00 AM – 11:30 AM.',
      highlight: '9:00 AM'
    });

    // Productivity Suggestion
    recommendations.push({
      type: 'productivity',
      icon: <Zap className="text-brand-primary text-xl" />,
      title: 'Peak Productivity',
      desc: 'Average productivity reaches a threshold spike at 45 mins.',
      highlight: '45 Min Limit'
    });

    // Alert Suggestion
    if (stats.sleepAlertsCount > 1) {
      recommendations.push({
        type: 'warning',
        icon: <AlertTriangle className="text-rose-400 text-xl" />,
        title: 'Fatigue Warning',
        desc: 'Fatigue logs detected late-session. Shorter intervals advised.',
        highlight: 'Take Break'
      });
    } else {
      recommendations.push({
        type: 'warning',
        icon: <Coffee className="text-amber-400 text-xl" />,
        title: 'Interval Advice',
        desc: 'Rest intervals recommended every 90 minutes to counter stress.',
        highlight: '90 Min Work'
      });
    }

    // Hydration Suggestion
    recommendations.push({
      type: 'water',
      icon: <Droplet className="text-blue-400 text-xl" />,
      title: 'Hydration Target',
      desc: 'AI recommends taking a hydration break in your next session.',
      highlight: 'Drink Water'
    });

    // Streak and Goal Suggestions
    recommendations.push({
      type: 'goal',
      icon: <Target className="text-emerald-400 text-xl" />,
      title: 'Suggested Goal',
      desc: goal ? `Focus target: ${goal.dailyGoalMinutes} mins.` : 'Suggested target: 120 mins focus work.',
      highlight: goal ? `${goal.dailyGoalMinutes} Mins` : '120 Mins'
    });

    return recommendations;
  }, [stats.sleepAlertsCount, goal]);

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-[#1E1E1E]/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 text-slate-800 dark:text-white p-3 rounded-xl shadow-2xl">
          <p className="text-xs font-bold text-slate-400 mb-1">{label}</p>
          {payload.map((pld, idx) => {
            const isPercent = pld.name.toLowerCase().includes('score') || pld.name.toLowerCase().includes('focus') || pld.name.toLowerCase().includes('emotion') || pld.name.toLowerCase().includes('productivity') || pld.name.toLowerCase().includes('ratio') || pld.name.toLowerCase().includes('level');
            const isHours = pld.name.toLowerCase().includes('hour') || pld.name.toLowerCase().includes('studied') || pld.name.toLowerCase().includes('credit');
            const isBlinks = pld.name.toLowerCase().includes('blink');
            const unit = isPercent ? '%' : isHours ? ' hrs' : isBlinks ? ' blinks/m' : '';
            return (
              <p key={idx} className="text-sm font-semibold" style={{ color: pld.color || pld.fill || (theme === 'dark' ? '#F97316' : '#EA580C') }}>
                {pld.name}: {pld.value}{unit}
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="space-y-8 p-4 md:p-8 animate-pulse">
        {/* Header Skeleton */}
        <div className="space-y-3">
          <div className="h-4 bg-white/5 rounded-full w-24" />
          <div className="h-10 bg-white/5 rounded-2xl w-1/3" />
          <div className="h-4 bg-white/5 rounded-full w-1/2" />
        </div>
        
        {/* Stats Grid Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="min-h-[160px] h-auto bg-white/[0.03] border border-white/[0.04] rounded-3xl p-5 space-y-4">
              <div className="h-4 bg-white/5 rounded-full w-2/3" />
              <div className="h-8 bg-white/5 rounded-2xl w-1/2" />
              <div className="h-3 bg-white/5 rounded-full w-3/4" />
            </div>
          ))}
        </div>

        {/* Charts Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="h-96 bg-white/[0.03] border border-white/[0.04] rounded-3xl lg:col-span-2 p-6 space-y-4">
            <div className="h-6 bg-white/5 rounded-xl w-1/4" />
            <div className="h-72 bg-white/5 rounded-2xl w-full" />
          </div>
          <div className="h-96 bg-white/[0.03] border border-white/[0.04] rounded-3xl p-6 space-y-4">
            <div className="h-6 bg-white/5 rounded-xl w-1/3" />
            <div className="h-72 bg-white/5 rounded-2xl w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (reports.length === 0 && sessions.length === 0 && !showDemo) {
    return (
      <div className="space-y-8 pb-16">
        {/* Top Banner Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/[0.04] pb-6">
          <div>
            <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Performance Intel
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
              AI Analytics Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Real-time telemetry, fatigue models, and deep concentration diagnostics.
            </p>
          </div>
        </div>

        {/* Premium Welcome & Empty State Panel */}
        <div className={`p-8 md:p-12 rounded-[28px] border text-center relative overflow-hidden flex flex-col items-center justify-center min-h-[450px] ${
          theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/5 via-brand-secondary/5 to-transparent pointer-events-none" />
          
          {/* Animated Glowing Ring & Brain Icon */}
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary text-4xl shadow-xl shadow-brand-primary/10">
              <Brain className="w-12 h-12 text-brand-primary animate-pulse" />
            </div>
            <div className="absolute -inset-1 rounded-full border border-dashed border-brand-primary/30 animate-[spin_8s_linear_infinite] pointer-events-none" />
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight mb-3">
            No Study Telemetry Recorded Yet
          </h2>
          <p className="text-slate-400 text-xs md:text-sm max-w-lg leading-relaxed mb-8">
            FocusGuard's AI engine analyzes focus scores, eye fatigue (blink rates), posture rotations, and drowsiness levels in real-time. 
            Once you run study sessions, detailed reports, recommendations, and behavior maps will unlock here.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <button
              onClick={() => navigate('/study')}
              className="btn-gradient px-6 py-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg hover:shadow-brand-primary/20"
            >
              <Play className="w-4 h-4" fill="currentColor" /> Start First Study Session
            </button>
            
            <button
              onClick={() => setShowDemo(true)}
              className={`px-6 py-3.5 rounded-2xl text-xs font-bold border transition cursor-pointer ${
                theme === 'dark' 
                  ? 'border-white/10 text-slate-300 bg-white/[0.02] hover:bg-white/5' 
                  : 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100'
              }`}
            >
              Preview Demo Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {showDemo && (
        <div className="p-3.5 rounded-2xl bg-brand-primary/10 border border-brand-primary/25 text-brand-primary flex items-center justify-between text-xs">
          <span className="flex items-center gap-2 font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-brand-primary animate-pulse" /> Viewing Demo Mode Metrics (Mock Telemetry Data)
          </span>
          <button
            onClick={() => setShowDemo(false)}
            className="text-[10px] bg-brand-primary text-white font-extrabold px-3 py-1.5 rounded-xl hover:bg-brand-primary/95 transition cursor-pointer shadow-md shadow-brand-primary/10"
          >
            Exit Demo Mode
          </button>
        </div>
      )}
      
      {/* Top Banner Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/[0.04] pb-6">
        <div>
          <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Performance Intel
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-500 bg-clip-text text-transparent">
            AI Analytics Dashboard
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Real-time telemetry, fatigue models, and deep concentration diagnostics.
          </p>
        </div>

        {/* Quick Timeframe Filter Tabs */}
        <div className="flex items-center gap-4 bg-white/[0.03] border border-white/[0.05] p-1 rounded-xl self-start lg:self-auto">
          {[
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: 'all', label: 'All-Time' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setTimeframe(tab.id)}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                timeframe === tab.id
                  ? 'bg-brand-primary text-white shadow-[0_4px_12px_rgba(249, 115, 22, 0.35)]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Top Summary Cards Grid */}
      <motion.div 
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-6"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.05 } }
        }}
      >
        {/* Card 1: Focus Score */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(79, 70, 229, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">AI Focus Score</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">{stats.focusScore}%</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-brand-primary/10 text-brand-primary group-hover:bg-brand-primary/20 transition-all duration-300">
              <Brain className="w-5 h-5" />
            </div>
          </div>
          {/* Trend & Sparkline */}
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-emerald-400 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              <ArrowUpRight className="w-3.5 h-3.5" /> +{stats.focusTrend.toFixed(1)}%
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.focus}>
                  <Area type="monotone" dataKey="value" stroke={theme === 'dark' ? '#F97316' : '#EA580C'} strokeWidth={1.5} fill={theme === 'dark' ? 'rgba(249,115,22,0.06)' : 'rgba(234,88,12,0.06)'} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Card 2: Total Study Time */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(6, 182, 212, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Total Study Time</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">
                {Math.floor(stats.todayStudyMins / 60)}h {stats.todayStudyMins % 60}m
              </h3>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-500/20 transition-all duration-300">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-cyan-400 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              <TrendingUp className="w-3.5 h-3.5" /> Peak Today
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.time}>
                  <Area type="monotone" dataKey="value" stroke="#06B6D4" strokeWidth={1.5} fill="rgba(6,182,212,0.06)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Card 3: Blink Count */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(16, 185, 129, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Average Blink Rate</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">{stats.avgBlinkRate}/m</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-500/20 transition-all duration-300">
              <Eye className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-emerald-400 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              Optimal Limits
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.blinks}>
                  <Area type="monotone" dataKey="value" stroke="#10B981" strokeWidth={1.5} fill="rgba(10,185,129,0.06)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Card 4: Sleep Alerts */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(239, 68, 68, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Sleep Alerts</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">{stats.sleepAlertsCount} events</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 group-hover:bg-red-500/20 transition-all duration-300">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-rose-400 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              {stats.sleepAlertsCount === 0 ? 'Optimal state' : 'Fatigue risks'}
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.alerts}>
                  <Area type="monotone" dataKey="value" stroke="#EF4444" strokeWidth={1.5} fill="rgba(239,68,68,0.06)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Card 5: Average Emotion */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(245, 158, 11, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Dominant Emotion</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">{stats.dominantEmotion}</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20 transition-all duration-300">
              <Smile className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-amber-400 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              Stable Focus
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.emotion}>
                  <Area type="monotone" dataKey="value" stroke="#F59E0B" strokeWidth={1.5} fill="rgba(245,158,11,0.06)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>

        {/* Card 6: Streak */}
        <motion.div
          variants={{ hidden: { y: 15, opacity: 0 }, show: { y: 0, opacity: 1 } }}
          whileHover={{ y: -5, borderColor: 'rgba(239, 68, 68, 0.4)' }}
          className="bg-white/[0.03] border border-white/[0.04] p-5 rounded-[22px] flex flex-col justify-between min-h-[160px] h-auto transition-colors relative overflow-hidden group shadow-[0_8px_32px_0_rgba(0,0,0,0.1)] pb-4"
        >
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400">Current Streak</span>
              <h3 className="text-xl sm:text-2xl xl:text-xl 2xl:text-2xl font-black text-white tracking-tight">{stats.streak} Days</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-500 group-hover:bg-orange-500/20 transition-all duration-300">
              <Flame className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 mt-2">
            <span className="text-[10px] sm:text-xs font-bold text-orange-500 flex items-center gap-0.5 shrink-0 truncate max-w-[90px]">
              Top 10% Study Map
            </span>
            <div className="w-20 h-6 shrink-0 opacity-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklines.streak}>
                  <Area type="monotone" dataKey="value" stroke="#F97316" strokeWidth={1.5} fill="rgba(249,115,22,0.06)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-2xl rounded-full pointer-events-none" />
        </motion.div>
      </motion.div>

      {/* Row 2: Focus Gauge (Circular) + AI Insights Panel + Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        
        {/* AI Focus Score Circular Gauge */}
        <div className="bg-white/[0.03] border border-white/[0.04] backdrop-blur-xl p-8 rounded-[24px] flex flex-col justify-center items-center text-center shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 via-cyan-500/5 to-transparent blur-xl pointer-events-none" />
          
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
            <Zap className="w-4 h-4 text-brand-primary" /> Focus Intensity Gauge
          </h3>

          <div className="relative flex justify-center items-center w-48 h-48 mb-6">
            <svg className="w-full h-full transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="96"
                cy="96"
                r="80"
                className="stroke-white/[0.02]"
                strokeWidth="14"
                fill="transparent"
              />
              {/* Foreground circle with glowing gradient */}
              <motion.circle
                cx="96"
                cy="96"
                r="80"
                className="stroke-[url(#focusGradient)]"
                strokeWidth="14"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 80}
                initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 80 - (animatedFocusScore / 100) * (2 * Math.PI * 80) }}
                transition={{ duration: 1.8, ease: 'easeOut' }}
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="focusGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} />
                  <stop offset="50%" stopColor="#06B6D4" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col justify-center items-center">
              <span className="text-5xl font-extrabold text-white tracking-tighter">
                {animatedFocusScore}%
              </span>
              <span className={`text-xs font-bold tracking-wider uppercase mt-1 ${scoreRating.color}`}>
                {scoreRating.label}
              </span>
            </div>
          </div>

          <p className="text-md font-semibold text-slate-200 mt-2">
            {scoreRating.text}
          </p>
          <p className="text-slate-400 text-xs mt-1 max-w-[240px]">
            Calculated from facial expressions, blinks, and structural head posture data.
          </p>
        </div>

        {/* AI Recommendation Insights Panel */}
        <div className="lg:col-span-2 bg-white/[0.03] border border-white/[0.04] backdrop-blur-xl p-8 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" /> FocusCare AI Smart Diagnostics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {aiRecommendations.map((rec, idx) => (
                <div key={idx} className="bg-white/[0.02] border border-white/[0.03] p-4 rounded-2xl flex items-start gap-4 hover:border-white/[0.08] hover:bg-white/[0.04] transition-all">
                  <div className="p-2.5 rounded-xl bg-white/[0.03] shrink-0 border border-white/5">
                    {rec.icon}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-extrabold text-slate-200 uppercase tracking-wide">
                        {rec.title}
                      </h4>
                      <span className="bg-white/5 border border-white/10 text-[9px] font-extrabold px-2 py-0.5 rounded-full text-slate-300 uppercase">
                        {rec.highlight}
                      </span>
                    </div>
                    <p className="text-slate-400 text-xs leading-relaxed">{rec.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 pt-4 border-t border-white/[0.03] flex justify-between items-center text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Info className="w-3.5 h-3.5" /> Recommendation threshold calibrated 4 hours ago.
            </span>
            <button className="text-brand-primary hover:text-indigo-300 font-bold transition flex items-center gap-0.5">
              Force Re-Run <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white/[0.03] border border-white/[0.04] backdrop-blur-xl p-8 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col">
          <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4 text-rose-400" /> Recent Activity
          </h3>
          <div className="flex-1 space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {[
              { text: 'Study session completed (90m)', time: '10 mins ago', type: 'session', color: 'border-cyan-500/30 bg-cyan-500/5' },
              { text: 'Focus velocity improved (+15%)', time: '40 mins ago', type: 'focus', color: 'border-emerald-500/30 bg-emerald-500/5' },
              { text: 'Drowsiness threat intercepted', time: '1 hour ago', type: 'warning', color: 'border-rose-500/30 bg-rose-500/5' },
              { text: 'Streak counter increased to 7 days', time: 'Today', type: 'streak', color: 'border-amber-500/30 bg-amber-500/5' },
              { text: 'Academic advisor viewed session logs', time: 'Yesterday', type: 'view', color: 'border-brand-primary/30 bg-brand-primary/5' }
            ].map((act, idx) => (
              <div key={idx} className={`p-3 rounded-xl border flex justify-between items-center gap-3 ${act.color}`}>
                <div>
                  <p className="text-xs font-semibold text-slate-200">{act.text}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">{act.time}</span>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-400" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Selectors for Visual Categories */}
      <div className="flex gap-2 border-b border-white/[0.04] pb-px">
        {[
          { id: 'overview', label: 'Primary Metrics' },
          { id: 'fatigue', label: 'Fatigue & Facial' },
          { id: 'behavior', label: 'Behavioral maps' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveMetricTab(tab.id)}
            className={`px-6 py-3 border-b-2 font-bold text-xs capitalize transition-all ${
              activeMetricTab === tab.id
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Tab 1: Primary Metrics */}
        {activeMetricTab === 'overview' && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            {/* Focus Trend */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] relative overflow-hidden">
              <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <TrendingUp className="text-brand-primary" /> Attention & Focus Velocity
                </span>
                <span className="text-[10px] font-bold text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/20">
                  Smooth Curve
                </span>
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={focusTrendData}>
                    <defs>
                      <linearGradient id="areaColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="date" stroke={chartStroke} fontSize={10} tickLine={false} />
                    <YAxis domain={[50, 100]} stroke={chartStroke} fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', tracking: 'wider', paddingBottom: '10px' }} />
                    <Area
                      type="monotone"
                      dataKey="focus"
                      name="Focus Score"
                      stroke={theme === 'dark' ? '#F97316' : '#EA580C'}
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#areaColor)"
                      activeDot={{ r: 6, fill: '#06B6D4', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Study Time rounded bar chart */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] relative overflow-hidden">
              <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="text-cyan-400" /> Study Credits (Hours/Day)
                </span>
                <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                  Rounded Columns
                </span>
              </h3>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studyTimeData}>
                    <defs>
                      <linearGradient id="barColor" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#06B6D4" />
                        <stop offset="100%" stopColor={theme === 'dark' ? '#F97316' : '#EA580C'} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="date" stroke={chartStroke} fontSize={10} tickLine={false} />
                    <YAxis stroke={chartStroke} fontSize={10} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                    <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', tracking: 'wider', paddingBottom: '10px' }} />
                    <Bar
                      dataKey="hours"
                      name="Hours Studied"
                      fill="url(#barColor)"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 2: Fatigue & Facial */}
        {activeMetricTab === 'fatigue' && (
          <motion.div
            key="fatigue"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {/* Blink Statistics (Radial Bar Chart) */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
                  <Eye className="text-emerald-400" /> Blink Frequency Scale
                </h3>
                <div className="h-60 flex justify-center items-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadialBarChart
                      cx="50%"
                      cy="50%"
                      innerRadius="65%"
                      outerRadius="90%"
                      barSize={16}
                      data={blinkGaugeData}
                      startAngle={180}
                      endAngle={0}
                    >
                      <RadialBar
                        minAngle={15}
                        background={{ fill: 'rgba(255,255,255,0.02)' }}
                        clockWise
                        dataKey="value"
                      />
                    </RadialBarChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col justify-center items-center mt-12">
                    <span className="text-3xl font-extrabold text-white">{stats.avgBlinkRate}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mt-1">
                      {stats.avgBlinkRate > 16 ? 'Eye Strain' : stats.avgBlinkRate > 11 ? 'Attentive' : 'Optimal'}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                Blink telemetry calculates eye fatigue rates. Standard attention rates map between 12-15 blinks/min.
              </p>
            </div>

            {/* Yawn Statistics (Donut Chart) */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
                  <AlertTriangle className="text-rose-400" /> Fatigue & Yawn Log
                </h3>
                <div className="h-60 flex justify-center items-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={yawnChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {yawnChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col justify-center items-center">
                    <span className="text-2xl font-extrabold text-white">
                      {Math.round((stats.sleepAlertsCount / (sessionsData.length || 1)) * 100) / 100}%
                    </span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">
                      Friction Ratio
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex justify-around text-[10px] font-bold text-slate-300">
                {yawnChartData.map((d, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    {d.name} ({d.value})
                  </span>
                ))}
              </div>
            </div>

            {/* Head Rotation Radar Chart */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)]">
              <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
                <Compass className="text-brand-primary" /> Posture rotation Map
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="75%" data={headRotationData}>
                    <PolarGrid stroke={polarGridStroke} />
                    <PolarAngleAxis dataKey="subject" stroke={polarAngleStroke} fontSize={10} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke={polarRadiusStroke} fontSize={8} />
                    <Radar
                      name="Rotation Time"
                      dataKey="A"
                      stroke={theme === 'dark' ? '#F97316' : '#EA580C'}
                      fill={theme === 'dark' ? '#F97316' : '#EA580C'}
                      fillOpacity={0.25}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab 3: Behavioral maps */}
        {activeMetricTab === 'behavior' && (
          <motion.div
            key="behavior"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Emotion Donut Chart */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
                  <Smile className="text-cyan-400" /> Focus Emotion Spectrum
                </h3>
                <div className="h-60 flex justify-center items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={emotionChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {emotionChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-[9px] font-bold text-slate-400 border-t border-white/[0.03] pt-4">
                {emotionChartData.map((d, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="truncate">{d.name} {d.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 24h Hourly Productivity Chart */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)]">
              <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-6 flex items-center gap-2">
                <Activity className="text-brand-primary" /> Hourly Efficiency Rhythm
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={hourlyProductivityData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                    <XAxis dataKey="hour" stroke={chartStroke} fontSize={9} tickLine={false} interval={4} />
                    <YAxis domain={[30, 100]} stroke={chartStroke} fontSize={9} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="top" height={36} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '9px', fontWeight: 'bold', textTransform: 'uppercase', tracking: 'wider', paddingBottom: '10px' }} />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Productivity Level"
                      stroke="#06B6D4"
                      strokeWidth={3}
                      activeDot={{ r: 6, fill: '#06B6D4', stroke: '#fff', strokeWidth: 2 }}
                      dot={{ r: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly GitHub contribution style Heatmap */}
            <div className="bg-white/[0.03] border border-white/[0.04] p-6 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)] flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-4 flex items-center gap-2">
                  <Calendar className="text-emerald-400" /> Study Grid consistency
                </h3>
                <p className="text-[11px] text-slate-400 mb-6">
                  Telemetry logs matching the last 28 days of focus cycles.
                </p>
                <div className="flex justify-center items-center">
                  <div className="grid grid-cols-7 gap-2.5">
                    {heatmapDays.map((day, idx) => {
                      let bg = 'bg-white/[0.02]';
                      let border = 'border-white/[0.03]';
                      if (day.hours > 0) {
                        if (day.hours < 1) { bg = 'bg-brand-primary/20'; border = 'border-brand-primary/30'; }
                        else if (day.hours < 2.2) { bg = 'bg-brand-primary/40'; border = 'border-brand-primary/50'; }
                        else if (day.hours < 3.5) { bg = 'bg-brand-primary/70'; border = 'border-brand-primary/80'; }
                        else { bg = 'bg-brand-primary shadow-[0_0_12px_rgba(249, 115, 22, 0.35)]'; border = 'border-brand-primary'; }
                      }
                      return (
                        <div
                          key={idx}
                          className={`w-7 h-7 md:w-8 md:h-8 rounded-md ${bg} border ${border} transition-all duration-200 hover:scale-110 cursor-pointer relative group`}
                        >
                          {/* Heatmap block custom hover details popup */}
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-32 p-2 bg-slate-900 border border-white/10 text-[9px] text-white rounded-lg shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 z-30">
                            <p className="font-bold">{new Date(day.date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                            <p className="opacity-80">Study time: {day.hours.toFixed(1)} hrs</p>
                            {day.hours > 0 && <p className="text-cyan-400">Focus Index: {Math.round(day.score)}%</p>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-white/[0.03] pt-4 mt-4">
                <span>Relaxed</span>
                <div className="flex gap-1.5">
                  <span className="w-3.5 h-3.5 rounded bg-white/[0.02] border border-white/[0.03]" />
                  <span className="w-3.5 h-3.5 rounded bg-brand-primary/20" />
                  <span className="w-3.5 h-3.5 rounded bg-brand-primary/40" />
                  <span className="w-3.5 h-3.5 rounded bg-brand-primary/70" />
                  <span className="w-3.5 h-3.5 rounded bg-brand-primary border border-brand-primary" />
                </div>
                <span>Focused</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Row 4: Study Timeline */}
      <div className="bg-white/[0.03] border border-white/[0.04] p-8 rounded-[24px] shadow-[0_8px_32px_0_rgba(0,0,0,0.25)]">
        <h3 className="text-sm font-bold tracking-wider uppercase text-slate-400 mb-8 flex items-center gap-2">
          <Activity className="text-brand-primary" /> Logged Study Session Events Timeline
        </h3>
        
        {timelineEvents.length === 0 ? (
          <p className="text-xs opacity-60 text-center py-6">
            No study sessions detected in the target range. Start focusing to generate timeline records!
          </p>
        ) : (
          <div className="relative border-l border-white/[0.06] pl-6 ml-4 space-y-8">
            {timelineEvents.map((evt, idx) => {
              let dotBg = 'bg-slate-400 border-slate-500';
              let borderClass = 'border-white/[0.04] bg-white/[0.02]';
              
              if (evt.type === 'start') {
                dotBg = 'bg-cyan-500 border-cyan-400';
                borderClass = 'border-cyan-500/10 bg-cyan-500/[0.02]';
              } else if (evt.type === 'alert') {
                dotBg = 'bg-rose-500 border-rose-400 animate-ping';
                borderClass = 'border-rose-500/20 bg-rose-500/[0.02]';
              } else if (evt.type === 'peak') {
                dotBg = 'bg-brand-primary border-brand-primary';
                borderClass = 'border-brand-primary/10 bg-brand-primary/[0.02]';
              } else if (evt.type === 'end') {
                dotBg = 'bg-emerald-500 border-emerald-400';
                borderClass = 'border-emerald-500/10 bg-emerald-500/[0.02]';
              }

              return (
                <div key={idx} className="relative group">
                  {/* Timeline point indicator */}
                  <span className={`absolute -left-[30px] top-1.5 w-4.5 h-4.5 rounded-full border-2 ${dotBg} flex items-center justify-center z-10`} />
                  
                  <div className={`p-4 rounded-2xl border ${borderClass} transition-all duration-300 group-hover:bg-white/[0.04] max-w-xl`}>
                    <div className="flex items-center justify-between gap-4">
                      <h4 className="text-sm font-bold text-slate-200">{evt.title}</h4>
                      <span className="text-[10px] font-bold text-slate-400 bg-white/[0.03] px-2 py-0.5 rounded border border-white/5">
                        {evt.time}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{evt.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default Analytics;
