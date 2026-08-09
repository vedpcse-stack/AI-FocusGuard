import React, { useEffect, useState, useMemo } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  Calendar,
  Clock,
  Award,
  AlertTriangle,
  Download,
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Activity,
  ArrowRight,
  RefreshCw,
  Eye,
  Info
} from 'lucide-react';

const Reports = () => {
  const { user } = useAuth();
  const { theme } = useTheme();

  // State Management
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusFilter, setFocusFilter] = useState('all'); // 'all' | 'high' | 'medium' | 'low'
  const [expandedSessionId, setExpandedSessionId] = useState(null);

  // Fetch reports on mount
  const fetchReports = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/reports/student/${user._id}`);
      setSessions(response.data.sessions || []);
    } catch (err) {
      console.error('Failed to fetch study session reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user]);

  // Format Duration in seconds to a human-readable string
  const formatDuration = (sec) => {
    if (!sec) return '0m';
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    if (hrs > 0) return `${hrs}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
  };

  // Filter & Search Logic
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      // Search matching start time or duration
      const dateStr = new Date(s.startTime).toLocaleDateString().toLowerCase();
      const durationStr = formatDuration(s.duration).toLowerCase();
      const matchesSearch = dateStr.includes(searchQuery.toLowerCase()) || durationStr.includes(searchQuery.toLowerCase());

      // Focus level matches
      const avgFocus = s.averageFocusScore || 0;
      let matchesFocus = true;
      if (focusFilter === 'high') matchesFocus = avgFocus >= 80;
      else if (focusFilter === 'medium') matchesFocus = avgFocus >= 50 && avgFocus < 80;
      else if (focusFilter === 'low') matchesFocus = avgFocus < 50;

      return matchesSearch && matchesFocus;
    });
  }, [sessions, searchQuery, focusFilter]);

  // Export session data to CSV
  const exportToCSV = (sessionData = null) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (sessionData) {
      // Export detailed logs of a single session
      csvContent += "Timestamp,Focus Score,Productivity Score,Attention Level,Blink Rate,Eye Closure Time,Head Angle,Face Detected\r\n";
      if (sessionData.logs && sessionData.logs.length > 0) {
        sessionData.logs.forEach((log) => {
          csvContent += `${new Date(log.timestamp).toISOString()},${log.focusScore || 0},${log.productivityScore || 0},${log.attentionLevel || 'High'},${log.blinkRate || 0},${log.eyeClosureTime || 0},${log.headAngle || 0},${log.faceDetected}\r\n`;
        });
      } else {
        csvContent += `N/A,${sessionData.averageFocusScore || 0},${sessionData.averageProductivityScore || 0},N/A,N/A,N/A,N/A,N/A\r\n`;
      }
    } else {
      // Export all summary sessions
      csvContent += "Date,Start Time,End Time,Duration (sec),Avg Focus,Avg Productivity,Blinks,Drowsiness Alerts,Yawns,Total Warnings\r\n";
      filteredSessions.forEach((s) => {
        csvContent += `${new Date(s.startTime).toLocaleDateString()},${new Date(s.startTime).toLocaleTimeString()},${s.endTime ? new Date(s.endTime).toLocaleTimeString() : 'N/A'},${s.duration || 0},${s.averageFocusScore || 0},${s.averageProductivityScore || 0},${s.blinkCount || 0},${s.sleepCount || 0},${s.sirenCount || 0},${s.alertCount || 0}\r\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", sessionData ? `focusguard_session_detail_${sessionData._id}.csv` : "focusguard_study_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleExpandSession = (id) => {
    setExpandedSessionId(expandedSessionId === id ? null : id);
  };

  return (
    <div className="space-y-8 pb-12">
      
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-brand-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
            <FileText className="w-3.5 h-3.5" /> Performance Archives
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-white text-slate-900">
            Study Session Reports
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Detailed transcripts, timeline events, and CSV exports for completed study cycles.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchReports}
            className={`p-3 rounded-2xl border transition-all cursor-pointer ${
              theme === 'dark' 
                ? 'bg-[#1E1E1E]/40 border-white/[0.05] hover:bg-white/5 text-slate-300' 
                : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600 shadow-sm'
            }`}
            title="Refresh logs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => exportToCSV(null)}
            className="btn-gradient px-5 py-3 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-md"
          >
            <Download className="w-4 h-4" /> Export Report (CSV)
          </button>
        </div>
      </div>

      {/* Filter and Search Section */}
      <div className={`p-4 rounded-[22px] border flex flex-col md:flex-row gap-4 items-center justify-between ${
        theme === 'dark' ? 'bg-[#1E1E1E]/30 border-white/[0.04]' : 'bg-white border-slate-200/80 shadow-sm'
      }`}>
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search reports by date or duration..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs border focus:outline-none transition-all ${
              theme === 'dark'
                ? 'bg-black/25 border-white/[0.05] text-white focus:border-brand-primary/45'
                : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-brand-primary'
            }`}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs font-semibold text-slate-400 whitespace-nowrap">Focus Level:</span>
          <select
            value={focusFilter}
            onChange={(e) => setFocusFilter(e.target.value)}
            className={`px-4 py-2.5 rounded-xl text-xs border focus:outline-none transition-all w-full md:w-auto ${
              theme === 'dark'
                ? 'bg-black/25 border-white/[0.05] text-white focus:border-brand-primary/45'
                : 'bg-slate-50 border-slate-200 text-slate-950 focus:border-brand-primary'
            }`}
          >
            <option value="all">All Focus Scores</option>
            <option value="high">High (&gt;80%)</option>
            <option value="medium">Medium (50% - 80%)</option>
            <option value="low">Low (&lt;50%)</option>
          </select>
        </div>
      </div>

      {/* Main Reports Table */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 rounded-2xl bg-white/[0.03] animate-pulse border border-white/[0.03]" />
          ))}
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className={`p-12 text-center rounded-[28px] border ${
          theme === 'dark' ? 'bg-[#1E1E1E]/20 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
        }`}>
          <FileText className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="font-extrabold text-lg">No sessions archived</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2 leading-relaxed">
            No study sessions matched your current filters or searches. Complete focus sessions on the Study page to archive reports.
          </p>
        </div>
      ) : (
        <div className={`border overflow-hidden rounded-[28px] ${
          theme === 'dark' ? 'border-white/[0.04] bg-[#1E1E1E]/20' : 'border-slate-200 bg-white shadow-sm'
        }`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={`border-b border-brand-border text-[10px] font-black uppercase tracking-wider ${
                  theme === 'dark' ? 'bg-white/[0.01] text-slate-400' : 'bg-slate-50/50 text-slate-500'
                }`}>
                  <th className="py-4.5 px-6">Session Date</th>
                  <th className="py-4.5 px-6">Duration</th>
                  <th className="py-4.5 px-6 text-center">Avg Focus</th>
                  <th className="py-4.5 px-6 text-center">Avg Productivity</th>
                  <th className="py-4.5 px-6 text-center">Blinks/Alerts</th>
                  <th className="py-4.5 px-6 text-center">Status</th>
                  <th className="py-4.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border text-xs font-semibold">
                {filteredSessions.map((session) => {
                  const isExpanded = expandedSessionId === session._id;
                  const dateStr = new Date(session.startTime).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  });
                  const timeStr = new Date(session.startTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <React.Fragment key={session._id}>
                      <tr className={`transition-colors ${
                        isExpanded 
                          ? (theme === 'dark' ? 'bg-white/[0.02]' : 'bg-slate-50/30') 
                          : (theme === 'dark' ? 'hover:bg-white/[0.01]' : 'hover:bg-slate-50/20')
                      }`}>
                        <td className="py-5 px-6">
                          <div className="flex flex-col">
                            <span className="font-extrabold text-slate-800 dark:text-white">{dateStr}</span>
                            <span className="text-[10px] text-slate-400 mt-0.5">{timeStr}</span>
                          </div>
                        </td>
                        <td className="py-5 px-6 font-mono text-slate-500 dark:text-slate-400">
                          {formatDuration(session.duration)}
                        </td>
                        <td className="py-5 px-6 text-center font-extrabold text-brand-primary">
                          {Math.round(session.averageFocusScore || 0)}%
                        </td>
                        <td className="py-5 px-6 text-center font-extrabold text-brand-secondary">
                          {Math.round(session.averageProductivityScore || 0)}%
                        </td>
                        <td className="py-5 px-6 text-center">
                          <div className="flex items-center justify-center gap-1.5 font-mono text-[10px]">
                            <span className="bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-md">
                              {session.blinkCount || 0} blinks
                            </span>
                            <span className="bg-red-500/10 text-red-500 px-2 py-0.5 rounded-md">
                              {session.sleepCount || 0} drowsiness
                            </span>
                          </div>
                        </td>
                        <td className="py-5 px-6 text-center">
                          <span className={`px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-extrabold ${
                            (session.averageFocusScore || 0) >= 80 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : (session.averageFocusScore || 0) >= 50
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            {(session.averageFocusScore || 0) >= 80 ? 'Optimal' : (session.averageFocusScore || 0) >= 50 ? 'Warning' : 'Fatigued'}
                          </span>
                        </td>
                        <td className="py-5 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => toggleExpandSession(session._id)}
                              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                                theme === 'dark'
                                  ? 'bg-[#1E1E1E]/40 border-white/[0.05] hover:bg-white/5 text-slate-300'
                                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                              }`}
                            >
                              <span className="text-[10px] font-bold">Details</span>
                              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Session Breakdown */}
                      <AnimatePresence>
                        {isExpanded && (
                          <tr>
                            <td colSpan="7" className={`p-6 border-b border-brand-border ${
                              theme === 'dark' ? 'bg-black/10' : 'bg-slate-50/10'
                            }`}>
                              <motion.div
                                initial={{ opacity: 0, y: -8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="space-y-6"
                              >
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
                                  <div className={`p-4 rounded-2xl border ${
                                    theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                                  }`}>
                                    <span className="text-[9px] uppercase text-slate-400 font-extrabold block">Warnings Triggered</span>
                                    <span className="text-lg font-black dark:text-white text-slate-900 mt-1 block">
                                      {session.alertCount || 0} times
                                    </span>
                                  </div>
                                  <div className={`p-4 rounded-2xl border ${
                                    theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                                  }`}>
                                    <span className="text-[9px] uppercase text-slate-400 font-extrabold block">Audio Alarms Alerted</span>
                                    <span className="text-lg font-black dark:text-white text-slate-900 mt-1 block">
                                      {session.sirenCount || 0} sirens
                                    </span>
                                  </div>
                                  <div className={`p-4 rounded-2xl border ${
                                    theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                                  }`}>
                                    <span className="text-[9px] uppercase text-slate-400 font-extrabold block">Total Blink Count</span>
                                    <span className="text-lg font-black dark:text-white text-slate-900 mt-1 block">
                                      {session.blinkCount || 0} blinks
                                    </span>
                                  </div>
                                  <div className={`p-4 rounded-2xl border ${
                                    theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200 shadow-sm'
                                  }`}>
                                    <span className="text-[9px] uppercase text-slate-400 font-extrabold block">Export Log Transcripts</span>
                                    <button
                                      onClick={() => exportToCSV(session)}
                                      className="mt-2 text-[10px] font-black text-brand-primary hover:underline flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Download className="w-3.5 h-3.5" /> Save Log Data (.csv)
                                    </button>
                                  </div>
                                </div>

                                <div className="border-t border-brand-border pt-4">
                                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-brand-primary animate-pulse" /> Telemetry Timeline logs
                                  </h4>
                                  {session.logs && session.logs.length > 0 ? (
                                    <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                      {session.logs.map((log, index) => (
                                        <div key={index} className={`flex items-center justify-between p-2.5 rounded-xl border text-[11px] ${
                                          theme === 'dark' ? 'bg-black/20 border-white/[0.03]' : 'bg-white border-slate-200/80 shadow-sm'
                                        }`}>
                                          <div className="flex items-center gap-3">
                                            <span className="text-slate-400 font-mono">
                                              {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-extrabold uppercase ${
                                              log.attentionLevel === 'High' 
                                                ? 'bg-emerald-500/10 text-emerald-400' 
                                                : log.attentionLevel === 'Medium'
                                                ? 'bg-amber-500/10 text-amber-400'
                                                : 'bg-red-500/10 text-red-500'
                                            }`}>
                                              {log.attentionLevel} Attention
                                            </span>
                                          </div>

                                          <div className="flex items-center gap-4 text-right">
                                            <span>Focus: <strong className="text-brand-primary">{Math.round(log.focusScore)}%</strong></span>
                                            <span>Prod: <strong className="text-brand-secondary">{Math.round(log.productivityScore)}%</strong></span>
                                            <span className="text-slate-400">Head Pose: <strong className="dark:text-white text-slate-900">{log.headAngle.toFixed(1)}°</strong></span>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="text-left text-slate-400 italic text-[11px] p-2 flex items-center gap-2">
                                      <Info className="w-3.5 h-3.5" /> No specific log frames are saved for this session.
                                    </div>
                                  )}
                                </div>

                              </motion.div>
                            </td>
                          </tr>
                        )}
                      </AnimatePresence>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};

export default Reports;
