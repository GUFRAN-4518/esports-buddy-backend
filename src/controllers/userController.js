import User from '../models/User.js';
import Team from '../models/Team.js'; 
import RecruitmentPost from '../models/RecruitmentPost.js'; 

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
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.team) {
      const team = await Team.findById(user.team);
      
      if (team) {
        if (team.captain.toString() === userId.toString()) {
          await RecruitmentPost.deleteMany({ team: team._id });
          
          await User.updateMany(
            { _id: { $in: team.roster } },
            { $set: { team: null } }
          );
          
          await Team.findByIdAndDelete(team._id);
        } 
        else {
          await Team.findByIdAndUpdate(team._id, {
            $pull: { roster: userId }
          });
        }
      }
    }

    await RecruitmentPost.deleteMany({ createdBy: userId });

    await User.findByIdAndDelete(userId);
    
    res.clearCookie('token', {
      httpOnly: true,
      secure: true, 
      sameSite: 'none'
    });
    
    res.json({ message: 'Account and all associated data permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};