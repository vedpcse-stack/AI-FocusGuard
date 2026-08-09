import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  Eye,
  TrendingUp,
  Zap,
  Users,
  User,
  Sliders,
  Play,
  Activity,
  Cpu,
  Camera,
  Sun,
  Moon,
  Sparkles,
  Lock,
  ArrowRight,
  HelpCircle,
  X,
  Volume2,
  RefreshCw
} from 'lucide-react';
import { FiGithub } from 'react-icons/fi';

const LandingPage = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [activeFaq, setActiveFaq] = useState(null);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [activeDemoStep, setActiveDemoStep] = useState(0);

  const [tiltX, setTiltX] = useState(0);
  const [tiltY, setTiltY] = useState(0);

  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotX = ((centerY - y) / centerY) * 15; 
    const rotY = ((x - centerX) / centerX) * 15; 
    setTiltX(rotX);
    setTiltY(rotY);
  };

  const handleMouseLeave = () => {
    setTiltX(0);
    setTiltY(0);
  };

  const features = [
    {
      icon: <Eye className="text-brand-primary" />,
      title: 'AI Eye Tracking',
      desc: 'Continuously measures eye movement patterns and iris coordinates to verify study attention.',
    },
    {
      icon: <Zap className="text-brand-primary" />,
      title: 'Real-Time Sleep Detection',
      desc: 'Triggers instant alarm alerts and logs warning events if eyes remain closed longer than 2 seconds.',
    },
    {
      icon: <TrendingUp className="text-brand-primary" />,
      title: 'Focus Scoring',
      desc: 'Combines multiple tracking dimensions to deliver a real-time focus percentage index.',
    },
    {
      icon: <Cpu className="text-brand-primary" />,
      title: 'Machine Learning Insights',
      desc: 'Leverages predictive models (Random Forest) to analyze productivity trends and break patterns.',
    },
    {
      icon: <Users className="text-brand-primary" />,
      title: 'Parent & Mentor Portals',
      desc: 'Allows parents and academic advisors to monitor progress, alerts, and detailed reports.',
    },
    {
      icon: <Sliders className="text-brand-primary" />,
      title: 'Custom Settings & Alerts',
      desc: 'Fine-tune alarm thresholds, volume, theme preferences, and notifications parameters.',
    },
  ];

  const faqs = [
    {
      q: 'How does the FocusGuard AI tracking work?',
      a: 'We use MediaPipe Face Mesh inside a Django microservice to calculate physical coordinates like the Eye Aspect Ratio (EAR) and head rotation angles (Pitch and Yaw) from your webcam feed. These features are processed in real-time to check for distractions, blinking rates, and drowsiness.',
    },
    {
      q: 'Is my camera video sent to the cloud?',
      a: 'No. The image frames are processed on the local server endpoint, and no images are stored in the database. Only aggregate numeric performance metrics (like focus scores and blink frequencies) are saved to your profile history.',
    },
    {
      q: 'Can parents monitor study sessions live?',
      a: 'Yes! Using Socket.IO channels, parents can log into their dashboard and see their student\'s live tracking status, attention level, and receive real-time sleep alerts if their student falls asleep.',
    },
    {
      q: 'What backend models does the ML prediction use?',
      a: 'We train a Scikit-Learn Random Forest Regressor on historical student session parameters (blink rates, head angles, alert counts, and duration) to calculate customized focus and productivity index predictions.',
    },
  ];

  const toggleFaq = (idx) => {
    setActiveFaq(activeFaq === idx ? null : idx);
  };

  const handleStart = () => {
    if (user) {
      if (user.role === 'parent') navigate('/parent');
      else if (user.role === 'mentor') navigate('/mentor');
      else navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-brand-primary selection:text-white transition-colors duration-500 overflow-hidden relative ${
      theme === 'dark' ? 'bg-[#121212] text-slate-100' : 'bg-[#FCFBF9] text-slate-900'
    }`}>
      {/* Background glow spotlights */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full glow-blur pointer-events-none opacity-20 z-0" />
      <div className="absolute top-[800px] right-10 w-[700px] h-[700px] rounded-full glow-blur pointer-events-none opacity-15 z-0" />

      {/* Header */}
      <header className={`sticky top-0 h-20 flex items-center justify-between px-6 md:px-16 border-b z-40 backdrop-blur-md transition-all ${
        theme === 'dark' ? 'bg-[#121212]/80 border-white/[0.05]' : 'bg-[#FCFBF9]/80 border-slate-200/85'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-primary/10 rounded-xl">
            <Activity className="text-brand-primary text-2xl pulse-glow-orange" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-gradient-orange">FocusGuard AI</span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => toggleTheme()}
            className={`p-2.5 rounded-xl border transition ${
              theme === 'dark' ? 'border-white/10 hover:bg-white/5 text-yellow-400' : 'border-slate-200 hover:bg-slate-50 text-brand-primary'
            }`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          {user ? (
            <button onClick={handleStart} className="btn-gradient px-6 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer">
              Go to Dashboard
            </button>
          ) : (
            <>
              <button onClick={() => navigate('/login')} className="text-xs font-bold opacity-75 hover:opacity-100 transition cursor-pointer">
                Sign In
              </button>
              <button onClick={() => navigate('/register')} className="btn-gradient px-6 py-2.5 rounded-xl text-xs font-bold shadow-md cursor-pointer">
                Start Studying
              </button>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 md:px-16 py-20 lg:py-32 flex flex-col lg:flex-row items-center gap-16 max-w-7xl mx-auto z-10">
        <div className="flex-1 space-y-8 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[10px] font-extrabold tracking-widest uppercase border ${
              theme === 'dark' 
                ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary' 
                : 'bg-brand-primary/5 border-brand-primary/10 text-brand-primary'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Next-Gen Attention Analytics
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-none"
          >
            Stay Focused.<br />
            <span className="text-gradient-orange">Study Smarter.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-sm md:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            Empower your academic potential. FocusGuard AI uses real-time computer vision and custom machine learning to monitor alertness, prevent distractions, and optimize study breaks.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
          >
            <button onClick={handleStart} className="btn-gradient w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-bold shadow-lg flex items-center justify-center gap-2 cursor-pointer">
              Start Studying <ArrowRight className="w-4 h-4" />
            </button>
            <button 
               onClick={() => { setShowDemoModal(true); setActiveDemoStep(0); }}
               className={`w-full sm:w-auto px-8 py-4 rounded-2xl text-sm font-bold border flex items-center justify-center gap-2 hover:bg-brand-primary/5 transition ${
                 theme === 'dark' ? 'border-white/10 text-white' : 'border-slate-200 text-slate-700'
               }`}
             >
               <Play className="w-4 h-4 text-brand-primary" fill="currentColor" /> Watch Demo
             </button>
          </motion.div>
        </div>

        {/* Hero Illustration / Mockup */}
        <div className="flex-1 w-full max-w-md lg:max-w-none flex justify-center items-center relative">
          {/* Floating 3D Geometric Wireframes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {/* Pulsing floating 3D Ring */}
            <motion.div
              animate={{ 
                y: [0, -30, 0],
                rotateX: [0, 360],
                rotateY: [360, 0]
              }}
              transition={{ 
                duration: 14, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="absolute -top-12 -left-12 w-28 h-28 opacity-20 text-brand-primary"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <ellipse cx="50" cy="50" rx="40" ry="16" stroke="currentColor" strokeWidth="2" fill="none" transform="rotate(-15 50 50)" />
                <ellipse cx="50" cy="50" rx="16" ry="40" stroke="currentColor" strokeWidth="2" fill="none" transform="rotate(-15 50 50)" />
              </svg>
            </motion.div>

            {/* Pulsing floating 3D Dodecahedron */}
            <motion.div
              animate={{ 
                y: [0, 35, 0],
                rotateX: [360, 0],
                rotateZ: [0, 360]
              }}
              transition={{ 
                duration: 18, 
                repeat: Infinity, 
                ease: "easeInOut" 
              }}
              className="absolute -bottom-8 -right-8 w-24 h-24 opacity-15 text-brand-secondary"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <polygon points="50,5 90,30 90,70 50,95 10,70 10,30" stroke="currentColor" strokeWidth="1.5" fill="none" />
                <line x1="50" y1="5" x2="50" y2="40" stroke="currentColor" strokeWidth="1.5" />
                <line x1="10" y1="30" x2="50" y2="40" stroke="currentColor" strokeWidth="1.5" />
                <line x1="90" y1="30" x2="50" y2="40" stroke="currentColor" strokeWidth="1.5" />
                <line x1="50" y1="95" x2="50" y2="60" stroke="currentColor" strokeWidth="1.5" />
                <line x1="10" y1="70" x2="50" y2="60" stroke="currentColor" strokeWidth="1.5" />
                <line x1="90" y1="70" x2="50" y2="60" stroke="currentColor" strokeWidth="1.5" />
                <line x1="50" y1="40" x2="50" y2="60" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              </svg>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{ 
              transform: `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`, 
              transformStyle: 'preserve-3d', 
              transition: 'transform 0.15s ease-out' 
            }}
            className={`w-[320px] h-[340px] md:w-[420px] md:h-[440px] rounded-[36px] border p-6 flex flex-col justify-between overflow-hidden shadow-2xl relative z-10 cursor-pointer ${
              theme === 'dark' ? 'bg-[#1E1E1E]/80 border-white/[0.06]' : 'bg-white border-slate-200'
            }`}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-primary/5 to-brand-secondary/5 blur-2xl pointer-events-none" />
            
            {/* Visual Stream Simulator header */}
            <div 
              style={{ transform: 'translateZ(30px)' }}
              className="flex justify-between items-center pb-4 border-b border-white/[0.04] relative z-10"
            >
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[9px] font-extrabold tracking-widest text-brand-primary flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 animate-pulse" /> LIVE TELEMETRY
              </span>
            </div>

            {/* Glowing Face Mesh Wireframe Simulation */}
            <div 
              style={{ transform: 'translateZ(60px)', transformStyle: 'preserve-3d' }}
              className="flex-1 flex justify-center items-center relative my-6"
            >
              {/* Outer Scanning Circles */}
              <div className="absolute w-60 h-60 rounded-full border border-dashed border-brand-primary/10 animate-spin" style={{ animationDuration: '30s' }} />
              <div className="absolute w-48 h-48 rounded-full border border-dotted border-brand-secondary/20 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />
              
              {/* Scanning HUD bars */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
                <div className="w-full h-[1px] bg-brand-primary/20" />
                <div className="w-[1px] h-full bg-brand-primary/20" />
              </div>

              {/* Avatar spotlight */}
              <div 
                style={{ transform: 'translateZ(30px)' }}
                className="relative z-10 w-28 h-28 rounded-full bg-brand-primary/5 border-2 border-brand-primary flex items-center justify-center shadow-lg"
              >
                <User className="text-brand-primary w-12 h-12" />
                <div className="absolute -inset-1 rounded-full border border-brand-primary/30 animate-ping opacity-75" style={{ animationDuration: '2.5s' }} />
              </div>
            </div>

            {/* Simulated Live Analytics values */}
            <div 
              style={{ transform: 'translateZ(40px)' }}
              className="pt-4 border-t border-white/[0.04] flex justify-between text-center text-[10px] relative z-10"
            >
              <div>
                <p className="text-slate-400 font-medium">Focus Index</p>
                <p className="font-extrabold text-brand-primary text-sm mt-0.5">96.8%</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Eye State</p>
                <p className="font-extrabold text-emerald-500 text-sm mt-0.5">Active</p>
              </div>
              <div>
                <p className="text-slate-400 font-medium">Attention Level</p>
                <p className="font-extrabold text-brand-secondary text-sm mt-0.5">Optimal</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>


      {/* Features Section */}
      <section className="px-6 md:px-16 py-24 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            Comprehensive Focus Monitoring
          </h2>
          <p className="text-slate-400 text-sm md:text-base leading-relaxed">
            Designed for high performance. FocusGuard AI provides state-of-the-art diagnostic reporting and notifications.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div
              key={idx}
              className={`p-8 rounded-[24px] border transition-all duration-300 group hover:-translate-y-1 ${
                theme === 'dark' 
                  ? 'bg-[#1E1E1E]/50 border-white/[0.04] hover:border-brand-primary/20 hover:bg-[#1E1E1E]/80' 
                  : 'bg-white border-slate-200 hover:border-brand-primary/20 hover:shadow-lg'
              }`}
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-xl group-hover:scale-110 transition duration-300 border border-brand-primary/15">
                  {feature.icon}
                </div>
                <h3 className="font-extrabold text-base text-slate-200">{feature.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs Section */}
      <section className={`py-24 border-t transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#1E1E1E]/20 border-white/[0.05]' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="max-w-4xl mx-auto px-6 md:px-16 space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-extrabold tracking-tight flex items-center justify-center gap-2">
              <HelpCircle className="w-8 h-8 text-brand-primary" /> Frequently Asked Questions
            </h2>
            <p className="text-slate-400 text-sm">Everything you need to know about FocusGuard AI.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    theme === 'dark' ? 'border-white/[0.05] bg-[#1E1E1E]/40' : 'border-slate-200 bg-white'
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-6 font-bold text-sm md:text-base text-left hover:text-brand-primary transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 transform transition duration-300 ${isOpen ? 'rotate-180 text-brand-primary' : ''}`} />
                  </button>
                  <div
                    className="transition-all duration-300 max-h-0 overflow-hidden"
                    style={{ maxHeight: isOpen ? '240px' : '0px' }}
                  >
                    <p className={`p-6 pt-0 text-xs md:text-sm leading-relaxed opacity-75 border-t ${
                      theme === 'dark' ? 'border-white/[0.04]' : 'border-slate-100'
                    }`}>
                      {faq.a}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`border-t py-12 transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#121212] border-white/[0.05] text-slate-500' : 'bg-white border-slate-200 text-slate-500'
      }`}>
        <div className="max-w-7xl mx-auto px-6 md:px-16 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <Activity className="text-brand-primary text-2xl" />
            <span className="font-extrabold text-lg text-gradient-orange">FocusGuard AI</span>
          </div>
          <p className="text-xs">&copy; {new Date().getFullYear()} FocusGuard AI. All rights reserved. Built for Academic Excellence.</p>
        </div>
      </footer>

      {/* Watch Demo Modal */}
      <AnimatePresence>
        {showDemoModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className={`relative max-w-5xl w-full h-[600px] rounded-3xl overflow-hidden border shadow-2xl flex flex-col md:flex-row ${
                theme === 'dark' ? 'bg-[#18181B] border-white/10 text-white' : 'bg-slate-900 border-slate-700 text-white'
              }`}
            >
              {/* Close Button */}
              <button
                onClick={() => setShowDemoModal(false)}
                className="absolute top-5 right-5 z-10 p-2.5 rounded-full bg-white/5 hover:bg-white/15 transition cursor-pointer text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Column: Interactive Guides & Features list */}
              <div className="w-full md:w-2/5 p-8 flex flex-col justify-between border-r border-white/5 bg-black/10">
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-primary">Interactive Walkthrough</span>
                    <h3 className="text-2xl font-black mt-1">FocusGuard AI Demo</h3>
                  </div>

                  {/* Steps Nav List */}
                  <div className="space-y-3">
                    {[
                      {
                        title: "1. Real-time Face Mesh",
                        desc: "Google MediaPipe coordinates map 468 key landmarks via browser canvas webcam."
                      },
                      {
                        title: "2. Attention & Sleep Alerts",
                        desc: "Tracks Eye Aspect Ratio (EAR) & posture. Sound alarms trigger if drowsiness is flagged."
                      },
                      {
                        title: "3. Live Parent Roster Sync",
                        desc: "Socket.io relays instantaneous connection state (Online, Offline, Drowsy) to linked dashboards."
                      },
                      {
                        title: "4. Session Focus Analytics",
                        desc: "Saves records to MongoDB and charts historical focus indices & drowsiness logs."
                      }
                    ].map((step, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveDemoStep(idx)}
                        className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          activeDemoStep === idx
                            ? "bg-brand-primary/10 border-brand-primary/30 text-white"
                            : "bg-white/[0.02] border-transparent text-slate-400 hover:bg-white/[0.04]"
                        }`}
                      >
                        <h4 className="text-xs font-bold uppercase tracking-wider">{step.title}</h4>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Footer Nav Controls */}
                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <div className="flex gap-2">
                    <button
                      disabled={activeDemoStep === 0}
                      onClick={() => setActiveDemoStep(activeDemoStep - 1)}
                      className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      disabled={activeDemoStep === 3}
                      onClick={() => setActiveDemoStep(activeDemoStep + 1)}
                      className="px-3 py-1.5 rounded-lg bg-brand-primary/20 hover:bg-brand-primary/30 text-xs text-brand-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Step {activeDemoStep + 1} of 4</span>
                </div>
              </div>

              {/* Right Column: Visual Telemetry Simulator Screen */}
              <div className="flex-1 p-8 flex flex-col justify-between bg-black/25 relative overflow-hidden">
                {/* Glowing spot */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none" />

                {/* Screen Header */}
                <div className="flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">SYSTEM SIMULATOR</span>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary tracking-widest uppercase">
                    {activeDemoStep === 0 && "webcam active"}
                    {activeDemoStep === 1 && "alert state"}
                    {activeDemoStep === 2 && "websocket sync"}
                    {activeDemoStep === 3 && "reports ready"}
                  </span>
                </div>

                {/* Content Simulation Render */}
                <div className="flex-1 flex items-center justify-center relative z-10 py-6">
                  {activeDemoStep === 0 && (
                    <div className="w-full max-w-sm aspect-video rounded-2xl border border-white/5 bg-[#121214] p-4 flex flex-col justify-between relative overflow-hidden">
                      <div className="absolute top-3 right-3 text-[9px] font-mono text-slate-400 bg-black/40 px-2 py-0.5 rounded">30 fps</div>
                      
                      {/* Stylized Facial Wireframe */}
                      <div className="flex-1 flex items-center justify-center relative">
                        <svg className="w-24 h-24 text-brand-primary/20" viewBox="0 0 100 100" fill="none">
                          {/* Face contour */}
                          <path d="M25,35 C25,15 75,15 75,35 C75,65 50,85 50,85 C50,85 25,65 25,35 Z" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
                          {/* Eyes */}
                          <circle cx="40" cy="35" r="5" stroke="currentColor" strokeWidth="1.5" />
                          <circle cx="40" cy="35" r="1.5" fill="#F97316" />
                          <circle cx="60" cy="35" r="5" stroke="currentColor" strokeWidth="1.5" />
                          <circle cx="60" cy="35" r="1.5" fill="#F97316" />
                          {/* Nose */}
                          <path d="M50,33 L50,48 L46,48" stroke="currentColor" strokeWidth="1.5" />
                          {/* Mouth */}
                          <path d="M38,60 Q50,65 62,60" stroke="#F97316" strokeWidth="2" />
                          
                          {/* Pulsing landmark nodes */}
                          <circle cx="50" cy="18" r="1.5" fill="#F97316" className="animate-ping" />
                          <circle cx="28" cy="45" r="1.5" fill="#F97316" />
                          <circle cx="72" cy="45" r="1.5" fill="#F97316" />
                          <circle cx="50" cy="83" r="1.5" fill="#F97316" />
                        </svg>
                        
                        {/* Scanning bar */}
                        <div className="absolute inset-x-0 h-[1.5px] bg-brand-primary/40 shadow-[0_0_8px_#F97316] animate-bounce" style={{ animationDuration: '4s' }} />
                      </div>

                      {/* Log output */}
                      <div className="h-10 font-mono text-[9px] text-slate-500 overflow-hidden flex flex-col justify-end">
                        <div>&gt; Face Landmarker connected successfully.</div>
                        <div className="text-brand-primary">&gt; Tracking active: 468 mesh landmarks.</div>
                      </div>
                    </div>
                  )}

                  {activeDemoStep === 1 && (
                    <div className="w-full max-w-sm aspect-video rounded-2xl border border-rose-500/20 bg-rose-950/5 p-4 flex flex-col justify-between relative overflow-hidden shadow-[inset_0_0_24px_rgba(244,63,94,0.08)]">
                      {/* Red border warning animation */}
                      <div className="absolute inset-0 border border-rose-500 animate-pulse pointer-events-none" style={{ animationDuration: '1.5s' }} />
                      <div className="absolute top-3 right-3 text-[9px] font-mono text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-500/20">ALERT ACTIVE</div>
                      
                      {/* Drowsy Eye Simulator */}
                      <div className="flex-1 flex flex-col items-center justify-center gap-3">
                        <svg className="w-28 h-12 text-rose-500" viewBox="0 0 100 40" fill="none">
                          {/* Left Closed Eye (Line) */}
                          <path d="M15,20 Q30,22 45,20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                          {/* Right Closed Eye (Line) */}
                          <path d="M55,20 Q70,22 85,20" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                          
                          {/* Yawning mouth */}
                          <ellipse cx="50" cy="32" rx="6" ry="5" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
                        </svg>
                        
                        {/* Metric readout */}
                        <div className="text-center">
                          <div className="text-xl font-black text-rose-400 tracking-wider">EAR: 0.14</div>
                          <div className="text-[10px] font-bold text-rose-500/80 uppercase tracking-widest mt-0.5 flex items-center gap-1.5 justify-center">
                            <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Audible Sleep Alert Triggered
                          </div>
                        </div>
                      </div>

                      {/* Log output */}
                      <div className="font-mono text-[9px] text-rose-400/80">
                        <div>&gt; [WARNING] Drowsiness duration &gt; 2.0s</div>
                        <div className="font-bold">&gt; Broadcaster: Socket.IO sleep payload emitted.</div>
                      </div>
                    </div>
                  )}

                  {activeDemoStep === 2 && (
                    <div className="w-full max-w-sm rounded-2xl border border-white/5 bg-[#121214] p-5 space-y-4">
                      <div className="flex justify-between items-center text-xs pb-3 border-b border-white/5">
                        <span className="font-bold text-slate-400">PARENT ACCESS PANEL</span>
                        <div className="flex items-center gap-1.5 text-rose-500 font-bold">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                          <span>LIVE INCIDENT</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.02] border border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20 text-rose-500 font-bold text-sm">
                            JF
                          </div>
                          <div>
                            <h4 className="text-xs font-bold">Jeel Finaviya</h4>
                            <p className="text-[10px] text-slate-400 mt-0.5">Student Account</p>
                          </div>
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/20 text-rose-500 uppercase tracking-wider animate-pulse">
                          Drowsy / Sleeping
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-white/[0.01] border border-dashed border-white/5 text-center">
                        <p className="text-[10px] text-slate-400">Parent connection logged on channel</p>
                        <p className="text-[11px] font-mono text-brand-primary font-bold mt-1">room: student_6a72c6cc596a3f17d6567ebd</p>
                      </div>
                    </div>
                  )}

                  {activeDemoStep === 3 && (
                    <div className="w-full max-w-sm rounded-2xl border border-white/5 bg-[#121214] p-5 space-y-4">
                      <div className="flex justify-between items-center text-xs pb-3 border-b border-white/5">
                        <span className="font-bold text-slate-400">SESSION COMPLETE SUMMARY</span>
                        <span className="text-[10px] text-slate-400 font-mono">120 min study goal</span>
                      </div>
                      
                      {/* Grid metrics */}
                      <div className="grid grid-cols-2 gap-3 text-center">
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[9px] uppercase font-bold text-slate-400">Focus Index</div>
                          <div className="text-xl font-black text-brand-primary mt-1">87.5%</div>
                        </div>
                        <div className="p-3 rounded-xl bg-white/[0.02] border border-white/5">
                          <div className="text-[9px] uppercase font-bold text-slate-400">Total Alarms</div>
                          <div className="text-xl font-black text-slate-200 mt-1">3 Incidents</div>
                        </div>
                      </div>

                      {/* Mini Bar Chart representation */}
                      <div className="space-y-2 pt-2">
                        <div className="flex justify-between text-[10px] text-slate-400">
                          <span>Focus Trend (Last 3 Hours)</span>
                          <span className="text-white font-bold">Good</span>
                        </div>
                        <div className="flex items-end justify-between h-14 px-4 bg-white/[0.01] rounded-xl border border-white/5 pt-3">
                          <div className="w-5 bg-brand-primary/30 h-[80%] rounded-t" />
                          <div className="w-5 bg-brand-primary/45 h-[65%] rounded-t" />
                          <div className="w-5 bg-brand-primary/30 h-[90%] rounded-t" />
                          <div className="w-5 bg-rose-500/40 h-[25%] rounded-t" />
                          <div className="w-5 bg-brand-primary/60 h-[85%] rounded-t" />
                          <div className="w-5 bg-brand-primary/80 h-[95%] rounded-t" style={{ backgroundColor: '#F97316' }} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Simulation controls */}
                <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono pt-4 border-t border-white/5 relative z-10">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Socket gateway online</span>
                  </div>
                  <span>v1.0.0 (prod-mode)</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;
