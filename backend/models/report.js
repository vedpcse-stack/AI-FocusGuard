import mongoose from 'mongoose';

const focusReportSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    date: {
      type: Date,
      required: true,
    },
    totalStudyTime: {
      type: Number, // in seconds
      default: 0,
    },
    averageFocusScore: {
      type: Number,
      default: 0,
    },
    alertCount: {
      type: Number,
      default: 0,
    },
    sessionCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for faster lookup per user/date
focusReportSchema.index({ userId: 1, date: 1 }, { unique: true });

const FocusReport = mongoose.model('FocusReport', focusReportSchema);

export default FocusReport;
