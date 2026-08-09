import mongoose from 'mongoose';

const settingsSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
      ref: 'User',
    },
    theme: {
      type: String,
      required: true,
      enum: ['dark', 'light'],
      default: 'dark',
    },
    alarmVolume: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
      default: 75,
    },
    alarmDuration: {
      type: Number, // in seconds
      required: true,
      default: 5,
    },
    notificationsEnabled: {
      type: Boolean,
      required: true,
      default: true,
    },
    cameraDevice: {
      type: String,
      default: 'default',
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;
