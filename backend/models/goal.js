import mongoose from 'mongoose';

const studyGoalSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    description: {
      type: String,
      required: true,
    },
    dailyGoalMinutes: {
      type: Number,
      required: true,
      default: 120, // 2 hours
    },
    currentProgress: {
      type: Number, // in minutes
      default: 0,
    },
    targetDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const StudyGoal = mongoose.model('StudyGoal', studyGoalSchema);

export default StudyGoal;
