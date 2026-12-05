import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ['admin', 'member'],
    default: 'member'
  },

  status: {
    type: String,
    enum: ['active', 'pending', 'locked'],
    default: 'active'
  },

  // Ma QR rieng, tu dong tao cho moi tai khoan
  qrCode: {
    type: String,
    unique: true,
    sparse: true,
    default: () => randomUUID()
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', userSchema);

export default User;
