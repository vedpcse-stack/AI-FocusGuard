import mongoose from 'mongoose';

const sessionLogSchema = mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  blinkRate: { type: Number, default: 0 },
  eyeClosureTime: { type: Number, default: 0 },
  headAngle: { type: Number, default: 0 },
  faceDetected: { type: Boolean, default: true },
  focusScore: { type: Number, default: 100 },
  productivityScore: { type: Number, default: 100 },
  attentionLevel: { type: String, default: 'High' }
});

const studySessionSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    startTime: {
      type: Date,
      required: true,
      default: Date.now,
    },
    endTime: {
      type: Date,
    },
    duration: {
      type: Number, // in seconds
      default: 0,
    },
    averageFocusScore: {
      type: Number,
      default: 0,
    },
    averageProductivityScore: {
      type: Number,
      default: 0,
    },
    blinkCount: {
      type: Number,
      default: 0,
    },
    alertCount: {
      type: Number,
      default: 0,
    },
    sleepCount: {
      type: Number,
      default: 0,
    },
    sirenCount: {
      type: Number,
      default: 0,
    },
    logs: [sessionLogSchema],
  },
  {
    collection: 'sessions',
    timestamps: true,
  }
);

const StudySession = mongoose.model('StudySession', studySessionSchema);

export default StudySession;
