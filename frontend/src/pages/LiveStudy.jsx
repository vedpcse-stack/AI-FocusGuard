import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, api } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { io } from "socket.io-client";
import { SOCKET_URL } from "../config";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Video,
  VideoOff,
  AlertTriangle,
  Play,
  Pause,
  Square,
  TrendingUp,
  Cpu,
  Activity,
  Clock,
  ShieldCheck,
  Compass,
} from "lucide-react";

const LiveStudy = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Web Audio Context for synthesizer alarms
  const audioCtxRef = useRef(null);

  // States
  const [activeSession, setActiveSession] = useState(null);
  const [isStudying, setIsStudying] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [faceDetected, setFaceDetected] = useState(true);
  const [eyesClosed, setEyesClosed] = useState(false);
  const [attentionLevel, setAttentionLevel] = useState("High");
  const [focusScore, setFocusScore] = useState(100);
  const [productivityScore, setProductivityScore] = useState(100);
  const [blinkCount, setBlinkCount] = useState(0);
  const [alertCount, setAlertCount] = useState(0);
  const [sleepCount, setSleepCount] = useState(0);
  const [sirenCount, setSirenCount] = useState(0);
  const [headPose, setHeadPose] = useState({ pitch: 0.0, yaw: 0.0, roll: 0.0 });
  const [eyesClosedDuration, setEyesClosedDuration] = useState(0);
  const [showWarningPopup, setShowWarningPopup] = useState(false);
  const [showFaceMissingPopup, setShowFaceMissingPopup] = useState(false);
  const [showSessionEndedPopup, setShowSessionEndedPopup] = useState(false);
  const [faceWarningCount, setFaceWarningCount] = useState(0);

  // Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);
  const intervalRef = useRef(null);
  const timerRef = useRef(null);

  const blinkCountRef = useRef(0);
  const alertCountRef = useRef(0);
  const sleepCountRef = useRef(0);
  const sirenCountRef = useRef(0);
  const eyesClosedRef = useRef(false);
  const eyesClosedDurationRef = useRef(0);
  const eyesOpenConsecutive = useRef(0);
  const activeSessionRef = useRef(null);
  const firstOpenTimeRef = useRef(null);
  const isProcessingFrameRef = useRef(false);

  // Tracker metrics
  const lastStateRef = useRef({
    eyesClosed: false,
    closedStartTime: null,
    alertTriggered: false,
  });
  const faceMissingCounter = useRef(0);
  const faceMissingOccurrences = useRef(0);
  const prevFaceDetected = useRef(true);
  const lastFaceMissingSoundTime = useRef(0);
  const activeSirenOscRef = useRef(null);
  const activeSleepOscsRef = useRef([]);

  // 1. Setup Socket connection
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      query: { userId: user._id, role: user.role },
    });
    socketRef.current.emit("join_room", `student_${user._id}`);

    return () => {
      if (socketRef.current) {
        socketRef.current.emit("leave_room", `student_${user._id}`);
        socketRef.current.disconnect();
      }
      stopAllStreams();
    };
  }, [user]);

  // 2. Alarm Sound Generator using Web Audio API (Synthesizer Beep)
  const stopFaceMissingAlarm = () => {
    if (activeSirenOscRef.current) {
      try {
        activeSirenOscRef.current.stop();
        activeSirenOscRef.current.disconnect();
      } catch (e) {}
      activeSirenOscRef.current = null;
    }
  };

  const stopBeepAlarm = () => {
    if (activeSleepOscsRef.current && activeSleepOscsRef.current.length > 0) {
      activeSleepOscsRef.current.forEach((osc) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch (e) {}
      });
      activeSleepOscsRef.current = [];
    }
  };

  const playBeepAlarm = (volume = 0.85, duration = 1.0) => {
    try {
      stopBeepAlarm(); // Reset any existing active warning

      sirenCountRef.current += 1; // inc. Alarm count
      setSirenCount(sirenCountRef.current);
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (
          window.AudioContext || window.webkitAudioContext
        )();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const beeps = [];

      // Premium major-triad chime chord arpeggio: C5 (523.25Hz), E5 (659.25Hz), G5 (783.99Hz)
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const delay = idx * 0.12;

        // Primary bell tone
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + delay);

        gainNode.gain.setValueAtTime(0.001, now + delay);
        gainNode.gain.linearRampToValueAtTime(volume * 0.4, now + delay + 0.02); // quick attack swell
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.6); // elegant exponential decay

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.7);
        beeps.push(osc);

        // High harmonic chime overtone
        const overtone = ctx.createOscillator();
        const overtoneGain = ctx.createGain();

        overtone.type = "sine";
        overtone.frequency.setValueAtTime(freq * 2, now + delay);

        overtoneGain.gain.setValueAtTime(0.001, now + delay);
        overtoneGain.gain.linearRampToValueAtTime(
          volume * 0.12,
          now + delay + 0.02,
        );
        overtoneGain.gain.exponentialRampToValueAtTime(
          0.001,
          now + delay + 0.4,
        );

        overtone.connect(overtoneGain);
        overtoneGain.connect(ctx.destination);

        overtone.start(now + delay);
        overtone.stop(now + delay + 0.5);
        beeps.push(overtone);
      });

      activeSleepOscsRef.current = beeps;
    } catch (e) {
      console.error("Failed to trigger sleep audio alarm:", e);
    }
  };

  const playFaceMissingAlarm = () => {
    try {
      stopFaceMissingAlarm(); // Stop any currently active warning

      sirenCountRef.current += 1;
      setSirenCount(sirenCountRef.current);
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (
          window.AudioContext || window.webkitAudioContext
        )();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      // Warm minor third cockpit alert chord: E4 (329.63Hz) & G4 (392.00Hz)
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(329.63, now);

      osc2.type = "triangle"; // triangle provides soft analog warmth
      osc2.frequency.setValueAtTime(392.0, now);

      // Clean swell & release envelope
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(0.35, now + 0.2); // swell over 200ms
      gainNode.gain.setValueAtTime(0.35, now + 1.2);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 1.5); // release over 300ms

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 1.6);
      osc2.stop(now + 1.6);

      activeSirenOscRef.current = osc1;
    } catch (e) {
      console.error("Failed to trigger face missing audio alarm:", e);
    }
  };

  const stopAllStreams = () => {
    stopFaceMissingAlarm();
    stopBeepAlarm();
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const startStudySession = async () => {
    try {
      const sessionRes = await api.post("/sessions/start");
      setActiveSession(sessionRes.data);
      activeSessionRef.current = sessionRes.data;
      blinkCountRef.current = 0;
      alertCountRef.current = 0;
      sleepCountRef.current = 0;
      sirenCountRef.current = 0;
      eyesClosedRef.current = false;
      eyesClosedDurationRef.current = 0;
      eyesOpenConsecutive.current = 0;

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsStudying(true);
      setElapsedTime(0);
      setBlinkCount(0);
      setAlertCount(0);
      setEyesClosedDuration(0);
      setShowWarningPopup(false);

      faceMissingOccurrences.current = 0;
      setFaceWarningCount(0);
      firstOpenTimeRef.current = null;
      prevFaceDetected.current = true;
      lastFaceMissingSoundTime.current = 0;
      setShowFaceMissingPopup(false);
      setShowSessionEndedPopup(false);

      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);

      intervalRef.current = setInterval(() => {
        captureAndLogFrame(sessionRes.data._id);
      }, 400);
    } catch (error) {
      console.error("Failed to start session/camera:", error);
      alert("Camera permission denied or camera device is busy.");
    }
  };

  const handleAutoEndSession = async () => {
    if (!activeSessionRef.current) return;
    const finalDuration = elapsedTime;
    stopAllStreams();
    setIsStudying(false);
    setShowFaceMissingPopup(false);
    setShowSessionEndedPopup(true);

    try {
      await api.post("/sessions/end", {
        sessionId: activeSessionRef.current._id,
        duration: finalDuration,
        blinkCount: blinkCountRef.current,
        alertCount: alertCountRef.current,
        sleepCount: sleepCountRef.current,
        sirenCount: sirenCountRef.current,
        reason: "face_missing_termination",
      });
    } catch (err) {
      console.error("Failed to auto-end session on database:", err);
    }
  };

  const captureAndLogFrame = async (sessionId) => {
    if (isProcessingFrameRef.current) return;

    if (!videoRef.current || !canvasRef.current || !videoRef.current.videoWidth)
      return;

    isProcessingFrameRef.current = true;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.width = 320;
    canvas.height = 240;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Draw orange HUD crosshairs
    ctx.strokeStyle = "rgba(99, 102, 241, 0.4)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.strokeRect(
      canvas.width * 0.25,
      canvas.height * 0.2,
      canvas.width * 0.5,
      canvas.height * 0.6,
    );

    const frameBase64 = canvas.toDataURL("image/jpeg", 0.5);

    try {
      const durationSeconds =
        (Date.now() -
          new Date(activeSessionRef.current?.startTime || Date.now())) /
        1000;
      const calculatedBlinkRate =
        durationSeconds > 0
          ? blinkCountRef.current / (durationSeconds / 60.0)
          : 12;

      const logRes = await api.post("/sessions/log", {
        sessionId,
        image: frameBase64,
        elapsedSeconds: Math.round(durationSeconds),
        stats: {
          blinkRate: calculatedBlinkRate.toFixed(2),
          eyeClosureTime: eyesClosedRef.current
            ? eyesClosedDurationRef.current
            : 0.0,
          alertCount: alertCountRef.current,
          blinkCount: blinkCountRef.current,
          sleepCount: sleepCountRef.current,
          sirenCount: sirenCountRef.current,
          faceDetectionRatio: 100,
        },
      });

      const { faceDetected, attentionLevel, focusScore, productivityScore } =
        logRes.data.data;
      const eyesClosedResponse = logRes.data.eyesClosed;
      const headPoseResponse = logRes.data.headPose;

      if (!faceDetected) {
        prevFaceDetected.current = false;
        faceMissingCounter.current += 1;

        if (faceMissingCounter.current === 3) {
          faceMissingOccurrences.current += 1;
          setFaceWarningCount(faceMissingOccurrences.current);
          if (faceMissingOccurrences.current >= 3) {
            handleAutoEndSession();
            return;
          } else {
            setShowFaceMissingPopup(true);
            alertCountRef.current += 1;
            setAlertCount(alertCountRef.current);
          }
        } else if (
          faceMissingCounter.current > 3 &&
          (faceMissingCounter.current - 3) % 15 === 0
        ) {
          faceMissingOccurrences.current += 1;
          setFaceWarningCount(faceMissingOccurrences.current);
          if (faceMissingOccurrences.current >= 3) {
            handleAutoEndSession();
            return;
          } else {
            setShowFaceMissingPopup(true);
            alertCountRef.current += 1;
            setAlertCount(alertCountRef.current);
          }
        }

        setFaceDetected(false);

        const now = Date.now();
        if (now - lastFaceMissingSoundTime.current > 2000) {
          playFaceMissingAlarm();
          lastFaceMissingSoundTime.current = now;
        }
      } else {
        faceMissingCounter.current = 0;
        setFaceDetected(true);
        stopFaceMissingAlarm(); // Stop siren alarm immediately when face is back
        lastFaceMissingSoundTime.current = 0;
        if (!prevFaceDetected.current) {
          prevFaceDetected.current = true;
          setShowFaceMissingPopup(false);
        }
      }
      setAttentionLevel(attentionLevel || "High");
      setFocusScore(focusScore || 100);
      setProductivityScore(productivityScore || 100);
      if (headPoseResponse) setHeadPose(headPoseResponse);

      if (eyesClosedResponse) {
        eyesOpenConsecutive.current = 0;
        firstOpenTimeRef.current = null;
        if (!eyesClosedRef.current) {
          eyesClosedRef.current = true;
          lastStateRef.current.eyesClosed = true;
          lastStateRef.current.closedStartTime = Date.now();
          lastStateRef.current.alertTriggered = false;
        } else {
          const duration =
            (Date.now() - lastStateRef.current.closedStartTime) / 1000;
          eyesClosedDurationRef.current = duration;
          setEyesClosedDuration(duration);

          if (duration >= 2.0) {
            if (!lastStateRef.current.alertTriggered) {
              lastStateRef.current.alertTriggered = true;
              setShowWarningPopup(true);
              sleepCountRef.current += 1;
              setSleepCount(sleepCountRef.current);
              alertCountRef.current += 1;
              setAlertCount(alertCountRef.current);

              playBeepAlarm(0.9, 0.5);
            }
          }
        }
      } else {
        if (eyesClosedRef.current) {
          if (firstOpenTimeRef.current === null) {
            firstOpenTimeRef.current = Date.now();
          }
          eyesOpenConsecutive.current += 1;
          if (eyesOpenConsecutive.current >= 3) {
            const duration =
              (firstOpenTimeRef.current -
                lastStateRef.current.closedStartTime) /
              1000;
            if (duration < 2.0) {
              blinkCountRef.current += 1;
              setBlinkCount(blinkCountRef.current);
            }
            eyesClosedRef.current = false;
            lastStateRef.current.eyesClosed = false;
            lastStateRef.current.closedStartTime = null;
            lastStateRef.current.alertTriggered = false;
            eyesClosedDurationRef.current = 0;
            setEyesClosedDuration(0);
            setShowWarningPopup(false);
            stopBeepAlarm(); // Stop sleep alarm immediately when eyes open
            eyesOpenConsecutive.current = 0;
            firstOpenTimeRef.current = null;
          }
        }
      }
      setEyesClosed(eyesClosedRef.current);
    } catch (err) {
      console.log("Frame transaction error:", err.message);
    } finally {
      isProcessingFrameRef.current = false;
    }
  };

  const endStudySession = async () => {
    if (!activeSessionRef.current) return;
    stopAllStreams();
    setIsStudying(false);

    try {
      await api.post("/sessions/end", {
        sessionId: activeSessionRef.current._id,
        duration: elapsedTime,
        blinkCount: blinkCountRef.current,
        alertCount: alertCountRef.current,
        sleepCount: sleepCountRef.current,
        sirenCount: sirenCountRef.current,
      });
      navigate("/dashboard");
    } catch (err) {
      console.error("Failed to end study session:", err);
      navigate("/dashboard");
    }
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Session Title Bar */}
      <div className="flex justify-between items-center border-b border-white/[0.04] pb-6">
        <div>
          <div className="flex items-center gap-2 text-brand-primary text-xs font-bold tracking-widest uppercase mb-1">
            <Camera className="w-3.5 h-3.5" /> Telemetry Stream
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            Live Study Monitor
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            FocusGuard AI is monitoring your posture, blink rates, and attention
            levels.
          </p>
        </div>

        {isStudying && (
          <div className="flex items-center gap-3 bg-brand-primary/10 px-5 py-2.5 rounded-2xl border border-brand-primary/20 shadow-md">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-ping" />
            <span className="font-mono font-bold text-lg text-brand-primary">
              {formatTime(elapsedTime)}
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Webcam View Card */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-6">
          <div
            className={`relative aspect-video max-h-[460px] w-full rounded-[32px] border overflow-hidden flex flex-col justify-center items-center shadow-2xl transition-all ${
              theme === "dark"
                ? "bg-[#1E1E1E] border-white/[0.06]"
                : "bg-slate-200 border-slate-300"
            }`}
          >
            <video
              ref={videoRef}
              className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
              muted
              playsInline
            />

            <canvas ref={canvasRef} className="hidden" />

            {/* Display overlay indicators when studying */}
            {isStudying && (
              <div className="absolute top-4 left-4 z-10 flex gap-2">
                <span
                  className={`px-3.5 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-extrabold flex items-center gap-2 border backdrop-blur-md ${
                    faceDetected
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-red-500/10 border-red-500/20 text-red-500"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${faceDetected ? "bg-emerald-500" : "bg-red-500 animate-pulse"}`}
                  />
                  {faceDetected ? "Face Verified" : "Face Missing"}
                </span>

                <span
                  className={`px-3.5 py-1.5 rounded-xl text-[10px] uppercase tracking-wider font-extrabold flex items-center gap-2 border backdrop-blur-md ${
                    eyesClosed
                      ? "bg-red-500/10 border-red-500/20 text-red-500"
                      : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${eyesClosed ? "bg-red-500 animate-pulse" : "bg-emerald-500"}`}
                  />
                  {eyesClosed ? "Eyes Closed" : "Eyes Open"}
                </span>
              </div>
            )}

            {/* Default Camera Standby View */}
            {!isStudying && (
              <div className="space-y-4 text-center max-w-sm px-6 relative z-10">
                <div className="w-16 h-16 rounded-3xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary text-3xl mx-auto shadow-md">
                  <Camera />
                </div>
                <h3 className="font-extrabold text-lg">
                  Webcam Interface Ready
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Authorize webcam permissions when prompted. The focus
                  algorithm checks head alignment angles and blink ranges.
                </p>
                <button
                  onClick={startStudySession}
                  className="btn-gradient w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Play className="w-4 h-4" fill="currentColor" /> Initialize
                  Study Session
                </button>
              </div>
            )}

            {/* Warning Drowsiness Alert Overlay */}
            <AnimatePresence>
              {showWarningPopup && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-red-600/85 backdrop-blur-md z-20 flex flex-col justify-center items-center text-white p-8 text-center space-y-4"
                >
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    <AlertTriangle className="text-8xl text-yellow-300 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]" />
                  </motion.div>
                  <h1 className="text-4xl md:text-5xl font-black uppercase tracking-wider">
                    Wake Up!
                  </h1>
                  <p className="text-base font-bold opacity-90 max-w-sm">
                    Drowsiness alert triggered. Rest or stretch to recover focus
                    levels.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Warning Face Missing Alert Overlay */}
            <AnimatePresence>
              {showFaceMissingPopup && !showSessionEndedPopup && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-orange-600/85 backdrop-blur-md z-20 flex flex-col justify-center items-center text-white p-8 text-center space-y-4"
                >
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  >
                    <AlertTriangle className="text-8xl text-yellow-300 drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]" />
                  </motion.div>
                  <h1 className="text-4xl md:text-5xl font-black uppercase tracking-wider">
                    Face Missing!
                  </h1>
                  <p className="text-base font-bold opacity-90 max-w-sm">
                    Warning: Place your face in front of the camera!
                    <br />
                    <span className="text-yellow-200 mt-2 block font-extrabold">
                      (Warning {faceWarningCount}/3. At 3 warnings, session ends
                      automatically).
                    </span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Session Automatically Ended Overlay */}
            <AnimatePresence>
              {showSessionEndedPopup && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 bg-red-950/95 backdrop-blur-lg z-30 flex flex-col justify-center items-center text-white p-8 text-center space-y-6"
                >
                  <AlertTriangle className="text-8xl text-red-500 animate-pulse" />
                  <h1 className="text-3xl md:text-4xl font-black uppercase tracking-wider text-red-400">
                    Session Terminated
                  </h1>
                  <p className="text-base font-bold opacity-80 max-w-md">
                    Your focus study session has been automatically closed
                    because your face was not detected 3 times.
                  </p>
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg transition duration-200 cursor-pointer"
                  >
                    Go to Dashboard
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Control Panel */}
          {isStudying && (
            <div
              className={`p-4 rounded-[22px] border flex items-center justify-between gap-4 ${
                theme === "dark"
                  ? "bg-[#1E1E1E]/60 border-white/[0.05]"
                  : "bg-white border-slate-200 shadow-md"
              }`}
            >
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="text-emerald-500 w-4 h-4" /> Focus
                telemetry logging active.
              </span>
              <button
                onClick={endStudySession}
                className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3 rounded-xl text-xs flex items-center gap-2 transition shadow-lg cursor-pointer hover:shadow-red-500/10"
              >
                <Square className="w-3.5 h-3.5" fill="currentColor" /> End Study
                Session
              </button>
            </div>
          )}
        </div>

        {/* Live Diagnostics Sidebar Panel */}
        <div className="lg:col-span-5 xl:col-span-4 flex flex-col gap-6 w-full">
          {/* Unified Cockpit Telemetry Console */}
          <div
            className={`p-6 rounded-[28px] border flex flex-col justify-between h-full ${
              theme === "dark"
                ? "bg-[#1E1E1E]/40 border-white/[0.04]"
                : "bg-white border-slate-200 shadow-lg"
            }`}
          >
            <h3 className="font-extrabold text-[10px] uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
              <Activity className="text-brand-primary w-4 h-4" /> Cockpit
              Telemetry
            </h3>

            {/* Attention State Header */}
            <div className="flex justify-between items-center bg-white/[0.02] border border-white/[0.04] p-4 rounded-2xl mb-4">
              <div className="text-left">
                <span className="text-[9px] text-slate-400 block font-bold uppercase tracking-wider">
                  Attention State
                </span>
                <span
                  className={`text-xl font-black uppercase tracking-tight ${
                    attentionLevel === "High"
                      ? "text-emerald-400"
                      : attentionLevel === "Medium"
                        ? "text-amber-400"
                        : "text-red-400"
                  }`}
                >
                  {attentionLevel}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    attentionLevel === "High"
                      ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
                      : attentionLevel === "Medium"
                        ? "bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
                        : "bg-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"
                  }`}
                />
                <span className="text-[10px] uppercase font-bold text-slate-400">
                  Live Feedback
                </span>
              </div>
            </div>

            {/* Focus & Productivity Progress Bars */}
            <div className="space-y-4 mb-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">Focus Score</span>
                  <span className="text-brand-primary">
                    {Math.round(focusScore)}%
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-primary to-indigo-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(0, Math.min(100, focusScore))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-400">Productivity Index</span>
                  <span className="text-brand-secondary">
                    {Math.round(productivityScore)}%
                  </span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-secondary to-pink-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(0, Math.min(100, productivityScore))}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Event Counter Grid (2x2) */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-2xl flex justify-between items-center">
                <div className="text-left">
                  <span className="text-[8px] uppercase text-slate-400 font-extrabold block">
                    Blinks
                  </span>
                  <span className="text-base font-extrabold text-white mt-1 block">
                    {blinkCount}
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-lg">
                  Logs
                </span>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-2xl flex justify-between items-center">
                <div className="text-left">
                  <span className="text-[8px] uppercase text-slate-400 font-extrabold block">
                    Drowsy Alerts
                  </span>
                  <span className="text-base font-extrabold text-white mt-1 block">
                    {sleepCount}
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-red-500/10 text-red-400 px-2 py-0.5 rounded-lg">
                  Sleep
                </span>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-2xl flex justify-between items-center">
                <div className="text-left">
                  <span className="text-[8px] uppercase text-slate-400 font-extrabold block">
                    Yawns
                  </span>
                  <span className="text-base font-extrabold text-white mt-1 block">
                    {sirenCount}
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-lg">
                  Yawn
                </span>
              </div>

              <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-2xl flex justify-between items-center">
                <div className="text-left">
                  <span className="text-[8px] uppercase text-slate-400 font-extrabold block">
                    Total Warnings
                  </span>
                  <span className="text-base font-extrabold text-white mt-1 block">
                    {alertCount}
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-lg">
                  Warn
                </span>
              </div>
            </div>

            {/* Euler Angles Matrix */}
            <div className="border-t border-white/[0.04] pt-4">
              <span className="text-[9px] uppercase text-slate-400 font-extrabold block mb-2 flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-brand-primary" /> Head
                Rotation Euler Angles
              </span>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                <div className="bg-brand-primary/5 border border-brand-primary/10 py-1.5 rounded-xl">
                  <p className="text-slate-400">Pitch</p>
                  <p className="font-extrabold text-brand-primary mt-0.5">
                    {headPose.pitch.toFixed(1)}°
                  </p>
                </div>
                <div className="bg-brand-primary/5 border border-brand-primary/10 py-1.5 rounded-xl">
                  <p className="text-slate-400">Yaw</p>
                  <p className="font-extrabold text-brand-primary mt-0.5">
                    {headPose.yaw.toFixed(1)}°
                  </p>
                </div>
                <div className="bg-brand-primary/5 border border-brand-primary/10 py-1.5 rounded-xl">
                  <p className="text-slate-400">Roll</p>
                  <p className="font-extrabold text-brand-primary mt-0.5">
                    {headPose.roll.toFixed(1)}°
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveStudy;
