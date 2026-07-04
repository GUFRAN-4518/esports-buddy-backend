import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Resend } from 'resend';


const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
};

export const registerPlayer = async (req, res) => {
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    const { username, email, password, game, inGameUid, primaryRole } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date();
    otpExpires.setMinutes(otpExpires.getMinutes() + 15);

    const initialProfile = {
      game: game || 'Free Fire', 
      inGameUid: inGameUid || '',
      primaryRole: primaryRole || 'Support' 
    };

    const user = await User.create({
      username,
      email,
      password,
      profiles: [initialProfile],
      verificationCode: otp,
      verificationCodeExpires: otpExpires
    });

    const { error } = await resend.emails.send({
      from: 'Esports Buddy <onboarding@esportsbuddy.me>',
      to: email,
      subject: 'Esports Buddy - Initialization Code',
      html: `<p>Your 6-digit authorization code is: <strong>${otp}</strong></p>`
    });

    if (error) {
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({ message: 'Failed to send verification email. Please try again.' });
    }

    res.status(201).json({ message: 'Verification code sent to email.' });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const loginPlayer = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: true, 
      sameSite: 'none',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,      
      profiles: user.profiles,
      team: user.team
    });
    
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const logoutPlayer = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: true,
    sameSite: 'none'
  });
  res.json({ message: 'Logged out successfully' });
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });

    if (user.verificationCode !== code) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    if (new Date() > user.verificationCodeExpires) {
      return res.status(400).json({ message: 'Verification code expired. Please register again.' });
    }

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      team: user.team,
      profiles: user.profiles
    });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const requestPasswordReset = async (req, res) => {
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { email, inGameUid } = req.body;
    
    const user = await User.findOne({ email, 'profiles.inGameUid': inGameUid });
    if (!user) return res.status(404).json({ message: 'Credentials do not match our records.' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    user.resetPasswordOtp = otp;
    user.resetPasswordOtpExpire = Date.now() + 10 * 60 * 1000; 
    await user.save({ validateBeforeSave: false });

    const { error } = await resend.emails.send({
      from: 'Esports Buddy <onboarding@esportsbuddy.me>',
      to: user.email,
      subject: 'Esports Buddy - Password Reset Authorization Code',
      text: `Your authorization code to reset your password is: ${otp}\n\nThis code will expire in 10 minutes. If you did not request this, please ignore this email.`
    });

    if (error) {
      return res.status(500).json({ message: 'Failed to send reset email.' });
    }

    res.status(200).json({ message: 'Authorization code sent to your email.' });

  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const resetPasswordWithOtp = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email,
      resetPasswordOtp: otp,
      resetPasswordOtpExpire: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired authorization code.' });
    }

    user.password = newPassword;
    
    user.resetPasswordOtp = undefined;
    user.resetPasswordOtpExpire = undefined;
    
    await user.save();

    res.status(200).json({ message: 'Password reset successful. You can now log in.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};