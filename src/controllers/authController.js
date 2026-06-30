import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  });
};

export const registerPlayer = async (req, res) => {
  try {
    const { username, email, password, game, inGameUid, primaryRole } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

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
      isVerified: true 
    });

    const token = generateToken(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.status(201).json({ 
      message: 'Registration successful',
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
  res.status(200).json({ message: 'Bypassed' });
};

export const requestPasswordReset = async (req, res) => {
  return res.status(503).json({ 
    message: 'Password reset is temporarily down for maintenance. Please check back later.' 
  });
};

export const resetPasswordWithOtp = async (req, res) => {
  return res.status(503).json({ 
    message: 'Password reset is temporarily down for maintenance. Please check back later.' 
  });
};