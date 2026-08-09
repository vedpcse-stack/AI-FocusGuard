import React, { useEffect, useState, useRef } from 'react';
import { useAuth, api } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sliders, Bell, Camera, Volume2, Check, Play, Sun, Moon, Sparkles } from 'lucide-react';

const Settings = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [volume, setVolume] = useState(75);
  const [duration, setDuration] = useState(5);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [camera, setCamera] = useState('default');
  const [camerasList, setCamerasList] = useState([]);
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // Web Audio Context for tests
  const audioCtxRef = useRef(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await api.get('/settings');
        setVolume(res.data.alarmVolume);
        setDuration(res.data.alarmDuration);
        setNotifEnabled(res.data.notificationsEnabled);
        setCamera(res.data.cameraDevice || 'default');
      } catch (err) {
        console.error(err);
      }
    };
    loadSettings();

    navigator.mediaDevices.enumerateDevices()
      .then((devices) => {
        const videoDevices = devices.filter((device) => device.kind === 'videoinput');
        setCamerasList(videoDevices);
      })
      .catch((err) => console.log('Enumerate cameras error:', err));
  }, []);

  const handleTestBeep = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, ctx.currentTime);

      gainNode.gain.setValueAtTime(volume / 100.0, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.0);
    } catch (e) {
      console.log('Failed sound test:', e);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');

    try {
      await api.put('/settings', {
        theme,
        alarmVolume: volume,
        alarmDuration: duration,
        notificationsEnabled: notifEnabled,
        cameraDevice: camera,
      });
      setSuccess('Settings saved successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-8 pb-12">
      {/* Title Bar */}
      <div className="border-b border-white/[0.04] pb-6">
        <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
          <Sliders className="w-3.5 h-3.5" /> Hardware & Audio Configurations
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          System Settings
        </h1>
        <p className="text-slate-400 text-sm mt-1">Configure study alarms, alert notification behaviors, and video device properties.</p>
      </div>

      <div className={`p-8 rounded-[28px] border shadow-2xl backdrop-blur-xl ${
        theme === 'dark' ? 'bg-[#1E1E1E]/40 border-white/[0.04]' : 'bg-white border-slate-200'
      }`}>
        <form onSubmit={handleSave} className="space-y-8">
          {success && (
            <div className="p-3.5 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl font-bold flex items-center gap-2">
              <Check className="w-4 h-4" /> {success}
            </div>
          )}

          {/* Alarm sound slider */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-[10px] uppercase opacity-60 tracking-wider flex items-center gap-2">
              <Volume2 className="text-brand-primary w-4 h-4" /> Focus Alarm volume
            </h4>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(e) => setVolume(parseInt(e.target.value))}
                className="flex-1 h-1.5 rounded-full accent-brand-primary bg-white/10 cursor-pointer"
              />
              <span className="w-12 text-center text-sm font-bold text-slate-200">{volume}%</span>
              <button
                type="button"
                onClick={handleTestBeep}
                className="px-4 py-2.5 text-xs border border-brand-primary/20 text-brand-primary hover:border-brand-primary/45 rounded-xl font-bold hover:bg-brand-primary/5 flex items-center gap-1.5 transition shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" fill="currentColor" /> Test Tone
              </button>
            </div>
          </div>

          <hr className="border-white/[0.04]" />

          {/* Alarm Duration & Video Devices */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Alarm ring duration */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Sliders className="text-brand-primary w-3.5 h-3.5" /> Alarm ring duration (s)
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                  theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              />
            </div>

            {/* Video Input selection */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <Camera className="text-brand-primary w-3.5 h-3.5" /> Camera device select
              </label>
              <select
                value={camera}
                onChange={(e) => setCamera(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:border-brand-primary transition-all ${
                  theme === 'dark' ? 'bg-white/[0.02] border-white/5 text-white' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <option value="default">Default System Camera</option>
                {camerasList.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>{cam.label || `Camera ${cam.deviceId.slice(0, 5)}`}</option>
                ))}
              </select>
            </div>
          </div>

          <hr className="border-white/[0.04]" />

          {/* Notification toggles */}
          <div className="space-y-4">
            <h4 className="font-extrabold text-[10px] uppercase opacity-60 tracking-wider flex items-center gap-2">
              <Bell className="text-brand-primary w-4 h-4" /> Alert Notification parameters
            </h4>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={notifEnabled}
                onChange={(e) => setNotifEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-brand-primary focus:ring-brand-primary accent-brand-primary border-slate-200"
              />
              <span className="text-xs opacity-80 font-medium text-slate-300">Enable real-time push drowsiness alerts</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-gradient px-6 py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition shadow-lg mt-4"
          >
            {saving ? 'Saving changes...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
