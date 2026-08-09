import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';

// DB connectivity
import connectDB from './config/db.js';
import router from './routes.js';

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Set socket.io reference on express app so it can be retrieved by controllers
app.set('socketio', io);

app.use(cors());
// Allow large base64 image frames
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const PORT = process.env.PORT || 5000;

// --- Active Student Presence Tracking ---
const activeStudents = new Map(); // studentId -> Set(socket.id)
const socketToUser = new Map();   // socket.id -> { userId, role }

// --- Socket.IO Connection Handler ---
io.on('connection', (socket) => {
  const { userId, role } = socket.handshake.query;
  console.log(`Socket connected: ${socket.id}, User: ${userId}, Role: ${role}`);

  if (userId && role === 'student') {
    socketToUser.set(socket.id, { userId, role });
    if (!activeStudents.has(userId)) {
      activeStudents.set(userId, new Set());
    }
    activeStudents.get(userId).add(socket.id);

    // Broadcast student came online
    io.to(`student_${userId}`).emit('status_update', {
      studentId: userId,
      status: 'online',
      timestamp: new Date()
    });
    console.log(`Student ${userId} is ONLINE`);
  }

  // Join user's personal room or student room for parent/mentor monitoring
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Socket ${socket.id} joined room: ${roomId}`);

    // If a parent/mentor joins a student's room, send the current status of that student
    if (roomId.startsWith('student_')) {
      const studentId = roomId.replace('student_', '');
      if (studentId !== userId) { // Parent/mentor room subscription
        const isOnline = activeStudents.has(studentId);
        // Send initial status to the joining parent/mentor
        socket.emit('status_update', {
          studentId,
          status: isOnline ? 'online' : 'offline',
          timestamp: new Date()
        });
      }
    }
  });

  socket.on('parent_nudge', (data) => {
    const { studentId, message } = data;
    io.to(`student_${studentId}`).emit('parent_nudge', { message });
    console.log(`Forwarding parent nudge to student_${studentId}: ${message}`);
  });

  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
    console.log(`Socket ${socket.id} left room: ${roomId}`);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
    const user = socketToUser.get(socket.id);
    if (user) {
      const { userId } = user;
      const sockets = activeStudents.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          activeStudents.delete(userId);
          // Broadcast student went offline
          io.to(`student_${userId}`).emit('status_update', {
            studentId: userId,
            status: 'offline',
            timestamp: new Date()
          });
          console.log(`Student ${userId} is OFFLINE`);
        }
      }
      socketToUser.delete(socket.id);
    }
  });
});

// Register routes
app.use('/', router);

// Start Express Server
server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
