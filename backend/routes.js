import express from 'express';
import protect from './middleware/auth.js';
import {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getSessions,
  startSession,
  logSession,
  endSession,
  getLeaderboard,
  getNotifications,
  markNotificationRead,
  getSettings,
  updateSettings,
  getGoals,
  createGoal,
  getParentStudents,
  linkParentStudent,
  getMentorStudents,
  linkMentorStudent,
  getPendingRequests,
  getSentRequests,
  acceptLinkRequest,
  declineLinkRequest,
  getStudentReports,
  baseRoute,
  forgotPassword,
  resetPassword
} from './controllers.js';

const router = express.Router();

// Auth routes
router.post('/api/auth/register', registerUser);
router.post('/api/auth/login', loginUser);
router.post('/api/auth/forgot-password', forgotPassword);
router.post('/api/auth/reset-password', resetPassword);
router.get('/api/auth/profile', protect, getUserProfile);
router.put('/api/auth/profile', protect, updateUserProfile);

// Study Session routes
router.get('/api/sessions', protect, getSessions);
router.post('/api/sessions/start', protect, startSession);
router.post('/api/sessions/log', protect, logSession);
router.post('/api/sessions/end', protect, endSession);

// Leaderboard routes
router.get('/api/leaderboard', protect, getLeaderboard);

// Notification routes
router.get('/api/notifications', protect, getNotifications);
router.put('/api/notifications/:id/read', protect, markNotificationRead);

// Settings routes
router.get('/api/settings', protect, getSettings);
router.put('/api/settings', protect, updateSettings);

// Study Goal routes
router.get('/api/goals', protect, getGoals);
router.post('/api/goals', protect, createGoal);

// Parent/Mentor routes
router.get('/api/parent/students', protect, getParentStudents);
router.post('/api/parent/link', protect, linkParentStudent);
router.get('/api/mentor/students', protect, getMentorStudents);
router.post('/api/mentor/link', protect, linkMentorStudent);

// Link Request routes
router.get('/api/link-requests/pending', protect, getPendingRequests);
router.get('/api/link-requests/sent', protect, getSentRequests);
router.put('/api/link-requests/:id/accept', protect, acceptLinkRequest);
router.put('/api/link-requests/:id/decline', protect, declineLinkRequest);

// Student Reports route
router.get('/api/reports/student/:studentId', protect, getStudentReports);

// Base route
router.get('/', baseRoute);

export default router;
