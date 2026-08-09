import mongoose from 'mongoose';

const leaderboardSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
      ref: 'User',
    },
    studyHours: {
      type: Number,
      default: 0,
    },
    focusScore: {
      type: Number,
      default: 0,
    },
    rank: {
      type: Number,
    },
    badges: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Leaderboard = mongoose.model('Leaderboard', leaderboardSchema);

export default Leaderboard;
