import axios from 'axios';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

// DB and Models
import User from './models/user.js';
import StudySession from './models/session.js';
import FocusReport from './models/report.js';
import Notification from './models/notification.js';
import Settings from './models/settings.js';
import StudyGoal from './models/goal.js';
import Leaderboard from './models/leaderboard.js';
import LinkRequest from './models/linkRequest.js';

const DJANGO_URL = process.env.DJANGO_URL || 'http://127.0.0.1:8000';

// JWT Helper
export const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'focusguard-super-secret-jwt-key', {
    expiresIn: '30d',
  });
};

// --- Parent / Mentor Notification Helper ---
const notifyParentsAndMentors = async (io, studentId, type, title, message) => {
  try {
    const partners = await User.find({ linkedStudents: studentId });
    for (const partner of partners) {
      const notif = await Notification.create({
        userId: partner._id,
        type,
        title,
        message,
        read: false,
      });
      io.to(`student_${partner._id}`).emit('new_notification', notif);
    }
  } catch (err) {
    console.error('Error notifying parents/mentors:', err.message);
  }
};



// --- AUTH CONTROLLERS ---

export const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
    });

    if (user) {
      // Create default settings for the user
      await Settings.create({
        userId: user._id,
        theme: 'dark',
        alarmVolume: 75,
        alarmDuration: 5,
        notificationsEnabled: true,
      });

      // Create default study goal
      await StudyGoal.create({
        userId: user._id,
        description: 'Daily Focus Target',
        dailyGoalMinutes: 120,
        targetDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week out
      });

      // Create leaderboard profile if student
      if (user.role === 'student') {
        await Leaderboard.create({
          userId: user._id,
          studyHours: 0,
          focusScore: 0,
          badges: ['Focus Beginner'],
        });
      }

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// --- STUDY SESSION CONTROLLERS ---

export const getSessions = async (req, res) => {
  try {
    const sessions = await StudySession.find({ userId: req.user._id })
      .sort({ startTime: -1 })
      .limit(20);
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const startSession = async (req, res) => {
  try {
    const session = await StudySession.create({
      userId: req.user._id,
      startTime: new Date(),
      logs: [],
    });
    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logSession = async (req, res) => {
  const { sessionId, image, elapsedSeconds, stats } = req.body;

  if (!sessionId || !image) {
    return res.status(400).json({ message: 'Session ID and image frame are required' });
  }

  try {
    const session = await StudySession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Study session not found' });
    }

    // Call Django REST API to process the frame using MediaPipe/OpenCV
    let aiResponse;
    try {
      aiResponse = await axios.post(`${DJANGO_URL}/detect-sleep/`, { image });
    } catch (err) {
      console.error('Failed to communicate with Django AI service:', err.message);
      // Fallback response to avoid crash - report face NOT detected when AI is down
      aiResponse = {
        data: {
          face_detected: false,
          eyes_closed: false,
          ear: 0.0,
          head_angle: 0.0,
          head_pose: { pitch: 0.0, yaw: 0.0, roll: 0.0 },
          attention_level: 'Low',
        },
      };
    }

    const { face_detected, eyes_closed, ear, head_angle, attention_level, head_pose } = aiResponse.data;

    // Use parameters from request stats (or fallback calculation)
    const blinkRate = (stats && !isNaN(parseFloat(stats.blinkRate))) ? parseFloat(stats.blinkRate) : 12;
    const eyeClosureTime = (stats && !isNaN(parseFloat(stats.eyeClosureTime))) ? parseFloat(stats.eyeClosureTime) : (eyes_closed ? 1.0 : 0.0);
    const alertCount = (stats && !isNaN(parseInt(stats.alertCount))) ? parseInt(stats.alertCount) : 0;
    const totalBlinks = (stats && !isNaN(parseInt(stats.blinkCount))) ? parseInt(stats.blinkCount) : 0;
    const sleepCount = (stats && !isNaN(parseInt(stats.sleepCount))) ? parseInt(stats.sleepCount) : 0;
    const sirenCount = (stats && !isNaN(parseInt(stats.sirenCount))) ? parseInt(stats.sirenCount) : 0;

    // Call Django prediction dynamically for real-time focus metric
    let focusPrediction;
    try {
      const predRes = await axios.post(`${DJANGO_URL}/predict-focus/`, {
        study_time: elapsedSeconds || 0,
        blink_rate: blinkRate,
        eye_closure_time: eyeClosureTime,
        head_angle: head_angle,
        alert_count: alertCount,
        face_detection_ratio: stats ? parseFloat(stats.faceDetectionRatio) : 100.0,
      });
      focusPrediction = predRes.data.focus_score;
    } catch (e) {
      focusPrediction = attention_level === 'High' ? 95 : (attention_level === 'Medium' ? 70 : 35);
    }

    let productivityPrediction;
    try {
      const prodRes = await axios.post(`${DJANGO_URL}/predict-productivity/`, {
        study_time: elapsedSeconds || 0,
        blink_rate: blinkRate,
        eye_closure_time: eyeClosureTime,
        head_angle: head_angle,
        alert_count: alertCount,
        face_detection_ratio: stats ? parseFloat(stats.faceDetectionRatio) : 100.0,
      });
      productivityPrediction = prodRes.data.productivity_score;
    } catch (e) {
      productivityPrediction = focusPrediction * 0.95;
    }

    // Save snapshot log in Study Session
    const newLog = {
      timestamp: new Date(),
      blinkRate,
      eyeClosureTime,
      headAngle: head_angle,
      faceDetected: face_detected,
      focusScore: focusPrediction,
      productivityScore: productivityPrediction,
      attentionLevel: attention_level,
    };

    session.logs.push(newLog);
    // Use Math.max so blink/alert counts only ever increase (cumulative from frontend)
    session.blinkCount = Math.max(session.blinkCount || 0, totalBlinks);
    session.alertCount = Math.max(session.alertCount || 0, alertCount);
    session.sleepCount = Math.max(session.sleepCount || 0, sleepCount);
    session.sirenCount = Math.max(session.sirenCount || 0, sirenCount);
    await session.save();

    const io = req.app.get('socketio');

    // Broadcast state update to WebSocket rooms (user's personal ID and parent/mentor student tracking room)
    const alertPayload = {
      studentId: req.user._id,
      studentName: req.user.name,
      status: 'studying',
      faceDetected: face_detected,
      eyesClosed: eyes_closed,
      attentionLevel: attention_level,
      focusScore: focusPrediction,
      productivityScore: productivityPrediction,
      blinkCount: totalBlinks,
      blinkRate: blinkRate,
      sleepCount: session.sleepCount,
      sirenCount: session.sirenCount,
      alertCount: session.alertCount,
      elapsedSeconds,
      timestamp: new Date(),
    };

    io.to(`student_${req.user._id}`).emit('status_update', alertPayload);

    // If eyes closed for more than 2 seconds, trigger sleep event and create database Notification
    if (eyes_closed && eyeClosureTime >= 2.0) {
      const alertTitle = 'Drowsiness Warning';
      const alertMsg = `${req.user.name} was detected sleeping or eyes closed for ${Math.round(eyeClosureTime)} seconds.`;

      // Save notification in database
      const notif = await Notification.create({
        userId: req.user._id,
        type: 'sleep_alert',
        title: alertTitle,
        message: alertMsg,
      });

      // Send drowsiness alert complaint/notification to parents and mentors
      await notifyParentsAndMentors(io, req.user._id, 'sleep_alert', `Drowsiness Alert: ${req.user.name}`, alertMsg);

      const socketPayload = {
        ...alertPayload,
        notificationId: notif._id,
        alertTitle,
        alertMsg,
      };

      io.to(`student_${req.user._id}`).emit('sleep_alert', socketPayload);
      console.log(`Sleep alert broadcasted for ${req.user.name}`);
    }

    res.status(200).json({
      success: true,
      data: newLog,
      eyesClosed: eyes_closed,
      headPose: head_pose,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

export const endSession = async (req, res) => {
  const { sessionId, duration, reason, blinkCount, alertCount, sleepCount, sirenCount } = req.body;

  if (!sessionId) {
    return res.status(400).json({ message: 'Session ID is required' });
  }

  try {
    const session = await StudySession.findById(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Study session not found' });
    }

    const io = req.app.get('socketio');

    session.endTime = new Date();
    session.duration = duration || Math.round((session.endTime - session.startTime) / 1000);

    if (blinkCount !== undefined && !isNaN(parseInt(blinkCount))) session.blinkCount = Math.max(session.blinkCount || 0, parseInt(blinkCount));
    if (alertCount !== undefined && !isNaN(parseInt(alertCount))) session.alertCount = Math.max(session.alertCount || 0, parseInt(alertCount));
    if (sleepCount !== undefined && !isNaN(parseInt(sleepCount))) session.sleepCount = Math.max(session.sleepCount || 0, parseInt(sleepCount));
    if (sirenCount !== undefined && !isNaN(parseInt(sirenCount))) session.sirenCount = Math.max(session.sirenCount || 0, parseInt(sirenCount));

    if (reason === 'face_missing_termination') {
      const faceMsg = `${req.user.name}'s study session was automatically terminated because their face was not detected 3 times.`;
      await Notification.create({
        userId: req.user._id,
        type: 'face_alert',
        title: 'Session Auto-Terminated',
        message: faceMsg,
      });
      session.alertCount = (session.alertCount || 0) + 1;
      await notifyParentsAndMentors(io, req.user._id, 'face_alert', `Session Terminated: ${req.user.name}`, faceMsg);
    }

    // Aggregate values from log history
    if (session.logs && session.logs.length > 0) {
      const totalLogs = session.logs.length;
      let focusSum = 0;
      let prodSum = 0;
      let faceDetectCount = 0;
      let headAngleSum = 0;
      let eyeClosureSum = 0;
      let blinkSum = 0;

      session.logs.forEach((log) => {
        focusSum += log.focusScore;
        prodSum += log.productivityScore;
        headAngleSum += log.headAngle;
        eyeClosureSum += log.eyeClosureTime;
        blinkSum += log.blinkRate;
        if (log.faceDetected) faceDetectCount++;
      });

      const averageFocus = focusSum / totalLogs;
      const averageProd = prodSum / totalLogs;
      const avgHeadAngle = headAngleSum / totalLogs;
      const avgEyeClosure = eyeClosureSum / totalLogs;
      const avgBlinkRate = blinkSum / totalLogs;
      const faceRatio = (faceDetectCount / totalLogs) * 100.0;

      // Ask Django to predict the final overall scores
      try {
        const focusRes = await axios.post(`${DJANGO_URL}/predict-focus/`, {
          study_time: session.duration,
          blink_rate: avgBlinkRate,
          eye_closure_time: avgEyeClosure,
          head_angle: avgHeadAngle,
          alert_count: session.alertCount,
          face_detection_ratio: faceRatio,
        });
        session.averageFocusScore = focusRes.data.focus_score;
      } catch (err) {
        session.averageFocusScore = averageFocus;
      }

      try {
        const prodRes = await axios.post(`${DJANGO_URL}/predict-productivity/`, {
          study_time: session.duration,
          blink_rate: avgBlinkRate,
          eye_closure_time: avgEyeClosure,
          head_angle: avgHeadAngle,
          alert_count: session.alertCount,
          face_detection_ratio: faceRatio,
        });
        session.averageProductivityScore = prodRes.data.productivity_score;
      } catch (err) {
        session.averageProductivityScore = averageProd;
      }
    } else {
      session.averageFocusScore = 100;
      session.averageProductivityScore = 100;
    }

    await session.save();

    // 1. Create or update daily FocusReport
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let report = await FocusReport.findOne({ userId: req.user._id, date: today });

    if (report) {
      const currentTotalTime = report.totalStudyTime + session.duration;
      // Weighted average focus score
      const newFocusScore =
        (report.averageFocusScore * report.totalStudyTime +
          session.averageFocusScore * session.duration) /
        currentTotalTime;

      report.totalStudyTime = currentTotalTime;
      report.averageFocusScore = Math.round(newFocusScore * 100) / 100;
      report.alertCount += session.alertCount;
      report.sessionCount += 1;
      await report.save();
    } else {
      report = await FocusReport.create({
        userId: req.user._id,
        date: today,
        totalStudyTime: session.duration,
        averageFocusScore: session.averageFocusScore,
        alertCount: session.alertCount,
        sessionCount: 1,
      });
    }

    // 2. Update Student's Leaderboard entry
    const studyHoursDelta = session.duration / 3600.0;
    let leaderboard = await Leaderboard.findOne({ userId: req.user._id });
    if (!leaderboard) {
      leaderboard = new Leaderboard({ userId: req.user._id });
    }

    leaderboard.studyHours = Math.round((leaderboard.studyHours + studyHoursDelta) * 100) / 100;
    // Running focus score is weighted average
    const previousWeight = leaderboard.studyHours - studyHoursDelta;
    if (leaderboard.studyHours > 0) {
      leaderboard.focusScore =
        Math.round(
          ((leaderboard.focusScore * previousWeight + session.averageFocusScore * studyHoursDelta) /
            leaderboard.studyHours) *
            100
        ) / 100;
    } else {
      leaderboard.focusScore = session.averageFocusScore;
    }

    // Badge logic
    const badges = [...leaderboard.badges];
    if (leaderboard.studyHours >= 1 && !badges.includes('Study Rookie')) {
      badges.push('Study Rookie');
    }
    if (leaderboard.studyHours >= 5 && !badges.includes('Study Scholar')) {
      badges.push('Study Scholar');
    }
    if (leaderboard.studyHours >= 10 && !badges.includes('Focus Master')) {
      badges.push('Focus Master');
    }
    if (session.averageFocusScore >= 92 && session.duration >= 1800 && !badges.includes('Deep Focus Knight')) {
      badges.push('Deep Focus Knight');
    }
    leaderboard.badges = badges;
    await leaderboard.save();

    // 3. Update StudyGoal progress
    const activeGoal = await StudyGoal.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    if (activeGoal) {
      activeGoal.currentProgress = Math.round(activeGoal.currentProgress + session.duration / 60.0);
      await activeGoal.save();
    }

    // Send final log history to Django training model for continuous ML improvements
    try {
      const historicalSessions = await StudySession.find({ userId: req.user._id }).populate('userId');
      const dataPoints = [];
      historicalSessions.forEach((hs) => {
        if (hs.logs && hs.logs.length > 0) {
          const hsLogsCount = hs.logs.length;
          let sumBr = 0, sumEct = 0, sumHa = 0, sumFd = 0;
          hs.logs.forEach((l) => {
            sumBr += l.blinkRate;
            sumEct += l.eyeClosureTime;
            sumHa += l.headAngle;
            if (l.faceDetected) sumFd++;
          });
          dataPoints.push({
            study_time: hs.duration,
            blink_rate: sumBr / hsLogsCount,
            eye_closure_time: sumEct / hsLogsCount,
            head_angle: sumHa / hsLogsCount,
            alert_count: hs.alertCount,
            face_detection_ratio: (sumFd / hsLogsCount) * 100.0,
            focus_score: hs.averageFocusScore,
            productivity_score: hs.averageProductivityScore,
          });
        }
      });

      if (dataPoints.length >= 30) {
        // Trigger model training asynchronously
        axios.post(`${DJANGO_URL}/train-model/`, { data: dataPoints }).catch(() => {});
      }
    } catch (err) {
      console.log('Skipped automated ML training loop:', err.message);
    }

    // Send detailed summary and performance report to connected parents and mentors
    try {
      const studentName = req.user.name;
      const sessionMins = Math.round(session.duration / 60) || 1;
      const focusPct = Math.round(session.averageFocusScore);
      const prodPct = Math.round(session.averageProductivityScore);
      const totalBlinksForSummary = session.blinkCount || 0;
      const totalAlertsForSummary = session.alertCount || 0;

      // Count sleep alert notifications generated during this session
      const sessionStartTime = session.startTime;
      const sessionEndTime = new Date();
      const sleepAlertCount = await Notification.countDocuments({
        userId: req.user._id,
        type: 'sleep_alert',
        createdAt: { $gte: sessionStartTime, $lte: sessionEndTime },
      });

      let faceMissingCount = 0;
      if (session.logs) {
        session.logs.forEach((l) => {
          if (!l.faceDetected) faceMissingCount++;
        });
      }
      const faceMissingSeconds = Math.round(faceMissingCount * 0.2);

      let complaints = [];
      if (focusPct < 70) {
        complaints.push(`low focus score (${focusPct}%)`);
      }
      if (totalAlertsForSummary > 0) {
        complaints.push(`drowsiness warnings triggered (${totalAlertsForSummary} times)`);
      }
      if (faceMissingSeconds > 15) {
        complaints.push(`leaving the workspace for ${faceMissingSeconds} seconds`);
      }

      let complaintText = complaints.length > 0 
        ? `Issues detected: ${complaints.join(', ')}.` 
        : `Excellent session with no issues detected.`;

      const summaryTitle = `Study Session Completed: ${studentName}`;
      const summaryMsg = `${studentName} completed a study session of ${sessionMins} mins. Avg Focus Score: ${focusPct}%, Avg Productivity: ${prodPct}%, Total Blinks: ${totalBlinksForSummary}, Drowsy Alerts: ${sleepAlertCount}. ${complaintText}`;

      // Send socket update setting student status back to online (since session ended but they are still connected)
      io.to(`student_${req.user._id}`).emit('status_update', {
        studentId: req.user._id,
        status: 'online',
        timestamp: new Date()
      });
    } catch (err) {
      console.error('Failed to notify parents of session end:', err.message);
    }

    res.json(session);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- LEADERBOARD CONTROLLER ---

export const getLeaderboard = async (req, res) => {
  try {
    const list = await Leaderboard.find()
      .populate('userId', 'name email')
      .sort({ studyHours: -1 })
      .limit(10);
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- NOTIFICATION CONTROLLERS ---

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notif = await Notification.findById(req.id || req.params.id);
    if (notif) {
      notif.read = true;
      await notif.save();
      res.json(notif);
    } else {
      res.status(404).json({ message: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- SETTINGS CONTROLLERS ---

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ userId: req.user._id });
    if (!settings) {
      settings = await Settings.create({
        userId: req.user._id,
        theme: 'dark',
        alarmVolume: 75,
        alarmDuration: 5,
        notificationsEnabled: true,
      });
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ userId: req.user._id });
    if (settings) {
      settings.theme = req.body.theme || settings.theme;
      settings.alarmVolume = req.body.alarmVolume !== undefined ? req.body.alarmVolume : settings.alarmVolume;
      settings.alarmDuration = req.body.alarmDuration !== undefined ? req.body.alarmDuration : settings.alarmDuration;
      settings.notificationsEnabled = req.body.notificationsEnabled !== undefined ? req.body.notificationsEnabled : settings.notificationsEnabled;
      settings.cameraDevice = req.body.cameraDevice || settings.cameraDevice;

      await settings.save();
      res.json(settings);
    } else {
      res.status(404).json({ message: 'Settings not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- STUDY GOALS CONTROLLERS ---

export const getGoals = async (req, res) => {
  try {
    const goals = await StudyGoal.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGoal = async (req, res) => {
  const { description, dailyGoalMinutes, targetDate } = req.body;
  try {
    const goal = await StudyGoal.create({
      userId: req.user._id,
      description,
      dailyGoalMinutes: dailyGoalMinutes || 120,
      targetDate: targetDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- PARENT / MENTOR RELATIONSHIPS CONTROLLERS ---

export const getParentStudents = async (req, res) => {
  if (req.user.role !== 'parent') {
    return res.status(403).json({ message: 'Access denied. Parent role required.' });
  }
  try {
    const parent = await User.findById(req.user._id).populate('linkedStudents', 'name email');
    res.json(parent.linkedStudents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const linkParentStudent = async (req, res) => {
  if (req.user.role !== 'parent') {
    return res.status(403).json({ message: 'Access denied. Parent role required.' });
  }
  const { email } = req.body;
  try {
    const student = await User.findOne({ email, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student user not found with that email' });
    }

    const parent = await User.findById(req.user._id);
    if (parent.linkedStudents.includes(student._id)) {
      return res.status(400).json({ message: 'Student is already linked' });
    }

    const existingRequest = await LinkRequest.findOne({
      senderId: req.user._id,
      receiverId: student._id,
      status: 'pending',
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'Link request is already pending' });
    }

    await LinkRequest.create({
      senderId: req.user._id,
      receiverId: student._id,
      senderRole: 'parent',
      status: 'pending',
    });

    const io = req.app.get('socketio');

    const notif = await Notification.create({
      userId: student._id,
      type: 'system',
      title: 'Link Request Received',
      message: `${parent.name} (Parent) wants to link to your student account.`,
      read: false,
    });
    io.to(`student_${student._id}`).emit('new_notification', notif);

    res.json({ message: 'Link request sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMentorStudents = async (req, res) => {
  if (req.user.role !== 'mentor') {
    return res.status(403).json({ message: 'Access denied. Mentor role required.' });
  }
  try {
    const mentor = await User.findById(req.user._id).populate('linkedStudents', 'name email');
    res.json(mentor.linkedStudents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const linkMentorStudent = async (req, res) => {
  if (req.user.role !== 'mentor') {
    return res.status(403).json({ message: 'Access denied. Mentor role required.' });
  }
  const { email } = req.body;
  try {
    const student = await User.findOne({ email, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student user not found with that email' });
    }

    const mentor = await User.findById(req.user._id);
    if (mentor.linkedStudents.includes(student._id)) {
      return res.status(400).json({ message: 'Student is already linked' });
    }

    const existingRequest = await LinkRequest.findOne({
      senderId: req.user._id,
      receiverId: student._id,
      status: 'pending',
    });
    if (existingRequest) {
      return res.status(400).json({ message: 'Link request is already pending' });
    }

    await LinkRequest.create({
      senderId: req.user._id,
      receiverId: student._id,
      senderRole: 'mentor',
      status: 'pending',
    });

    const io = req.app.get('socketio');

    const notif = await Notification.create({
      userId: student._id,
      type: 'system',
      title: 'Link Request Received',
      message: `${mentor.name} (Mentor) wants to link to your student account.`,
      read: false,
    });
    io.to(`student_${student._id}`).emit('new_notification', notif);

    res.json({ message: 'Link request sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- LINK REQUESTS GENERAL CONTROLLERS ---

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await LinkRequest.find({ receiverId: req.user._id, status: 'pending' })
      .populate('senderId', 'name email role')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSentRequests = async (req, res) => {
  try {
    const requests = await LinkRequest.find({ senderId: req.user._id })
      .populate('receiverId', 'name email')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const acceptLinkRequest = async (req, res) => {
  try {
    const request = await LinkRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Link request not found' });
    }

    if (request.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to accept this request' });
    }

    request.status = 'accepted';
    await request.save();

    const sender = await User.findById(request.senderId);
    if (sender) {
      if (!sender.linkedStudents.includes(req.user._id)) {
        sender.linkedStudents.push(req.user._id);
        await sender.save();
      }

      const io = req.app.get('socketio');

      // Notify sender
      const notif = await Notification.create({
        userId: sender._id,
        type: 'system',
        title: 'Link Request Accepted',
        message: `${req.user.name} has accepted your link request.`,
        read: false,
      });
      io.to(`student_${sender._id}`).emit('new_notification', notif);
    }

    res.json({ message: 'Request accepted successfully', request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const declineLinkRequest = async (req, res) => {
  try {
    const request = await LinkRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Link request not found' });
    }

    if (request.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to decline this request' });
    }

    request.status = 'rejected';
    await request.save();

    const sender = await User.findById(request.senderId);
    if (sender) {
      const io = req.app.get('socketio');

      const notif = await Notification.create({
        userId: sender._id,
        type: 'system',
        title: 'Link Request Declined',
        message: `${req.user.name} has declined your link request.`,
        read: false,
      });
      io.to(`student_${sender._id}`).emit('new_notification', notif);
    }

    res.json({ message: 'Request declined successfully', request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudentReports = async (req, res) => {
  const { studentId } = req.params;

  try {
    // Access validation: check if the requester is the student themselves, OR a linked parent/mentor
    const isSelf = req.user._id.toString() === studentId;
    let isLinked = false;

    if (!isSelf) {
      const requester = await User.findById(req.user._id);
      if (
        (requester.role === 'parent' || requester.role === 'mentor') &&
        requester.linkedStudents.map((id) => id.toString()).includes(studentId)
      ) {
        isLinked = true;
      }
    }

    if (!isSelf && !isLinked) {
      return res.status(403).json({ message: 'Access denied. Not authorized to view this student\'s reports.' });
    }

    // Fetch reports
    const reports = await FocusReport.find({ userId: studentId }).sort({ date: -1 }).limit(30);
    // Fetch recent study sessions
    const sessions = await StudySession.find({ userId: studentId })
      .sort({ startTime: -1 })
      .limit(10);
    // Fetch notifications/warnings
    const sleepAlerts = await Notification.find({ userId: studentId, type: { $in: ['sleep_alert', 'face_alert'] } })
      .sort({ createdAt: -1 })
      .limit(20);
    // Fetch active goal
    const goal = await StudyGoal.findOne({ userId: studentId }).sort({ createdAt: -1 });

    res.json({
      reports,
      sessions,
      sleepAlerts,
      goal,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- BASE CONTROLLER ---

export const baseRoute = (req, res) => {
  res.send('FocusGuard AI backend is running...');
};

// --- PASSWORD RESET CONTROLLERS ---

export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User with this email does not exist' });
    }

    // Generate random token
    const resetToken = crypto.randomBytes(20).toString('hex');

    // Hash token and set to resetPasswordToken field in database
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Set expire (1 hour)
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000;

    await user.save();

    const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
    // Reset url path
    const resetUrl = `${FRONTEND_URL}/reset-password?token=${resetToken}`;

    console.log(`[PASSWORD RESET] Link generated for ${email}: ${resetUrl}`);

    res.json({
      message: 'Password reset link generated successfully.',
      debugLink: process.env.NODE_ENV !== 'production' ? resetUrl : undefined
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }

  // Hash query token to match database hashed token
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');

  try {
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired password reset token' });
    }

    // Set new password
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.json({ message: 'Password reset successful. You can now login with your new password.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
