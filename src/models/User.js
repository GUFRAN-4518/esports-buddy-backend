import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const gameProfileSchema = new mongoose.Schema({
  game: { type: String, enum: ['BGMI', 'VALORANT', 'CODM', 'Free Fire'], required: true },
  inGameUid: { type: String, required: true },
  primaryRole: { type: String, required: true }
}, { _id: false });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, 
  profiles: [gameProfileSchema], 
  team: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Team',
    default: null 
  },
  isVerified: { 
    type: Boolean, 
    default: false 
  },
  verificationCode: { 
    type: String 
  },
  verificationCodeExpires: { 
    type: Date 
  },
  resetPasswordOtp: { type: String },
  resetPasswordOtpExpire: { type: Date }
}, { timestamps: true });

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return; 
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;