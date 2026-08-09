import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';
import { SOCKET_URL } from '../config';
import {
  Home,
  Play,
  BarChart2,
  Award,
  FileText,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  Users,
  Activity,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Sparkles,
  Inbox,
  CheckCircle
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [workspaceExpanded, setWorkspaceExpanded] = useState(true);
  const [accountExpanded, setAccountExpanded] = useState(true);
  const [nudgeToast, setNudgeToast] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user) return;

    // Fetch initial notifications
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        setNotifications(res.data || []);
      } catch (err) {
        console.error('Failed to load notifications:', err);
      }
    };
    fetchNotifications();

    // Listen to real-time alerts via socket
    const socket = io(SOCKET_URL, { query: { userId: user._id, role: user.role } });
    socket.emit('join_room', `student_${user._id}`);

    socket.on('new_notification', (newNotif) => {
      setNotifications((prev) => [newNotif, ...prev]);
    });

    socket.on('sleep_alert', (payload) => {
      // Direct warning notification injection
      const localNotif = {
        _id: payload.notificationId || Math.random().toString(),
        type: 'sleep_alert',
        title: payload.alertTitle || 'Drowsiness Warning',
        message: payload.alertMsg || 'Drowsiness warning triggered.',
        read: false,
        createdAt: new Date().toISOString()
      };
      setNotifications((prev) => [localNotif, ...prev]);
    });

    socket.on('parent_nudge', (payload) => {
      setNudgeToast(payload.message || 'Your parent sent you a nudge! Keep going! ❤️');
      setTimeout(() => {
        setNudgeToast(null);
      }, 5000);
    });

    return () => {
      socket.emit('leave_room', `student_${user._id}`);
      socket.disconnect();
    };
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
  };

  const formatRelativeTime = (dateStr) => {
    try {
      const now = new Date();
      const past = new Date(dateStr);
      const diffMs = now - past;
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return past.toLocaleDateString([], { month: 'short', day: 'numeric' });
    } catch (e) {
      return 'Some time ago';
    }
  };

  // Sidebar link config based on roles
  const getNavLinks = () => {
    const studentLinks = [
      { path: '/dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" /> },
      { path: '/study', label: 'Study Session', icon: <Play className="w-5 h-5" /> },
      { path: '/analytics', label: 'Analytics', icon: <BarChart2 className="w-5 h-5" /> },
      { path: '/leaderboard', label: 'Leaderboard', icon: <Award className="w-5 h-5" /> },
      { path: '/reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
      { path: '/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
      { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
    ];

    const parentLinks = [
      { path: '/parent', label: 'Overview', icon: <Home className="w-5 h-5" /> },
      { path: '/leaderboard', label: 'Leaderboard', icon: <Award className="w-5 h-5" /> },
      { path: '/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
      { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
    ];

    const mentorLinks = [
      { path: '/mentor', label: 'Overview', icon: <Users className="w-5 h-5" /> },
      { path: '/leaderboard', label: 'Leaderboard', icon: <Award className="w-5 h-5" /> },
      { path: '/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
      { path: '/settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
    ];

    if (!user) return [];
    if (user.role === 'parent') return parentLinks;
    if (user.role === 'mentor') return mentorLinks;
    return studentLinks;
  };

  const navLinks = getNavLinks();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen flex bg-brand-bg text-brand-text font-sans transition-colors duration-300">
      
      {/* Sidebar - Desktop */}
      <aside
        className={`hidden md:flex flex-col border-r shrink-0 z-30 transition-all duration-300 ease-in-out ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } bg-brand-bgSecondary border-brand-border`}
      >
        {/* Sidebar Header Logo */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-inherit">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Activity className="text-brand-primary text-xl pulse-glow-orange shrink-0" />
            </div>
            {!sidebarCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent truncate"
              >
                FocusGuard
              </motion.span>
            )}
          </Link>
          {!sidebarCollapsed && (
            <button
              onClick={() => setSidebarCollapsed(true)}
              className="p-1 rounded-lg hover:bg-white/5 opacity-40 hover:opacity-100 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* User Badge Info Capsule */}
        <div className="p-4 mx-3 my-6 rounded-2xl bg-brand-primary/[0.03] border border-brand-primary/10 flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg shadow-md shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="overflow-hidden"
            >
              <h4 className="font-bold text-sm truncate">{user?.name}</h4>
              <p className="text-[10px] text-brand-primary font-bold uppercase tracking-wider mt-0.5">
                {user?.role}
              </p>
            </motion.div>
          )}
        </div>

        {/* Sidebar Menu Links */}
        <nav className="flex-1 px-3 space-y-4 overflow-y-auto">
          {/* Section 1: Workspace */}
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <button
                onClick={() => setWorkspaceExpanded(!workspaceExpanded)}
                className={`w-full flex items-center justify-between px-4 py-2 text-[9px] font-black uppercase tracking-widest transition cursor-pointer ${
                  theme === 'dark'
                    ? 'text-slate-400/80 hover:text-slate-200'
                    : 'text-slate-500/80 hover:text-slate-800'
                }`}
              >
                <span>Workspace Portal</span>
                <motion.span
                  animate={{ rotate: workspaceExpanded ? 0 : -90 }}
                  transition={{ duration: 0.15 }}
                  className="shrink-0"
                >
                  <ChevronLeft className="w-2.5 h-2.5 transform rotate-270" />
                </motion.span>
              </button>
            )}
            <AnimatePresence initial={false}>
              {(workspaceExpanded || sidebarCollapsed) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {navLinks.filter(l => ['/dashboard', '/study', '/analytics', '/leaderboard', '/reports', '/parent', '/mentor'].includes(l.path)).map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative ${
                          isActive
                            ? 'text-white font-extrabold shadow-glow-orange'
                            : theme === 'dark'
                            ? 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeSidebarIndicator"
                            className="absolute inset-0 bg-brand-primary rounded-xl z-0"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}
                        <span className={`relative z-10 transition-transform duration-200 group-hover:scale-110 ${
                          isActive 
                            ? 'text-white' 
                            : theme === 'dark'
                            ? 'text-slate-400 group-hover:text-brand-primary'
                            : 'text-slate-500 group-hover:text-brand-primary'
                        }`}>
                          {link.icon}
                        </span>
                        {!sidebarCollapsed && (
                          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 truncate">
                            {link.label}
                          </motion.span>
                        )}
                        {sidebarCollapsed && (
                          <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-950 text-white text-xs font-bold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition pointer-events-none z-50 whitespace-nowrap">
                            {link.label}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Section 2: Account & Settings */}
          <div className="space-y-1">
            {!sidebarCollapsed && (
              <button
                onClick={() => setAccountExpanded(!accountExpanded)}
                className={`w-full flex items-center justify-between px-4 py-2 text-[9px] font-black uppercase tracking-widest transition cursor-pointer ${
                  theme === 'dark'
                    ? 'text-slate-400/80 hover:text-slate-200'
                    : 'text-slate-500/80 hover:text-slate-800'
                }`}
              >
                <span>Account Options</span>
                <motion.span
                  animate={{ rotate: accountExpanded ? 0 : -90 }}
                  transition={{ duration: 0.15 }}
                  className="shrink-0"
                >
                  <ChevronLeft className="w-2.5 h-2.5 transform rotate-270" />
                </motion.span>
              </button>
            )}
            <AnimatePresence initial={false}>
              {(accountExpanded || sidebarCollapsed) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="space-y-1 overflow-hidden"
                >
                  {navLinks.filter(l => ['/profile', '/settings'].includes(l.path)).map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative ${
                          isActive
                            ? 'text-white font-extrabold shadow-glow-orange'
                            : theme === 'dark'
                            ? 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/60'
                        }`}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="activeSidebarIndicator"
                            className="absolute inset-0 bg-brand-primary rounded-xl z-0"
                            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          />
                        )}
                        <span className={`relative z-10 transition-transform duration-200 group-hover:scale-110 ${
                          isActive 
                            ? 'text-white' 
                            : theme === 'dark'
                            ? 'text-slate-400 group-hover:text-brand-primary'
                            : 'text-slate-500 group-hover:text-brand-primary'
                        }`}>
                          {link.icon}
                        </span>
                        {!sidebarCollapsed && (
                          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative z-10 truncate">
                            {link.label}
                          </motion.span>
                        )}
                        {sidebarCollapsed && (
                          <div className="absolute left-full ml-4 px-3 py-1.5 bg-slate-950 text-white text-xs font-bold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition pointer-events-none z-50 whitespace-nowrap">
                            {link.label}
                          </div>
                        )}
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        {/* Sidebar Collapse Expand Toggle button */}
        {sidebarCollapsed && (
          <div className="p-4 flex justify-center border-t border-inherit">
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="p-2 rounded-xl bg-brand-primary/5 text-brand-primary hover:bg-brand-primary/10 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}


      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black z-40 md:hidden"
            />
            {/* Drawer */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 bottom-0 left-0 w-64 z-50 flex flex-col md:hidden border-r shadow-2xl bg-brand-bgSecondary border-brand-border text-brand-text"
            >
              <div className="h-20 flex items-center justify-between px-6 border-b border-inherit">
                <div className="flex items-center gap-3">
                  <Activity className="text-brand-primary text-2xl" />
                  <span className="font-extrabold text-lg bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">
                    FocusGuard
                  </span>
                </div>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 rounded-lg bg-brand-primary/5 text-brand-primary hover:bg-brand-primary/10 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 mx-3 my-6 rounded-2xl bg-brand-primary/[0.03] border border-brand-primary/10 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-lg">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-sm truncate">{user?.name}</h4>
                  <p className="text-[10px] text-brand-primary font-bold uppercase tracking-wider mt-0.5">
                    {user?.role}
                  </p>
                </div>
              </div>

              <nav className="flex-1 px-3 space-y-2 overflow-y-auto pt-4">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-4 px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                        isActive
                          ? 'text-white font-extrabold shadow-glow-orange'
                          : 'text-slate-400 hover:text-white hover:bg-white/[0.03]'
                      }`}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeMobileSidebarIndicator"
                          className="absolute inset-0 bg-brand-primary rounded-xl z-0"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10">{link.icon}</span>
                      <span className="relative z-10">{link.label}</span>
                    </Link>
                  );
                })}
              </nav>


            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header
          className="h-20 flex items-center justify-between px-6 md:px-8 border-b z-20 transition-all bg-brand-bgSecondary/85 border-brand-border backdrop-blur-md"
        >
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2.5 rounded-xl border border-brand-border bg-brand-bgSecondary hover:bg-brand-primary/5 text-brand-textSecondary md:hidden transition"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="hidden sm:block font-bold text-xs text-brand-textSecondary uppercase tracking-widest bg-brand-primary/[0.03] border border-brand-primary/10 px-3.5 py-1.5 rounded-full">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all ${
                theme === 'dark'
                  ? 'border-white/10 hover:bg-white/5 text-yellow-400'
                  : 'border-slate-200 hover:bg-slate-50 text-brand-primary'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Dropdown Menu */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className={`p-2.5 rounded-xl border transition-all relative ${
                  theme === 'dark'
                    ? 'border-white/10 hover:bg-white/5 text-slate-300'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <>
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
                  </>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                    
                    {/* Menu panel */}
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      transition={{ duration: 0.15, ease: 'easeOut' }}
                      className={`absolute right-0 mt-3 w-80 max-h-[460px] rounded-[24px] shadow-2xl border p-4 z-50 flex flex-col backdrop-blur-xl ${
                        theme === 'dark' ? 'bg-[#0F172A]/95 border-white/[0.08]' : 'bg-white/95 border-slate-200 shadow-xl'
                      }`}
                    >
                      {/* Dropdown Header */}
                      <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-white/[0.05]">
                        <h4 className="font-extrabold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                          <Bell className="w-3.5 h-3.5 text-brand-primary" /> Notifications
                        </h4>
                        {unreadCount > 0 && (
                          <button
                            onClick={() => {
                              notifications.filter(n => !n.read).forEach(n => handleMarkAsRead(n._id));
                            }}
                            className="text-[9px] font-black text-brand-primary hover:underline uppercase tracking-wider cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      {/* Dropdown List */}
                      <div className="flex-1 overflow-y-auto space-y-2 py-3 pr-1 max-h-[320px]">
                        {notifications.length === 0 ? (
                          <div className="text-center py-10 text-xs text-slate-400 space-y-2.5">
                            <CheckCircle className="w-8 h-8 mx-auto text-emerald-500 opacity-60 animate-pulse" />
                            <div>
                              <p className="font-bold text-slate-200">System Clear</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">No warnings logged today.</p>
                            </div>
                          </div>
                        ) : (
                          notifications.map((notif) => {
                            const isAlert = notif.type === 'sleep_alert' || notif.type === 'face_alert';
                            return (
                              <div
                                key={notif._id}
                                className={`p-3 rounded-xl border transition-all flex items-start gap-3 relative border-l-4 group ${
                                  notif.read
                                    ? 'bg-transparent border-white/[0.02] border-l-slate-600/30 opacity-60 hover:opacity-100'
                                    : isAlert
                                    ? 'bg-red-500/[0.02] border-white/[0.04] border-l-red-500 hover:bg-red-500/[0.04]'
                                    : 'bg-brand-primary/[0.02] border-white/[0.04] border-l-brand-primary hover:bg-brand-primary/[0.04]'
                                }`}
                              >
                                {/* Left Icon */}
                                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                                  isAlert ? 'bg-red-500/10 text-red-500' : 'bg-brand-primary/10 text-brand-primary'
                                }`}>
                                  {isAlert ? (
                                    <AlertCircle className="w-3.5 h-3.5" />
                                  ) : (
                                    <Inbox className="w-3.5 h-3.5" />
                                  )}
                                </div>

                                {/* Text content */}
                                <div className="flex-1 min-w-0 pr-6 space-y-0.5">
                                  <div className="flex items-center gap-1.5">
                                    <h5 className="font-extrabold text-xs text-slate-200 truncate">{notif.title}</h5>
                                    {!notif.read && (
                                      <span className="w-1.5 h-1.5 bg-brand-primary rounded-full shrink-0 animate-pulse" />
                                    )}
                                  </div>
                                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">{notif.message}</p>
                                  <span className="text-[9px] text-slate-500 font-semibold block mt-1">
                                    {formatRelativeTime(notif.createdAt)}
                                  </span>
                                </div>

                                {/* Dismiss Button */}
                                {!notif.read && (
                                  <button
                                    onClick={() => handleMarkAsRead(notif._id)}
                                    className="absolute top-2 right-2 text-slate-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1 cursor-pointer"
                                    title="Mark as read"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Avatar Capsule */}
            <div className="flex items-center gap-2.5 border-l pl-4 border-inherit mr-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <span className="hidden lg:inline text-xs font-bold truncate max-w-[100px]">{user?.name}</span>
            </div>

            {/* Top Navigation Log Out Button */}
            <button
              type="button"
              onClick={handleLogout}
              className={`p-2.5 rounded-xl border transition-all flex items-center gap-2 cursor-pointer ${
                theme === 'dark'
                  ? 'border-white/10 hover:border-red-500/30 hover:bg-red-500/5 text-slate-300 hover:text-red-400'
                  : 'border-slate-200 hover:border-red-500/30 hover:bg-red-500/5 text-slate-600 hover:text-red-600'
              }`}
              title="Log Out"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-bold">Log Out</span>
            </button>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-brand-bg text-brand-text transition-colors duration-300">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="min-h-full flex flex-col justify-between"
          >
            <div className="flex-1">
              {children}
            </div>

            {/* Minimal Modern Dashboard Footer */}
            <footer className="mt-12 pt-6 border-t border-slate-200 dark:border-white/[0.04] text-[10px] font-bold text-slate-500 uppercase tracking-widest flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span>FocusGuard Portal</span>
                <span className="text-[9px] px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary border border-brand-primary/20 font-black normal-case">
                  v1.2.0
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-6 text-[9px]">
                <Link to="/dashboard" className="hover:text-brand-primary transition">Dashboard</Link>
                <Link to="/analytics" className="hover:text-brand-primary transition">Analytics</Link>
                <Link to="/profile" className="hover:text-brand-primary transition">Profile</Link>
                <Link to="/settings" className="hover:text-brand-primary transition">Settings</Link>
              </div>
              <div>
                <span>© {new Date().getFullYear()} • Dev Team</span>
              </div>
            </footer>
          </motion.div>
        </main>
      </div>

      {/* Interactive Parent Nudge Toast */}
      <AnimatePresence>
        {nudgeToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-6 right-6 z-50 p-5 rounded-2xl border border-brand-primary/30 bg-[#1A1A1E] text-white shadow-2xl flex items-center gap-4 max-w-sm backdrop-blur-md"
          >
            <div className="p-3 bg-brand-primary/10 rounded-xl border border-brand-primary/20 text-brand-primary animate-bounce">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-brand-primary">Parent Nudge received!</h4>
              <p className="text-xs text-slate-200 mt-1 font-medium">{nudgeToast}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DashboardLayout;
