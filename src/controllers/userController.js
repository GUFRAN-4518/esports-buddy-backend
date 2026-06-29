import User from '../models/User.js';

export const updateProfile = async (req, res) => {
  try {
    const { username, profiles } = req.body; 
    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.username = username || user.username;
    
    if (profiles) {
      user.profiles = profiles.filter(p => p.inGameUid && p.inGameUid.trim() !== '');
    }
    
    await user.save();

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

export const deleteUserProfile = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    res.json({ message: 'Account permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};